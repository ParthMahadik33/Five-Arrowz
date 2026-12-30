/**
 * In-memory sliding-window rate limiter for public stay enquiry submissions.
 * Limits each client IP to 5 submissions per 15 minutes to prevent spam/email abuse.
 */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;

const globalForRateLimit = globalThis as unknown as {
  __fahEnquiryRateLimit?: Map<string, number[]>;
};

const buckets =
  globalForRateLimit.__fahEnquiryRateLimit ?? new Map<string, number[]>();

if (!globalForRateLimit.__fahEnquiryRateLimit) {
  globalForRateLimit.__fahEnquiryRateLimit = buckets;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkEnquiryRateLimit(
  ipKey: string,
  nowMs = Date.now()
): RateLimitDecision {
  const key = ipKey.trim() || "unknown";
  const cutoff = nowMs - WINDOW_MS;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - nowMs) / 1000)
    );
    buckets.set(key, recent);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(nowMs);
  buckets.set(key, recent);

  // Light housekeeping to keep map bounded
  if (buckets.size > 2000) {
    for (const [k, list] of buckets.entries()) {
      const kept = list.filter((ts) => ts > cutoff);
      if (kept.length === 0) buckets.delete(k);
      else buckets.set(k, kept);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - recent.length),
    retryAfterSeconds: 0,
  };
}
