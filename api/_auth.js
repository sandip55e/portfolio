// Admin session: a signed, HttpOnly cookie. Credentials come only from environment variables.
const crypto = require('crypto');

const COOKIE = 'admin_session';
const MAX_AGE = 8 * 60 * 60; // seconds

const configured = () => Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);

// Changing the username or password signs out every existing session.
const secret = () => crypto.createHash('sha256')
  .update([process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD, process.env.SUPABASE_SERVICE_ROLE_KEY].join('\n'))
  .digest();

const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url');

// Constant-time string comparison.
function same(a, b) {
  const h = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}

function checkCredentials(username, password) {
  if (!configured()) return false;
  const u = same(username, process.env.ADMIN_USERNAME);
  const p = same(password, process.env.ADMIN_PASSWORD);
  return u && p;
}

const cookie = (value, age) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;

function startSession(res) {
  const expires = String(Date.now() + MAX_AGE * 1000);
  res.setHeader('Set-Cookie', cookie(`${expires}.${sign(expires)}`, MAX_AGE));
}

const endSession = (res) => res.setHeader('Set-Cookie', cookie('', 0));

function isAdmin(req) {
  if (!configured()) return false;
  const found = String(req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`));
  if (!found) return false;
  const [expires, signature] = found.slice(COOKIE.length + 1).split('.');
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
}

// Returns true if allowed. Writes must be JSON, which blocks cross-site form posts.
function requireAdmin(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAdmin(req)) { res.status(401).json({ error: 'Please sign in again.' }); return false; }
  if (req.method !== 'GET' && !String(req.headers['content-type'] || '').includes('application/json')) {
    res.status(415).json({ error: 'JSON only' });
    return false;
  }
  return true;
}

const readBody = (req) => {
  if (typeof req.body !== 'string') return req.body || {};
  try { return JSON.parse(req.body); } catch { return {}; }
};

module.exports = { configured, checkCredentials, startSession, endSession, isAdmin, requireAdmin, readBody };
