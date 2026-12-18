import { SESSION_COOKIE } from "@/lib/auth-constants";

/** Value of one cookie from a Cookie header, or undefined. */
export function readCookie(headers: Headers, name: string): string | undefined {
  const header = headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return undefined;
}

const BASE = ["Path=/", "HttpOnly", "SameSite=Strict"];

/**
 * No Max-Age and no Expires, so this is a session cookie: the browser drops it when it quits.
 * (Closing one tab is handled separately, by the leave signal and the heartbeat.)
 */
export function sessionCookie(token: string, secure: boolean): string {
  return [`${SESSION_COOKIE}=${token}`, ...BASE, ...(secure ? ["Secure"] : [])].join("; ");
}

export function clearedSessionCookie(secure: boolean): string {
  return [`${SESSION_COOKIE}=`, ...BASE, "Max-Age=0", "Expires=Thu, 01 Jan 1970 00:00:00 GMT", ...(secure ? ["Secure"] : [])].join("; ");
}
