import { createHash, randomBytes } from "node:crypto";

/** 256 bits from the OS random source. The browser gets this; the database gets only its hash. */
export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
