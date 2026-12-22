const { sb } = require('./_supabase');

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const hits = new Map(); // light per-instance rate limit; Supabase check below is the reliable one

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();

  // Honeypot: bots fill hidden fields. Pretend success.
  if (body.website) return res.status(200).json({ ok: true });

  if (!name || name.length > 100) return res.status(400).json({ error: 'Enter your name.', field: 'name' });
  if (!EMAIL_RE.test(email) || email.length > 200) return res.status(400).json({ error: 'Enter a valid email.', field: 'email' });
  if (!message || message.length > 5000) return res.status(400).json({ error: 'Enter a message under 5000 characters.', field: 'message' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many messages. Try again in a few minutes.' });
  hits.set(ip, [...recent, now]);

  try {
    await sb('messages', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ name, email, message })
    });
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not send your message. Please email me directly.' });
  }
};

function safeParse(s) { try { return JSON.parse(s); } catch { return {}; } }
