// POST /api/subscribe {email, kind}: stores a pending subscription and sends a confirmation link (double opt-in).
import { configured, redis, sendEmail, siteUrl, token, validEmail, layout, button, withCors, clientIp, limit } from './_lib/util.js';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  if (!configured()) return res.status(503).json({ error: 'Email reminders are not set up on this site yet.' });
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  try {
    // Abuse limits: 10 sign-ups per connection and 500 for the whole site per day, 3 emails per address.
    if (!(await limit(`subip:${clientIp(req)}`, 10, 86400)) || !(await limit(`suball:${new Date().toISOString().slice(0, 10)}`, 500, 86400)))
      return res.status(429).json({ error: 'Too many tries. Try again tomorrow.' });
    const tries = await redis('INCR', `rl:${email}`);
    if (tries === 1) await redis('EXPIRE', `rl:${email}`, 86400);
    if (tries > 3) return res.status(429).json({ error: 'Too many tries. Check your inbox, or try again tomorrow.' });

    const existing = await redis('HGET', 'subs', email);
    if (existing && JSON.parse(existing).confirmed) return res.json({ ok: true });

    const t = token();
    await redis('HSET', 'subs', email, JSON.stringify({ token: t, confirmed: false, created: Date.now(), kind: req.body?.kind === 'partner' ? 'partner' : 'self' }));
    await redis('SET', `tok:${t}`, email);
    const base = siteUrl();
    const confirm = `${base}/api/confirm?t=${t}`;
    await sendEmail({
      to: email,
      subject: 'Confirm your daily check-in',
      text: `Tap to start your daily check-in emails: ${confirm}\n\nIf you didn't ask for this, ignore this email.`,
      html: layout('Confirm your daily check-in', `<p style="font-size:15px;line-height:1.5;color:#404040">Tap below to get one short reminder a day.</p>${button(confirm, 'Start my reminders')}<p style="font-size:12px;color:#737373">If you didn't ask for this, ignore this email and nothing will be sent.</p>`),
    });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Something went wrong. Try again later.' });
  }
}
export default withCors(handler);
