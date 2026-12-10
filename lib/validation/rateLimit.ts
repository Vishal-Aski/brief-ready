interface BucketEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetAt: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, BucketEntry>();

function getPositiveInt(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Simple, privacy-safe in-memory rate limiter keyed by hashed/transient client identifier.
 * Keeps no persistent logs or client message content.
 */
export function checkRateLimit(clientKey: string): RateLimitResult {
  const limit = getPositiveInt(process.env.BRIEFREADY_RATE_LIMIT_MAX, 20);
  const windowMs = getPositiveInt(
    process.env.BRIEFREADY_RATE_LIMIT_WINDOW_MS,
    60_000
  );
  const now = Date.now();

  // Opportunistic cleanup to keep memory bounded
  if (buckets.size > 500) {
    for (const [key, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }

  const existing = buckets.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    const nextReset = now + windowMs;
    buckets.set(clientKey, { count: 1, resetAt: nextReset });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      limit,
      resetAt: nextReset,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      resetAt: existing.resetAt,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      ),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    limit,
    resetAt: existing.resetAt,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    ),
  };
}

export function extractClientKey(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }
  return 'local-client';
}

export function resetRateLimitBucketsForTest(): void {
  buckets.clear();
}
