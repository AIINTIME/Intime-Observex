import { LOCKOUT_MS, MAX_FAILED_LOGINS } from "@/lib/auth-constants";
import { Prisma } from "@/generated/prisma/client";
import type { AuthDeps } from "@/server/auth-handlers";
import type { AuthRepository } from "@/server/auth-core";
import { getDb } from "@/server/db";
import { getEnv } from "@/server/env";
import { MemoryRateLimiter, type RateLimiter } from "@/server/rate-limit";

const userSelect = { id: true, name: true, email: true } as const;

export const prismaAuthRepository: AuthRepository = {
  findUserByEmail(email) {
    return getDb().user.findUnique({
      where: { email },
      select: { ...userSelect, passwordHash: true, failedLogins: true, lockedUntil: true },
    });
  },

  async createUser(input) {
    try {
      return await getDb().user.create({ data: input, select: userSelect });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return null;
      throw error;
    }
  },

  async recordFailedLogin(userId, now) {
    await getDb().$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId }, select: { failedLogins: true, lockedUntil: true } });
      if (!user) return;
      // A finished lockout starts the count again from zero.
      const expired = user.lockedUntil !== null && user.lockedUntil.getTime() <= now.getTime();
      const failedLogins = (expired ? 0 : user.failedLogins) + 1;
      await tx.user.update({
        where: { id: userId },
        data: {
          failedLogins,
          lockedUntil: failedLogins >= MAX_FAILED_LOGINS ? new Date(now.getTime() + LOCKOUT_MS) : expired ? null : user.lockedUntil,
        },
      });
    });
  },

  async recordSuccessfulLogin(userId, now) {
    await getDb().user.update({ where: { id: userId }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: now } });
  },

  async createSession(input) {
    await getDb().session.create({ data: input });
  },

  async findSession(tokenHash) {
    return getDb().session.findUnique({
      where: { tokenHash },
      select: { tokenHash: true, expiresAt: true, lastSeenAt: true, closingAt: true, user: { select: userSelect } },
    });
  },

  async touchSession(tokenHash, now) {
    await getDb().session.updateMany({ where: { tokenHash }, data: { lastSeenAt: now, closingAt: null } });
  },

  async markSessionClosing(tokenHash, closeAt) {
    await getDb().session.updateMany({ where: { tokenHash }, data: { closingAt: closeAt } });
  },

  async deleteSession(tokenHash) {
    await getDb().session.deleteMany({ where: { tokenHash } });
  },

  async deleteExpiredSessions(now) {
    await getDb().session.deleteMany({ where: { expiresAt: { lte: now } } });
  },
};

const globalForAuth = globalThis as unknown as { authLimiters?: { login: RateLimiter; signup: RateLimiter } };

/** Wire the real adapters from validated env. */
export function getAuthDeps(): AuthDeps {
  const env = getEnv();
  globalForAuth.authLimiters ??= {
    login: new MemoryRateLimiter(20, 15 * 60 * 1000),
    signup: new MemoryRateLimiter(5, 60 * 60 * 1000),
  };
  return {
    repository: prismaAuthRepository,
    loginLimiter: globalForAuth.authLimiters.login,
    signupLimiter: globalForAuth.authLimiters.signup,
    ipHashSalt: env.IP_HASH_SALT,
    allowedOrigins: [new URL(env.NEXT_PUBLIC_SITE_URL).origin, ...env.ALLOWED_ORIGINS],
    secureCookies: env.NODE_ENV === "production",
  };
}
