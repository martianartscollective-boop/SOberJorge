// "User tricks": short anonymous tips people share.
// GET /api/tricks: the published ones. POST {op:'add', text, cat} | {op:'helped', id} | {op:'report', id}
import { redis, redisReady, readSettings, token, clientIp, limit, withCors } from './_lib/util.js';

const CATS = ['general', 'alcohol', 'opioids', 'cocaine', 'meth', 'cannabis', 'benzos', 'nicotine', 'gambling', 'sex', 'gaming', 'other'];
const bad = (t) => /(https?:|www\.|\.(com|net|org|io|me|ly|gg)\b|@[a-z0-9_]{3,}|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b|\S+@\S+\.\S+)/i.test(t);
export const publicTrick = (t) => ({ id: t.id, t: t.t, cat: t.cat, ts: t.ts, helped: t.helped || 0 });

async function handler(req, res) {
  if (!redisReady()) return res.status(503).json({ error: 'User tricks are not set up on this site yet.' });
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
      const flat = (await redis('HGETALL', 'tricks')) || [];
      const list = [];
      for (let i = 1; i < flat.length; i += 2) { try { const t = JSON.parse(flat[i]); if (t.ok && (t.reports || 0) < 3) list.push(publicTrick(t)); } catch {} }
      list.sort((a, b) => b.helped - a.helped || b.ts - a.ts);
      return res.json({ tricks: list.slice(0, 80) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST.' });
    const ip = clientIp(req), op = req.body?.op;
    if (op === 'add') {
      const text = String(req.body.text || '').replace(/\s+/g, ' ').trim();
      const cat = CATS.includes(req.body.cat) ? req.body.cat : 'general';
      if (text.length < 8) return res.status(400).json({ error: 'Write a little more.' });
      if (text.length > 280) return res.status(400).json({ error: 'Keep it under 280 characters.' });
      if (bad(text)) return res.status(400).json({ error: 'Leave out links, usernames, emails and phone numbers.' });
      if (!(await limit(`trick:${ip}`, 5, 86400))) return res.status(429).json({ error: "You've shared a lot today. Try again tomorrow." });
      if ((await redis('HLEN', 'tricks')) > 5000) return res.status(503).json({ error: 'Not taking new tricks right now.' });
      const ok = (await readSettings()).tricksAutoPublish;
      const t = { id: token().slice(0, 12), t: text, cat, ts: Date.now(), ok, helped: 0, reports: 0 };
      await redis('HSET', 'tricks', t.id, JSON.stringify(t));
      return res.json({ ok: true, pending: !ok });
    }
    if (op === 'helped' || op === 'report') {
      const id = String(req.body.id || '').slice(0, 20);
      const raw = await redis('HGET', 'tricks', id); if (!raw) return res.status(404).json({ error: 'Not found.' });
      const first = await redis('SET', `rl:${op}:${ip}:${id}`, '1', 'NX', 'EX', 2592000);
      const t = JSON.parse(raw);
      if (first) { if (op === 'helped') t.helped = (t.helped || 0) + 1; else t.reports = (t.reports || 0) + 1; await redis('HSET', 'tricks', id, JSON.stringify(t)); }
      return res.json({ ok: true, helped: t.helped || 0 });
    }
    return res.status(400).json({ error: 'Unknown request.' });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Something went wrong. Try again later.' }); }
}
export default withCors(handler);
