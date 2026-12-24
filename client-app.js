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
