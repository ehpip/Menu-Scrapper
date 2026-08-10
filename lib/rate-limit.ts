/**
 * In-memory sliding window rate limiter
 */

interface RateLimitTracker {
  count: number;
  resetTime: number;
}

const trackers = new Map<string, RateLimitTracker>();

export function checkRateLimit(
  identifier: string,
  limit: number = 10,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now();
  let tracker = trackers.get(identifier);

  if (!tracker || now > tracker.resetTime) {
    tracker = {
      count: 1,
      resetTime: now + windowMs,
    };
    trackers.set(identifier, tracker);
    return {
      allowed: true,
      remaining: limit - 1,
      resetMs: windowMs,
    };
  }

  if (tracker.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetMs: tracker.resetTime - now,
    };
  }

  tracker.count += 1;
  return {
    allowed: true,
    remaining: limit - tracker.count,
    resetMs: tracker.resetTime - now,
  };
}
