const { sb } = require('./_supabase');

// GET /api/projects -> published projects, in display order
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const rows = await sb(
      'projects?select=id,title,type,layout,description,stack,demo_url,code_url&published=eq.true&order=sort_order.asc,created_at.desc'
    );
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json(rows || []);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not load projects' });
  }
};
