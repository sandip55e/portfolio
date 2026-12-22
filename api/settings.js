const { sb } = require('./_supabase');

// GET /api/settings -> { whatsapp: "919876543210" | "" }  (only the public WhatsApp number is exposed)
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const rows = await sb('settings?select=value&key=eq.whatsapp_number');
    const digits = String((rows && rows[0] && rows[0].value) || '').replace(/\D/g, '');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ whatsapp: digits.length >= 8 ? digits : '' });
  } catch (err) {
    console.error(err);
    return res.status(200).json({ whatsapp: '' });
  }
};
