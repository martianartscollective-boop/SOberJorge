// GET /api/confirm?t=TOKEN: confirms a subscription from the email link.
import { configured, redis, page } from './_lib/util.js';

export default async function handler(req, res) {
  if (!configured()) return page(res, 'Not set up', 'Email reminders are not set up on this site yet.', 503);
  const t = String(req.query.t || '');
  const email = t && await redis('GET', `tok:${t}`);
  if (!email) return page(res, 'Link expired', 'This link is no longer valid. Sign up again from the site.', 404);
  const sub = JSON.parse((await redis('HGET', 'subs', email)) || '{}');
  await redis('HSET', 'subs', email, JSON.stringify({ ...sub, token: t, confirmed: true }));
  return page(res, "You're set", "You'll get one short reminder a day. Every email has an unsubscribe link.");
}
