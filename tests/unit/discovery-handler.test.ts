import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_TEXT_VERSION } from "@/lib/content";
import { handleDiscoveryRequest, MAX_BODY_BYTES, type DiscoveryDeps, type NewDiscoveryRequest } from "@/server/discovery-handler";
import { hashIp } from "@/server/ip";
import { MemoryRateLimiter } from "@/server/rate-limit";
import { validInput } from "./fixtures";

const SALT = "a-long-enough-salt-value";
const NOW = new Date("2026-12-16T10:00:00Z");

function setup(overrides: Partial<DiscoveryDeps> = {}) {
  const created: NewDiscoveryRequest[] = [];
  const notify = vi.fn(async () => {});
  const deps: DiscoveryDeps = {
    repository: {
      create: async (input) => {
        created.push(input);
        return { id: "0f8fad5b-d9cb-469f-a165-70867728950e" };
      },
    },
    notifier: { notify },
    rateLimiter: new MemoryRateLimiter(3, 60_000),
    ipHashSalt: SALT,
    allowedOrigins: [],
    now: () => NOW,
    ...overrides,
  };
  return { deps, created, notify };
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/discovery-requests", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:3000",
      host: "localhost:3000",
      "x-forwarded-for": "203.0.113.9",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("handleDiscoveryRequest", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("stores a valid request, notifies and returns 201 with a reference ID", async () => {
    const { deps, created, notify } = setup();
    const response = await handleDiscoveryRequest(post(validInput), deps);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ referenceId: "OBX-0F8FAD5B" });
    expect(created).toHaveLength(1);
    expect(created[0]).toMatchObject({
      email: "asha.rao@example.com",
      consentGivenAt: NOW,
      consentTextVersion: CONSENT_TEXT_VERSION,
    });
    expect(notify).toHaveBeenCalledOnce();
  });

  it("stores a salted hash and never the raw IP", async () => {
    const { deps, created } = setup();
    await handleDiscoveryRequest(post(validInput), deps);
    expect(created[0]?.ipHash).toBe(hashIp("203.0.113.9", SALT));
    expect(JSON.stringify(created[0])).not.toContain("203.0.113.9");
  });

  it("rejects a cross-origin request", async () => {
    const { deps, created } = setup();
    const response = await handleDiscoveryRequest(post(validInput, { origin: "https://evil.example" }), deps);
    expect(response.status).toBe(403);
    expect(created).toHaveLength(0);
  });

  it("rejects a body that is not JSON", async () => {
    const { deps } = setup();
    expect((await handleDiscoveryRequest(post(validInput, { "content-type": "text/plain" }), deps)).status).toBe(415);
    expect((await handleDiscoveryRequest(post("{not json"), deps)).status).toBe(400);
  });

  it("rejects a body over the size limit", async () => {
    const { deps } = setup();
    const response = await handleDiscoveryRequest(post({ ...validInput, message: "x".repeat(MAX_BODY_BYTES) }), deps);
    expect(response.status).toBe(413);
  });

  it("returns field errors for invalid input", async () => {
    const { deps, created } = setup();
    const response = await handleDiscoveryRequest(post({ ...validInput, email: "bad", consent: false }), deps);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { fields: Record<string, string> };
    expect(Object.keys(body.fields).sort()).toEqual(["consent", "email"]);
    expect(created).toHaveLength(0);
  });

  it("answers a honeypot hit like a success but stores nothing", async () => {
    const { deps, created, notify } = setup();
    const response = await handleDiscoveryRequest(post({ ...validInput, website: "http://spam.example" }), deps);
    expect(response.status).toBe(201);
    expect(((await response.json()) as { referenceId: string }).referenceId).toMatch(/^OBX-[0-9A-F]{8}$/);
    expect(created).toHaveLength(0);
    expect(notify).not.toHaveBeenCalled();
  });

  it("limits requests per IP hash", async () => {
    const { deps } = setup();
    for (let i = 0; i < 3; i += 1) expect((await handleDiscoveryRequest(post(validInput), deps)).status).toBe(201);
    const blocked = await handleDiscoveryRequest(post(validInput), deps);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    const other = await handleDiscoveryRequest(post(validInput, { "x-forwarded-for": "198.51.100.7" }), deps);
    expect(other.status).toBe(201);
  });

  it("still returns 201 when the notifier fails", async () => {
    const { deps } = setup({ notifier: { notify: async () => { throw new Error("smtp down"); } } });
    expect((await handleDiscoveryRequest(post(validInput), deps)).status).toBe(201);
  });

  it("returns 500 when storage fails", async () => {
    const { deps } = setup({ repository: { create: async () => { throw new Error("db down"); } } });
    const response = await handleDiscoveryRequest(post(validInput), deps);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "server_error" });
  });
});
