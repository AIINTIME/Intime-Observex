import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { createFallbackStream } from "@/server/dns-fallback";
import { getEnv } from "@/server/env";

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

export function getDb(): PrismaClient {
  if (!globalForDb.prisma) {
    const { DATABASE_URL, DNS_FALLBACK_SERVERS } = getEnv();
    globalForDb.prisma = new PrismaClient({
      adapter: new PrismaPg({
        connectionString: DATABASE_URL,
        // Only when DNS_FALLBACK_SERVERS is set: retry a failed hostname lookup against those servers.
        ...(DNS_FALLBACK_SERVERS.length > 0 ? { stream: createFallbackStream(DNS_FALLBACK_SERVERS) } : {}),
      }),
    });
  }
  return globalForDb.prisma;
}
