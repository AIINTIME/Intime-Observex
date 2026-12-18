import { SESSION_IDLE_MS } from "@/lib/auth-constants";
import { hashSessionToken } from "@/server/session-token";

export type SessionUser = { id: string; name: string; email: string };

export type StoredUser = SessionUser & {
  passwordHash: string;
  failedLogins: number;
  lockedUntil: Date | null;
};

export type StoredSession = {
  tokenHash: string;
  expiresAt: Date;
  lastSeenAt: Date;
  closingAt: Date | null;
  user: SessionUser;
};

export type NewSession = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  ipHash: string;
  userAgent: string | null;
};

/** Everything the auth code needs from storage. The Prisma adapter lives in auth-service.ts. */
export interface AuthRepository {
  findUserByEmail(email: string): Promise<StoredUser | null>;
  /** Returns null when the email is already taken. */
  createUser(input: { name: string; email: string; passwordHash: string; signupIpHash: string }): Promise<SessionUser | null>;
  recordFailedLogin(userId: string, now: Date): Promise<void>;
  recordSuccessfulLogin(userId: string, now: Date): Promise<void>;
  createSession(input: NewSession): Promise<void>;
  findSession(tokenHash: string): Promise<StoredSession | null>;
  /** Marks the tab alive again: refreshes lastSeenAt and cancels a pending close. */
  touchSession(tokenHash: string, now: Date): Promise<void>;
  markSessionClosing(tokenHash: string, closeAt: Date): Promise<void>;
  deleteSession(tokenHash: string): Promise<void>;
  deleteExpiredSessions(now: Date): Promise<void>;
}

/** A session is live only while all three clocks agree: absolute age, recent heartbeat, and no expired leave notice. */
export function isSessionLive(session: StoredSession, now: Date): boolean {
  const t = now.getTime();
  if (session.expiresAt.getTime() <= t) return false;
  if (session.lastSeenAt.getTime() + SESSION_IDLE_MS <= t) return false;
  if (session.closingAt && session.closingAt.getTime() <= t) return false;
  return true;
}

export type ResolvedSession = { tokenHash: string; user: SessionUser };

/** Look a cookie token up and enforce every rule. Dead sessions are deleted on sight. */
export async function resolveSession(
  repo: AuthRepository,
  token: string | undefined | null,
  now: Date,
): Promise<ResolvedSession | null> {
  if (!token || token.length > 128) return null;
  const tokenHash = hashSessionToken(token);
  const session = await repo.findSession(tokenHash);
  if (!session) return null;
  if (!isSessionLive(session, now)) {
    await repo.deleteSession(tokenHash).catch(() => {});
    return null;
  }
  return { tokenHash, user: session.user };
}
