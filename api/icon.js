// GET /api/icon?n=32|180|192|512|og: the logo coin as a PNG (the og link preview is a JPEG).
// Serves the version saved from /admin.html, or the default file in /icons.
import { redis, redisReady, ICON_FILES } from './_lib/util.js';

export default async function handler(req, res) {
  const n = String(req.query.n || '32');
  const file = ICON_FILES[n] || ICON_FILES[32];
  if (redisReady() && ICON_FILES[n]) {
    try {
      const b = await redis('GET', `icon:${n}`);
      if (b) {
        res.setHeader('Content-Type', b.startsWith('/9j/') ? 'image/jpeg' : 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=86400');
        return res.send(Buffer.from(b, 'base64'));
      }
    } catch {}
  }
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  return res.redirect(302, `/icons/${file}`);
}
