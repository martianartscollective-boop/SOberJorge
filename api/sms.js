// POST /api/sms {op:'start', phone, kind} sends a 6-digit code; {op:'verify', phone, code} turns on the daily text.
// Texts are sent by /api/send-reminders. People stop them by replying STOP (Twilio handles that).
import { randomInt } from 'node:crypto';
import { redis, smsReady, sendSms, normPhone, clientIp, limit, withCors } from './_lib/util.js';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  if (!smsReady()) return res.status(503).json({ error: 'Text reminders are not set up on this site yet.' });
  const phone = normPhone(req.body?.phone);
  if (!phone) return res.status(400).json({ error: 'Enter a mobile number, like 512 555 0123 or +44 7700 900123.' });
  try {
    if (req.body.op === 'start') {
      if (!(await limit(`smsall:${new Date().toISOString().slice(0, 10)}`, 300, 86400))) return res.status(429).json({ error: 'Text sign-ups are paused for today. Try email, or try again tomorrow.' });
      if (!(await limit(`sms:${phone}`, 3, 86400)) || !(await limit(`smsip:${clientIp(req)}`, 10, 86400)))
        return res.status(429).json({ error: 'Too many tries. Try again tomorrow.' });
      const code = String(randomInt(0, 1e6)).padStart(6, '0');
      const kind = req.body.kind === 'partner' ? 'partner' : 'self';
      await redis('SET', `smsv:${phone}`, JSON.stringify({ code, kind, tries: 0 }), 'EX', 600);
      await sendSms(phone, `Day Won code: ${code}. It expires in 10 minutes. Reply STOP to opt out.`);
      return res.json({ ok: true });
    }
    if (req.body.op === 'verify') {
      const v = JSON.parse((await redis('GET', `smsv:${phone}`)) || 'null');
      if (!v) return res.status(400).json({ error: 'That code expired. Send a new one.' });
      if (v.tries >= 5) { await redis('DEL', `smsv:${phone}`); return res.status(429).json({ error: 'Too many wrong codes. Send a new one.' }); }
      if (String(req.body.code || '').trim() !== v.code) {
        await redis('SET', `smsv:${phone}`, JSON.stringify({ ...v, tries: v.tries + 1 }), 'KEEPTTL');
        return res.status(400).json({ error: "That code doesn't match." });
      }
      await redis('HSET', 'smssubs', phone, JSON.stringify({ kind: v.kind, created: Date.now() }));
      await redis('DEL', `smsv:${phone}`);
      await sendSms(phone, "You're set: one short check-in text a day. Reply STOP any time to stop.").catch(() => {});
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'Unknown request.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.code === 21211 || e.code === 21614 ? "That number can't get texts." : 'Something went wrong sending the text. Try again later.' });
  }
}
export default withCors(handler);
