const crypto = require('crypto');
const BLOB = 'https://superjsonblob.com/api/jsonBlob/c773a9a9-5ad0-4505-a065-03cdbd474566';
const HASH = '01638021072485470e54d30842779fd7d57239cefc38734f4fd09623726f3661';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const r = await fetch(BLOB);
      if (!r.ok) return res.status(502).json({ error: 'store' });
      const d = await r.json(); delete d._meta;
      return res.status(200).json(d);
    }
    if (req.method === 'POST') {
      const u = req.headers['x-admin-user'] || '', p = req.headers['x-admin-pass'] || '';
      const hex = crypto.createHash('sha256').update('almuraj-admin-v1:' + u + ':' + p).digest('hex');
      if (hex !== HASH) return res.status(401).json({ error: 'auth' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !body.settings || !Array.isArray(body.products)) return res.status(400).json({ error: 'bad data' });
      const cur = await (await fetch(BLOB)).json().catch(() => ({}));
      body._meta = cur._meta || {};
      // Keep reviews that arrived after admin loaded (not in admin's base list, not removed by admin)
      const baseIds = new Set(body._baseReviewIds || []);
      const mine = Array.isArray(body.reviews) ? body.reviews : [];
      const mineIds = new Set(mine.map(x => x.id).filter(Boolean));
      const fresh = (cur.reviews || []).filter(x => x.id && !baseIds.has(x.id) && !mineIds.has(x.id));
      body.reviews = fresh.concat(mine);
      delete body._baseReviewIds;
      const r = await fetch(BLOB, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) return res.status(502).json({ error: 'store' });
      return res.status(200).json({ ok: true, reviews: body.reviews });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
