// Risky-place alerts for the phone app.
//
// GET /api/nearby?lat=..&lng=..&cats=bar,casino
//   Places near a ROUGH spot (rounded to about 1 km before anything else happens), from OpenStreetMap.
//   Nothing about the person is stored; results are cached per rounded area and shared by everyone.
//   The phone then watches those spots itself and only reacts when it gets within about 50 yards.
//
// POST {op:'start', to, who:'self'|'partner', name}   sends a 6-digit code to a phone or email
//      {op:'verify', to, code}                        returns a token for that contact (stored only as a hash here)
//      {op:'send', tokens:[..], place}                sends the alert to those contacts. Never includes a location.
//      {op:'remove', token}                           deletes the contact
import { createHash, randomInt } from 'node:crypto';
import { redis, redisReady, smsReady, configured, sendSms, sendEmail, normPhone, validEmail, clientIp, limit, token, layout, escapeHtml, withCors } from './_lib/util.js';

// What to watch for, by OpenStreetMap tag.
export const CATS = {
  bar: { l: 'bar', q: ['nwr["amenity"~"^(bar|pub|biergarten)$"]'] },
  club: { l: 'nightclub', q: ['nwr["amenity"="nightclub"]'] },
  liquor: { l: 'liquor store', q: ['nwr["shop"~"^(alcohol|wine)$"]'] },
  casino: { l: 'casino or betting shop', q: ['nwr["amenity"~"^(casino|gambling)$"]', 'nwr["shop"="bookmaker"]', 'nwr["leisure"="adult_gaming_centre"]'] },
  strip: { l: 'strip club', q: ['nwr["amenity"="stripclub"]'] },
  adult: { l: 'adult store', q: ['nwr["shop"="erotic"]'] },
  cannabis: { l: 'cannabis store', q: ['nwr["shop"="cannabis"]'] },
  smoke: { l: 'smoke or vape shop', q: ['nwr["shop"~"^(tobacco|e-cigarette)$"]'] },
  fastfood: { l: 'fast food place', q: ['nwr["amenity"="fast_food"]'] },
};
const catOf = (t) => (/^(bar|pub|biergarten)$/.test(t.amenity) ? 'bar' : t.amenity === 'nightclub' ? 'club' : /^(alcohol|wine)$/.test(t.shop) ? 'liquor'
  : /^(casino|gambling)$/.test(t.amenity) || t.shop === 'bookmaker' || t.leisure === 'adult_gaming_centre' ? 'casino' : t.amenity === 'stripclub' ? 'strip'
  : t.shop === 'erotic' ? 'adult' : t.shop === 'cannabis' ? 'cannabis' : /^(tobacco|e-cigarette)$/.test(t.shop) ? 'smoke' : t.amenity === 'fast_food' ? 'fastfood' : null);
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const RADIUS = 3000;                                   // meters around the rounded spot
const round = (v) => Math.round(v * 100) / 100;       // 0.01 degrees ≈ 1.1 km
const sha = (s) => createHash('sha256').update('daywon-alert:' + String(s)).digest('hex');

async function places(req, res) {
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85 || Math.abs(lng) > 180) return res.status(400).json({ error: 'Bad location.' });
  const cats = [...new Set(String(req.query.cats || '').split(',').filter((c) => CATS[c]))].sort();
  if (!cats.length) return res.status(400).json({ error: 'Pick at least one kind of place.' });
  const rl = round(lat), rg = round(lng), key = `places:v1:${cats.join('.')}:${rl},${rg}`;
  res.setHeader('Cache-Control', 'private, no-store');
  if (redisReady()) {
    const hit = await redis('GET', key).catch(() => null);
    if (hit) return res.json({ area: [rl, rg], radius: RADIUS, places: JSON.parse(hit) });
    if (!(await limit(`nearby:${clientIp(req)}`, 60, 3600))) return res.status(429).json({ error: 'Too many lookups. Try again in an hour.' });
  }
  const q = `[out:json][timeout:20];(${cats.flatMap((c) => CATS[c].q).map((s) => `${s}(around:${RADIUS},${rl},${rg});`).join('')});out center 400;`;
  let data = null;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'DayWon/1.0 (+https://www.daywon.space)' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(22000) });
      if (r.ok) { data = await r.json(); break; }
    } catch {}
  }
  if (!data) return res.status(502).json({ error: 'The map service is busy. Try again in a few minutes.' });
  const out = [];
  for (const e of data.elements || []) {
    const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, c = catOf(e.tags || {});
    if (!Number.isFinite(la) || !Number.isFinite(lo) || !c || !cats.includes(c)) continue;
    out.push({ lat: Math.round(la * 1e5) / 1e5, lng: Math.round(lo * 1e5) / 1e5, c, n: String(e.tags?.name || '').slice(0, 60) });
  }
  if (redisReady()) await redis('SET', key, JSON.stringify(out), 'EX', 7 * 86400).catch(() => {});
  return res.json({ area: [rl, rg], radius: RADIUS, places: out });
}

const contact = (to) => { const s = String(to || '').trim(); if (s.includes('@')) return validEmail(s.toLowerCase()) ? { type: 'email', to: s.toLowerCase() } : null; const p = normPhone(s); return p ? { type: 'sms', to: p } : null; };
const cleanName = (v) => { const s = String(v || '').replace(/\s+/g, ' ').trim(); return /^[\p{L}][\p{L} '.-]{0,23}$/u.test(s) ? s : ''; };
async function deliver(c, subject, text) {
  if (c.type === 'sms') return sendSms(c.to, text);
  return sendEmail({ to: c.to, subject, text, html: layout(escapeHtml(subject), `<p style="font-size:16px;line-height:1.55;color:#404040">${escapeHtml(text)}</p>`) });
}

async function alerts(req, res) {
  const b = req.body || {}, ip = clientIp(req), day = new Date().toISOString().slice(0, 10);
  if (b.op === 'start') {
    const c = contact(b.to); if (!c) return res.status(400).json({ error: 'Enter a mobile number or an email address.' });
    if (c.type === 'sms' ? !smsReady() : !configured()) return res.status(503).json({ error: c.type === 'sms' ? 'Texts are not set up on this site yet. Try an email address.' : 'Email is not set up on this site yet. Try a phone number.' });
    const who = b.who === 'partner' ? 'partner' : 'self', name = cleanName(b.name);
    if (!(await limit(`alertall:${day}`, 300, 86400)) || !(await limit(`alertip:${ip}`, 10, 86400)) || !(await limit(`alertto:${sha(c.to)}`, 3, 86400)))
      return res.status(429).json({ error: 'Too many tries today. Try again tomorrow.' });
    const code = String(randomInt(0, 1e6)).padStart(6, '0');
    await redis('SET', `alertv:${sha(c.to)}`, JSON.stringify({ code, who, name, tries: 0 }), 'EX', 600);
    const msg = who === 'partner'
      ? `Day Won: ${name || 'Someone you know'} wants you as a support partner. If they get close to a place that is risky for them, you'd get a short heads-up. Your code is ${code}. Only share it with them if you agree.${c.type === 'sms' ? ' Reply STOP to opt out.' : ''}`
      : `Day Won code: ${code}. It expires in 10 minutes.${c.type === 'sms' ? ' Reply STOP to opt out.' : ''}`;
    await deliver(c, who === 'partner' ? 'Someone wants you as a support partner' : 'Your Day Won code', msg);
    return res.json({ ok: true });
  }
  if (b.op === 'verify') {
    const c = contact(b.to); if (!c) return res.status(400).json({ error: 'Enter a mobile number or an email address.' });
    const k = `alertv:${sha(c.to)}`, v = JSON.parse((await redis('GET', k)) || 'null');
    if (!v) return res.status(400).json({ error: 'That code expired. Send a new one.' });
    if (v.tries >= 5) { await redis('DEL', k); return res.status(429).json({ error: 'Too many wrong codes. Send a new one.' }); }
    if (String(b.code || '').trim() !== v.code) { await redis('SET', k, JSON.stringify({ ...v, tries: v.tries + 1 }), 'KEEPTTL'); return res.status(400).json({ error: "That code doesn't match." }); }
    await redis('DEL', k);
    const t = token() + token();
    await redis('SET', `alertc:${sha(t)}`, JSON.stringify({ ...c, who: v.who, name: v.name, created: Date.now() }), 'EX', 400 * 86400);
    return res.json({ ok: true, token: t, who: v.who, type: c.type });
  }
  if (b.op === 'send') {
    const tokens = (Array.isArray(b.tokens) ? b.tokens : []).filter((t) => typeof t === 'string' && /^[a-f0-9]{64}$/.test(t)).slice(0, 5);
    if (!tokens.length) return res.status(400).json({ error: 'No contacts.' });
    const place = CATS[b.place]?.l || 'place that is risky for them';
    let sent = 0;
    for (const t of tokens) {
      const c = JSON.parse((await redis('GET', `alertc:${sha(t)}`)) || 'null'); if (!c) continue;
      if (!(await redis('SET', `alertgap:${sha(t)}`, '1', 'NX', 'EX', 600))) continue;          // at most one every 10 minutes
      if (!(await limit(`alertday:${sha(t)}:${day}`, 6, 86400))) continue;                       // and 6 a day
      const text = c.who === 'partner'
        ? `Day Won: ${c.name || 'Your friend'} is near a ${place.replace(/ that is risky for them$/, '')} right now and might be having a hard moment. A quick call or text could help.`
        : `Day Won: you're close to a ${place.replace(/ that is risky for them$/, '')}. Pause, breathe, and open your plan or call someone before you go in.`;
      try { await deliver(c, c.who === 'partner' ? 'A quick check-in could help' : 'Pause before you go in', text); sent++; } catch (e) { console.error(e); }
    }
    return res.json({ ok: true, sent });
  }
  if (b.op === 'remove') {
    if (typeof b.token === 'string' && /^[a-f0-9]{64}$/.test(b.token)) await redis('DEL', `alertc:${sha(b.token)}`);
    return res.json({ ok: true });
  }
  return res.status(400).json({ error: 'Unknown request.' });
}

async function handler(req, res) {
  if (!redisReady()) return res.status(503).json({ error: 'Location alerts are not set up on this site yet.' });
  try {
    if (req.method === 'GET') return await places(req, res);
    if (req.method === 'POST') { res.setHeader('Cache-Control', 'no-store'); return await alerts(req, res); }
    return res.status(405).json({ error: 'Use GET or POST.' });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'Something went wrong. Try again later.' }); }
}
export default withCors(handler);
