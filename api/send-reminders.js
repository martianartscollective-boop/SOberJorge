// Run by Vercel Cron (see vercel.json). Sends one discreet reminder to every confirmed email address and phone number.
import { configured, smsReady, redis, sendEmail, sendSms, siteUrl, layout, button } from './_lib/util.js';

const COPY = {
  self: { subject: 'Your daily check-in', title: "Time for today's check-in", body: 'One day at a time. Open your plan and mark today.', sms: 'Daily check-in: one day at a time.' },
  partner: { subject: 'Your daily check-in', title: 'Check in with your person', body: "A short message or a call today goes a long way. Open Day Won to see how they're doing.", sms: 'Daily check-in: reach out to your person today.' },
};

export default async function handler(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end('Unauthorized');
  if (!configured() && !smsReady()) return res.status(503).json({ error: 'Not configured' });
  const base = siteUrl(req);
  let sent = 0, texts = 0, failed = 0;
  if (configured()) {
    const flat = (await redis('HGETALL', 'subs')) || [];
    for (let i = 0; i < flat.length; i += 2) {
      const email = flat[i], sub = JSON.parse(flat[i + 1] || '{}'), c = COPY[sub.kind] || COPY.self;
      if (!sub.confirmed) continue;
      const unsub = `${base}/api/unsubscribe?t=${sub.token}`;
      try {
        await sendEmail({
          to: email, subject: c.subject, unsubscribeUrl: unsub,
          text: `${c.body}\n${base}\n\nUnsubscribe: ${unsub}`,
          html: layout(c.title, `<p style="font-size:15px;line-height:1.5;color:#404040">${c.body}</p>${button(base, 'Open Day Won')}<p style="font-size:12px;color:#737373"><a href="${unsub}" style="color:#737373">Unsubscribe</a></p>`),
        });
        sent++;
      } catch (e) { console.error(email, e.message); failed++; }
      await new Promise((r) => setTimeout(r, 120)); // stay under Resend's rate limit
    }
  }
  if (smsReady()) {
    const flat = (await redis('HGETALL', 'smssubs')) || [];
    for (let i = 0; i < flat.length; i += 2) {
      const phone = flat[i], sub = JSON.parse(flat[i + 1] || '{}'), c = COPY[sub.kind] || COPY.self;
      try { await sendSms(phone, `${c.sms} ${base}\nReply STOP to stop.`); texts++; }
      catch (e) { if (e.code === 21610) await redis('HDEL', 'smssubs', phone); else { console.error(phone, e.message); failed++; } }
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  return res.json({ sent, texts, failed });
}
