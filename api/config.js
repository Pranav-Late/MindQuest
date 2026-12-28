/**
 * Vercel Serverless Function: GET /api/config
 * Returns which AI provider (if any) is active so the client consent text
 * always names the exact provider that actually receives data.
 * Never exposes API keys or secrets.
 */
const { getActiveProvider } = require('./_utils');

module.exports = function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(getActiveProvider(process.env));
};
