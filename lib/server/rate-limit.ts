import { ApiError } from "./errors";

/**
 * Fixed-window limiter. In-process only: correct for one instance / dev.
 * Production with multiple instances must back this with Redis (Upstash)
 * using the same key scheme; the call sites do not change.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): void {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) prune(now);
    return;
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    throw new ApiError(429, "RATE_LIMITED", "Too many attempts. Wait a bit and try again.");
  }
}

function prune(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function resetRateLimitsForTest(): void {
  buckets.clear();
}
