'use strict';
// Per-IP counter. Memory is per serverless instance, so on Vercel treat it as a best-effort guard
// and add a WAF rate-limit rule. If UPSTASH_REDIS_REST_URL and _TOKEN are set, a shared counter is used.
// Counters hold only an IP-derived key and a number, never request content.
function createLimiter({ max = 10, windowMs = 600000, now = Date.now, fetchImpl = globalThis.fetch, env = process.env } = {}) {
  const mem = new Map();
  return {
    async hit(ip) {
      const url = env.UPSTASH_REDIS_REST_URL, tok = env.UPSTASH_REDIS_REST_TOKEN;
      if (url && tok) {
        try {
          const key = 'br:rl:' + ip, sec = Math.ceil(windowMs / 1000);
          const r = await fetchImpl(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify([['INCR', key], ['EXPIRE', key, sec, 'NX']]) });
          const j = await r.json();
          const n = Number(j && j[0] && j[0].result);
          if (Number.isFinite(n)) return { ok: n <= max };
        } catch { /* fall through to memory */ }
      }
      const t = now();
      for (const [k, v] of mem) if (v.reset <= t) mem.delete(k);
      const e = mem.get(ip) || { n: 0, reset: t + windowMs };
      e.n++; mem.set(ip, e);
      return { ok: e.n <= max };
    },
  };
}
module.exports = { createLimiter };
