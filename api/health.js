'use strict';
// GET /api/health -> { ok: true, ai: boolean }. Tells the page whether to offer the opt-in AI mode. No secrets, no user data.
module.exports = (req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ ok: true, ai: Boolean(process.env.ANTHROPIC_API_KEY) }));
};
