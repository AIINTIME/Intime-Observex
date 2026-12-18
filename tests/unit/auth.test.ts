import { beforeEach, describe, expect, it, vi } from "vitest";
import { LOCKOUT_MS, MAX_FAILED_LOGINS, SESSION_CLOSE_GRACE_MS, SESSION_COOKIE, SESSION_IDLE_MS, SESSION_MAX_AGE_MS } from "@/lib/auth-constants";
import { loginSchema, signupSchema } from "@/lib/auth-schema";
import { isSessionLive, resolveSession, type AuthRepository, type NewSession, type StoredSession, type StoredUser } from "@/server/auth-core";
import {
  handleHeartbeat, handleLeave, handleLogin, handleLogout, handleSessionStatus, handleSignup, type AuthDeps,
} from "@/server/auth-handlers";
import { readCookie } from "@/server/cookies";
import { hashPassword, verifyPassword } from "@/server/password";
import { MemoryRateLimiter } from "@/server/rate-limit";
import { createSessionToken, hashSessionToken } from "@/server/session-token";

let clock = new Date("2026-12-17T10:00:00Z");
const advance = (ms: number) => {
  clock = new Date(clock.getTime() + ms);
};

/** In-memory stand-in for the Prisma adapter, with the same rules. */
function memoryRepo() {
  const users: (StoredUser & { passwordHash: string })[] = [];
  const sessions: (NewSession & { lastSeenAt: Date; closingAt: Date | null })[] = [];
  const repo: AuthRepository = {
    async findUserByEmail(email) {
      return users.find((u) => u.email === email) ?? null;
    },
    async createUser(input) {
      if (users.some((u) => u.email === input.email)) return null;
      const user = { id: `user-${users.length + 1}`, name: input.name, email: input.email, passwordHash: input.passwordHash, failedLogins: 0, lockedUntil: null };
      users.push(user);
      return { id: user.id, name: user.name, email: user.email };
    },
    async recordFailedLogin(userId, now) {
      const user = users.find((u) => u.id === userId)!;
      const expired = user.lockedUntil !== null && user.lockedUntil <= now;
      user.failedLogins = (expired ? 0 : user.failedLogins) + 1;
      if (user.failedLogins >= MAX_FAILED_LOGINS) user.lockedUntil = new Date(now.getTime() + LOCKOUT_MS);
    },
    async recordSuccessfulLogin(userId) {
      const user = users.find((u) => u.id === userId)!;
      user.failedLogins = 0;
      user.lockedUntil = null;
    },
    async createSession(input) {
      sessions.push({ ...input, lastSeenAt: clock, closingAt: null });
    },
    async findSession(tokenHash) {
      const s = sessions.find((x) => x.tokenHash === tokenHash);
      const user = s && users.find((u) => u.id === s.userId);
      if (!s || !user) return null;
      return { tokenHash, expiresAt: s.expiresAt, lastSeenAt: s.lastSeenAt, closingAt: s.closingAt, user: { id: user.id, name: user.name, email: user.email } } satisfies StoredSession;
    },
    async touchSession(tokenHash, now) {
      const s = sessions.find((x) => x.tokenHash === tokenHash);
      if (s) Object.assign(s, { lastSeenAt: now, closingAt: null });
    },
    async markSessionClosing(tokenHash, closeAt) {
      const s = sessions.find((x) => x.tokenHash === tokenHash);
      if (s) s.closingAt = closeAt;
    },
    async deleteSession(tokenHash) {
      const i = sessions.findIndex((x) => x.tokenHash === tokenHash);
      if (i >= 0) sessions.splice(i, 1);
    },
    async deleteExpiredSessions(now) {
      for (let i = sessions.length - 1; i >= 0; i--) if (sessions[i]!.expiresAt <= now) sessions.splice(i, 1);
    },
  };
  return { repo, users, sessions };
}

function setup() {
  const store = memoryRepo();
  const deps: AuthDeps = {
    repository: store.repo,
    loginLimiter: new MemoryRateLimiter(50, 60_000),
    signupLimiter: new MemoryRateLimiter(50, 60_000),
    ipHashSalt: "a-long-enough-salt-value",
    allowedOrigins: [],
    secureCookies: true,
    now: () => clock,
  };
  return { ...store, deps };
}

const HEADERS = { origin: "http://localhost:3000", host: "localhost:3000", "x-forwarded-for": "203.0.113.9" };

function post(path: string, body?: unknown, headers: Record<string, string> = {}) {
  return new Request(`http://localhost:3000${path}`, {
    method: "POST",
    headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...HEADERS, ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const cookieOf = (response: Response) => /^([^=]+)=([^;]*)/.exec(response.headers.get("set-cookie") ?? "")?.[2] ?? "";
const withCookie = (token: string) => ({ cookie: `${SESSION_COOKIE}=${token}` });
const account = { name: "Asha Rao", email: "Asha.Rao@Example.com", password: "correct horse 42" };

describe("password hashing", () => {
  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("s3cret-pass-word");
    expect(hash).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(await verifyPassword("s3cret-pass-word", hash)).toBe(true);
    expect(await verifyPassword("s3cret-pass-wor", hash)).toBe(false);
  });
  it("salts every hash and rejects malformed stored values", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
    expect(await verifyPassword("x", "plaintext")).toBe(false);
    expect(await verifyPassword("x", "scrypt$1$1$1$AA$AA")).toBe(false);
  });
});

describe("session tokens", () => {
  it("are random, long, and stored only as a hash", () => {
    const a = createSessionToken();
    expect(a).not.toBe(createSessionToken());
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(hashSessionToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashSessionToken(a)).not.toContain(a);
  });
});

describe("schemas", () => {
  it("normalises the email and enforces the password rules on signup only", () => {
    expect(signupSchema.parse(account).email).toBe("asha.rao@example.com");
    expect(signupSchema.safeParse({ ...account, password: "short1" }).success).toBe(false);
    expect(signupSchema.safeParse({ ...account, password: "onlyletterslong" }).success).toBe(false);
    expect(signupSchema.safeParse({ ...account, password: "1234567890123" }).success).toBe(false);
    expect(signupSchema.safeParse({ ...account, password: "asha.rao-2026-x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: account.email, password: "x" }).success).toBe(true);
  });
});

describe("cookies", () => {
  it("reads one cookie out of many", () => {
    const h = new Headers({ cookie: "a=1; obx_session=tok; b=2" });
    expect(readCookie(h, "obx_session")).toBe("tok");
    expect(readCookie(h, "missing")).toBeUndefined();
  });
});

describe("auth handlers", () => {
  beforeEach(() => {
    clock = new Date("2026-12-17T10:00:00Z");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("signs up, stores a hash (never the password) and sets a locked-down session cookie", async () => {
    const { deps, users, sessions } = setup();
    const response = await handleSignup(post("/api/auth/signup", account), deps);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ user: { name: "Asha Rao", email: "asha.rao@example.com" } });
    expect(users[0]!.passwordHash).toMatch(/^scrypt\$/);
    expect(JSON.stringify(users)).not.toContain(account.password);
    const setCookie = response.headers.get("set-cookie")!;
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Strict");
    expect(setCookie).toContain("Secure");
    expect(setCookie).not.toMatch(/Max-Age|Expires/i);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(sessions[0]!.tokenHash).toBe(hashSessionToken(cookieOf(response)));
    expect(sessions[0]!.expiresAt.getTime()).toBe(clock.getTime() + SESSION_MAX_AGE_MS);
  });

  it("rejects a duplicate email, weak passwords, wrong content type and foreign origins", async () => {
    const { deps } = setup();
    await handleSignup(post("/api/auth/signup", account), deps);
    expect((await handleSignup(post("/api/auth/signup", { ...account, email: "ASHA.RAO@example.com" }), deps)).status).toBe(409);
    const weak = await handleSignup(post("/api/auth/signup", { ...account, email: "b@example.com", password: "weak" }), deps);
    expect(weak.status).toBe(400);
    expect((await weak.json()).fields).toHaveProperty("password");
    expect((await handleSignup(post("/api/auth/signup", account, { "content-type": "text/plain" }), deps)).status).toBe(415);
    expect((await handleSignup(post("/api/auth/signup", account, { origin: "https://evil.example" }), deps)).status).toBe(403);
    expect((await handleSignup(post("/api/auth/signup", account, { "sec-fetch-site": "cross-site" }), deps)).status).toBe(403);
  });

  it("logs in with the right password and gives a new token each time", async () => {
    const { deps } = setup();
    await handleSignup(post("/api/auth/signup", account), deps);
    const a = await handleLogin(post("/api/auth/login", { email: " ASHA.RAO@example.com", password: account.password }), deps);
    const b = await handleLogin(post("/api/auth/login", { email: account.email, password: account.password }), deps);
    expect(a.status).toBe(200);
    expect(cookieOf(a)).not.toBe(cookieOf(b));
  });

  it("gives the same answer for an unknown email and a wrong password", async () => {
    const { deps } = setup();
    await handleSignup(post("/api/auth/signup", account), deps);
    const wrong = await handleLogin(post("/api/auth/login", { email: account.email, password: "wrong-password-1" }), deps);
    const unknown = await handleLogin(post("/api/auth/login", { email: "nobody@example.com", password: "wrong-password-1" }), deps);
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect(wrong.headers.get("set-cookie")).toBeNull();
  });

  it("locks the account after repeated failures, even for the right password, then unlocks", async () => {
    const { deps } = setup();
    await handleSignup(post("/api/auth/signup", account), deps);
    const bad = () => handleLogin(post("/api/auth/login", { email: account.email, password: "wrong-password-1" }), deps);
    for (let i = 0; i < MAX_FAILED_LOGINS; i++) expect((await bad()).status).toBe(401);
    const locked = await handleLogin(post("/api/auth/login", { email: account.email, password: account.password }), deps);
    expect(locked.status).toBe(429);
    expect(Number(locked.headers.get("retry-after"))).toBeGreaterThan(0);
    advance(LOCKOUT_MS + 1000);
    expect((await handleLogin(post("/api/auth/login", { email: account.email, password: account.password }), deps)).status).toBe(200);
  });

  it("rate limits per IP", async () => {
    const { deps } = setup();
    deps.loginLimiter = new MemoryRateLimiter(2, 60_000);
    const attempt = () => handleLogin(post("/api/auth/login", { email: "x@example.com", password: "y" }), deps);
    await attempt();
    await attempt();
    expect((await attempt()).status).toBe(429);
  });

  it("reports the session, and nothing for a missing, forged or hashed token", async () => {
    const { deps } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    const get = (headers: Record<string, string>) => handleSessionStatus(new Request("http://localhost:3000/api/auth/session", { headers }), deps);
    expect((await (await get(withCookie(token))).json()).authenticated).toBe(true);
    expect((await (await get({})).json()).authenticated).toBe(false);
    expect((await (await get(withCookie("forged"))).json()).authenticated).toBe(false);
    expect((await (await get(withCookie(hashSessionToken(token)))).json()).authenticated).toBe(false);
  });

  it("logout deletes the session, clears the cookie, and the old cookie is dead afterwards", async () => {
    const { deps, sessions } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    const out = await handleLogout(post("/api/auth/logout", undefined, withCookie(token)), deps);
    expect(out.status).toBe(200);
    expect(out.headers.get("set-cookie")).toMatch(/Max-Age=0/);
    expect(out.headers.get("clear-site-data")).toBe('"cache"');
    expect(sessions).toHaveLength(0);
    expect(await resolveSession(deps.repository, token, clock)).toBeNull();
    const beat = await handleHeartbeat(post("/api/auth/session", undefined, withCookie(token)), deps);
    expect(beat.status).toBe(401);
  });

  it("logout refuses cross-site requests", async () => {
    const { deps, sessions } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    const out = await handleLogout(post("/api/auth/logout", undefined, { ...withCookie(token), origin: "https://evil.example" }), deps);
    expect(out.status).toBe(403);
    expect(sessions).toHaveLength(1);
  });

  it("ends an idle session and keeps a pinged one alive", async () => {
    const { deps } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    advance(SESSION_IDLE_MS - 1000);
    expect((await handleHeartbeat(post("/api/auth/session", undefined, withCookie(token)), deps)).status).toBe(200);
    advance(SESSION_IDLE_MS - 1000);
    expect(await resolveSession(deps.repository, token, clock)).not.toBeNull();
    advance(SESSION_IDLE_MS + 1000);
    expect(await resolveSession(deps.repository, token, clock)).toBeNull();
  });

  it("never outlives the absolute limit, even with heartbeats", async () => {
    const { deps } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    for (let t = 0; t < SESSION_MAX_AGE_MS; t += SESSION_IDLE_MS / 2) {
      advance(SESSION_IDLE_MS / 2);
      await handleHeartbeat(post("/api/auth/session", undefined, withCookie(token)), deps);
    }
    advance(1000);
    expect(await resolveSession(deps.repository, token, clock)).toBeNull();
  });

  it("closing a tab ends the session after the grace period, but a quick reload claims it back", async () => {
    const { deps } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));

    // Reload: leave, then the new page pings within the grace period.
    expect((await handleLeave(post("/api/auth/leave", undefined, withCookie(token)), deps)).status).toBe(204);
    advance(SESSION_CLOSE_GRACE_MS - 5000);
    expect((await handleHeartbeat(post("/api/auth/session", undefined, withCookie(token)), deps)).status).toBe(200);
    advance(SESSION_CLOSE_GRACE_MS * 2);
    expect(await resolveSession(deps.repository, token, clock)).not.toBeNull();

    // Real close: leave, nothing comes back.
    await handleLeave(post("/api/auth/leave", undefined, withCookie(token)), deps);
    advance(SESSION_CLOSE_GRACE_MS + 1000);
    expect(await resolveSession(deps.repository, token, clock)).toBeNull();
    expect((await handleHeartbeat(post("/api/auth/session", undefined, withCookie(token)), deps)).status).toBe(401);
  });

  it("deletes dead sessions when it finds them", async () => {
    const { deps, sessions } = setup();
    const token = cookieOf(await handleSignup(post("/api/auth/signup", account), deps));
    advance(SESSION_IDLE_MS + 1000);
    await resolveSession(deps.repository, token, clock);
    expect(sessions).toHaveLength(0);
  });

  it("isSessionLive checks all three clocks", () => {
    const base = { tokenHash: "x", expiresAt: new Date(clock.getTime() + 10_000), lastSeenAt: clock, closingAt: null, user: { id: "1", name: "n", email: "e" } };
    expect(isSessionLive(base, clock)).toBe(true);
    expect(isSessionLive({ ...base, expiresAt: clock }, clock)).toBe(false);
    expect(isSessionLive({ ...base, lastSeenAt: new Date(clock.getTime() - SESSION_IDLE_MS) }, clock)).toBe(false);
    expect(isSessionLive({ ...base, closingAt: clock }, clock)).toBe(false);
  });
});
