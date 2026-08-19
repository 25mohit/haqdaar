import { describe, it, expect, beforeEach } from "vitest";
import {
  checkRateLimit,
  clientIdFrom,
  RATE_LIMIT,
  __resetRateLimitForTests,
} from "@/lib/rateLimit";

beforeEach(() => __resetRateLimitForTests());

describe("checkRateLimit", () => {
  it("allows up to the cap within one window", () => {
    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) {
      expect(checkRateLimit("a", 1_000).allowed, `request ${i + 1}`).toBe(true);
    }
  });

  it("blocks the request after the cap, with a positive Retry-After", () => {
    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) checkRateLimit("a", 1_000);
    const blocked = checkRateLimit("a", 1_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(RATE_LIMIT.WINDOW_MS / 1000);
  });

  it("lets the same caller through again once the window has passed", () => {
    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) checkRateLimit("a", 1_000);
    expect(checkRateLimit("a", 1_000).allowed).toBe(false);
    expect(checkRateLimit("a", 1_000 + RATE_LIMIT.WINDOW_MS).allowed).toBe(true);
  });

  it("counts each caller separately, so one abuser cannot lock everyone out", () => {
    for (let i = 0; i < RATE_LIMIT.MAX_REQUESTS_PER_WINDOW; i++) checkRateLimit("noisy", 1_000);
    expect(checkRateLimit("noisy", 1_000).allowed).toBe(false);
    expect(checkRateLimit("someone-else", 1_000).allowed).toBe(true);
  });
});

describe("clientIdFrom", () => {
  it("takes the first address from x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.7, 70.41.3.18" });
    expect(clientIdFrom(headers)).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then to a constant", () => {
    expect(clientIdFrom(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(clientIdFrom(new Headers())).toBe("unknown");
  });
});
