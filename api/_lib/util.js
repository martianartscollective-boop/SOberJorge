import { createHash } from 'node:crypto';
// Shared helpers for the reminder functions. No npm packages: Upstash Redis and Resend are called over HTTPS.
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const redisReady = () => Boolean(REDIS_URL && REDIS_TOKEN);
export const configured = () => Boolean(redisReady() && process.env.RESEND_API_KEY && process.env.REMINDER_FROM);
export const smsReady = () => Boolean(redisReady() && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (process.env.TWILIO_FROM || process.env.TWILIO_MESSAGING_SERVICE_SID));

// Site-wide settings, edited from /admin.html.
export const DEFAULT_BRAND = { c1: '#5175ff', c2: '#0e2ac5', c3: '#020b40', ink: '#ffffff', text: '1' };
export const DEFAULT_SETTINGS = {
  enabled: true, visitorChips: 11, userMaxChips: 30, chipSize: 1, fallSpeed: 1, hideWhileTyping: true,
  dailyCheckin: true, calculator: true, appBlocker: true, reels: true, tips: true, partner: true, tricksAutoPublish: false,
  supporterNote: "It's strongly recommended to do this with a peer mentor, sponsor, partner or someone who supports you. Sit down together for these questions if you can.",
  brand: DEFAULT_BRAND, iconV: 0, socials: {},
  follow: ["https://www.instagram.com/drsamanthaharte/", "https://www.instagram.com/mocktailsandmarathons/", "https://www.instagram.com/midlife.mentor/", "https://www.instagram.com/campsoberfest/"],
};
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const bool = (v, d) => (v !== undefined ? Boolean(v) : d);
const hex = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const D = DEFAULT_SETTINGS;
export const cleanSettings = (o = {}) => ({
  enabled: bool(o.enabled, D.enabled),
  visitorChips: Math.round(num(o.visitorChips, 0, 11, D.visitorChips)),
  userMaxChips: Math.round(num(o.userMaxChips, 0, 30, D.userMaxChips)),
  chipSize: num(o.chipSize, 0.5, 1.5, D.chipSize),
  fallSpeed: num(o.fallSpeed, 0.3, 2, D.fallSpeed),
  hideWhileTyping: bool(o.hideWhileTyping, D.hideWhileTyping),
  dailyCheckin: bool(o.dailyCheckin, D.dailyCheckin),
  calculator: bool(o.calculator, D.calculator),
  appBlocker: bool(o.appBlocker, D.appBlocker),
  reels: bool(o.reels, D.reels),
  tips: bool(o.tips, D.tips),
  partner: bool(o.partner, D.partner),
  tricksAutoPublish: bool(o.tricksAutoPublish, D.tricksAutoPublish),
  supporterNote: typeof o.supporterNote === 'string' ? o.supporterNote.trim().slice(0, 300) : D.supporterNote,
  brand: {
    c1: hex(o.brand?.c1, DEFAULT_BRAND.c1), c2: hex(o.brand?.c2, DEFAULT_BRAND.c2), c3: hex(o.brand?.c3, DEFAULT_BRAND.c3),
    ink: hex(o.brand?.ink, DEFAULT_BRAND.ink),
    text: typeof o.brand?.text === 'string' && o.brand.text.trim() ? o.brand.text.trim().slice(0, 3) : DEFAULT_BRAND.text,
  },
  iconV: Math.round(num(o.iconV, 0, 1e13, 0)),
  text: cleanText(o.text),
  socials: cleanSocials(o.socials),
  follow: Array.isArray(o.follow) ? [...new Set(o.follow.map(cleanUrl).filter((x) => x && FOLLOW_HOSTS.test(new URL(x).hostname)))].slice(0, 20) : D.follow,
});
// Social links: https only, and each one must really be on that network.
const SOCIAL_HOSTS = { x: /^(www\.)?(x|twitter)\.com$/, instagram: /^(www\.)?instagram\.com$/, facebook: /^(www\.|m\.)?(facebook|fb)\.com$/, linkedin: /^([a-z]{2,3}\.|www\.)?linkedin\.com$/, linktree: /^(www\.)?linktr\.ee$/ };
const FOLLOW_HOSTS = /^(www\.)?(instagram\.com|tiktok\.com|x\.com|twitter\.com|youtube\.com|threads\.(net|com)|facebook\.com|linktr\.ee)$/;
function cleanUrl(v) {
  if (typeof v !== 'string' || v.length > 200) return '';
  try { const x = new URL(v.trim()); return x.protocol === 'https:' && !x.username && !x.password ? x.href : ''; } catch { return ''; }
}
function cleanSocials(o) {
  const out = {};
  if (o && typeof o === 'object') for (const [k, re] of Object.entries(SOCIAL_HOSTS)) { const v = cleanUrl(o[k]); if (v && re.test(new URL(v).hostname)) out[k] = v; }
  return out;
}
// Admin-edited wording: only changed lines are stored. Keys look like "hero.title"; values are plain text.
function cleanText(t) {
  const out = {};
  if (!t || typeof t !== 'object') return out;
  for (const [k, v] of Object.entries(t).slice(0, 1500)) {
    if (/^[a-z0-9_.-]{1,64}$/i.test(k) && typeof v === 'string') out[k] = v.replace(/\r/g, '').slice(0, 2000);
  }
  return out;
}
export async function readSettings() {
  if (!redisReady()) return cleanSettings({});
  try { return cleanSettings(JSON.parse((await redis('GET', 'settings')) || '{}')); } catch { return cleanSettings({}); }
}

export async function redis(...command) {
  const r = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis error ${r.status}`);
  return j.result;
}

export async function sendEmail({ to, subject, text, html, unsubscribeUrl }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.REMINDER_FROM, to, subject, text, html,
      headers: unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>` } : undefined,
    }),
  });
  if (!r.ok) throw new Error(`Resend error ${r.status}: ${await r.text()}`);
}

// Links in emails always point at the real site, never at a host name taken from the request (stops link spoofing).
export const siteUrl = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://www.daywon.space')).replace(/\/$/, '');
export const token = () => crypto.randomUUID().replace(/-/g, '');
export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// The logo coin, served from the site (it follows the admin logo settings).
const LOGO_URL = `${(process.env.SITE_URL || 'https://www.daywon.space').replace(/\/$/, '')}/api/icon?n=192`;

// Plain, discreet email layout: nothing in the subject or preview says what the reminder is about.
const BANNER_URL = `${(process.env.SITE_URL || 'https://www.daywon.space').replace(/\/$/, '')}/api/icon?n=og`;
// opts.preview: the line inboxes show next to the subject. opts.banner: the big Day Won picture on top.
export const layout = (title, bodyHtml, opts = {}) => `<!DOCTYPE html><html><body style="margin:0;background:#eef2ff;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">
${opts.preview ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${opts.preview}</div>` : ''}
<div style="max-width:480px;margin:0 auto;padding:40px 24px">
${opts.banner ? '' : `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:28px"><tr><td style="padding-right:10px;vertical-align:middle"><img src="${LOGO_URL}" width="36" height="36" alt="" style="display:block;border:0;border-radius:50%"></td><td style="font-weight:900;letter-spacing:4px;font-size:14px;vertical-align:middle">DAY WON</td></tr></table>`}
${opts.banner ? `<img src="${BANNER_URL}" width="480" alt="Day Won" style="display:block;width:100%;max-width:100%;height:auto;border:0;border-radius:20px;margin:0 0 14px">` : ''}
<div style="background:#fff;border-radius:20px;padding:28px">
<h1 style="font-size:22px;font-weight:600;margin:0 0 12px">${title}</h1>${bodyHtml}</div></div></body></html>`;

export const button = (href, label) => `<p style="margin:24px 0 8px"><a href="${href}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;padding:14px 22px;border-radius:99px;font-weight:600">${label}</a></p>`;

export const page = (res, title, msg, status = 200) => res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8')
  .send(layout(escapeHtml(title), `<p style="font-size:15px;line-height:1.5;color:#404040">${escapeHtml(msg)}</p><p><a href="/" style="color:#0e2ac5;font-weight:600">Back to Day Won</a></p>`));

// Logo images. The static files in /icons are the defaults; the admin page can replace them.
export const ICON_SIZES = ['32', '180', '192', '512', 'og'];
export const ICON_FILES = { 32: 'icon-32.png', 180: 'apple-touch-icon.png', 192: 'icon-192.png', 512: 'icon-512.png', og: 'og-image.jpg' };

// Text messages through Twilio (no npm package).
export async function sendSms(to, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID, tok = process.env.TWILIO_AUTH_TOKEN;
  const form = new URLSearchParams({ To: to, Body: body });
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) form.set('MessagingServiceSid', process.env.TWILIO_MESSAGING_SERVICE_SID);
  else form.set('From', process.env.TWILIO_FROM);
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${sid}:${tok}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  });
  if (!r.ok) { const j = await r.json().catch(() => ({})); const e = new Error(j.message || `Twilio error ${r.status}`); e.code = j.code; throw e; }
}
// US numbers can be typed without +1.
export const normPhone = (v) => { let d = String(v || '').replace(/[^\d+]/g, ''); if (!d.startsWith('+')) d = d.length === 10 ? '+1' + d : d.length === 11 && d[0] === '1' ? '+' + d : '+' + d; return /^\+[1-9]\d{7,14}$/.test(d) ? d : ''; };

// Only a one-way scrambled version of the IP is ever stored (in short-lived spam limits), never the IP itself.
export const clientIp = (req) => createHash('sha256').update('daywon:' + String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim()).digest('hex').slice(0, 24);
// Returns true while under the limit.
export async function limit(key, max, seconds) {
  const n = await redis('INCR', `rl:${key}`);
  if (n === 1) await redis('EXPIRE', `rl:${key}`, seconds);
  return n <= max;
}

// The phone apps (iOS: capacitor://localhost, Android: https://localhost) call the API from another origin.
// Only those origins get CORS access; browsers on any other site are refused by the browser.
const APP_ORIGINS = new Set(['capacitor://localhost', 'https://localhost', 'ionic://localhost']);
export const withCors = (handler) => async (req, res) => {
  const origin = req.headers.origin;
  if (origin && APP_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  return handler(req, res);
};
