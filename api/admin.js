// POST /api/admin {password, action: 'get' | 'save', settings}: used by /admin.html.
import { createHash, timingSafeEqual } from 'node:crypto';
import { redis, redisReady, readSettings, cleanSettings } from './_lib/util.js';

const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return res.status(503).json({ error: 'Add an ADMIN_PASSWORD environment variable in Vercel, then redeploy.' });
  if (!same(req.body?.password || '', pass)) { await new Promise((r) => setTimeout(r, 600)); return res.status(401).json({ error: 'Wrong password.' }); }
  if (!redisReady()) return res.status(503).json({ error: 'Connect Upstash Redis to this project in Vercel (Storage tab), then redeploy.' });

  if (req.body.action === 'save') {
    const settings = cleanSettings(req.body.settings);
    await redis('SET', 'settings', JSON.stringify(settings));
    return res.json({ ok: true, settings });
  }
  const flat = (await redis('HGETALL', 'subs')) || [];
  let confirmed = 0, pending = 0;
  for (let i = 1; i < flat.length; i += 2) { try { JSON.parse(flat[i]).confirmed ? confirmed++ : pending++; } catch {} }
  return res.json({ settings: await readSettings(), stats: { confirmed, pending } });
}
