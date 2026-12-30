// Partner sharing. The journey is encrypted in the person's browser; the key travels only in the invite link's # part,
// which browsers never send to a server. This store only ever sees scrambled data.
// GET /api/share?id=ID[&msgs=1]
// POST {op:'put', id, token, data} | {op:'accept', id} | {op:'msg', id, data} | {op:'del', id, token}
import { createHash, timingSafeEqual } from 'node:crypto';
import { redis, redisReady, clientIp, limit, withCors } from './_lib/util.js';

const TTL = 400 * 86400;
const okId = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{16,48}$/.test(v);
const okB64 = (v, max) => typeof v === 'string' && v.length <= max && /^[A-Za-z0-9+/=]+$/.test(v);
const hash = (t) => createHash('sha256').update(String(t)).digest('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function handler(req, res) {
  if (!redisReady()) return res.status(503).json({ error: 'Partner sharing is not set up on this site yet.' });
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const id = String(req.query.id || ''); if (!okId(id)) return res.status(400).json({ error: 'Bad link.' });
      const s = JSON.parse((await redis('GET', `share:${id}`)) || 'null'); if (!s) return res.status(404).json({ error: 'This invite was stopped or has expired.' });
      const out = { data: s.data, updated: s.updated, accepted: s.accepted || 0 };
      if (req.query.msgs) out.msgs = (await redis('LRANGE', `sharemsg:${id}`, 0, 49)) || [];
      return res.json(out);
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST.' });
    const { op, id } = req.body || {}; if (!okId(id)) return res.status(400).json({ error: 'Bad request.' });
    const key = `share:${id}`, cur = JSON.parse((await redis('GET', key)) || 'null');
    if (op === 'put') {
      if (!okB64(req.body.data, 700000) || typeof req.body.token !== 'string' || req.body.token.length < 20) return res.status(400).json({ error: 'Bad request.' });
      if (cur && !same(cur.th, hash(req.body.token))) return res.status(403).json({ error: 'Not yours.' });
      if (!(await limit(`share:${id}`, 400, 86400))) return res.status(429).json({ error: 'Too many updates today.' });
      await redis('SET', key, JSON.stringify({ data: req.body.data, th: cur?.th || hash(req.body.token), updated: Date.now(), accepted: cur?.accepted || 0 }), 'EX', TTL);
      return res.json({ ok: true, accepted: cur?.accepted || 0 });
    }
    if (op === 'accept') {
      if (!cur) return res.status(404).json({ error: 'This invite was stopped or has expired.' });
      if (!cur.accepted) await redis('SET', key, JSON.stringify({ ...cur, accepted: Date.now() }), 'KEEPTTL');
      return res.json({ ok: true });
    }
    if (op === 'msg') {
      if (!cur) return res.status(404).json({ error: 'This invite was stopped or has expired.' });
      if (!okB64(req.body.data, 4000)) return res.status(400).json({ error: 'Keep it short.' });
      if (!(await limit(`sharemsg:${clientIp(req)}`, 30, 86400))) return res.status(429).json({ error: 'Too many messages today.' });
      await redis('LPUSH', `sharemsg:${id}`, req.body.data); await redis('LTRIM', `sharemsg:${id}`, 0, 49); await redis('EXPIRE', `sharemsg:${id}`, TTL);
      return res.json({ ok: true });
    }
    if (op === 'del') {
      if (cur && !same(cur.th, hash(req.body.token || ''))) return res.status(403).json({ error: 'Not yours.' });
      await redis('DEL', key); await redis('DEL', `sharemsg:${id}`);
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'Unknown request.' });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Something went wrong. Try again later.' }); }
}
export default withCors(handler);
