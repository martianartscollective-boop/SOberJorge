// Link previews. When someone pastes the site into iMessage, WhatsApp, Facebook, Slack and so on, the app fetches
// the page to draw a preview card. vercel.json sends those fetchers here, so the title and text edited on the
// admin page (Words on the site, "Link preview") show up. People always get the normal page.
import { readSettings, escapeHtml } from './_lib/util.js';

export const OG_DEFAULTS = {
  'og.title': 'Day Won: one day. One chip.',
  'og.description': "Earn a chip for each day you're sober. A private recovery plan, one day at a time.",
};

export default async function handler(req, res) {
  const s = await readSettings().catch(() => ({ text: {} }));
  const t = (k) => escapeHtml(typeof s.text?.[k] === 'string' && s.text[k].trim() ? s.text[k] : OG_DEFAULTS[k]);
  const base = 'https://www.daywon.space', img = `${base}/api/icon?n=og&v=${s.iconV || 0}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${t('og.title')}</title>
<meta name="description" content="${t('og.description')}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Day Won">
<meta property="og:title" content="${t('og.title')}"><meta property="og:description" content="${t('og.description')}">
<meta property="og:url" content="${base}/"><meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t('og.title')}">
<meta name="twitter:description" content="${t('og.description')}"><meta name="twitter:image" content="${img}">
<link rel="canonical" href="${base}/"></head><body><h1>${t('og.title')}</h1><p>${t('og.description')}</p><p><a href="${base}/">Open Day Won</a></p></body></html>`);
}
