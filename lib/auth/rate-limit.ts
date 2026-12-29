/**
 * Server-side sliding-window rate limiter for staff login endpoints.
 *
 * Enforces two independent limits:
 * 1. Per (IP + normalized email): max 5 failed attempts per 15-minute window.
 * 2. Per IP across all emails: max 20 failed attempts per 15-minute window.
 *
 * Note: In multi-instance serverless production deployments, pair or replace
 * this in-memory store with a shared store (e.g., Redis/Upstash or Postgres).
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_ACCOUNT = 5;
const MAX_ATTEMPTS_PER_IP = 20;

interface RateLimitBucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  loginRateLimitStore: Map<string, RateLimitBucket> | undefined;
};

const store: Map<string, RateLimitBucket> =
  globalForRateLimit.loginRateLimitStore ?? new Map<string, RateLimitBucket>();

globalForRateLimit.loginRateLimitStore = store;

function pruneTimestamps(timestamps: number[], now: number): number[] {
  const cutoff = now - WINDOW_MS;
  return timestamps.filter((ts) => ts > cutoff);
}

function pruneStaleBuckets(now: number): void {
  if (store.size < 200) return;
  for (const [key, bucket] of store.entries()) {
    const active = pruneTimestamps(bucket.timestamps, now);
    if (active.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkLoginRateLimit(
  ip: string,
  normalizedEmail: string
): RateLimitCheckResult {
  const now = Date.now();
  pruneStaleBuckets(now);

  const accountKey = `acct:${ip}:${normalizedEmail}`;
  const ipKey = `ip:${ip}`;

  const acctTimestamps = pruneTimestamps(store.get(accountKey)?.timestamps ?? [], now);
  const ipTimestamps = pruneTimestamps(store.get(ipKey)?.timestamps ?? [], now);

  if (acctTimestamps.length >= MAX_ATTEMPTS_PER_ACCOUNT) {
    const oldest = acctTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldest + WINDOW_MS - now);
    return { allowed: false, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
  }

  if (ipTimestamps.length >= MAX_ATTEMPTS_PER_IP) {
    const oldest = ipTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldest + WINDOW_MS - now);
    return { allowed: false, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(
  ip: string,
  normalizedEmail: string
): void {
  const now = Date.now();
  const accountKey = `acct:${ip}:${normalizedEmail}`;
  const ipKey = `ip:${ip}`;

  const acctTimestamps = pruneTimestamps(store.get(accountKey)?.timestamps ?? [], now);
  acctTimestamps.push(now);
  store.set(accountKey, { timestamps: acctTimestamps });

  const ipTimestamps = pruneTimestamps(store.get(ipKey)?.timestamps ?? [], now);
  ipTimestamps.push(now);
  store.set(ipKey, { timestamps: ipTimestamps });
}

export function clearAccountRateLimit(
  ip: string,
  normalizedEmail: string
): void {
  store.delete(`acct:${ip}:${normalizedEmail}`);
}
