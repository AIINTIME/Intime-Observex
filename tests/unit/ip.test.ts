import { describe, expect, it } from "vitest";
import { getClientIp, hashIp } from "@/server/ip";

describe("hashIp", () => {
  it("is stable for the same input and salt", () => {
    expect(hashIp("203.0.113.9", "salt-one-salt-one")).toBe(hashIp("203.0.113.9", "salt-one-salt-one"));
  });

  it("changes with the salt", () => {
    expect(hashIp("203.0.113.9", "salt-one-salt-one")).not.toBe(hashIp("203.0.113.9", "salt-two-salt-two"));
  });

  it("does not contain the raw address", () => {
    expect(hashIp("203.0.113.9", "salt-one-salt-one")).not.toContain("203");
  });
});

describe("getClientIp", () => {
  it("uses the first x-forwarded-for entry", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe("203.0.113.9");
  });

  it("falls back to x-real-ip then unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
