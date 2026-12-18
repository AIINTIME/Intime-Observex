import { describe, expect, it, vi } from "vitest";
import { parseEnv } from "@/server/env";
import { ConsoleNotifier, SmtpNotifier, createNotifier } from "@/server/notifier";

const base = { DATABASE_URL: "postgresql://u:p@localhost:5432/db", IP_HASH_SALT: "a-long-enough-salt-value" };

describe("createNotifier", () => {
  it("uses the console notifier by default", () => {
    expect(createNotifier(parseEnv(base))).toBeInstanceOf(ConsoleNotifier);
  });

  it("keeps the console notifier when SMTP is selected but disabled", () => {
    expect(createNotifier(parseEnv({ ...base, NOTIFIER: "smtp", SMTP_ENABLED: "false", SMTP_HOST: "h", SMTP_FROM: "a@b.c", SMTP_TO: "d@e.f" }))).toBeInstanceOf(ConsoleNotifier);
  });

  it("uses SMTP only when selected and enabled", () => {
    const env = parseEnv({ ...base, NOTIFIER: "smtp", SMTP_ENABLED: "true", SMTP_HOST: "h", SMTP_FROM: "a@b.c", SMTP_TO: "d@e.f" });
    expect(createNotifier(env)).toBeInstanceOf(SmtpNotifier);
  });
});

describe("ConsoleNotifier", () => {
  it("logs without personal details", async () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    await new ConsoleNotifier().notify({
      referenceId: "OBX-1",
      name: "Asha Rao",
      email: "asha@example.com",
      company: "Example",
      role: "Manager",
      country: "India",
      useCases: ["Fire"],
      siteType: "Farm",
      cameraRange: "1 to 4",
    });
    const logged = JSON.stringify(spy.mock.calls);
    expect(logged).toContain("OBX-1");
    expect(logged).not.toContain("asha@example.com");
    expect(logged).not.toContain("Asha Rao");
    spy.mockRestore();
  });
});
