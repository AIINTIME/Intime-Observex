import { describe, expect, it } from "vitest";
import { parseEnv } from "@/server/env";

const base = {
  DATABASE_URL: "postgresql://u:p@localhost:5432/db",
  IP_HASH_SALT: "a-long-enough-salt-value",
};

describe("parseEnv", () => {
  it("applies defaults", () => {
    const env = parseEnv(base);
    expect(env.NOTIFIER).toBe("console");
    expect(env.SMTP_ENABLED).toBe(false);
    expect(env.RATE_LIMIT_MAX).toBe(5);
  });

  it("treats empty values as unset", () => {
    expect(parseEnv({ ...base, SMTP_HOST: "", ALLOWED_ORIGINS: "" }).ALLOWED_ORIGINS).toEqual([]);
  });

  it("rejects a missing database URL", () => {
    expect(() => parseEnv({ IP_HASH_SALT: base.IP_HASH_SALT })).toThrow(/DATABASE_URL/);
  });

  it("rejects a short salt", () => {
    expect(() => parseEnv({ ...base, IP_HASH_SALT: "short" })).toThrow(/IP_HASH_SALT/);
  });

  it("requires SMTP settings only when SMTP is on", () => {
    expect(() => parseEnv({ ...base, NOTIFIER: "smtp", SMTP_ENABLED: "true" })).toThrow(/SMTP_HOST/);
    expect(() => parseEnv({ ...base, NOTIFIER: "smtp", SMTP_ENABLED: "false" })).not.toThrow();
  });

  it("rejects the placeholder salt in production", () => {
    expect(() => parseEnv({ ...base, NODE_ENV: "production", IP_HASH_SALT: "replace-with-a-long-random-string" })).toThrow(/IP_HASH_SALT/);
  });
});
