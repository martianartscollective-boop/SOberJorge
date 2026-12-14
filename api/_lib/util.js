// Shared helpers for the reminder functions. No npm packages: Upstash Redis and Resend are called over HTTPS.
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const redisReady = () => Boolean(REDIS_URL && REDIS_TOKEN);
export const configured = () => Boolean(redisReady() && process.env.RESEND_API_KEY && process.env.REMINDER_FROM);

// Site-wide chip settings, edited from /admin.html.
export const DEFAULT_SETTINGS = { enabled: true, visitorChips: 11, userMaxChips: 30, chipSize: 1, fallSpeed: 1, hideWhileTyping: true };
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
export const cleanSettings = (o = {}) => ({
  enabled: o.enabled !== undefined ? Boolean(o.enabled) : DEFAULT_SETTINGS.enabled,
  visitorChips: Math.round(num(o.visitorChips, 0, 11, DEFAULT_SETTINGS.visitorChips)),
  userMaxChips: Math.round(num(o.userMaxChips, 0, 30, DEFAULT_SETTINGS.userMaxChips)),
  chipSize: num(o.chipSize, 0.5, 1.5, DEFAULT_SETTINGS.chipSize),
  fallSpeed: num(o.fallSpeed, 0.3, 2, DEFAULT_SETTINGS.fallSpeed),
  hideWhileTyping: o.hideWhileTyping !== undefined ? Boolean(o.hideWhileTyping) : DEFAULT_SETTINGS.hideWhileTyping,
});
export async function readSettings() {
  if (!redisReady()) return { ...DEFAULT_SETTINGS };
  try { return cleanSettings(JSON.parse((await redis('GET', 'settings')) || '{}')); } catch { return { ...DEFAULT_SETTINGS }; }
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

export const siteUrl = (req) => (process.env.SITE_URL || `https://${req.headers['x-forwarded-host'] || req.headers.host}`).replace(/\/$/, '');
export const token = () => crypto.randomUUID().replace(/-/g, '');
export const validEmail = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Plain, discreet email layout: nothing in the subject or preview says what the reminder is about.
export const layout = (title, bodyHtml) => `<!DOCTYPE html><html><body style="margin:0;background:#eef2ff;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">
<div style="max-width:480px;margin:0 auto;padding:40px 24px">
<div style="font-weight:900;letter-spacing:4px;font-size:14px;margin-bottom:28px">DAY WON</div>
<div style="background:#fff;border-radius:20px;padding:28px">
<h1 style="font-size:22px;font-weight:600;margin:0 0 12px">${title}</h1>${bodyHtml}</div></div></body></html>`;

export const button = (href, label) => `<p style="margin:24px 0 8px"><a href="${href}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;padding:14px 22px;border-radius:99px;font-weight:600">${label}</a></p>`;

export const page = (res, title, msg, status = 200) => res.status(status).setHeader('Content-Type', 'text/html; charset=utf-8')
  .send(layout(escapeHtml(title), `<p style="font-size:15px;line-height:1.5;color:#404040">${escapeHtml(msg)}</p><p><a href="/" style="color:#0e2ac5;font-weight:600">Back to Day Won</a></p>`));
