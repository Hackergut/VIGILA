// Minimal in-process fixed-window rate limiter.
//
// NOTE: on serverless this is per-instance only. It is a first line of defence
// against anonymous abuse of /api/scan and /api/lead (recon, DDoS amplification,
// spam). For true cross-instance limits, back this with Vercel KV / Upstash Redis
// (swap the Map for a shared store keyed the same way).
const windows = new Map(); // key -> { count, resetAt }

export function rateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const w = windows.get(key);
  if (!w || now > w.resetAt) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  w.count += 1;
  if (w.count > limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfter: Math.ceil((w.resetAt - now) / 1000),
    };
  }
  return { ok: true, remaining: limit - w.count };
}

// Prevent the Map from growing without bound across many distinct keys.
if (typeof setInterval !== "undefined") {
  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [k, w] of windows) if (now > w.resetAt) windows.delete(k);
  }, 60_000);
  sweep.unref?.();
}
