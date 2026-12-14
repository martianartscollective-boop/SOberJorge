// GET or POST /api/unsubscribe?t=TOKEN: removes the address completely.
import { configured, redis, page } from './_lib/util.js';

export default async function handler(req, res) {
  if (!configured()) return page(res, 'Not set up', 'Email reminders are not set up on this site yet.', 503);
  const t = String(req.query.t || '');
  const email = t && await redis('GET', `tok:${t}`);
  if (email) { await redis('HDEL', 'subs', email); await redis('DEL', `tok:${t}`); }
  return page(res, 'Unsubscribed', 'Your email address has been deleted. You will not get any more reminders.');
}
