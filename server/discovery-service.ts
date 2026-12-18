import { getDb } from "@/server/db";
import type { DiscoveryDeps, DiscoveryRepository } from "@/server/discovery-handler";
import { getEnv } from "@/server/env";
import { createNotifier } from "@/server/notifier";
import { MemoryRateLimiter, type RateLimiter } from "@/server/rate-limit";

const prismaRepository: DiscoveryRepository = {
  async create(input) {
    const row = await getDb().discoveryRequest.create({ data: { ...input, message: input.message || null } });
    return { id: row.id };
  },
};

const globalForLimiter = globalThis as unknown as { rateLimiter?: RateLimiter };

/** Wire the real adapters from validated env. */
export function getDiscoveryDeps(): DiscoveryDeps {
  const env = getEnv();
  globalForLimiter.rateLimiter ??= new MemoryRateLimiter(env.RATE_LIMIT_MAX, env.RATE_LIMIT_WINDOW_SECONDS * 1000);
  return {
    repository: prismaRepository,
    notifier: createNotifier(env),
    rateLimiter: globalForLimiter.rateLimiter,
    ipHashSalt: env.IP_HASH_SALT,
    allowedOrigins: [new URL(env.NEXT_PUBLIC_SITE_URL).origin, ...env.ALLOWED_ORIGINS],
  };
}
