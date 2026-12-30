/* Day Won service worker: lets the site install as an app and open without a connection.
   Network first, so updates show up right away; the cache is only a fallback. Never caches /api. */
const CACHE = 'daywon-v3';
const CORE = ['/', '/app.js', '/vendor/three.min.js', '/fonts/fonts.css', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.pathname.startsWith('/api/') || u.pathname.startsWith('/admin')) return;
  const ok = u.origin === location.origin;
  if (!ok) return;
  e.respondWith(fetch(r).then(res => { if (res.ok && (res.type === 'basic' || res.type === 'cors')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? '/' : r, copy)); } return res; })
    .catch(() => caches.match(r.mode === 'navigate' ? '/' : r).then(m => m || Response.error())));
});
