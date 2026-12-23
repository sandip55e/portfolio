// GET  /api/projects         -> published projects (public)
// GET  /api/projects?all=1   -> everything, including hidden (admin)
// POST | PUT | DELETE        -> manage projects (admin)
const { sb, explain } = require('./_supabase');
const { isAdmin, requireAdmin, readBody } = require('./_auth');

const ORDER = 'order=sort_order.asc,created_at.desc';
const text = (v, max) => String(v || '').trim().slice(0, max);

function toRow(body) {
  const row = {
    title: text(body.title, 150),
    type: ['app', 'dashboard', 'ui'].includes(body.type) ? body.type : 'app',
    layout: ['grid', 'chart', 'kit', 'board'].includes(body.layout) ? body.layout : 'grid',
    description: text(body.description, 1000),
    stack: text(body.stack, 300),
    demo_url: text(body.demo_url, 500) || null,
    code_url: text(body.code_url, 500) || null,
    sort_order: Math.max(-1e6, Math.min(1e6, parseInt(body.sort_order, 10) || 0)),
    published: body.published !== false
  };
  // Only sent when used, so databases without the image_url column still work.
  if (body.image_url !== undefined) row.image_url = text(body.image_url, 500) || null;

  if (!row.title || !row.description) return { error: 'Title and description are required.' };
  for (const key of ['demo_url', 'code_url', 'image_url']) {
    if (row[key] && !/^https?:\/\//i.test(row[key])) return { error: 'Links must start with https://' };
  }
  return { row };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const query = req.query || {};
    if (req.method === 'GET' && !query.all) {
      return res.status(200).json((await sb(`projects?select=*&published=eq.true&${ORDER}`)) || []);
    }
    if (!requireAdmin(req, res)) return;

    if (req.method === 'GET') return res.status(200).json((await sb(`projects?select=*&${ORDER}`)) || []);

    const id = parseInt(query.id, 10);
    if (req.method !== 'POST' && !id) return res.status(400).json({ error: 'Missing project id.' });

    if (req.method === 'DELETE') {
      await sb(`projects?id=eq.${id}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'POST' && req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });

    const { row, error } = toRow(readBody(req));
    if (error) return res.status(400).json({ error });
    const rows = await sb(req.method === 'POST' ? 'projects' : `projects?id=eq.${id}`, {
      method: req.method === 'POST' ? 'POST' : 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(row)
    });
    return res.status(200).json((rows && rows[0]) || {});
  } catch (err) {
    console.error(err);
    const missing = String(err.message).includes('image_url');
    return res.status(500).json({ error: missing ? 'Run supabase/admin.sql once to enable project images.' : isAdmin(req) ? explain(err) : 'Database error.' });
  }
};
