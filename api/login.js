const auth = require('./_auth');

const fails = new Map(); // per-instance brute-force limit

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') return res.status(200).json({ signedIn: auth.isAdmin(req) });

  if (req.method === 'DELETE') {
    auth.endSession(res);
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!auth.configured()) return res.status(500).json({ error: 'Set ADMIN_USERNAME and ADMIN_PASSWORD in Vercel, then redeploy.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (fails.get(ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });

  const { username = '', password = '' } = auth.readBody(req);
  if (!auth.checkCredentials(username, password)) {
    fails.set(ip, [...recent, now]);
    await new Promise((r) => setTimeout(r, 600));
    return res.status(401).json({ error: 'Wrong user ID or password.' });
  }
  fails.delete(ip);
  auth.startSession(res);
  return res.status(200).json({ ok: true });
};
