// Contact inbox (admin only)
const { sb } = require('./_supabase');
const { requireAdmin, readBody } = require('./_auth');

module.exports = async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    if (req.method === 'GET') return res.status(200).json((await sb('messages?select=*&order=created_at.desc&limit=200')) || []);

    const id = parseInt((req.query || {}).id, 10);
    if (!id) return res.status(400).json({ error: 'Missing message id.' });

    if (req.method === 'DELETE') await sb(`messages?id=eq.${id}`, { method: 'DELETE' });
    else if (req.method === 'PUT') await sb(`messages?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ read: Boolean(readBody(req).read) }) });
    else return res.status(405).json({ error: 'Method not allowed' });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error. Check the Supabase settings.' });
  }
};
