// GET /api/settings: the public chip settings the home page reads on load.
import { readSettings } from './_lib/util.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
  return res.json(await readSettings());
}
