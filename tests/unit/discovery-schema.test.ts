import { describe, expect, it } from "vitest";
import { discoveryRequestSchema, toFieldErrors } from "@/lib/discovery-schema";
import { content } from "@/lib/content";
import { validInput } from "./fixtures";

describe("discoveryRequestSchema", () => {
  it("accepts a valid request and normalises the email", () => {
    const result = discoveryRequestSchema.parse(validInput);
    expect(result.email).toBe("asha.rao@example.com");
  });

  it("rejects an invalid email", () => {
    expect(discoveryRequestSchema.safeParse({ ...validInput, email: "not-an-email" }).success).toBe(false);
  });

  it("requires consent to be true", () => {
    expect(discoveryRequestSchema.safeParse({ ...validInput, consent: false }).success).toBe(false);
  });

  it("requires at least one use case", () => {
    expect(discoveryRequestSchema.safeParse({ ...validInput, useCases: [] }).success).toBe(false);
  });

  it("rejects values outside the allowed options", () => {
    expect(discoveryRequestSchema.safeParse({ ...validInput, country: "Mars" }).success).toBe(false);
    expect(discoveryRequestSchema.safeParse({ ...validInput, cameraRange: "many" }).success).toBe(false);
  });

  it("limits the message to 1000 characters", () => {
    expect(discoveryRequestSchema.safeParse({ ...validInput, message: "a".repeat(1001) }).success).toBe(false);
  });

  it("maps issues to one message per field from the content file", () => {
    const result = discoveryRequestSchema.safeParse({ ...validInput, email: "x", consent: false });
    if (result.success) throw new Error("expected failure");
    const errors = toFieldErrors(result.error);
    expect(errors.email).toBe(content.form.errors.email);
    expect(errors.consent).toBe(content.form.errors.consent);
    expect(errors.name).toBeUndefined();
  });
});
