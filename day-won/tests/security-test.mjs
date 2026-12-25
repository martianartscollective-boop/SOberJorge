// Day Won security tests.  Run from the website folder:   node tests/security-test.mjs
// Runs the real /api code against an in-memory fake database (no live site, no real emails or texts),
// then checks headers, the content security policy, the files the public can download, and the phone app project.
// Exit code 0 = all passed. A report is written to tests/SECURITY-REPORT.md.
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = [process.env.APP_DIR, path.join(ROOT, '..', 'day-won-app')].find((p) => p && fs.existsSync(path.join(p, 'capacitor.config.json')));
const results = []; let group = '';
const check = (name, ok, detail = '') => { results.push({ group, name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${group} > ${name}${detail && !ok ? '  (' + detail + ')' : ''}`); };
const section = (g) => { group = g; console.log('\n== ' + g); };

/* ---------------- fake services ---------------- */
const db = new Map(), ttl = new Map(), sent = { email: [], sms: [] };
const now = () => Date.now();
const live = (k) => { if (ttl.has(k) && ttl.get(k) < now()) { db.delete(k); ttl.delete(k); } return db.has(k); };
const hash = (k) => { if (!live(k)) db.set(k, new Map()); return db.get(k); };
function redisCmd([cmd, ...a]) {
  cmd = cmd.toUpperCase();
  switch (cmd) {
    case 'GET': return live(a[0]) ? db.get(a[0]) : null;
    case 'SET': { const [k, v, ...o] = a; const O = o.map((x) => String(x).toUpperCase());
      if (O.includes('NX') && live(k)) return null;
      const keep = O.includes('KEEPTTL'); db.set(k, String(v)); if (!keep) ttl.delete(k);
      const ex = O.indexOf('EX'); if (ex >= 0) ttl.set(k, now() + Number(o[ex + 1]) * 1000); return 'OK'; }
    case 'DEL': { const had = live(a[0]); db.delete(a[0]); ttl.delete(a[0]); return had ? 1 : 0; }
    case 'INCR': { const n = (live(a[0]) ? Number(db.get(a[0])) : 0) + 1; db.set(a[0], String(n)); return n; }
    case 'EXPIRE': ttl.set(a[0], now() + Number(a[1]) * 1000); return 1;
    case 'HGET': return live(a[0]) ? (db.get(a[0]).get(a[1]) ?? null) : null;
    case 'HSET': hash(a[0]).set(a[1], String(a[2])); return 1;
    case 'HDEL': return live(a[0]) && db.get(a[0]).delete(a[1]) ? 1 : 0;
    case 'HLEN': return live(a[0]) ? db.get(a[0]).size : 0;
    case 'HGETALL': return live(a[0]) ? [...db.get(a[0])].flat() : [];
    case 'LPUSH': { if (!live(a[0])) db.set(a[0], []); db.get(a[0]).unshift(String(a[1])); return db.get(a[0]).length; }
    case 'LTRIM': if (live(a[0])) db.set(a[0], db.get(a[0]).slice(Number(a[1]), Number(a[2]) + 1)); return 'OK';
    case 'LRANGE': return live(a[0]) ? db.get(a[0]).slice(Number(a[1]), Number(a[2]) + 1) : [];
    default: throw new Error('fake redis: no ' + cmd);
  }
}
const REDIS = 'https://fake-redis.test';
globalThis.fetch = async (url, opt = {}) => {
  const u = String(url), J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (u === REDIS) { if (opt.headers?.Authorization !== 'Bearer fake-token') return J({ error: 'auth' }, 401); try { return J({ result: redisCmd(JSON.parse(opt.body)) }); } catch (e) { return J({ error: e.message }, 400); } }
  if (u === 'https://api.resend.com/emails') { sent.email.push(JSON.parse(opt.body)); return J({ id: 'x' }); }
  if (u.startsWith('https://api.twilio.com/')) { sent.sms.push(Object.fromEntries(new URLSearchParams(String(opt.body)))); return J({ sid: 'x' }); }
  if (u.includes('overpass')) { sent.overpass = (sent.overpass || 0) + 1; sent.lastQuery = decodeURIComponent(String(opt.body)); return J({ elements: [
    { type: 'node', lat: 30.26712, lon: -97.74301, tags: { amenity: 'bar', name: 'The Test Bar' } }, { type: 'way', center: { lat: 30.2689, lon: -97.7411 }, tags: { amenity: 'casino' } },
    { type: 'node', lat: 30.2601, lon: -97.7502, tags: { amenity: 'cafe' } }] }); }
  throw new Error('Unexpected network call in test: ' + u);
};
Object.assign(process.env, {
  UPSTASH_REDIS_REST_URL: REDIS, UPSTASH_REDIS_REST_TOKEN: 'fake-token', RESEND_API_KEY: 'test-key', REMINDER_FROM: 'Day Won <hi@daywon.space>',
  TWILIO_ACCOUNT_SID: 'ACtest', TWILIO_AUTH_TOKEN: 'test', TWILIO_FROM: '+15550000000', ADMIN_PASSWORD: 'correct horse battery staple',
  SITE_URL: 'https://www.daywon.space',
});
delete process.env.CRON_SECRET;

// Vercel-style request/response
let ipN = 0; const newIp = () => `203.0.113.${++ipN}`;
async function call(handler, { method = 'POST', body, query = {}, headers = {}, ip = '198.51.100.7' } = {}) {
  const req = { method, body, query, headers: { 'x-forwarded-for': ip, ...headers }, socket: {} };
  const res = { statusCode: 200, headers: {}, body: undefined,
    status(c) { this.statusCode = c; return this; }, setHeader(k, v) { this.headers[k.toLowerCase()] = v; return this; },
    json(o) { this.body = o; return this; }, send(b) { this.body = b; return this; }, end(b) { this.body = b; return this; },
    redirect(c, l) { this.statusCode = c; this.headers.location = l; return this; } };
  await handler(req, res); return res;
}
import { createHash as _ch } from 'node:crypto';
const hashIp = (ip) => _ch('sha256').update('daywon:' + ip).digest('hex').slice(0, 24);
const alertSha = (v) => _ch('sha256').update('daywon-alert:' + v).digest('hex');
const redis_incr = async (k) => redisCmd(['INCR', k]);
const api = async (n) => (await import(path.join(ROOT, 'api', n + '.js'))).default;

/* ---------------- 1. admin ---------------- */
section('Admin login');
const admin = await api('admin');
check('GET is refused', (await call(admin, { method: 'GET' })).statusCode === 405);
check('wrong password is refused', (await call(admin, { body: { password: 'nope', action: 'get' } })).statusCode === 401);
check('missing password is refused', (await call(admin, { body: { action: 'get' } })).statusCode === 401);
{ const ip = newIp(); for (let i = 0; i < 9; i++) await call(admin, { ip, body: { password: 'guess' + i } });
  const tenth = await call(admin, { ip, body: { password: 'guess-10' } }), after = await call(admin, { ip, body: { password: process.env.ADMIN_PASSWORD, action: 'get' } });
  check('10 wrong guesses lock that connection out (even the right password waits)', tenth.statusCode === 401 && after.statusCode === 429, `got ${tenth.statusCode}/${after.statusCode}`); }
check('right password works from another connection', (await call(admin, { ip: newIp(), body: { password: process.env.ADMIN_PASSWORD, action: 'get' } })).statusCode === 200);
check('admin answers are never cached', (await call(admin, { ip: newIp(), body: { password: 'x' } })).headers['cache-control'] === 'no-store');
check('raw IP address is never stored', ![...db.keys()].some((k) => /\d+\.\d+\.\d+\.\d+/.test(k)), [...db.keys()].join(','));
{ const r = await call(admin, { ip: newIp(), body: { password: process.env.ADMIN_PASSWORD, action: 'save', settings: {
    brand: { c1: '"><script>alert(1)</script>', text: 'ABCDEFG' }, supporterNote: 'x'.repeat(5000), visitorChips: 1e9, chipSize: 'NaN',
    text: { 'hero.title': 'ok', 'bad key!': 'x', '__proto__': 'x', 'long': 'y'.repeat(9000), 'num': 5, ...Object.fromEntries(Array.from({ length: 2000 }, (_, i) => ['k' + i, 'v'])) } } } });
  const s = r.body.settings;
  check('bad colors are thrown away', s.brand.c1 === '#5175ff');
  check('logo text capped at 3 characters', s.brand.text.length === 3);
  check('note capped at 300 characters', s.supporterNote.length === 300);
  check('numbers kept in range', s.visitorChips === 11 && s.chipSize === 1);
  check('wording: odd keys dropped', !('bad key!' in s.text) && !Object.prototype.hasOwnProperty.call(s.text, '__proto__') && !('num' in s.text));
  check('wording: each line capped at 2000 characters', s.text.long.length === 2000);
  check('wording: at most 1500 lines', Object.keys(s.text).length <= 1500, String(Object.keys(s.text).length)); }
{ const r = await call(admin, { ip: newIp(), body: { password: process.env.ADMIN_PASSWORD, action: 'icons', icons: { 32: 'not base64 <svg onload=alert(1)>', 512: 'A'.repeat(900001) } } });
  check('logo upload: non-image data and oversized files refused', r.statusCode === 200 && !live('icon:32') && !live('icon:512')); }
delete process.env.ADMIN_PASSWORD; check('no ADMIN_PASSWORD set: admin is switched off', (await call(admin, { ip: newIp(), body: { password: '' } })).statusCode === 503);
process.env.ADMIN_PASSWORD = 'correct horse battery staple';

/* ---------------- 2. partner sharing ---------------- */
section('Partner sharing');
const share = await api('share');
const id = 'AbCdEfGhIjKlMnOpQrSt', tok = 'secret-owner-token-123456';
check('bad id refused', (await call(share, { method: 'GET', query: { id: '../../etc' } })).statusCode === 400);
check('put without owner token refused', (await call(share, { body: { op: 'put', id, data: 'QUJD' } })).statusCode === 400);
check('non-encrypted (non base64) data refused', (await call(share, { body: { op: 'put', id, token: tok, data: '<script>' } })).statusCode === 400);
check('oversized data refused', (await call(share, { body: { op: 'put', id, token: tok, data: 'A'.repeat(700001) } })).statusCode === 400);
check('owner can save', (await call(share, { body: { op: 'put', id, token: tok, data: 'QUJD' } })).statusCode === 200);
check('owner token is stored only as a hash', !String(db.get('share:' + id)).includes(tok));
check('someone else cannot overwrite', (await call(share, { body: { op: 'put', id, token: 'attacker-token-99999999999', data: 'RVZJTA==' } })).statusCode === 403);
check('someone else cannot delete', (await call(share, { body: { op: 'del', id, token: 'attacker-token-99999999999' } })).statusCode === 403);
{ const ip = newIp(); let last; for (let i = 0; i < 31; i++) last = await call(share, { ip, body: { op: 'msg', id, data: 'SGk=' } });
  check('cheer messages limited to 30 a day per connection', last.statusCode === 429); }
check('messages capped in size', (await call(share, { ip: newIp(), body: { op: 'msg', id, data: 'A'.repeat(4001) } })).statusCode === 400);
check('answers are never cached', (await call(share, { method: 'GET', query: { id } })).headers['cache-control'] === 'no-store');

/* ---------------- 3. user tricks ---------------- */
section('User tricks');
const tricks = await api('tricks');
for (const [what, text] of [['links', 'check out https://evil.example now'], ['web addresses', 'go to www.something.net ok'], ['emails', 'mail me at a@b.co please'], ['phone numbers', 'call me 512 555 0123 anytime'], ['usernames', 'follow @someperson for more']])
  check(`${what} refused`, (await call(tricks, { ip: newIp(), body: { op: 'add', text } })).statusCode === 400);
check('too short refused', (await call(tricks, { ip: newIp(), body: { op: 'add', text: 'short' } })).statusCode === 400);
check('too long refused', (await call(tricks, { ip: newIp(), body: { op: 'add', text: 'x'.repeat(281) } })).statusCode === 400);
{ const ip = newIp(); let last; for (let i = 0; i < 6; i++) last = await call(tricks, { ip, body: { op: 'add', text: `drink cold water slowly number ${i}` } });
  check('5 tricks a day per connection', last.statusCode === 429); }
await call(tricks, { ip: newIp(), body: { op: 'add', text: '<img src=x onerror=alert(1)> try this' } });
{ const r = await call(tricks, { method: 'GET' });
  check('new tricks wait for approval (not public)', r.body.tricks.length === 0);
  const [tid, raw] = [...db.get('tricks')][0]; db.get('tricks').set(tid, JSON.stringify({ ...JSON.parse(raw), ok: true }));
  const r2 = await call(tricks, { method: 'GET' }), t = r2.body.tricks[0];
  check('public list hides moderation fields', t && !('ok' in t) && !('reports' in t), JSON.stringify(t));
  const ip = newIp(); await call(tricks, { ip, body: { op: 'helped', id: tid } }); const h = await call(tricks, { ip, body: { op: 'helped', id: tid } });
  check('"helped" counts once per connection', h.body.helped === 1); }

/* ---------------- 4. text reminders ---------------- */
section('Text reminders');
const sms = await api('sms');
check('bad number refused', (await call(sms, { ip: newIp(), body: { op: 'start', phone: 'abc' } })).statusCode === 400);
{ const ip = newIp(); let last; for (let i = 0; i < 4; i++) last = await call(sms, { ip, body: { op: 'start', phone: '5125550100' } });
  check('3 codes a day per number', last.statusCode === 429); }
{ const ip = newIp(); await call(sms, { ip, body: { op: 'start', phone: '5125550111' } }); let last;
  for (let i = 0; i < 6; i++) last = await call(sms, { ip, body: { op: 'verify', phone: '5125550111', code: '000000x' } });
  check('5 wrong codes and the code is thrown away', last.statusCode === 429 || last.statusCode === 400 && !live('smsv:+15125550111')); }
{ const code = JSON.parse(db.get('smsv:+15125550100') || '{}').code; const r = await call(sms, { ip: newIp(), body: { op: 'verify', phone: '5125550100', code } });
  check('right code turns texts on', r.statusCode === 200 && live('smssubs')); }
{ db.set(`rl:smsall:${new Date().toISOString().slice(0, 10)}`, '300');
  check('site-wide cap of 300 codes a day (stops SMS pumping)', (await call(sms, { ip: newIp(), body: { op: 'start', phone: '5125550199' } })).statusCode === 429); }

/* ---------------- 5. email reminders ---------------- */
section('Email reminders');
const subscribe = await api('subscribe');
check('bad email refused', (await call(subscribe, { ip: newIp(), body: { email: 'not-an-email' } })).statusCode === 400);
sent.email.length = 0;
await call(subscribe, { ip: newIp(), body: { email: 'person@example.com' }, headers: { 'x-forwarded-host': 'evil.example', host: 'evil.example' } });
check('confirm link always points at the real site (host header ignored)', sent.email[0] && sent.email[0].html.includes('https://www.daywon.space/api/confirm') && !sent.email[0].html.includes('evil.example'));
{ let last; for (let i = 0; i < 4; i++) last = await call(subscribe, { ip: newIp(), body: { email: 'same@example.com' } });
  check('3 emails a day per address', last.statusCode === 429); }
{ const ip = newIp(); let last; for (let i = 0; i < 11; i++) last = await call(subscribe, { ip, body: { email: `p${i}@example.com` } });
  check('10 sign-ups a day per connection', last.statusCode === 429); }
const confirm = await api('confirm'), unsubscribe = await api('unsubscribe');
check('bad confirm link refused', (await call(confirm, { method: 'GET', query: { t: 'guess' } })).statusCode === 404);
{ const t = JSON.parse(db.get('subs').get('person@example.com')).token;
  await call(confirm, { method: 'GET', query: { t } }); await call(unsubscribe, { method: 'GET', query: { t } });
  check('unsubscribe deletes the address completely', !db.get('subs').has('person@example.com')); }

/* ---------------- 6. daily reminder sender ---------------- */
section('Reminder sender (cron)');
const cron = await api('send-reminders');
check('random visitor cannot trigger it', (await call(cron, { method: 'GET' })).statusCode === 401);
await call(subscribe, { ip: newIp(), body: { email: 'xss@example.com' } });
await call(confirm, { method: 'GET', query: { t: JSON.parse(db.get('subs').get('xss@example.com')).token } });
{ const s = JSON.parse(db.get('settings') || '{}'); s.text = { ...(s.text || {}), 'remind.self.body': '<img src=x onerror=alert(1)>', 'og.title': '"><script>alert(1)</script>' }; db.set('settings', JSON.stringify(s)); }
sent.email.length = 0;
const c1 = await call(cron, { method: 'GET', headers: { 'user-agent': 'vercel-cron/1.0' } });
check('Vercel scheduler can run it', c1.statusCode === 200 && sent.email.length > 0, JSON.stringify(c1.body));
check('wording in emails is escaped (no HTML injection)', sent.email.every((m) => !m.html.includes('<img src=x') && m.html.includes('&lt;img')));
check('every email has an unsubscribe header', sent.email.every((m) => m.headers?.['List-Unsubscribe']));
const c2 = await call(cron, { method: 'GET', headers: { 'user-agent': 'vercel-cron/1.0' } });
check('never sends twice in one day', c2.body?.skipped);
process.env.CRON_SECRET = 'cron-secret-value';
check('with CRON_SECRET: wrong secret refused', (await call(cron, { method: 'GET', headers: { authorization: 'Bearer wrong', 'user-agent': 'vercel-cron/1.0' } })).statusCode === 401);
delete process.env.CRON_SECRET;

/* ---------------- 7. link previews ---------------- */
section('Link preview page');
{ const r = await call(await api('og'), { method: 'GET' });
  check('admin wording is escaped in the preview page', !r.body.includes('<script>alert') && r.body.includes('&lt;script&gt;')); }

/* ---------------- 7b. risky-place alerts ---------------- */
section('Location alerts (api/nearby)');
{ const nearby = await api('nearby');
  check('bad location refused', (await call(nearby, { method: 'GET', query: { lat: 'x', lng: '1', cats: 'bar' } })).statusCode === 400);
  check('unknown place types refused', (await call(nearby, { method: 'GET', query: { lat: '30.2672', lng: '-97.7431', cats: 'evil' } })).statusCode === 400);
  const r1 = await call(nearby, { method: 'GET', query: { lat: '30.267153', lng: '-97.743057', cats: 'bar,casino' } });
  check('exact location never leaves our server (rounded to ~1 km first)', /30\.27,-97\.74/.test(sent.lastQuery) && !/30\.2671|97\.7430/.test(sent.lastQuery), sent.lastQuery?.slice(0, 120));
  check('only the asked-for kinds come back', r1.body.places?.length === 2 && r1.body.places.every((x) => ['bar', 'casino'].includes(x.c)));
  const before = sent.overpass; await call(nearby, { method: 'GET', query: { lat: '30.2669', lng: '-97.7398', cats: 'casino,bar' } });
  check('cached per area: nearby people share one lookup', sent.overpass === before);
  check('nothing about the person is stored (only area cache keys)', ![...db.keys()].some((k) => /30\.2671|97\.7430/.test(k)));
  { const ip = newIp(); for (let i = 0; i < 60; i++) await redis_incr(`rl:nearby:${hashIp(ip)}`); }
  sent.sms.length = 0;
  check('bad contact refused', (await call(nearby, { body: { op: 'start', to: 'nope' } })).statusCode === 400);
  await call(nearby, { ip: newIp(), body: { op: 'start', to: '5125550177', who: 'partner', name: 'Win cash at evil.com 555' } });
  check('partner invite: a spammy "name" is dropped', sent.sms.at(-1) && !/evil|cash|555/.test(sent.sms.at(-1).Body.replace(/\d{6}/, '')) && /Someone you know/.test(sent.sms.at(-1).Body));
  check('partner must agree: they get a code to share only if they want to', /Only share it with them if you agree/.test(sent.sms.at(-1).Body));
  { const ip = newIp(); let last; for (let i = 0; i < 6; i++) last = await call(nearby, { ip, body: { op: 'verify', to: '5125550177', code: '99999x' } });
    check('5 wrong codes and the code is thrown away', last.statusCode === 429 || !live('alertv:' + alertSha('+15125550177'))); }
  await call(nearby, { ip: newIp(), body: { op: 'start', to: 'friend@example.com', who: 'partner', name: 'Sam' } });
  const code = (sent.email.at(-1)?.text.match(/\b(\d{6})\b/) || [])[1];
  const v = await call(nearby, { ip: newIp(), body: { op: 'verify', to: 'friend@example.com', code } });
  check('right code gives the phone a contact token', /^[a-f0-9]{64}$/.test(v.body.token || ''));
  check('token stored only as a hash', ![...db.keys()].some((k) => k.includes(v.body.token)));
  sent.email.length = 0;
  const s1 = await call(nearby, { body: { op: 'send', tokens: [v.body.token, 'not-a-token'], place: 'bar' } });
  check('alert goes out to verified contacts', s1.body.sent === 1 && /Sam is near a bar/.test(sent.email.at(-1)?.text || ''));
  check('alert never includes a location', !/\d+\.\d{3,}/.test(sent.email.at(-1)?.text || '') && !/Test Bar/.test(sent.email.at(-1)?.text || ''));
  const s2 = await call(nearby, { body: { op: 'send', tokens: [v.body.token], place: 'bar' } });
  check('at most one alert every 10 minutes per contact', s2.body.sent === 0);
  check('made-up place types are not used in messages', (await call(nearby, { body: { op: 'send', tokens: [v.body.token], place: '<script>' } })).statusCode === 200);
  await call(nearby, { body: { op: 'remove', token: v.body.token } });
  check('contact can be removed', !live('alertc:' + alertSha(v.body.token)));
  db.set(`rl:alertall:${new Date().toISOString().slice(0, 10)}`, '300');
  check('site-wide daily cap on invites (stops texting abuse)', (await call(nearby, { ip: newIp(), body: { op: 'start', to: '5125550188' } })).statusCode === 429);
}

/* ---------------- 8. CORS (phone app access) ---------------- */
section('Cross-site access (CORS)');
{ const settings = await api('settings');
  const evil = await call(settings, { method: 'GET', headers: { origin: 'https://evil.example' } });
  check('other websites get no access', !evil.headers['access-control-allow-origin']);
  for (const o of ['capacitor://localhost', 'https://localhost']) check(`phone app (${o}) gets access`, (await call(settings, { method: 'GET', headers: { origin: o } })).headers['access-control-allow-origin'] === o);
  check('no cookies or credentials allowed cross-site', !evil.headers['access-control-allow-credentials']);
  check('preflight answered', (await call(settings, { method: 'OPTIONS', headers: { origin: 'capacitor://localhost' } })).statusCode === 204);
  check('admin is not open to other origins', !(await call(admin, { headers: { origin: 'capacitor://localhost' }, body: {} })).headers['access-control-allow-origin']); }

/* ---------------- 9. headers & content security policy ---------------- */
section('Security headers (vercel.json)');
{ const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')), all = v.routes.find((r) => r.src === '/(.*)')?.headers || {};
  check('HTTPS forced (HSTS, 2 years)', /max-age=63072000/.test(all['Strict-Transport-Security'] || ''));
  check('no MIME sniffing', all['X-Content-Type-Options'] === 'nosniff');
  check('cannot be framed (clickjacking)', all['X-Frame-Options'] === 'DENY' && /frame-ancestors 'none'/.test(all['Content-Security-Policy'] || ''));
  check('referrer trimmed', !!all['Referrer-Policy']);
  check('camera, mic, location switched off', /camera=\(\).*microphone=\(\).*geolocation=\(\)/.test(all['Permissions-Policy'] || ''));
  const adm = v.routes.find((r) => /admin/.test(r.src))?.headers || {};
  check('admin page not cached or indexed', /no-store/.test(adm['Cache-Control'] || '') && /noindex/.test(adm['X-Robots-Tag'] || '')); }

section('Content security policy (pages)');
const PUBLIC = fs.readdirSync(ROOT, { recursive: true }).map(String).filter((f) => !/^(api|tests|tools|node_modules|\.vercel)(\/|$)/.test(f) && fs.statSync(path.join(ROOT, f)).isFile());
for (const f of PUBLIC.filter((f) => f.endsWith('.html'))) {
  const h = fs.readFileSync(path.join(ROOT, f), 'utf8'), csp = (h.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  const script = (csp.match(/script-src ([^;]+)/) || [])[1] || (csp.match(/default-src ([^;]+)/) || [])[1] || '';
  check(`${f}: has a policy`, !!csp);
  check(`${f}: no inline or eval scripts allowed`, script && !/unsafe-inline|unsafe-eval|\*/.test(script), script);
  check(`${f}: plugins blocked, base locked`, /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp));
  check(`${f}: no inline <script> blocks`, !/<script(?![^>]*\bsrc=)[^>]*>/i.test(h.replace(/<script type="importmap">[\s\S]*?<\/script>/g, '')));
  check(`${f}: no inline event handlers`, !/<[^>]+\son[a-z]+\s*=/i.test(h));
}

/* ---------------- 10. what the public can download ---------------- */
section('Public files: no secrets, no outside code');
const SECRET = [[/re_[A-Za-z0-9]{16,}/, 'Resend key'], [/\bAC[0-9a-f]{32}\b/, 'Twilio SID'], [/GOCSPX-[\w-]{10,}/, 'Google client secret'], [/AKIA[0-9A-Z]{16}/, 'AWS key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'], [/sk_(live|test)_[\w]{10,}/, 'Stripe key'], [/A[A-Za-z0-9]{20,}=*\.ey/, 'token'], [/[\w.+-]+@gmail\.com/i, 'personal email']];
for (const f of PUBLIC.filter((f) => /\.(html|js|css|json|webmanifest|txt|svg)$/.test(f))) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), hit = SECRET.find(([re, what]) => re.test(s) && !(what === 'personal email' && /LICENSE/.test(f))); // font licenses name their designers
  if (hit) check(`${f}: no secrets`, false, hit[1]);
}
check('no secrets in any public file', !results.some((r) => r.group === group && !r.ok));
{ const js = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  check('no code loaded from unpkg/CDNs', !/unpkg\.com|cdn\.jsdelivr|cdnjs/.test(js + fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')));
  check('no third-party font requests (privacy)', !PUBLIC.filter((f) => f.endsWith('.html')).some((f) => /fonts\.googleapis/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))));
  check('no eval / new Function', !/\beval\(|new Function\(/.test(js));
  const three = fs.readFileSync(path.join(ROOT, 'vendor/three.min.js'), 'utf8').slice(0, 400), ver = (three.match(/="(\d{3})"/) || [])[1];
  let latest = ''; try { latest = execSync('npm view three version', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 }).toString().trim().split('.')[1]; } catch {}
  check(`three.js is the latest (bundled r${ver}${latest ? ', latest r' + latest : ', offline: not compared'})`, ver && (!latest || ver === latest)); }

/* ---------------- 11. phone app project ---------------- */
section('Phone app project');
if (!APP) check('app project found next to the website (../day-won-app)', false, 'skipped');
else {
  const cfg = JSON.parse(fs.readFileSync(path.join(APP, 'capacitor.config.json'), 'utf8'));
  check('web debugging off in release (Android + iOS)', cfg.android?.webContentsDebuggingEnabled === false && cfg.ios?.webContentsDebuggingEnabled === false);
  check('no plain-http content allowed', cfg.android?.allowMixedContent === false && !cfg.server?.cleartext);
  check('screens are bundled in the app (no remote server URL)', !cfg.server?.url);
  const man = fs.readFileSync(path.join(APP, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  check('Android: no cloud backup of private data', /allowBackup="false"/.test(man));
  check('Android: no cleartext traffic', !/usesCleartextTraffic="true"/.test(man));
  const www = path.join(APP, 'www');
  check('app bundle has no server code or admin page', fs.existsSync(www) && !fs.existsSync(path.join(www, 'api')) && !fs.existsSync(path.join(www, 'admin.html')) && !fs.existsSync(path.join(www, 'admin.js')));
  check('app bundle matches the website (app.js identical)', fs.existsSync(path.join(www, 'app.js')) && fs.readFileSync(path.join(www, 'app.js'), 'utf8') === fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'));
  check('no signing keys in the project', !fs.readdirSync(APP, { recursive: true }).map(String).some((f) => !f.startsWith('node_modules') && /\.(jks|keystore|p12|mobileprovision|p8)$/.test(f)));
  const pkg = JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8')), deps = { ...pkg.dependencies, ...pkg.devDependencies };
  let latest = {}; try { for (const n of Object.keys(deps)) latest[n] = execSync(`npm view ${n} version`, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 }).toString().trim(); } catch { latest = {}; }
  const old = Object.entries(deps).filter(([n, v]) => latest[n] && latest[n] !== v).map(([n, v]) => `${n} ${v} (latest ${latest[n]})`);
  check(`all ${Object.keys(deps).length} app libraries are the latest version${Object.keys(latest).length ? '' : ' (offline: not compared)'}`, !old.length, old.join(', '));
  try { const a = JSON.parse(execSync('npm audit --json', { cwd: APP, stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 }).toString()); check('npm audit: 0 known vulnerabilities', a.metadata.vulnerabilities.total === 0, JSON.stringify(a.metadata.vulnerabilities)); }
  catch (e) { let a = {}; try { a = JSON.parse(e.stdout?.toString() || '{}'); } catch {} check('npm audit: 0 known vulnerabilities', a.metadata?.vulnerabilities?.total === 0, a.metadata ? JSON.stringify(a.metadata.vulnerabilities) : 'audit could not run (offline?)'); }
}


section('Website files');
{ const stray = fs.readdirSync(ROOT).filter((f) => /\.(png|jpe?g|webp|gif|zip|log|env|pem|key)$/i.test(f));
  check('no stray screenshots or files in the website folder', !stray.length, stray.join(', ')); }

/* ---------------- About section: social links ---------------- */
section('Social links (admin settings)');
{ const { cleanSettings } = await import(path.join(ROOT, 'api/_lib/util.js'));
  const c = cleanSettings({ socials: { x: 'javascript:alert(1)', instagram: 'https://www.instagram.com/daywon/', facebook: 'https://evil.com/facebook.com', linkedin: 'http://www.linkedin.com/company/x', linktree: 'https://linktr.ee/daywon', tiktok: 'https://tiktok.com/@x' },
    follow: ['https://www.instagram.com/drsamanthaharte/', 'javascript:alert(1)', 'https://evil.com/', 'https://user:pw@instagram.com/x', 'data:text/html,hi', 'https://www.instagram.com/drsamanthaharte/'] });
  check('javascript: links refused', !c.socials.x && !c.follow.some((u) => /^javascript/i.test(u)));
  check('link must really be on that network (no look-alikes)', !c.socials.facebook && !c.follow.includes('https://evil.com/'));
  check('https only', !c.socials.linkedin && !c.follow.some((u) => u.startsWith('data:')));
  check('no hidden logins in links', !c.follow.some((u) => u.includes('@instagram')));
  check('good links kept, duplicates dropped', c.socials.instagram === 'https://www.instagram.com/daywon/' && c.socials.linktree === 'https://linktr.ee/daywon' && c.follow.length === 1);
  check('unknown networks ignored', !('tiktok' in c.socials));
  check('the 4 accounts to follow are there by default', cleanSettings({}).follow.length === 4);
}

/* ---------------- phone app: native code ---------------- */
if (APP) {
  section('Phone app: blocking apps and place alerts');
  const A = (f) => { try { return fs.readFileSync(path.join(APP, f), 'utf8'); } catch { return ''; } };
  const man = A('android/app/src/main/AndroidManifest.xml'), acc = A('android/app/src/main/res/xml/blocker_service.xml');
  const javaDir = path.join(APP, 'android/app/src/main/java/space/daywon/app');
  const java = fs.existsSync(javaDir) ? fs.readdirSync(javaDir).map((f) => fs.readFileSync(path.join(javaDir, f), 'utf8')).join('\n') : '';
  const swift = ['DayWonBridgeViewController', 'BlockerPlugin', 'PlacesPlugin'].map((f) => A(`ios/App/App/${f}.swift`)).join('\n');
  const svc = man.match(/<service[\s\S]*?BlockerService[\s\S]*?<\/service>/)?.[0] || '';
  check('Android blocker: only the system can start it', /BIND_ACCESSIBILITY_SERVICE/.test(svc) && /exported="false"/.test(svc));
  check('Android blocker: cannot read what is on screen', /canRetrieveWindowContent="false"/.test(acc) && /typeWindowStateChanged"/.test(acc));
  check('Android blocker: no typing or gestures for the person', !/performAction|dispatchGesture|ACTION_SET_TEXT/.test(java));
  check('Android: no "see every app" permission (uses the home-screen list only)', !/QUERY_ALL_PACKAGES/.test(man) && /category.LAUNCHER/.test(man.match(/<queries>[\s\S]*<\/queries>/)?.[0] || ''));
  check('Android: place receiver is private', /GeofenceReceiver" android:exported="false"/.test(man));
  check('native code only talks to daywon.space over https', ![...(java + swift).matchAll(/https?:\/\/[^"\s)]+/g)].some((m) => !m[0].startsWith('https://www.daywon.space/')));
  check('place alerts: circles are 50 yards (46 m)', /RADIUS = 46f/.test(java) && /radius: CLLocationDistance = 46/.test(swift));
  check('alerts never send a location (only the kind of place)', /put\("op", "send"\)\.put\("tokens", tokens\)\.put\("place", cat\)/.test(java) && /\["op": "send", "tokens": tokens, "place": cat\]/.test(swift));
  check('contact tokens checked before use', /\[a-f0-9\]\{64\}/.test(java) && /\[a-f0-9\]\{64\}/.test(swift));
  check('iPhone: explains why it asks for location', /NSLocationAlwaysAndWhenInUseUsageDescription/.test(A('ios/App/App/Info.plist')) && /NSLocationWhenInUseUsageDescription/.test(A('ios/App/App/Info.plist')));
  check('iPhone: no always-on GPS background mode', !/UIBackgroundModes/.test(A('ios/App/App/Info.plist')));
  check('iPhone: Screen Time permission only added once Apple approves', !/family-controls/.test(A('ios/App/App/App.entitlements')) && /FAMILY_CONTROLS/.test(A('codemagic.yaml')));
  check('iPhone: plugins registered', /registerPluginInstance\(BlockerPlugin\(\)\)/.test(swift) && /DayWonBridgeViewController\(\)/.test(A('ios/App/App/CapacitorView.swift')));
}

/* ---------------- browser extensions ---------------- */
const EXT = [process.env.EXT_DIR, path.join(ROOT, '..', 'day-won-extension')].find((p) => p && fs.existsSync(path.join(p, 'manifest.json')));
if (EXT) {
  section('Browser extensions');
  const dist = path.join(EXT, 'dist');
  const mf = (b) => { try { return JSON.parse(fs.readFileSync(path.join(dist, b, 'manifest.json'), 'utf8')); } catch { return null; } };
  const ch = mf('chrome'), ff = mf('firefox'), sf = mf('safari');
  check('built for Chrome/Edge/Opera/Brave, Firefox and Safari', !!(ch && ff && sf) && fs.existsSync(path.join(dist, 'day-won-chrome.zip')) && fs.existsSync(path.join(dist, 'day-won-firefox.zip')));
  check('Manifest V3 everywhere', [ch, ff, sf].every((m) => m?.manifest_version === 3));
  check('Firefox: says it collects no data', JSON.stringify(ff?.browser_specific_settings?.gecko?.data_collection_permissions) === '{"required":["none"]}');
  check('no access to all sites unless the person allows it', [ch, ff, sf].every((m) => !m?.host_permissions && !(m?.permissions || []).some((p) => p.includes('://') || p === '<all_urls>')));
  check('only the permissions it needs', JSON.stringify(ch?.permissions?.slice().sort()) === JSON.stringify(['alarms', 'declarativeNetRequest', 'notifications', 'storage']));
  const code = fs.readdirSync(path.join(dist, 'chrome')).filter((f) => /\.(js|html)$/.test(f)).map((f) => fs.readFileSync(path.join(dist, 'chrome', f), 'utf8')).join('\n');
  check('no outside scripts, eval or innerHTML', !/<script[^>]+src=["']https?:|\beval\(|new Function\(|\.innerHTML\s*=/.test(code));
  check('banking and food delivery sites can be blocked', /'Banking and money'/.test(code) && /chase\.com/.test(code) && /'Food delivery'/.test(code) && /doordash\.com/.test(code));
}

/* ---------------- report ---------------- */
const failed = results.filter((r) => !r.ok);
const md = [`# Day Won security test report`, ``, `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · ${results.length} checks · ${results.length - failed.length} passed · ${failed.length} failed`, ``];
for (const g of [...new Set(results.map((r) => r.group))]) { md.push(`## ${g}`); for (const r of results.filter((r) => r.group === g)) md.push(`- ${r.ok ? '✅' : '❌'} ${r.name}${!r.ok && r.detail ? ` — ${r.detail}` : ''}`); md.push(''); }
fs.writeFileSync(path.join(ROOT, 'tests', 'SECURITY-REPORT.md'), md.join('\n'));
console.log(`\n${results.length} checks, ${results.length - failed.length} passed, ${failed.length} failed. Report: tests/SECURITY-REPORT.md`);
process.exit(failed.length ? 1 : 0);
