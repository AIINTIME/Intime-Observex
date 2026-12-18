export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

/** Swap the adapter for Redis by implementing this interface. */
export interface RateLimiter {
  hit(key: string): Promise<RateLimitResult>;
}

type Window = { count: number; resetAt: number };

/** Fixed window counter held in process memory. For local use and single instances. */
export class MemoryRateLimiter implements RateLimiter {
  private readonly windows = new Map<string, Window>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  async hit(key: string): Promise<RateLimitResult> {
    const now = this.now();
    this.prune(now);
    const current = this.windows.get(key);
    const window = current && current.resetAt > now ? current : { count: 0, resetAt: now + this.windowMs };
    window.count += 1;
    this.windows.set(key, window);
    return {
      allowed: window.count <= this.max,
      retryAfterSeconds: Math.max(1, Math.ceil((window.resetAt - now) / 1000)),
    };
  }

  private prune(now: number) {
    if (this.windows.size < 1000) return;
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
  }
}
