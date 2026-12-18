import { randomUUID } from "node:crypto";
import { CONSENT_TEXT_VERSION } from "@/lib/content";
import { discoveryRequestSchema, toFieldErrors, type DiscoveryRequestData } from "@/lib/discovery-schema";
import { getClientIp, hashIp } from "@/server/ip";
import type { Notifier } from "@/server/notifier";
import type { RateLimiter } from "@/server/rate-limit";
import { BodyTooLargeError, isSameOrigin, readLimitedText } from "@/server/request-guard";

export const MAX_BODY_BYTES = 16 * 1024;

/** Name of the hidden form field that only bots fill in. */
export const HONEYPOT_FIELD = "website";

export type NewDiscoveryRequest = Omit<DiscoveryRequestData, "consent"> & {
  consentGivenAt: Date;
  consentTextVersion: string;
  ipHash: string;
};

export interface DiscoveryRepository {
  create(input: NewDiscoveryRequest): Promise<{ id: string }>;
}

export type DiscoveryDeps = {
  repository: DiscoveryRepository;
  notifier: Notifier;
  rateLimiter: RateLimiter;
  ipHashSalt: string;
  allowedOrigins: string[];
  now?: () => Date;
};

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function toReferenceId(id: string): string {
  return `OBX-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

function isHoneypotHit(payload: unknown): boolean {
  const value = (payload as Record<string, unknown> | null)?.[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}

export async function handleDiscoveryRequest(request: Request, deps: DiscoveryDeps): Promise<Response> {
  if (!isSameOrigin(request.headers, deps.allowedOrigins)) {
    return json({ error: "forbidden_origin" }, 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "unsupported_media_type" }, 415);
  }

  const ipHash = hashIp(getClientIp(request.headers), deps.ipHashSalt);
  const limit = await deps.rateLimiter.hit(ipHash);
  if (!limit.allowed) {
    return json({ error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfterSeconds) });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(await readLimitedText(request, MAX_BODY_BYTES));
  } catch (error) {
    if (error instanceof BodyTooLargeError) return json({ error: "payload_too_large" }, 413);
    return json({ error: "invalid_request", fields: {} }, 400);
  }

  // Bots that fill the hidden field get a normal looking answer. Nothing is stored.
  if (isHoneypotHit(payload)) {
    return json({ referenceId: toReferenceId(randomUUID()) }, 201);
  }

  const parsed = discoveryRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return json({ error: "invalid_request", fields: toFieldErrors(parsed.error) }, 400);
  }

  const { consent, ...fields } = parsed.data;
  try {
    const stored = await deps.repository.create({
      ...fields,
      consentGivenAt: (deps.now ?? (() => new Date()))(),
      consentTextVersion: CONSENT_TEXT_VERSION,
      ipHash,
    });
    const referenceId = toReferenceId(stored.id);
    await deps.notifier.notify({ referenceId, ...fields }).catch((error: unknown) => {
      console.error("[discovery-request] notifier failed", error instanceof Error ? error.message : "unknown");
    });
    return json({ referenceId }, 201);
  } catch (error) {
    console.error("[discovery-request] store failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "server_error" }, 500);
  }
}
