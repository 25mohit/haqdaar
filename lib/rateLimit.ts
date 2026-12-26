/**
 * A per-IP cap on the one endpoint that costs money.
 *
 * `/api/explain` makes one Claude call per scheme on every submission, so an unthrottled public endpoint
 * is a spending hazard before it is a correctness one: roughly 7 paise-equivalent per
 * request in model spend, and nothing to stop a loop.
 *
 * BE HONEST ABOUT WHAT THIS IS. The counter lives in the memory of one serverless
 * instance. Vercel runs many, and recycles them, so a determined attacker spreading
 * requests across instances defeats it. It reliably stops the common case — a single
 * client hammering a warm instance, a runaway script, an accidental retry loop — and it
 * costs nothing to run.
 *
 * The real control is at the platform edge (Vercel's firewall rate limiting, or a shared
 * store such as Vercel KV / Upstash if this ever needs to be exact). This is the floor,
 * not the ceiling, and it is deliberately the cheap half of the job.
 */

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;

/** Kept small so a long-lived instance cannot accumulate unbounded state. */
const MAX_TRACKED_CLIENTS = 5_000;

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  /** Seconds until the caller may try again. Only meaningful when `allowed` is false. */
  retryAfterSeconds: number;
};

/**
 * `now` is a parameter rather than a call to `Date.now()` so this stays testable without
 * faking timers, and so the module has no hidden clock dependency.
 */
export function checkRateLimit(clientId: string, now: number = Date.now()): RateLimitResult {
  const existing = buckets.get(clientId);

  if (!existing || now >= existing.resetAt) {
    if (buckets.size >= MAX_TRACKED_CLIENTS) evictExpired(now);
    buckets.set(clientId, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function evictExpired(now: number): void {
  for (const [id, bucket] of buckets) {
    if (now >= bucket.resetAt) buckets.delete(id);
  }
  // Still full of live buckets: drop the oldest rather than grow without bound. Under that
  // much genuine load the platform-level limiter is what should be doing this work.
  if (buckets.size >= MAX_TRACKED_CLIENTS) {
    const oldest = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
    for (const [id] of oldest.slice(0, Math.ceil(MAX_TRACKED_CLIENTS / 4))) buckets.delete(id);
  }
}

/**
 * The caller's address, from the proxy headers Vercel sets. Never logged and never stored
 * beyond the counter above — it is a bucket key, and it leaves memory when the window
 * expires.
 */
export function clientIdFrom(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}

/** Exported for tests only. */
export const RATE_LIMIT = { WINDOW_MS, MAX_REQUESTS_PER_WINDOW };

export function __resetRateLimitForTests(): void {
  buckets.clear();
}
