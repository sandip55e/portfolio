// Tiny Supabase REST helper (no npm packages needed). Runs on the server only.
// Tolerate common paste mistakes: spaces, quotes, a trailing slash or /rest/v1.
const tidy = (v) => String(v || '').trim().replace(/^["']|["']$/g, '');
const URL_ = tidy(process.env.SUPABASE_URL).replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
const KEY = tidy(process.env.SUPABASE_SERVICE_ROLE_KEY);

async function sb(path, options = {}) {
  if (!URL_ || !KEY) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...options.headers }
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

// A readable cause, shown only to the signed-in admin.
function explain(err) {
  const m = String((err && err.message) || err);
  if (m.includes('Missing SUPABASE')) return 'SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing. Add it in Vercel, then redeploy.';
  if (/PGRST205|42P01|Could not find the table/.test(m)) return 'A database table is missing. Run supabase/fix.sql in the Supabase SQL Editor.';
  if (/42501|row-level security|permission denied/.test(m)) return 'Permission denied. SUPABASE_SERVICE_ROLE_KEY must be the service_role (secret) key, not the anon key.';
  if (/Supabase 401|Invalid API key/.test(m)) return 'Supabase rejected the key. Copy the service_role (secret) key again, then redeploy.';
  if (/fetch failed|Failed to parse URL|Invalid URL|Unexpected token/.test(m)) return 'Cannot reach Supabase. SUPABASE_URL should look like https://abcd.supabase.co, and the project must not be paused.';
  return m.slice(0, 250);
}

module.exports = { sb, explain, URL_, KEY };
