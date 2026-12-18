import nodemailer from "nodemailer";
import type { Env } from "@/server/env";

export type DiscoveryNotification = {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  role: string;
  country: string;
  useCases: string[];
  siteType: string;
  cameraRange: string;
  message?: string;
};

export interface Notifier {
  notify(notification: DiscoveryNotification): Promise<void>;
}

/** Default. Logs non-personal fields only. Sends nothing. */
export class ConsoleNotifier implements Notifier {
  async notify(n: DiscoveryNotification): Promise<void> {
    console.info("[discovery-request]", {
      referenceId: n.referenceId,
      country: n.country,
      useCases: n.useCases,
      siteType: n.siteType,
      cameraRange: n.cameraRange,
    });
  }
}

type SmtpSettings = Pick<Env, "SMTP_HOST" | "SMTP_PORT" | "SMTP_SECURE" | "SMTP_USER" | "SMTP_PASSWORD" | "SMTP_FROM" | "SMTP_TO">;

/** Sends one plain text email per request. Used only when enabled by env flags. */
export class SmtpNotifier implements Notifier {
  private readonly transport;

  constructor(private readonly settings: SmtpSettings) {
    this.transport = nodemailer.createTransport({
      host: settings.SMTP_HOST,
      port: settings.SMTP_PORT,
      secure: settings.SMTP_SECURE,
      auth: settings.SMTP_USER ? { user: settings.SMTP_USER, pass: settings.SMTP_PASSWORD } : undefined,
    });
  }

  async notify(n: DiscoveryNotification): Promise<void> {
    const lines = [
      `Reference: ${n.referenceId}`,
      `Name: ${n.name}`,
      `Email: ${n.email}`,
      `Company: ${n.company}`,
      `Role: ${n.role}`,
      `Country: ${n.country}`,
      `Use cases: ${n.useCases.join(", ")}`,
      `Site type: ${n.siteType}`,
      `Cameras: ${n.cameraRange}`,
      `Message: ${n.message ?? ""}`,
    ];
    await this.transport.sendMail({
      from: this.settings.SMTP_FROM,
      to: this.settings.SMTP_TO,
      subject: `Discovery call request ${n.referenceId}`,
      text: lines.join("\n"),
    });
  }
}

export function createNotifier(env: Env): Notifier {
  return env.NOTIFIER === "smtp" && env.SMTP_ENABLED ? new SmtpNotifier(env) : new ConsoleNotifier();
}
