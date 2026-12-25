/* Baghair net app kholna (Irum 25 Dec 2026). Ye file hub, ms/app.html aur har module ke <head> mein hai, is liye yahin. NOTES.md #11 */
(function () {
  var root = new URL('.', document.currentScript.src).href;

  // 1) sw.js har page se lage (sirf ms/app.html kholne wale client ko bhi), aur is page ki files phone mein rakhe
  // Wo files jo app baad mein maangti hai (Excel, QR, scanner, azan): pehle se phone mein
  var LATER = {
    'ms': ['ms/customer.js', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'],
    'khata': ['khata/xlsx.full.min.js'], 'restaurant': ['restaurant/qrcode.js'], 'qaza-namaz-tracker': ['qaza-namaz-tracker/azan.mp3'],
    'water-supply': ['https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'],
    'bike-workshop': ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js']
  };
  function keepFiles() {
    navigator.serviceWorker.ready.then(function (r) {
      var l = [location.href].concat(performance.getEntriesByType('resource').map(function (x) { return x.name; }),
        (LATER[location.pathname.split('/')[1]] || []).map(function (f) { return new URL(f, root).href; }));
      if (r.active) r.active.postMessage({ keep: l.filter(function (h, i) { return /^http/.test(h) && l.indexOf(h) === i; }) });
    }).catch(function () {});
  }
  if ('serviceWorker' in navigator && window.isSecureContext && root === location.origin + '/') {
    var began = false, start = function () {
      if (began) return; began = true;
      navigator.serviceWorker.register(root + 'sw.js', { scope: root }).then(keepFiles).catch(function () {});
      setTimeout(keepFiles, 5000); // login ke baad aane wali files
    };
    if (document.readyState === 'complete') start(); else { addEventListener('load', start); setTimeout(start, 4000); }
  }

  // Jin modules ka data seedha server se aata hai (water-supply, silver-jewellers): aakhri data phone mein, baghair net sirf dekhne ke liye.
  // Cache storage mein, taake localStorage (baaqi apps ki entries) na bhare. sw.js isay nahi mitata.
  var BOX = 'qsh-data', at = function (k) { return root + 'qsh-data/' + encodeURIComponent(k); };
  window.qshKeep = function (k, o) { try { return caches.open(BOX).then(function (c) { return c.put(at(k), new Response(JSON.stringify(o))); }).catch(function () {}); } catch (e) { return Promise.resolve(); } };
  window.qshKept = function (k) { try { return caches.open(BOX).then(function (c) { return c.match(at(k)); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } };

  // 2) Login ki chabi (token) 1 ghante ki hoti hai; net na ho to nayi nahi milti aur supabase "login nahi" kehta hai (30 sec baad).
  // Net na hone par phone wala login hi maano. Server ko purani chabi kabhi nahi jati; asli hifazat server (RLS) par hi hai.
  // Wifi jura ho par us mein net na ho to phone "online" hi kehta hai: is liye aakhri nakaam koshish bhi yaad (20 sec, agle page tak)
  var NO = 'qsh_no_net', failAt = 0;
  try { failAt = +sessionStorage.getItem(NO) || 0; } catch (e) {}
  function net(ok) { failAt = ok ? 0 : Date.now(); try { if (ok) sessionStorage.removeItem(NO); else sessionStorage.setItem(NO, failAt); } catch (e) {} }
  function off() { return navigator.onLine === false || Date.now() - failAt < 20000; }
  function wait(ms) { // net na hone ka pata chal jaye to poora intezar nahi
    return new Promise(function (r) { var t = Date.now(), h = setInterval(function () { var d = Date.now() - t; if (d >= ms || (d >= 500 && off())) { clearInterval(h); r(null); } }, 100); });
  }
  function patch(c) {
    var auth = c.auth, sKey = auth.storageKey, getS = auth.getSession.bind(auth), out = auth.signOut.bind(auth), rpc = c.rpc.bind(c), old = null;
    function saved() {
      return Promise.resolve(auth.storage.getItem(sKey)).then(function (t) { t = JSON.parse(t); return t && t.access_token && t.refresh_token && t.user ? t : null; }).catch(function () { return null; });
    }
    auth.getSession = async function () {
      var p = getS();
      p.then(function (r) { if (r && r.data && r.data.session) old = null; }, function () {});
      if (!(await saved())) return p;
      var r = await Promise.race([p.catch(function () { return null; }), wait(6000)]);
      if (r && r.data && r.data.session) return r;
      var s = await saved(); // chabi waqai radd hui ho to supabase isay mita chuka hota hai
      if (!s) return p;
      if (s.expires_at && s.expires_at * 1000 <= Date.now()) old = s.access_token;
      return { data: { session: s }, error: null };
    };
    // Net na ho to supabase logout nahi karta; phone se login phir bhi hatao
    auth.signOut = async function (o) {
      var r = await Promise.race([out(o).catch(function (e) { return { error: e }; }), wait(5000)]);
      if (!o || o.scope !== 'others') { if (await saved()) { await auth.storage.removeItem(sKey); r = null; } }
      return r || { error: null };
    };
    // hub_my_context (dukan, role, license): aakhri jawab phone mein, isi login ke naam se
    async function context(q) {
      var s = await saved(), k = s && 'qsh_ctx_' + s.user.id, last = null;
      try { last = k && JSON.parse(localStorage.getItem(k)); } catch (e) {}
      var p = Promise.resolve(q).then(function (r) { if (r && r.data && k) try { localStorage.setItem(k, JSON.stringify(r.data)); } catch (e) {} return r; });
      if (!last) return p;
      var r = await Promise.race([p.catch(function () { return null; }), wait(8000)]);
      return r && !(r.error && !r.status) ? r : { data: last, error: null };
    }
    c.rpc = function (fn) { var q = rpc.apply(null, arguments); return fn === 'hub_my_context' ? context(q) : q; };
    return function (h) { return !!old && new Headers(h || {}).get('authorization') === 'Bearer ' + old; };
  }
  function wrap(lib) {
    if (!lib || !lib.createClient || lib.qshOffline) return lib;
    return Object.assign({}, lib, { qshOffline: true, createClient: function (url, key, o) {
      o = o || {};
      var isOld = null, real = (o.global && o.global.fetch) || function (a, b) { return fetch(a, b); };
      var c = lib.createClient(url, key, Object.assign({}, o, { global: Object.assign({}, o.global, { fetch: function (a, b) {
        return isOld && isOld(b && b.headers) ? Promise.reject(new TypeError('Failed to fetch'))
          : real(a, b).then(function (r) { net(true); return r; }, function (e) { if (!e || e.name !== 'AbortError') net(false); throw e; });
      } }) }));
      isOld = patch(c);
      return c;
    } });
  }
  var lib = wrap(window.supabase);
  Object.defineProperty(window, 'supabase', { configurable: true, enumerable: true, get: function () { return lib; }, set: function (x) { lib = wrap(x); } });
})();

/* Har client ki apni app (Irum 22 Dec 2026): link "/?app=<code>&shop=<link naam>" (Mobile Shop: ms/app.html?shop=<link naam>).
   Dukan ka logo + naam: phone ke icon par, login screen par, tab mein. Data Super Admin > Client > "Client ki apni app" se
   public bucket "client-app-logos" mein jata hai: <link naam>/app.json, <code>.json (manifest), icon PNG.
   Ye file hub, ms/app.html aur har module ke <head> mein hai; shop link na ho to kuch nahi karti. */
(function () {
  var KEY = 'qsh_shop', BUCKET = 'client-app-logos', shop = null, app = null;
  try {
    var q = new URLSearchParams(location.search);
    if (q.has('shop')) sessionStorage.setItem(KEY, String(q.get('shop')).toLowerCase());
    else if (q.has('app') || (/\/app\.html$/.test(location.pathname))) sessionStorage.removeItem(KEY); // aam link: pichli dukan ka logo na rahe
    shop = sessionStorage.getItem(KEY);
    if (shop && !/^[a-z0-9][a-z0-9-]{1,39}$/.test(shop)) { shop = null; sessionStorage.removeItem(KEY); }
  } catch (e) {}
  window.CLIENT_APP = null; window.CLIENT_APP_READY = null;
  if (!shop) return;

  var root = new URL('.', document.currentScript.src).href; // platform ka link (easyinstalment jaise doosre link par bhi sahi)
  var FOLD = { 'jewellers': 'jw', 'ms': 'ms', 'khata': 'kh', 'school-management-system': 'sc', 'water-supply': 'ws', 'easy-paisa': 'pt', 'silver-jewellers': 'ss', 'death-committee': 'dc', 'qaza-namaz-tracker': 'qn', 'bike-workshop': 'bk', 'transport-management': 'tm', 'restaurant': 'rs', 'pharmacy-medical-store': 'ph', 'tailor-boutique': 'tb', 'sales-stock': 'sk', 'clinic-management-system': 'cl', 'rijal-ul-fajr': 'rf', 'welding-workshop': 'ww', 'gas-cylinder': 'gc', 'milk-shop': 'mk', 'umrah-committee': 'uc', 'bike-committee': 'bc' };
  var code = FOLD[location.pathname.split('/')[1]];
  try { code = code || new URLSearchParams(location.search).get('app') || sessionStorage.getItem('qsh_only'); } catch (e) {}
  if (!code) return;
  drop('manifest'); // jab tak client ka apna na aa jaye, platform wala icon install na ho

  function drop(rel) { document.querySelectorAll('link[rel="' + rel + '"]').forEach(function (e) { e.remove(); }); }
  function link(rel, href) {
    drop(rel);
    var l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l);
  }
  function apply() {
    if (!app || !document.head) return;
    link('manifest', app.base + code + '.json');
    link('icon', app.icon); link('apple-touch-icon', app.icon);
    document.title = app.name;
    var m = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (!m) { m = document.createElement('meta'); m.name = 'apple-mobile-web-app-title'; document.head.appendChild(m); }
    m.content = app.name;
  }
  function use(base, j) {
    if (!j || !j.name || !/^icon-[0-9]+-192\.png$/.test(j.icon || '')) return;
    app = { shop: shop, base: base, name: String(j.name), icon: base + j.icon };
    window.CLIENT_APP = app; apply();
  }
  var CK = 'qsh_shop_' + shop, saved = null;
  try { saved = JSON.parse(localStorage.getItem(CK)); } catch (e) {}
  if (saved) use(saved.base, saved.j);
  // window.CLIENT_APP_READY: login screen isi ka intezar karti hai (internet na ho to phone wali copy)
  window.CLIENT_APP_READY = fetch(root + 'config.json').then(function (r) { return r.json(); }).then(function (c) {
    var base = c.core.url + '/storage/v1/object/public/' + BUCKET + '/' + shop + '/';
    return fetch(base + 'app.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      use(base, j); try { localStorage.setItem(CK, JSON.stringify({ base: base, j: j })); } catch (e) {}
    });
  }).catch(function () {}).then(function () { return app; });

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    // Menu se platform (saari apps) wala link hatao: client ko sirf us ki app nazar aaye
    var q = 0, clean = function () {
      q = 0;
      document.querySelectorAll('a[href="../"],[onclick*="location.href=\'../\'"]').forEach(function (e) { if (/Qureshi Software Hub|قریشی سافٹ/.test(e.textContent)) e.remove(); });
    };
    clean();
    new MutationObserver(function () { if (!q) q = requestAnimationFrame(clean); }).observe(document.documentElement, { childList: true, subtree: true });
  });
})();
