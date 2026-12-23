// GET  /api/content -> all site text (public)
// PUT  /api/content -> save it (admin)
const { sb, explain } = require('./_supabase');
const { isAdmin, requireAdmin, readBody } = require('./_auth');
const { DEFAULTS, clean } = require('./_content');

async function load() {
  const rows = await sb('settings?select=key,value&key=in.(site_content,whatsapp_number)');
  const get = (key) => ((rows || []).find((r) => r.key === key) || {}).value;
  const legacyWhatsapp = get('whatsapp_number') || process.env.WHATSAPP_NUMBER || '';
  const saved = get('site_content');
  if (saved) {
    const content = clean(JSON.parse(saved), DEFAULTS);
    // Keep the button working if the number was saved the old way or via env.
    if (!content.contact.whatsapp && legacyWhatsapp) content.contact.whatsapp = clean(legacyWhatsapp, '', 'whatsapp');
    return content;
  }
  // Nothing saved yet: keep the WhatsApp number that was set the old way.
  return clean({ ...DEFAULTS, contact: { ...DEFAULTS.contact, whatsapp: legacyWhatsapp } }, DEFAULTS);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json(await load());
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    if (!requireAdmin(req, res)) return;

    const content = clean(readBody(req), DEFAULTS);
    await sb('settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ key: 'site_content', value: JSON.stringify(content) })
    });
    return res.status(200).json(content);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: isAdmin(req) ? explain(err) : 'Database error.' });
  }
};
