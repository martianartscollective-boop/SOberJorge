// Run by Vercel Cron (see vercel.json). Sends one discreet reminder to every confirmed address.
import { configured, redis, sendEmail, siteUrl, layout, button } from './_lib/util.js';

export default async function handler(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end('Unauthorized');
  if (!configured()) return res.status(503).json({ error: 'Not configured' });
  const flat = (await redis('HGETALL', 'subs')) || [];
  const base = siteUrl(req);
  let sent = 0, failed = 0;
  for (let i = 0; i < flat.length; i += 2) {
    const email = flat[i], sub = JSON.parse(flat[i + 1] || '{}');
    if (!sub.confirmed) continue;
    const unsub = `${base}/api/unsubscribe?t=${sub.token}`;
    try {
      await sendEmail({
        to: email,
        subject: 'Your daily check-in',
        unsubscribeUrl: unsub,
        text: `Time for today's check-in: ${base}\n\nUnsubscribe: ${unsub}`,
        html: layout("Time for today's check-in", `<p style="font-size:15px;line-height:1.5;color:#404040">One day at a time. Open your plan and mark today.</p>${button(base, 'Open Day Won')}<p style="font-size:12px;color:#737373"><a href="${unsub}" style="color:#737373">Unsubscribe</a></p>`),
      });
      sent++;
    } catch (e) { console.error(email, e.message); failed++; }
    await new Promise((r) => setTimeout(r, 120)); // stay under Resend's rate limit
  }
  return res.json({ sent, failed });
}
