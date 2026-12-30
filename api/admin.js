// POST /api/admin {password, action: 'get' | 'save' | 'icons', settings | icons}: used by /admin.html.
import { createHash, timingSafeEqual } from 'node:crypto';
import { redis, redisReady, readSettings, cleanSettings, ICON_SIZES, clientIp } from './_lib/util.js';

const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return res.status(503).json({ error: 'Add an ADMIN_PASSWORD environment variable in Vercel, then redeploy.' });
  res.setHeader('Cache-Control', 'no-store');
  // Guessing protection: 10 wrong passwords from one connection locks it out for 15 minutes.
  const failKey = `rl:adminfail:${clientIp(req)}`;
  if (redisReady() && Number(await redis('GET', failKey).catch(() => 0)) >= 10) return res.status(429).json({ error: 'Too many wrong passwords. Wait 15 minutes.' });
  if (!same(req.body?.password || '', pass)) {
    if (redisReady()) { try { const n = await redis('INCR', failKey); if (n === 1) await redis('EXPIRE', failKey, 900); } catch {} }
    await new Promise((r) => setTimeout(r, 600)); return res.status(401).json({ error: 'Wrong password.' });
  }
  if (!redisReady()) return res.status(503).json({ error: 'Connect Upstash Redis to this project in Vercel (Storage tab), then redeploy.' });

  if (req.body.action === 'icons') {
    // Logo PNGs drawn in the admin's browser: {'32': base64, '180': …, '192': …, '512': …, og: …}
    const icons = req.body.icons || {};
    for (const n of ICON_SIZES) {
      const b = icons[n];
      if (b === null) { await redis('DEL', `icon:${n}`); continue; }
      if (typeof b !== 'string' || b.length > 900000 || !/^[A-Za-z0-9+/=]+$/.test(b)) continue;
      await redis('SET', `icon:${n}`, b);
    }
    const settings = cleanSettings({ ...(await readSettings()), iconV: Date.now() });
    await redis('SET', 'settings', JSON.stringify(settings));
    return res.json({ ok: true, settings });
  }
  if (req.body.action === 'save') {
    const settings = cleanSettings({ ...req.body.settings, iconV: (await readSettings()).iconV });
    await redis('SET', 'settings', JSON.stringify(settings));
    return res.json({ ok: true, settings });
  }
  if (req.body.action === 'tricks') {
    const all = (await redis('HGETALL', 'tricks')) || [], list = [];
    for (let i = 1; i < all.length; i += 2) { try { list.push(JSON.parse(all[i])); } catch {} }
    list.sort((a, b) => (a.ok - b.ok) || b.ts - a.ts);
    return res.json({ tricks: list.slice(0, 300) });
  }
  if (req.body.action === 'trick') {
    const id = String(req.body.id || '').slice(0, 20), raw = await redis('HGET', 'tricks', id);
    if (!raw) return res.status(404).json({ error: 'Not found.' });
    if (req.body.op === 'delete') await redis('HDEL', 'tricks', id);
    else await redis('HSET', 'tricks', id, JSON.stringify({ ...JSON.parse(raw), ok: req.body.op === 'approve', reports: req.body.op === 'approve' ? 0 : JSON.parse(raw).reports }));
    return res.json({ ok: true });
  }
  const flat = (await redis('HGETALL', 'subs')) || [];
  let confirmed = 0, pending = 0;
  for (let i = 1; i < flat.length; i += 2) { try { JSON.parse(flat[i]).confirmed ? confirmed++ : pending++; } catch {} }
  const texts = (await redis('HLEN', 'smssubs')) || 0;
  return res.json({ settings: await readSettings(), stats: { confirmed, pending, texts } });
}
