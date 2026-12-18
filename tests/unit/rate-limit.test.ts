import { describe, expect, it } from "vitest";
import { MemoryRateLimiter } from "@/server/rate-limit";

describe("MemoryRateLimiter", () => {
  it("allows requests up to the limit and blocks the next", async () => {
    const limiter = new MemoryRateLimiter(2, 60_000, () => 0);
    expect((await limiter.hit("a")).allowed).toBe(true);
    expect((await limiter.hit("a")).allowed).toBe(true);
    const blocked = await limiter.hit("a");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);
  });

  it("counts each key on its own", async () => {
    const limiter = new MemoryRateLimiter(1, 60_000, () => 0);
    await limiter.hit("a");
    expect((await limiter.hit("b")).allowed).toBe(true);
  });

  it("opens a new window after the old one ends", async () => {
    let now = 0;
    const limiter = new MemoryRateLimiter(1, 1000, () => now);
    await limiter.hit("a");
    expect((await limiter.hit("a")).allowed).toBe(false);
    now = 1001;
    expect((await limiter.hit("a")).allowed).toBe(true);
  });
});
