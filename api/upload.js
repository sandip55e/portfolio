// POST { data: base64 } -> { url }. Stores an image in a public Supabase Storage bucket (admin only).
const crypto = require('crypto');
const { requireAdmin, readBody } = require('./_auth');

const BUCKET = 'site-assets';
const MAX = 2 * 1024 * 1024;

// Detect the type from the file's own bytes, not from what the browser claims.
function detect(b) {
  if (b.subarray(0, 4).toString('hex') === '89504e47') return ['png', 'image/png'];
  if (b.subarray(0, 3).toString('hex') === 'ffd8ff') return ['jpg', 'image/jpeg'];
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return ['webp', 'image/webp'];
  if (b.subarray(0, 4).toString() === 'GIF8') return ['gif', 'image/gif'];
  return null;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!requireAdmin(req, res)) return;

  const file = Buffer.from(String(readBody(req).data || ''), 'base64');
  const type = detect(file);
  if (!type) return res.status(400).json({ error: 'Use a PNG, JPG, WebP or GIF image.' });
  if (file.length > MAX) return res.status(400).json({ error: 'Image must be under 2 MB.' });

  const base = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${type[0]}`;
  const put = () => fetch(`${base}/storage/v1/object/${BUCKET}/${name}`, {
    method: 'POST', headers: { ...headers, 'Content-Type': type[1] }, body: file
  });

  try {
    let result = await put();
    if (!result.ok) {
      // First upload: create the bucket, then retry.
      await fetch(`${base}/storage/v1/bucket`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true })
      });
      result = await put();
    }
    if (!result.ok) throw new Error(`Storage ${result.status}: ${await result.text()}`);
    return res.status(200).json({ url: `${base}/storage/v1/object/public/${BUCKET}/${name}` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Upload failed. Check Supabase Storage.' });
  }
};
