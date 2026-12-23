/* sw.js (2026-12-23) - Boxscore Insider Basketball: keeps the last copy of each page so the installed app opens with no
   connection. Network first, saved copy only when the network fails; build-check requests (?_=) are never answered from the copy. */
const C = 'bx-nba-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('_')) return;
  const key = u.origin + u.pathname;
  e.respondWith(fetch(r).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)); } return res; })
    .catch(() => caches.match(key).then(m => m || Response.error())));
});
