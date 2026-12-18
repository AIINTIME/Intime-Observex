import { z } from "zod";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth-constants";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());

const newPassword = z
  .string()
  .min(PASSWORD_MIN)
  .max(PASSWORD_MAX)
  .regex(/[A-Za-z]/)
  .regex(/\d/);

export const signupSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email,
    password: newPassword,
  })
  .refine(
    (value) => {
      const local = value.email.split("@")[0] ?? "";
      return local.length < 4 || !value.password.toLowerCase().includes(local);
    },
    { path: ["password"] },
  );

/** Login only checks shape. Rules about strength belong to signup, so old passwords never get rejected here. */
export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(PASSWORD_MAX),
});

export type SignupData = z.output<typeof signupSchema>;
export type LoginData = z.output<typeof loginSchema>;
export type AuthFieldName = "name" | "email" | "password";
export type AuthFieldErrors = Partial<Record<AuthFieldName, string>>;

export const AUTH_MESSAGES: Record<AuthFieldName, string> = {
  name: "Enter your name (2 to 80 characters).",
  email: "Enter a valid email address.",
  password: `Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters with at least one letter and one number, and not your email name.`,
};

export function toAuthFieldErrors(error: z.ZodError): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0]) as AuthFieldName;
    if (field in AUTH_MESSAGES && !(field in errors)) errors[field] = AUTH_MESSAGES[field];
  }
  return errors;
}
