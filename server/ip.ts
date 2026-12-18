import { createHmac } from "node:crypto";

/**
 * Client IP from proxy headers. Run the app behind a proxy that sets
 * x-forwarded-for. Without one, every client shares the "unknown" bucket.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

/** Salted HMAC of the IP. The raw IP is never stored. */
export function hashIp(ip: string, salt: string): string {
  return createHmac("sha256", salt).update(ip).digest("hex");
}
