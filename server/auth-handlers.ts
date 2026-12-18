import { SESSION_CLOSE_GRACE_MS, SESSION_COOKIE, SESSION_MAX_AGE_MS } from "@/lib/auth-constants";
import { loginSchema, signupSchema, toAuthFieldErrors } from "@/lib/auth-schema";
import { resolveSession, type AuthRepository, type SessionUser } from "@/server/auth-core";
import { clearedSessionCookie, readCookie, sessionCookie } from "@/server/cookies";
import { getClientIp, hashIp } from "@/server/ip";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/server/password";
import type { RateLimiter } from "@/server/rate-limit";
import { BodyTooLargeError, isSameOrigin, readLimitedText } from "@/server/request-guard";
import { createSessionToken, hashSessionToken } from "@/server/session-token";

export const AUTH_MAX_BODY_BYTES = 4 * 1024;

export type AuthDeps = {
  repository: AuthRepository;
  loginLimiter: RateLimiter;
  signupLimiter: RateLimiter;
  ipHashSalt: string;
  allowedOrigins: string[];
  /** Adds the Secure flag to the session cookie. On in production. */
  secureCookies: boolean;
  now?: () => Date;
};

type Extra = { headers?: Record<string, string>; cookies?: string[] };

function json(body: unknown, status: number, extra: Extra = {}) {
  const headers = new Headers({ "Cache-Control": "no-store", ...extra.headers });
  for (const cookie of extra.cookies ?? []) headers.append("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}

const clock = (deps: AuthDeps) => (deps.now ?? (() => new Date()))();
const publicUser = (user: SessionUser) => ({ name: user.name, email: user.email });

/** Checks shared by every state changing endpoint. Returns an error response, or null to carry on. */
function guard(request: Request, deps: AuthDeps, needsJson: boolean): Response | null {
  if (!isSameOrigin(request.headers, deps.allowedOrigins)) return json({ error: "forbidden_origin" }, 403);
  if (needsJson && !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "unsupported_media_type" }, 415);
  }
  return null;
}

async function readJson(request: Request): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  try {
    return { ok: true, value: JSON.parse(await readLimitedText(request, AUTH_MAX_BODY_BYTES)) };
  } catch (error) {
    if (error instanceof BodyTooLargeError) return { ok: false, response: json({ error: "payload_too_large" }, 413) };
    return { ok: false, response: json({ error: "invalid_request", fields: {} }, 400) };
  }
}

/** Create the session row and the cookie for a user who just proved who they are. */
async function startSession(request: Request, deps: AuthDeps, userId: string, ipHash: string, now: Date) {
  const token = createSessionToken();
  await deps.repository.deleteExpiredSessions(now);
  await deps.repository.createSession({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(now.getTime() + SESSION_MAX_AGE_MS),
    ipHash,
    userAgent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
  return sessionCookie(token, deps.secureCookies);
}

export async function handleSignup(request: Request, deps: AuthDeps): Promise<Response> {
  const blocked = guard(request, deps, true);
  if (blocked) return blocked;

  const ipHash = hashIp(getClientIp(request.headers), deps.ipHashSalt);
  const limit = await deps.signupLimiter.hit(ipHash);
  if (!limit.allowed) return json({ error: "rate_limited" }, 429, { headers: { "Retry-After": String(limit.retryAfterSeconds) } });

  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = signupSchema.safeParse(body.value);
  if (!parsed.success) return json({ error: "invalid_request", fields: toAuthFieldErrors(parsed.error) }, 400);

  try {
    const now = clock(deps);
    const user = await deps.repository.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      signupIpHash: ipHash,
    });
    if (!user) return json({ error: "email_taken" }, 409);
    const cookie = await startSession(request, deps, user.id, ipHash, now);
    return json({ user: publicUser(user) }, 201, { cookies: [cookie] });
  } catch (error) {
    console.error("[auth] signup failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "server_error" }, 500);
  }
}

export async function handleLogin(request: Request, deps: AuthDeps): Promise<Response> {
  const blocked = guard(request, deps, true);
  if (blocked) return blocked;

  const ipHash = hashIp(getClientIp(request.headers), deps.ipHashSalt);
  const limit = await deps.loginLimiter.hit(ipHash);
  if (!limit.allowed) return json({ error: "rate_limited" }, 429, { headers: { "Retry-After": String(limit.retryAfterSeconds) } });

  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = loginSchema.safeParse(body.value);
  if (!parsed.success) return json({ error: "invalid_request", fields: toAuthFieldErrors(parsed.error) }, 400);

  try {
    const now = clock(deps);
    const { email, password } = parsed.data;
    const user = await deps.repository.findUserByEmail(email);

    if (!user) {
      await burnPasswordCheck(password);
      return json({ error: "invalid_credentials" }, 401);
    }
    if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      await burnPasswordCheck(password);
      const retry = Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 1000);
      return json({ error: "locked" }, 429, { headers: { "Retry-After": String(retry) } });
    }
    if (!(await verifyPassword(password, user.passwordHash))) {
      await deps.repository.recordFailedLogin(user.id, now);
      return json({ error: "invalid_credentials" }, 401);
    }

    await deps.repository.recordSuccessfulLogin(user.id, now);
    const cookie = await startSession(request, deps, user.id, ipHash, now);
    return json({ user: publicUser(user) }, 200, { cookies: [cookie] });
  } catch (error) {
    console.error("[auth] login failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "server_error" }, 500);
  }
}

export async function handleLogout(request: Request, deps: AuthDeps): Promise<Response> {
  const blocked = guard(request, deps, false);
  if (blocked) return blocked;
  const token = readCookie(request.headers, SESSION_COOKIE);
  try {
    if (token) await deps.repository.deleteSession(hashSessionToken(token));
  } catch (error) {
    console.error("[auth] logout failed", error instanceof Error ? error.message : "unknown");
    return json({ error: "server_error" }, 500, { cookies: [clearedSessionCookie(deps.secureCookies)] });
  }
  // Clear-Site-Data also empties the browser cache for this site, so Back cannot show a stored dashboard.
  return json({ ok: true }, 200, {
    cookies: [clearedSessionCookie(deps.secureCookies)],
    headers: { "Clear-Site-Data": '"cache"' },
  });
}

/** Who is signed in. Read only: it does not keep the session alive. */
export async function handleSessionStatus(request: Request, deps: AuthDeps): Promise<Response> {
  const token = readCookie(request.headers, SESSION_COOKIE);
  try {
    const session = await resolveSession(deps.repository, token, clock(deps));
    if (session) return json({ authenticated: true, user: publicUser(session.user) }, 200);
  } catch {
    return json({ error: "server_error" }, 500);
  }
  return json({ authenticated: false }, 200, { cookies: token ? [clearedSessionCookie(deps.secureCookies)] : [] });
}

/** Tab heartbeat. Keeps the session alive and cancels any pending leave. */
export async function handleHeartbeat(request: Request, deps: AuthDeps): Promise<Response> {
  const blocked = guard(request, deps, false);
  if (blocked) return blocked;
  const token = readCookie(request.headers, SESSION_COOKIE);
  try {
    const now = clock(deps);
    const session = await resolveSession(deps.repository, token, now);
    if (session) {
      await deps.repository.touchSession(session.tokenHash, now);
      return json({ authenticated: true, user: publicUser(session.user) }, 200);
    }
  } catch {
    return json({ error: "server_error" }, 500);
  }
  return json({ authenticated: false }, 401, { cookies: token ? [clearedSessionCookie(deps.secureCookies)] : [] });
}

/** Sent as the tab unloads. The session ends in a few seconds unless the next page load claims it back. */
export async function handleLeave(request: Request, deps: AuthDeps): Promise<Response> {
  const blocked = guard(request, deps, false);
  if (blocked) return blocked;
  const token = readCookie(request.headers, SESSION_COOKIE);
  if (token) {
    try {
      await deps.repository.markSessionClosing(hashSessionToken(token), new Date(clock(deps).getTime() + SESSION_CLOSE_GRACE_MS));
    } catch {
      /* The idle timeout is the backstop. */
    }
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

