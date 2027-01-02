/* Baghair net app kholna (Irum 25 Dec 2026). Ye file hub, ms/app.html aur har module ke <head> mein hai, is liye yahin. NOTES.md #11 */
(function () {
  var root = new URL('.', document.currentScript.src).href;

  // 1) sw.js har page se lage (sirf ms/app.html kholne wale client ko bhi), aur is page ki files phone mein rakhe
  // Wo files jo app baad mein maangti hai (Excel, QR, scanner, azan): pehle se phone mein
  var LATER = {
    'ms': ['ms/customer.js', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'],
    'khata': ['khata/xlsx.full.min.js'], 'electric-shop-repairing': ['khata/xlsx.full.min.js', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'], 'sales-stock': ['khata/xlsx.full.min.js', 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js'], 'restaurant': ['restaurant/qrcode.js'], 'qaza-namaz-tracker': ['qaza-namaz-tracker/azan.mp3'],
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

  // Naya version aaye aur app pehle se khuli pari ho (phone app ko band nahi karta) to purani screen na rahe: jab app piche ja kar 1 minute baad
  // wapas khule, aur is dauran kuch likha na ja raha ho, to khud taaza ho jaye.
  if ('serviceWorker' in navigator && window.isSecureContext) {
    var had = !!navigator.serviceWorker.controller, fresh = false, gone = 0, typed = 0;
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) fresh = true; had = true; });
    document.addEventListener('input', function () { typed = Date.now(); }, true);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { gone = Date.now(); return; }
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update().catch(function () {}); }).catch(function () {});
      if (fresh && gone && Date.now() - gone > 60000 && Date.now() - typed > 600000 && navigator.onLine !== false) location.reload();
    });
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

// Folder -> module code. Naya module yahan bhi likhein.
var QSH_FOLD = { 'jewellers': 'jw', 'ms': 'ms', 'khata': 'kh', 'school-management-system': 'sc', 'water-supply': 'ws', 'easy-paisa': 'pt', 'silver-jewellers': 'ss', 'death-committee': 'dc', 'qaza-namaz-tracker': 'qn', 'bike-workshop': 'bk', 'transport-management': 'tm', 'restaurant': 'rs', 'pharmacy-medical-store': 'ph', 'tailor-boutique': 'tb', 'sales-stock': 'sk', 'clinic-management-system': 'cl', 'rijal-ul-fajr': 'rf', 'welding-workshop': 'ww', 'gas-cylinder': 'gc', 'milk-shop': 'mk', 'umrah-committee': 'uc', 'bike-committee': 'bc', 'electric-shop-repairing': 'es', 'mobile-repairing-shop': 'mr', 'gym-fitness-club': 'gm' };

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
  var code = QSH_FOLD[location.pathname.split('/')[1]];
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

/* "Install app" button (Irum 25 Dec 2026): har alag link (?app=, &shop=, ms/app.html) par hamesha; app install ho kar khuli ho to nahi.
   Chrome ijazat de to seedha install, warna us phone/browser ka tareeqa. Login screens apna button lagati hain (data-qsh-install);
   login ke baad (ya jahan login pehle se ho) neeche chhota button isi file se. NOTES.md #12 */
(function () {
  var KEY = 'qsh_inst_lang', HIDE = 'qsh_inst_hide', ua = navigator.userAgent;
  var root = new URL('.', document.currentScript.src).href, folder = location.pathname.split('/')[1], only = null, shop = null;
  try { only = new URLSearchParams(location.search).get('app') || sessionStorage.getItem('qsh_only'); shop = sessionStorage.getItem('qsh_shop'); } catch (e) {}
  var ms = !!window.MS_APP, inModule = !!QSH_FOLD[folder] && QSH_FOLD[folder] === only, linkMode = ms || inModule || !!(only && !QSH_FOLD[folder]);

  // Login pehle se ho to seedha module khulta hai, jis ka manifest platform ka hai: usi app ka lagao, warna platform ka icon install hota
  if (inModule && !shop) {
    var m = document.querySelector('link[rel=manifest]');
    if (m) m.href = root + folder + '/app-manifest.json';
  }

  function installed() {
    return navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(function (d) { return matchMedia('(display-mode: ' + d + ')').matches; });
  }
  addEventListener('beforeinstallprompt', function (e) { if (!linkMode) return; e.preventDefault(); window.__bip = e; });
  addEventListener('appinstalled', function () {
    window.__bip = null; window.__qshInstalled = true;
    document.querySelectorAll('[data-qsh-install],#qsh-inst-chip').forEach(function (b) { b.remove(); });
  });

  var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
  var webview = android && /; wv\)/.test(ua), inApp = webview || /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|musical_ly|Bytedance|Snapchat|Line\//i.test(ua);
  var where = inApp ? (ios ? 'iosApp' : 'andApp') : ios ? 'ios' : android ? (/SamsungBrowser/.test(ua) ? 'samsung' : /Chrome\//.test(ua) && !/EdgA|OPR|UCBrowser|MiuiBrowser|HeyTap|VivoBrowser|HuaweiBrowser/.test(ua) ? 'chrome' : 'other') : 'pc';
  var T = {
    en: { t: 'Install app', close: 'Close', copy: 'Copy link', copied: 'Link copied', open: 'Open in Chrome', have: 'Already installed? Look for this app\'s icon on your phone, and open the app from there.',
      chrome: ['Tap the three dots ⋮ at the top right.', 'Tap "Add to Home screen" or "Install app".', 'Tap "Install".'],
      samsung: ['Tap the menu ☰ at the bottom right.', 'Tap "Add page to", then "Home screen".', 'If you do not see it, open this link in Chrome.'],
      other: ['Open this link in Chrome.', 'Tap "Install app" there.'],
      andApp: ['This link is open inside another app, so it cannot be installed here.', 'Tap "Open in Chrome" below.', 'Tap "Install app" there.'],
      ios: ['Tap the Share button (a square with an arrow pointing up).', 'Tap "Add to Home Screen".', 'Tap "Add".'],
      iosApp: ['This link is open inside another app, so it cannot be installed here.', 'Copy the link and open it in Safari.', 'Tap Share, then "Add to Home Screen".'],
      pc: ['Open this link in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'Click "Install".'] },
    ro: { t: 'App install karein', close: 'Band karein', copy: 'Link copy karein', copied: 'Link copy ho gaya', open: 'Chrome mein kholein', have: 'App pehle se install hai? Phone mein is app ka icon dhoondein aur wahin se kholein.',
      chrome: ['Upar right par teen dots ⋮ dabayein.', '"Add to Home screen" ya "Install app" dabayein.', '"Install" dabayein.'],
      samsung: ['Neeche right par menu ☰ dabayein.', '"Add page to", phir "Home screen" dabayein.', 'Ye na mile to link Chrome mein kholein.'],
      other: ['Ye link Chrome mein kholein.', 'Wahan "Install app" dabayein.'],
      andApp: ['Ye link kisi doosri app ke andar khula hai, yahan install nahi hota.', 'Neeche "Chrome mein kholein" dabayein.', 'Wahan "Install app" dabayein.'],
      ios: ['Share button dabayein (chokor jis mein upar teer hai).', '"Add to Home Screen" dabayein.', '"Add" dabayein.'],
      iosApp: ['Ye link kisi doosri app ke andar khula hai, yahan install nahi hota.', 'Link copy kar ke Safari mein kholein.', 'Share dabayein, phir "Add to Home Screen".'],
      pc: ['Ye link Chrome ya Edge mein kholein.', 'Address bar ke right kinare par install ka nishan dabayein.', '"Install" dabayein.'] },
    ur: { t: 'ایپ انسٹال کریں', close: 'بند کریں', copy: 'لنک کاپی کریں', copied: 'لنک کاپی ہو گیا', open: 'کروم میں کھولیں', have: 'ایپ پہلے سے انسٹال ہے؟ فون میں اس ایپ کا آئیکن ڈھونڈیں اور وہیں سے کھولیں۔',
      chrome: ['اوپر دائیں طرف تین ڈاٹس ⋮ دبائیں۔', '"Add to Home screen" یا "Install app" دبائیں۔', '"Install" دبائیں۔'],
      samsung: ['نیچے دائیں طرف مینیو ☰ دبائیں۔', '"Add page to" پھر "Home screen" دبائیں۔', 'یہ نہ ملے تو لنک کروم میں کھولیں۔'],
      other: ['یہ لنک کروم میں کھولیں۔', 'وہاں "Install app" دبائیں۔'],
      andApp: ['یہ لنک کسی دوسری ایپ کے اندر کھلا ہے، یہاں انسٹال نہیں ہوتا۔', 'نیچے "کروم میں کھولیں" دبائیں۔', 'وہاں "Install app" دبائیں۔'],
      ios: ['شیئر بٹن دبائیں (چوکور جس میں اوپر تیر ہے)۔', '"Add to Home Screen" دبائیں۔', '"Add" دبائیں۔'],
      iosApp: ['یہ لنک کسی دوسری ایپ کے اندر کھلا ہے، یہاں انسٹال نہیں ہوتا۔', 'لنک کاپی کر کے سفاری میں کھولیں۔', 'شیئر دبائیں، پھر "Add to Home Screen"۔'],
      pc: ['یہ لنک کروم یا ایج میں کھولیں۔', 'ایڈریس بار کے دائیں کنارے پر انسٹال کا نشان دبائیں۔', '"Install" دبائیں۔'] }
  };
  // download/ safha kisi install shuda app ke andar khul jaye (sab ka scope ek hi hai) to bhi Chrome mein kholne ka kahe
  var page = folder === 'download';
  if (page && installed()) where = ios ? 'iosApp' : android ? 'andApp' : where;
  // Module ke andar bhi link wahi do jo client ko diya tha
  function appLink() {
    if (page) return location.href;
    var s = shop ? 'shop=' + encodeURIComponent(shop) : '';
    if (ms) return location.origin + location.pathname + (s ? '?' + s : '');
    return root + '?app=' + encodeURIComponent(only) + (s ? '&' + s : '');
  }
  function guide() {
    var lang = 'en'; try { lang = localStorage.getItem(KEY) || 'en'; } catch (e) {}
    if (!T[lang]) lang = 'en';
    var old = document.getElementById('qsh-inst'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'qsh-inst'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(8,16,40,.6);display:flex;align-items:flex-end;justify-content:center';
    document.body.appendChild(w);
    var B = 'border:0;border-radius:12px;padding:13px 10px;font:700 15px system-ui,sans-serif;cursor:pointer;flex:1;margin:0;width:auto;';
    function draw() {
      var t = T[lang], u = lang === 'ur';
      w.innerHTML = '<div dir="' + (u ? 'rtl' : 'ltr') + '" style="background:#fff;color:#111c3a;width:100%;max-width:460px;box-sizing:border-box;border-radius:20px 20px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));font:500 16px/' + (u ? '1.9' : '1.45') + ' system-ui,sans-serif;text-align:start;max-height:92vh;overflow:auto">' +
        '<div dir="ltr" style="display:flex;gap:6px;margin-bottom:12px">' + [['en', 'English'], ['ro', 'Roman Urdu'], ['ur', 'اردو']].map(function (l) {
          return '<button type="button" data-l="' + l[0] + '" aria-pressed="' + (l[0] === lang) + '" style="' + B + 'padding:8px 4px;font-size:14px;' + (l[0] === lang ? 'background:#111c3a;color:#fff' : 'background:#e8edf7;color:#111c3a') + '">' + l[1] + '</button>'; }).join('') + '</div>' +
        '<b style="font-size:20px;display:block;margin-bottom:6px">📲 ' + t.t + '</b>' +
        '<ol style="margin:0 0 12px;padding:0;padding-inline-start:24px;list-style:decimal">' + t[where].map(function (x) { return '<li style="margin:6px 0">' + x + '</li>'; }).join('') + '</ol>' +
        '<p style="margin:0 0 14px;padding:10px 12px;border-radius:12px;background:#fff6d6;color:#4a3800;font-size:15px">' + t.have + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        (where === 'andApp' || where === 'other' || where === 'samsung' ? '<button type="button" data-a="open" style="' + B + 'background:#16803c;color:#fff;flex:1 0 100%">' + t.open + '</button>' : '') +
        '<button type="button" data-a="copy" style="' + B + 'background:#e8edf7;color:#111c3a">' + t.copy + '</button>' +
        '<button type="button" data-a="close" style="' + B + 'background:#111c3a;color:#fff">' + t.close + '</button></div></div>';
    }
    draw();
    w.onclick = function (e) {
      if (e.target === w) return w.remove();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.l) { lang = b.dataset.l; try { localStorage.setItem(KEY, lang); } catch (x) {} dispatchEvent(new CustomEvent('qsh-inst-lang', { detail: lang })); return draw(); }
      if (b.dataset.a === 'close') return w.remove();
      if (b.dataset.a === 'open') { location.href = 'intent://' + appLink().replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'; return; }
      var done = function () { b.textContent = T[lang].copied; };
      var byHand = function () { var i = document.createElement('input'); i.value = appLink(); w.appendChild(i); i.select(); try { if (document.execCommand('copy')) done(); } catch (x) {} i.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(appLink()).then(done, byHand); else byHand();
    };
  }
  window.QshInstall = {
    ios: ios, steps: function (l) { return (T[l] || T.en)[where]; }, // download/ safhe ke liye
    can: function () { return !installed() && !window.__qshInstalled; },
    go: async function () {
      // Page abhi khula ho to Chrome ki ijazat ek lamhe baad aati hai
      for (var i = 0; !window.__bip && where === 'chrome' && i < 10; i++) await new Promise(function (r) { setTimeout(r, 100); });
      var ev = window.__bip; if (!ev) return guide();
      window.__bip = null;
      try { await ev.prompt(); await ev.userChoice; } catch (e) { guide(); }
    }
  };

  // Login ke baad: neeche chhota button. ✕ dabane par 7 din nahi aata. Apni APK (webview) mein nahi.
  function chip() {
    if (!(ms || inModule) || webview || !QshInstall.can() || document.getElementById('qsh-inst-chip')) return;
    try { if (Date.now() - (+localStorage.getItem(HIDE) || 0) < 7 * 864e5) return; } catch (e) {}
    var c = document.createElement('div'); c.id = 'qsh-inst-chip';
    c.innerHTML = '<style>#qsh-inst-chip{position:fixed;left:12px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:19;display:flex;background:#fcd34d;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.28)}#qsh-inst-chip button{all:unset;box-sizing:border-box;cursor:pointer;color:#1e1b4b;font:700 14px/20px system-ui,sans-serif;padding:12px 6px 12px 16px}#qsh-inst-chip button+button{padding:12px 16px 12px 10px}#qsh-inst-chip button:focus-visible{outline:2px solid #1e1b4b;border-radius:999px}body:has([data-qsh-install]) #qsh-inst-chip{display:none}@media print{#qsh-inst-chip{display:none!important}}</style>' +
      '<button type="button">📲 Install app</button><button type="button" aria-label="Close">✕</button>';
    var b = c.querySelectorAll('button'); b[0].onclick = QshInstall.go;
    b[1].onclick = function () { c.remove(); try { localStorage.setItem(HIDE, Date.now()); } catch (e) {} };
    document.body.appendChild(c);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chip); else chip();
})();

/* WhatsApp seedha gahak ke number par (Irum 29 Dec 2026), saari apps ke liye. NOTES.md #15
   QshWaNum(phone): save kiya number wa.me wali shakal mein (0300..., 300..., +92 0300..., 0092...; do number likhe hon to pehla).
   QshWa(phone, text, lang): seedha usi number ki chat, message likha hua. Number na ho to yahin poochta hai. lang 'en' | 'ro' | 'ur'. */
window.QshWaNum = function (p) {
  var l = String(p == null ? '' : p).split(/[,;\/|\n]|\s(?:or|ya|aur|and)\s/i).map(function (s) {
    var d = s.replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('920') === 0) d = '92' + d.slice(3);
    if (d[0] === '0') d = '92' + d.slice(1);
    if (d.length === 10 && d[0] === '3') d = '92' + d;
    return d;
  });
  // "0300/1234567" jaisa ek hi number ho to tukre na karo
  var one = l.filter(function (d) { return d.length >= 11 && d.length <= 15; })[0], all = !one && l.length > 1 ? window.QshWaNum(String(p).replace(/\D/g, '')) : '';
  return one || (/^923\d{9}$/.test(all) ? all : l[0]);
};
window.QshWa = function (phone, text, lang) {
  function open(n) {
    var u = 'https://wa.me/' + n + '?text=' + encodeURIComponent(text), w = null;
    try { w = window.open(u, '_blank'); } catch (e) {}
    if (!w) location.href = u; // popup band ho to isi panne mein
  }
  function good(p) { var n = window.QshWaNum(p); return n.length >= 11 && n.length <= 15 ? n : ''; }
  if (window.QshMsg) text = window.QshMsg(lang, text); // tareekh ke mahine waghera (urdu.js)
  if (window.QshDemoWords && lang !== 'en') text = String(text).split('\n').map(function (l) { return window.QshDemoWords(l, lang); }).join('\n'); // demo: farzi naam bhi usi zubaan mein
  var n = good(phone); if (n) return open(n);
  function say(en, ro) { return window.QshSay ? window.QshSay(lang, en, ro) : lang === 'en' ? en : ro; }
  var old = document.getElementById('qsh-wa'); if (old) old.remove();
  var w = document.createElement('div'), B = 'border:0;border-radius:12px;padding:13px 10px;font:700 15px system-ui,sans-serif;cursor:pointer;margin:0;';
  w.id = 'qsh-wa'; w.className = 'notr'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
  w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(8,16,40,.6);display:flex;align-items:center;justify-content:center;padding:16px';
  w.innerHTML = '<form novalidate dir="' + (lang === 'ur' ? 'rtl' : 'ltr') + '" style="background:#fff;color:#111c3a;width:100%;max-width:400px;box-sizing:border-box;border-radius:18px;padding:18px;font:500 16px/1.7 system-ui,sans-serif;display:flex;flex-direction:column;gap:10px">' +
    '<label for="qsh-wa-n" style="font-weight:800;font-size:17px;color:#111c3a;margin:0"></label>' +
    '<input id="qsh-wa-n" type="tel" dir="ltr" placeholder="03XX XXXXXXX" autocomplete="off" style="box-sizing:border-box;width:100%;border:2px solid #cbd5e1;border-radius:12px;padding:12px;font:700 19px system-ui,sans-serif;color:#111c3a;background:#fff;margin:0">' +
    '<small role="alert" style="color:#b42318;font-weight:700" hidden></small>' +
    '<button type="submit" style="' + B + 'background:#128c4a;color:#fff"></button>' +
    '<button type="button" data-a="pick" style="' + B + 'background:#e8edf7;color:#111c3a"></button>' +
    '<button type="button" data-a="close" style="' + B + 'background:#fff;color:#475569"></button></form>';
  var f = w.firstChild, i = f.querySelector('input'), er = f.querySelector('small'), b = f.querySelectorAll('button');
  f.querySelector('label').textContent = say('Customer WhatsApp number', 'Gahak ka WhatsApp number');
  er.textContent = say('Write the full number', 'Poora number likhein');
  b[0].textContent = say('Send', 'Bhejein'); b[1].textContent = say('Choose in WhatsApp', 'WhatsApp mein chunein'); b[2].textContent = say('Close', 'Band karein');
  i.value = phone || '';
  function shut() { w.remove(); removeEventListener('popstate', shut); }
  addEventListener('popstate', shut);
  f.onsubmit = function (e) { e.preventDefault(); var m = good(i.value); if (!m) { er.hidden = false; return i.focus(); } shut(); open(m); };
  b[1].onclick = function () { shut(); open(''); };
  b[2].onclick = shut; w.onclick = function (e) { if (e.target === w) shut(); };
  document.body.appendChild(w); i.focus();
};
