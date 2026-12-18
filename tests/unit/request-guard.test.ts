import { describe, expect, it } from "vitest";
import { BodyTooLargeError, isSameOrigin, readLimitedText } from "@/server/request-guard";

const headers = (init: Record<string, string>) => new Headers(init);

describe("isSameOrigin", () => {
  it("accepts an origin that matches the host", () => {
    expect(isSameOrigin(headers({ origin: "http://localhost:3000", host: "localhost:3000" }), [])).toBe(true);
  });

  it("prefers x-forwarded-host", () => {
    expect(isSameOrigin(headers({ origin: "https://example.org", host: "internal:3000", "x-forwarded-host": "example.org" }), [])).toBe(true);
  });

  it("rejects a different origin", () => {
    expect(isSameOrigin(headers({ origin: "https://evil.example", host: "localhost:3000" }), [])).toBe(false);
  });

  it("rejects a missing or malformed origin", () => {
    expect(isSameOrigin(headers({ host: "localhost:3000" }), [])).toBe(false);
    expect(isSameOrigin(headers({ origin: "nonsense", host: "localhost:3000" }), [])).toBe(false);
  });

  it("rejects cross-site fetch metadata", () => {
    expect(isSameOrigin(headers({ origin: "http://localhost:3000", host: "localhost:3000", "sec-fetch-site": "cross-site" }), [])).toBe(false);
  });

  it("accepts an allow-listed origin", () => {
    expect(isSameOrigin(headers({ origin: "https://app.example.org", host: "internal" }), ["https://app.example.org"])).toBe(true);
  });
});

describe("readLimitedText", () => {
  const post = (body: string, extra: Record<string, string> = {}) =>
    new Request("http://localhost/x", { method: "POST", body, headers: extra });

  it("returns the body when it fits", async () => {
    expect(await readLimitedText(post("hello"), 10)).toBe("hello");
  });

  it("throws when the body is too large", async () => {
    await expect(readLimitedText(post("x".repeat(50)), 10)).rejects.toBeInstanceOf(BodyTooLargeError);
  });

  it("throws on a declared length over the limit", async () => {
    await expect(readLimitedText(post("x", { "content-length": "9999" }), 10)).rejects.toBeInstanceOf(BodyTooLargeError);
  });
});
