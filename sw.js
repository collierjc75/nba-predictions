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
/* 2026-12-24: game-day pick alerts. The push carries no text; the message is read from the server and shown. */
self.addEventListener('push', e => {
  e.waitUntil(fetch('https://live.servevolley.com/nba_push_msg.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).catch(() => ({}))
    .then(m => self.registration.showNotification(m.title || 'NBA picks are posted', { body: m.body || 'Open Boxscore Insider Basketball for today’s games.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'bx-picks', data: { url: m.url || 'app.html' } })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL((e.notification.data && e.notification.data.url) || 'app.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if (c.url.split('?')[0] === url && 'focus' in c) return c.focus(); return self.clients.openWindow(url); }));
});
