const crypto = require('crypto');
const BLOB = 'https://superjsonblob.com/api/jsonBlob/c773a9a9-5ad0-4505-a065-03cdbd474566';
const HASH = '01638021072485470e54d30842779fd7d57239cefc38734f4fd09623726f3661';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const r = await fetch(BLOB);
      if (!r.ok) return res.status(502).json({ error: 'store' });
      const d = await r.json(); delete d._meta; delete d.reviews;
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
      delete body.reviews;
      const r = await fetch(BLOB, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) return res.status(502).json({ error: 'store' });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'method' });
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
