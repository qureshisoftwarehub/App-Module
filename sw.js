// Network pehle, internet na ho (ya bohat slow ho) to phone wali copy. Kaam karne ka tareeqa: NOTES.md #11
const C = 'qsh-v72';
const FILES = ['./', 'style.css', 'app.js', 'client-app.js', 'demo-clear.js', 'urdu.js', 'urdu-demo.js', 'module-admin.js', 'supabase.min.js', 'config.json', 'icon.svg', 'login-picture.jpg', 'gas-cylinder/cylinder.svg', 'fonts/noto-nastaliq-urdu.woff2', 'fonts/poppins-latin-600-normal.woff2', 'fonts/poppins-latin-700-normal.woff2', 'fonts/poppins-latin-800-normal.woff2', 'manifest.json'];
const SLOW = 6000; // itni der jawab na aaye aur phone mein copy ho to copy kholo
// Bahar ki files jo badalti nahi (fonts, excel, scanner): pehle phone wali copy
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'unpkg.com'];
const isLogo = u => /\/storage\/v1\/object\/public\/client-app-logos\/.+\.png$/.test(u.pathname);
const ours = u => u.origin === location.origin;
const fixed = u => CDN.includes(u.hostname) || isLogo(u);
// Apni files: ?app=, ?shop=, ?<waqt> se file nahi badalti, is liye ek hi copy
const keyOf = u => ours(u) ? u.origin + u.pathname.replace(/\/index\.html$/, '/') : u.href;
const isCode = u => /(\/|\.html|\.js|\.json|\.css)$/.test(u.pathname);

const copyOf = async k => (await caches.open(C)).match(k);
const keep = async (k, r) => { try { await (await caches.open(C)).put(k, r); } catch (e) { /* phone mein jagah nahi */ } };
const outside = u => fetch(u.href, { mode: 'cors', credentials: 'omit' });

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(bringOld().catch(() => {}).then(() => self.clients.claim())); });
// Naya version aaye to purani copy ki files saath laao, warna update ke foran baad net jaye to app na khule
async function bringOld() {
  const c = await caches.open(C);
  for (const name of await caches.keys()) {
    if (name === C || name === 'qsh-data') continue; // qsh-data: client-app.js qshKeep
    if (/^qsh-/.test(name)) {
      const old = await caches.open(name), last = new Map();
      for (const rq of await old.keys()) last.set(keyOf(new URL(rq.url)), rq);
      for (const [k, rq] of last) { if (await c.match(k)) continue; const r = await old.match(rq); if (r && r.status === 200) await keep(k, r); }
    }
    await caches.delete(name);
  }
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (ours(u)) e.respondWith(own(e, u));
  else if (fixed(u)) e.respondWith(copyOf(keyOf(u)).then(m => m || outside(u).then(r => {
    if (r.status === 200) e.waitUntil(keep(keyOf(u), r.clone()));
    return r;
  })).catch(() => fetch(e.request)));
});
async function own(e, u) {
  const k = keyOf(u), nav = e.request.mode === 'navigate';
  // Pages/code hamesha taaza (browser ki purani copy nahi)
  const net = (nav || isCode(u) ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin', redirect: nav ? 'manual' : 'follow' }) : fetch(e.request)).then(async r => {
    if (r.status === 200) e.waitUntil(keep(k, r.clone()));
    else if (r.status >= 500) return (await copyOf(k)) || r;
    return r;
  });
  const slow = new Promise(r => setTimeout(r, SLOW)).then(() => copyOf(k)).then(m => m || net);
  slow.catch(() => {});
  try { return await Promise.race([net, slow]); } catch (x) { return (await copyOf(k)) || Response.error(); }
}

// client-app.js batata hai ke page ne kaun si files lin (pehli dafa wo is ke aane se pehle load ho chuki hoti hain)
self.addEventListener('message', e => {
  if (!e.data || !Array.isArray(e.data.keep)) return;
  e.waitUntil(Promise.all(e.data.keep.map(async h => {
    try {
      const u = new URL(h), k = keyOf(u);
      if (!(ours(u) || fixed(u)) || await copyOf(k)) return;
      const r = await (ours(u) ? fetch(k, { credentials: 'same-origin' }) : outside(u));
      if (r.status === 200) await keep(k, r);
    } catch (x) { /* agli dafa */ }
  })));
});
