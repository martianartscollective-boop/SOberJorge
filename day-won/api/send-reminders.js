// Run by Vercel Cron (see vercel.json). Sends one reminder to every confirmed email address and phone number.
// The wording can be changed on the admin page (Words on the site, "Reminder emails and texts").
import { configured, smsReady, redis, sendEmail, sendSms, siteUrl, layout, button, readSettings, escapeHtml } from './_lib/util.js';
import { createHash, timingSafeEqual } from 'node:crypto';
const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export const REMIND_DEFAULTS = {
  'remind.self.subject': 'Your daily check-in',
  'remind.self.preview': 'One day at a time.',
  'remind.self.title': 'Did you check your plan today?',
  'remind.self.body': "Don't forget to check your plan today, even if you had a slip. A slip doesn't erase the days you've won.\nOpen your plan, do today's one step, and mark how today went. One day at a time.",
  'remind.self.button': 'Open my plan',
  'remind.self.sms': "Day Won: don't forget to check your plan today, even if you had a slip. One day at a time.",
  'remind.partner.subject': 'Your daily check-in',
  'remind.partner.preview': 'A small check-in goes a long way.',
  'remind.partner.title': 'Check in with your person',
  'remind.partner.body': "A short message or a call today goes a long way, even if they had a slip.\nOpen Day Won to see how they're doing and send them a few kind words.",
  'remind.partner.button': 'Open Day Won',
  'remind.partner.sms': 'Day Won: check in with your person today. A short message goes a long way.',
};

export default async function handler(req, res) {
  if (process.env.CRON_SECRET) { if (!same(req.headers.authorization || '', `Bearer ${process.env.CRON_SECRET}`)) return res.status(401).end('Unauthorized'); }
  else if (!/^vercel-cron\//.test(req.headers['user-agent'] || '')) return res.status(401).end('Unauthorized');
  if (!configured() && !smsReady()) return res.status(503).json({ error: 'Not configured' });
  // Never send twice in one day, whoever calls.
  if (!(await redis('SET', `cron:${new Date().toISOString().slice(0, 10)}`, '1', 'NX', 'EX', 90000))) return res.json({ ok: true, skipped: 'already sent today' });
  const base = siteUrl(), text = (await readSettings()).text || {};
  const t = (kind, k) => { const key = `remind.${kind === 'partner' ? 'partner' : 'self'}.${k}`; return typeof text[key] === 'string' ? text[key] : REMIND_DEFAULTS[key]; };
  const paras = (s) => s.split(/\n+/).filter(Boolean).map((l) => `<p style="font-size:16px;line-height:1.55;color:#404040;margin:0 0 12px">${escapeHtml(l)}</p>`).join('');
  let sent = 0, texts = 0, failed = 0;
  if (configured()) {
    const flat = (await redis('HGETALL', 'subs')) || [];
    for (let i = 0; i < flat.length; i += 2) {
      const email = flat[i], sub = JSON.parse(flat[i + 1] || '{}'), k = sub.kind;
      if (!sub.confirmed) continue;
      const unsub = `${base}/api/unsubscribe?t=${sub.token}`;
      try {
        await sendEmail({
          to: email, subject: t(k, 'subject'), unsubscribeUrl: unsub,
          text: `${t(k, 'title')}\n\n${t(k, 'body')}\n\n${t(k, 'button')}: ${base}\n\nUnsubscribe: ${unsub}`,
          html: layout(escapeHtml(t(k, 'title')), `${paras(t(k, 'body'))}${button(base, escapeHtml(t(k, 'button')))}<p style="font-size:12px;color:#737373"><a href="${unsub}" style="color:#737373">Unsubscribe</a></p>`,
            { banner: true, preview: escapeHtml(t(k, 'preview')) }),
        });
        sent++;
      } catch (e) { console.error(email, e.message); failed++; }
      await new Promise((r) => setTimeout(r, 120)); // stay under Resend's rate limit
    }
  }
  if (smsReady()) {
    const flat = (await redis('HGETALL', 'smssubs')) || [];
    for (let i = 0; i < flat.length; i += 2) {
      const phone = flat[i], sub = JSON.parse(flat[i + 1] || '{}');
      try { await sendSms(phone, `${t(sub.kind, 'sms')} ${base}\nReply STOP to stop.`); texts++; }
      catch (e) { if (e.code === 21610) await redis('HDEL', 'smssubs', phone); else { console.error(phone, e.message); failed++; } }
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  return res.json({ sent, texts, failed });
}
