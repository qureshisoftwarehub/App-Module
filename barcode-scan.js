/* Barcode: camera se scan, USB / Bluetooth scanner, aur apna barcode chhapna. Saari apps ka ek hi code (Irum, 1 Jan 2027: Zobaze wale features).
   QshScan.open({ lang, many, on(code) })  camera kholta hai. many: bill ke liye khula rehta hai; on() jo likhai wapas de wo neeche nazar aati hai.
   QshScan.close()                         band karta hai; khula tha to true (Back button ke liye).
   QshScan.keys(fn)                        USB / Bluetooth scanner: tez likha hua code + Enter. fn(code) true de to code khane mein nahi rehta.
   QshScan.svg(code, { h })                Code 128 ka barcode (SVG), label chhapne ke liye. Kharab code par ''.
   Camera: phone ka apna scanner (BarcodeDetector); na ho ya 3 second mein na padhe to ZXing (html5-qrcode). Tareeqa Mobile Shop se aaya. */
window.QshScan = (function () {
  'use strict';
  var LIB = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js', FM = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'qr_code'];
  var S = null; // khula scanner
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function lib() { return window.Html5Qrcode ? Promise.resolve() : new Promise(function (ok, no) { var t = document.createElement('script'); t.src = LIB; t.onload = ok; t.onerror = no; document.head.appendChild(t); }); }
  async function zxing() {
    await lib(); if (!document.getElementById('qshZx')) document.body.appendChild(el('<div id="qshZx" style="display:none"></div>'));
    var F = window.Html5QrcodeSupportedFormats, z = new window.Html5Qrcode('qshZx', { formatsToSupport: FM.map(function (f) { return F[f.toUpperCase()]; }), verbose: false });
    return { file: function (f) { return z.scanFile(f, false); }, detect: function (cv) { return new Promise(function (ok) { cv.toBlob(function (b) { z.scanFile(new File([b], 'f.png', { type: 'image/png' }), false).then(function (v) { ok([{ rawValue: v }]); }, function () { ok([]); }); }, 'image/png'); }); } };
  }
  // 12 hindse wala UPC aur us ka 13 hindse wala EAN ek hi cheez hai
  function clean(v) { v = String(v || '').trim(); return /^\d{12}$/.test(v) ? '0' + v : v; }
  function close() { if (!S) return false; var s = S; S = null; clearTimeout(s.t); if (s.st) s.st.getTracks().forEach(function (t) { t.stop(); }); s.box.remove(); return true; }
  function open(o) {
    close(); var T = function (en, ro) { return window.QshSay ? window.QshSay(o.lang || 'en', en, ro) : en; };
    var box = el('<div class="qshScan" dir="' + (o.lang === 'ur' ? 'rtl' : 'ltr') + '" style="position:fixed;inset:0;z-index:95;background:#0b0d12;color:#fff;display:flex;flex-direction:column;font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px"><b>' + T('Scan barcode', 'Barcode scan karein') + '</b><button data-c type="button" style="border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:14px;background:#fff;color:#111">' + T(o.many ? 'Done' : 'Close', o.many ? 'Ho gaya' : 'Band karein') + '</button></div>' +
      '<div data-b style="position:relative;flex:1;min-height:0;overflow:hidden;display:flex;align-items:center;justify-content:center"><video playsinline muted style="width:100%;height:100%;object-fit:cover"></video><i style="position:absolute;left:6%;right:6%;top:38%;height:24%;border:3px solid #22c55e;border-radius:14px"></i></div>' +
      '<p data-m style="margin:0;padding:12px 14px;text-align:center;font-weight:700;min-height:46px">' + T('Opening the camera...', 'Camera khul raha hai...') + '</p>' +
      '<div style="display:flex;gap:8px;padding:0 14px calc(16px + env(safe-area-inset-bottom))"><button data-l type="button" style="display:none;flex:1;border:0;border-radius:12px;padding:12px;font-weight:700;background:#374151;color:#fff">' + T('Light', 'Light') + '</button><label style="flex:2;text-align:center;border-radius:12px;padding:12px;font-weight:700;background:#374151;cursor:pointer">' + T('Scan from a photo', 'Photo se scan') + '<input type="file" accept="image/*" capture="environment" style="display:none"></label></div></div>');
    document.body.appendChild(box); var s = S = { box: box }, q = function (x) { return box.querySelector(x); }, say = function (t) { q('[data-m]').textContent = t; }, last = '', hits = 0, quiet = '', till = 0;
    q('[data-c]').onclick = close;
    function found(raw, sure) {
      var v = clean(raw); if (!v || S !== s) return false;
      if (!sure) { if (v === last) hits++; else { last = v; hits = 1; } if (hits < 2) return false; if (o.many && v === quiet && Date.now() < till) { till = Date.now() + 1200; return false; } }
      if (navigator.vibrate) navigator.vibrate(80);
      if (!o.many) { close(); o.on(v); return true; }
      quiet = v; till = Date.now() + 1800; hits = 0; say(o.on(v) || v); return false; // wohi cheez dobara ginne ke liye barcode hata kar phir dikhayein
    }
    q('input').onchange = async function (e) {
      var f = e.target.files[0], v = ''; e.target.value = ''; if (!f) return; say(T('Reading the photo...', 'Photo parh raha hoon...'));
      try { if (window.BarcodeDetector) { var r = await new window.BarcodeDetector().detect(await createImageBitmap(f)); if (r.length) v = r[0].rawValue; } } catch (x) { }
      if (!v) try { v = await (await zxing()).file(f); } catch (x) { }
      if (S !== s) return; if (v) found(v, true); else say(T('No barcode in this photo. Take a closer, clear photo.', 'Is photo mein barcode nahi mila. Qareeb se saaf photo lein.'));
    };
    (async function () {
      try {
        var det = null, zx = null, wait = false, got = false, t0 = Date.now();
        if (window.BarcodeDetector) try { var sup = await window.BarcodeDetector.getSupportedFormats(), fs = FM.filter(function (x) { return sup.indexOf(x) >= 0; }); if (fs.length) det = new window.BarcodeDetector({ formats: fs }); } catch (x) { }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'NoCamera' };
        var tries = [{ facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, { facingMode: { ideal: 'environment' } }, true], st = null;
        for (var i = 0; i < tries.length && !st; i++) try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: tries[i] }); } catch (x) { if (i === 2 || x.name === 'NotAllowedError' || x.name === 'SecurityError') throw x; }
        if (S !== s) return st.getTracks().forEach(function (t) { t.stop(); });
        s.st = st; var tr = st.getVideoTracks()[0], v = q('video'), cap = {}; try { cap = tr.getCapabilities(); } catch (x) { } try { await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (x) { }
        if (cap.torch) { var on = false; q('[data-l]').style.display = ''; q('[data-l]').onclick = function () { on = !on; tr.applyConstraints({ advanced: [{ torch: on }] }).catch(function () { }); }; }
        v.srcObject = st; await v.play(); say(T('Bring the barcode inside the green box', 'Barcode hare dabbe ke andar layein'));
        var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        var loop = async function () {
          if (S !== s) return;
          try {
            var W = v.videoWidth, H = v.videoHeight;
            if (W && H) {
              var w = Math.round(W * .92), h = Math.round(Math.min(H * .5, W * .5)); cv.width = w; cv.height = h; cx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h, 0, 0, w, h);
              var r = det ? await det.detect(cv) : []; if (r.length) got = true;
              if (!r.length && zx) r = await zx.detect(cv);
              if (!got && !zx && !wait && (!det || Date.now() - t0 > 3000)) { wait = true; zxing().then(function (z) { zx = z; }, function () { if (!det) say(T('Turn on internet once to start the scanner, or write the code by hand.', 'Scanner ke liye ek dafa internet chalayein, ya code haath se likhein.')); }); }
              if (r.length && found(r[0].rawValue)) return;
            }
          } catch (x) { }
          s.t = setTimeout(loop, 70);
        };
        loop();
      } catch (e) {
        if (S !== s) return; var n = e && e.name; q('[data-b]').innerHTML = '<div style="font-size:54px">📷</div>';
        say(n === 'NotAllowedError' || n === 'SecurityError' ? T('Camera permission is off. Allow it in the browser settings, or scan from a photo.', 'Camera ki ijazat band hai. Browser ki settings mein ijazat dein, ya photo se scan karein.')
          : n === 'NotReadableError' || n === 'AbortError' ? T('Another app is using the camera. Close it and try again.', 'Camera kisi aur app mein chal raha hai. Use band kar ke dobara kholein.') : T('The camera did not open. Scan from a photo or write the code.', 'Camera nahi khula. Photo se scan karein ya code khud likhein.'));
      }
    })();
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) close(); });

  /* USB / Bluetooth scanner keyboard ki tarah likhta hai: har harf 50ms se pehle, aakhir mein Enter */
  function keys(fn) {
    var b = '', t = 0, slow = 0, was = '', box = null;
    document.addEventListener('keydown', function (e) {
      var n = Date.now(), a = document.activeElement, inp = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) ? a : null;
      if (e.key === 'Enter') {
        var c = b, ok = c.length >= 4 && slow === 0 && n - t < 120; b = '';
        if (ok && fn(clean(c)) === true) { e.preventDefault(); e.stopPropagation(); if (box && box === inp && box.isConnected) { box.value = was; box.dispatchEvent(new Event('input', { bubbles: true })); } }
        return;
      }
      if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
      if (n - t > 120 || !b) { b = ''; slow = 0; box = inp; was = inp ? inp.value : ''; } else if (n - t > 60) slow++;
      b += e.key; t = n;
    }, true);
  }

  /* Code 128 (B, aur sirf hindse hon to C) */
  var P = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g);
  function svg(code, o) {
    code = String(code || ''); o = o || {}; if (!code || code.length > 40 || /[^\x20-\x7e]/.test(code)) return '';
    var d = /^(\d\d)+$/.test(code), v = d ? [105].concat(code.match(/../g).map(Number)) : [104].concat(code.split('').map(function (c) { return c.charCodeAt(0) - 32; }));
    var sum = v.reduce(function (t, x, i) { return t + x * (i || 1); }, 0) % 103, w = v.concat(sum).map(function (x) { return P[x]; }).join('') + '2331112', x = 10, r = '';
    for (var i = 0; i < w.length; i++) { if (i % 2 === 0) r += '<rect x="' + x + '" width="' + w[i] + '" height="' + (o.h || 40) + '"/>'; x += +w[i]; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (x + 10) + ' ' + (o.h || 40) + '" preserveAspectRatio="none" shape-rendering="crispEdges">' + r + '</svg>';
  }
  return { open: open, close: close, keys: keys, svg: svg, clean: clean };
})();
