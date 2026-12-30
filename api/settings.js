// GET /api/settings: the public settings the home page reads on load, plus which reminder types are switched on.
import { readSettings, configured, smsReady, redisReady, withCors } from './_lib/util.js';

async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
  return res.json({ ...(await readSettings()), emailReady: configured(), smsReady: smsReady(), storeReady: redisReady() });
}
export default withCors(handler);
