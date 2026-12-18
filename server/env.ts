import { z } from "zod";

const flag = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "Must be a PostgreSQL URL"),
    IP_HASH_SALT: z.string().min(16, "Use at least 16 characters"),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
    RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(3600),
    ALLOWED_ORIGINS: z
      .string()
      .default("")
      .transform((value) => value.split(",").map((item) => item.trim()).filter(Boolean)),
    DNS_FALLBACK_SERVERS: z
      .string()
      .default("")
      .transform((value) => value.split(",").map((item) => item.trim()).filter(Boolean)),
    NOTIFIER: z.enum(["console", "smtp"]).default("console"),
    SMTP_ENABLED: flag,
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_SECURE: flag,
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_FROM: z.string().optional(),
    SMTP_TO: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && env.IP_HASH_SALT.startsWith("replace-with")) {
      ctx.addIssue({ code: "custom", path: ["IP_HASH_SALT"], message: "Set a real salt in production" });
    }
    if (env.NOTIFIER === "smtp" && env.SMTP_ENABLED) {
      for (const key of ["SMTP_HOST", "SMTP_FROM", "SMTP_TO"] as const) {
        if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: "Required when SMTP is enabled" });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

/** Validate a raw environment. Empty values count as unset. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== undefined && value !== ""));
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`Invalid environment:\n${lines.join("\n")}`);
  }
  return result.data;
}

let cached: Env | undefined;

export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
