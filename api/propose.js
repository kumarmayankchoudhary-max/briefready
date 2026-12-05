'use strict';
// POST /api/propose  { text: string, acknowledged?: boolean }
// Stateless. Returns quoted candidate points; the browser verifies them again before showing anything.
const { propose, MAX_CHARS, SENSITIVE } = require('../lib/propose');
const { createLimiter } = require('../lib/ratelimit');

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
const clientIp = (req) => String((req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown')).split(',')[0].trim();

function makeHandler({ fetchImpl = globalThis.fetch, env = process.env, limiter } = {}) {
  const lim = limiter || createLimiter({ max: Number(env.AI_RATE_LIMIT) || 10, windowMs: (Number(env.AI_RATE_WINDOW_SEC) || 600) * 1000, fetchImpl, env });
  return async function handler(req, res) {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { error: 'method_not_allowed' }); }
    const key = env.ANTHROPIC_API_KEY;
    if (!key) return send(res, 503, { error: 'ai_unconfigured', fallback: true });
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
    const text = body && typeof body.text === 'string' ? body.text : '';
    if (!text.trim()) return send(res, 400, { error: 'empty' });
    if (text.length > MAX_CHARS) return send(res, 400, { error: 'too_long', max: MAX_CHARS });
    if (SENSITIVE.test(text) && body.acknowledged !== true) return send(res, 422, { error: 'sensitive_data' });
    if (!(await lim.hit(clientIp(req))).ok) return send(res, 429, { error: 'rate_limited', fallback: true });
    try {
      const out = await propose(text, { fetchImpl, key, model: env.ANTHROPIC_MODEL || 'claude-haiku-5-5', timeoutMs: Number(env.AI_TIMEOUT_MS) || 10000 });
      return send(res, 200, { points: out.points, dropped: out.dropped, invalid: out.invalid, model: env.ANTHROPIC_MODEL || 'claude-haiku-5-5' });
    } catch (e) {
      // Only a short reason code is logged: never the request text or the model output.
      const reason = e.timeout ? 'timeout' : e.name === 'SchemaError' ? 'bad_output' : e.modelError ? 'invalid_model' : 'provider_error';
      console.error('propose failed:', reason, e.status || '');
      return send(res, e.timeout ? 504 : 502, { error: reason, fallback: true });
    }
  };
}
module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
