// Alag Mobile Shop app (app.html) ka offline: pehle internet, na ho to aakhri copy.
// Sirf platform ke bahar wale link (jaise easyinstalment) par lagta hai; apps.qureshibrothers.digital par platform ka sw.js hi chalta hai (client-app.js lagata hai).
const C = 'ms-app-v1';
const SRC = 'https://apps.qureshibrothers.digital/';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['app.html', 'app-manifest.json', 'app-icon.svg', 'app-icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin && !u.href.startsWith(SRC)) return; // Supabase waghera: seedha internet
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
