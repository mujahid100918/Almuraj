const crypto = require('crypto');
const BLOB = 'https://superjsonblob.com/api/jsonBlob/c773a9a9-5ad0-4505-a065-03cdbd474566';
const hits = new Map(); // per-instance rate limit
const clean = (v, n) => String(v == null ? '' : v).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    // Honeypot + too-fast submit: pretend success, store nothing
    if (body._honey || (body.elapsed != null && +body.elapsed < 2000)) return res.status(200).json({ ok: true });
    const name = clean(body.name, 60), area = clean(body.area, 40),
      product = clean(body.product, 60), comment = clean(body.comment, 600);
    const rating = Math.round(+body.rating);
    if (name.length < 2 || comment.length < 3 || !(rating >= 1 && rating <= 5) || !product)
      return res.status(400).json({ error: 'নাম, পণ্য, রেটিং আর মতামত ঠিকমতো লিখুন।' });
    if ((comment.match(/https?:\/\//gi) || []).length > 1)
      return res.status(400).json({ error: 'মতামতে লিংক দেওয়া যাবে না।' });
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
    const ipHash = crypto.createHash('sha256').update('almuraj-rl:' + ip).digest('hex').slice(0, 16);
    const now = Date.now();
    const arr = (hits.get(ipHash) || []).filter(t => now - t < 10 * 60 * 1000);
    if (arr.length >= 3) return res.status(429).json({ error: 'অনেক রিভিউ দেওয়া হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।' });
    arr.push(now); hits.set(ipHash, arr);

    const r = await fetch(BLOB);
    if (!r.ok) return res.status(502).json({ error: 'store' });
    const data = await r.json();
    const products = Array.isArray(data.products) ? data.products : [];
    if (products.length && !products.some(p => p.name === product))
      return res.status(400).json({ error: 'পণ্য বেছে নিন।' });
    data._meta = data._meta || {}; data._meta.rl = data._meta.rl || {};
    const rl = (data._meta.rl[ipHash] || []).filter(t => now - t < 10 * 60 * 1000);
    if (rl.length >= 3) return res.status(429).json({ error: 'অনেক রিভিউ দেওয়া হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।' });
    data.reviews = Array.isArray(data.reviews) ? data.reviews : [];
    if (data.reviews.some(x => x.name === name && x.comment === comment))
      return res.status(409).json({ error: 'এই রিভিউটি ইতিমধ্যে দেওয়া হয়েছে।' });
    const review = { id: 'r' + now.toString(36) + crypto.randomBytes(3).toString('hex'),
      name, area, product, rating, comment, date: new Date().toISOString().slice(0, 10) };
    data.reviews.unshift(review);
    data.reviews = data.reviews.slice(0, 500);
    rl.push(now); data._meta.rl[ipHash] = rl;
    // prune old rate-limit entries
    for (const k of Object.keys(data._meta.rl)) {
      data._meta.rl[k] = data._meta.rl[k].filter(t => now - t < 10 * 60 * 1000);
      if (!data._meta.rl[k].length) delete data._meta.rl[k];
    }
    const put = await fetch(BLOB, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!put.ok) return res.status(502).json({ error: 'store' });
    return res.status(200).json({ ok: true, review });
  } catch (e) { return res.status(500).json({ error: 'server' }); }
};
