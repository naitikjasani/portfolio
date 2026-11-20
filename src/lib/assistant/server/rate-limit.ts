/**
 * A small sliding-window rate limiter, per client IP. It lives in memory, so
 * each serverless instance keeps its own count; that is enough to stop casual
 * abuse of a portfolio assistant. Swap in a shared store (Upstash, Vercel KV)
 * if the limits ever need to hold across instances.
 */

type Window = { hits: number[] };

const windows = new Map<string, Window>();
const LIMITS = [
  { max: 12, ms: 60_000 }, // 12 messages a minute
  { max: 60, ms: 60 * 60_000 }, // 60 an hour
];
const LONGEST = Math.max(...LIMITS.map((l) => l.ms));

export function checkRateLimit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  const w = windows.get(key) ?? { hits: [] };
  w.hits = w.hits.filter((t) => now - t < LONGEST);

  for (const limit of LIMITS) {
    const recent = w.hits.filter((t) => now - t < limit.ms);
    if (recent.length >= limit.max) {
      const retryAfter = Math.ceil((recent[0] + limit.ms - now) / 1000);
      windows.set(key, w);
      return { ok: false, retryAfter };
    }
  }

  w.hits.push(now);
  windows.set(key, w);

  // Keep the map from growing without bound.
  if (windows.size > 5_000) {
    for (const [k, v] of windows) if (!v.hits.some((t) => now - t < LONGEST)) windows.delete(k);
  }
  return { ok: true };
}
