/* Excel: cheezon ki list andar lana, aur kisi bhi report / backup ko Excel banana. Saari apps ka ek hi code (Irum, 1 Jan 2027).
   QshExcel.open({ lang, name, fields, save })
     fields: [{ k, en, ro, num, req, names: ['price', ...], ex: ['namoona 1', 'namoona 2'] }]  names = Excel ke column ke mumkin naam (chhote harf)
     save(rows) -> [{ k: qeemat }] milti hai (num wale Number ya ''); jo likhai wapas de wo nazar aati hai. async ho sakta hai.
   QshExcel.close()  khula tha to true (Back button ke liye).
   QshExcel.save(fileName, [{ name, rows: [[...], ...] }])  Excel file download. rows[0] = sarkhi.
   Library: khata/xlsx.full.min.js (SheetJS), zaroorat par load hoti hai; app ke LATER (client-app.js) mein likhein taake baghair net bhi chale. */
window.QshExcel = (function () {
  'use strict';
  var root = new URL('.', document.currentScript.src).href, B = null;
  function lib() { return window.XLSX ? Promise.resolve() : new Promise(function (ok, no) { var t = document.createElement('script'); t.src = root + 'khata/xlsx.full.min.js'; t.onload = ok; t.onerror = function () { no(new Error('net')); }; document.head.appendChild(t); }); }
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim(); };
  // "Rs 1,250/-" -> 1250 ; samajh na aaye to null
  function number(v) { if (typeof v === 'number') return isFinite(v) ? v : null; var s = String(v == null ? '' : v).replace(/rs\.?|pkr|\/-|,|\s/gi, ''); if (s === '') return ''; return /^-?\d*\.?\d+$/.test(s) ? Number(s) : null; }
  async function save(file, sheets) {
    await lib(); var X = window.XLSX, wb = X.utils.book_new(), used = {};
    sheets.forEach(function (s) {
      var ws = X.utils.aoa_to_sheet(s.rows.map(function (r) { return r.map(function (c) { return c == null ? '' : c; }); })), w = [];
      s.rows.slice(0, 300).forEach(function (r) { r.forEach(function (c, i) { w[i] = Math.min(46, Math.max(w[i] || 9, String(c == null ? '' : c).length + 2)); }); }); ws['!cols'] = w.map(function (n) { return { wch: n }; });
      var n = String(s.name).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 28) || 'Sheet', k = n, i = 2; while (used[k.toLowerCase()]) k = n + ' ' + i++; used[k.toLowerCase()] = 1; X.utils.book_append_sheet(wb, ws, k);
    });
    X.writeFile(wb, file.replace(/\.xlsx$/, '') + '.xlsx');
  }
  function close() { if (!B) return false; B.remove(); B = null; return true; }
  function open(o) {
    close(); var T = function (en, ro) { return window.QshSay ? window.QshSay(o.lang || 'en', en, ro) : en; }, lab = function (f) { return T(f.en, f.ro); };
    var btn = 'border:0;border-radius:12px;padding:12px 16px;font-weight:700;font-size:15px;cursor:pointer;font-family:inherit;', main = btn + 'background:#15803d;color:#fff;', soft = btn + 'background:#eef2f6;color:#1f2937;';
    B = document.createElement('div'); B.dir = o.lang === 'ur' ? 'rtl' : 'ltr'; B.className = 'qshExcel'; B.style.cssText = 'position:fixed;inset:0;z-index:94;background:#fff;color:#1f2937;overflow:auto;font-family:inherit;padding:0 14px 30px';
    document.body.appendChild(B); var box = B, rows = [], map = {}, skip = 0;
    var head = '<div style="position:sticky;top:0;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:12px 0;z-index:2"><b style="font-size:18px">' + T('Add items from Excel', 'Excel se cheezein daalein') + '</b><button data-c type="button" style="' + soft + 'padding:9px 14px">✕</button></div>';
    var draw = function (h) { box.innerHTML = head + '<div style="max-width:760px;margin:0 auto">' + h + '</div>'; box.querySelector('[data-c]').onclick = close; };
    function first(err) {
      draw((err ? '<p style="background:#fdecea;color:#b3261e;padding:10px 12px;border-radius:10px;font-weight:600">' + err + '</p>' : '') + '<p style="line-height:1.6">' + T('Choose your Excel or CSV file. The first line should be the column names.', 'Apni Excel ya CSV file chunein. Pehli line mein columns ke naam hon.') + '</p>' +
        '<label style="' + main + 'display:block;text-align:center">' + T('Choose file', 'File chunein') + '<input type="file" accept=".xlsx,.xls,.csv,.ods" style="display:none"></label><button type="button" data-s style="' + soft + 'width:100%;margin-top:10px">' + T('Download a sample file', 'Namoone ki file lein') + '</button>');
      box.querySelector('[data-s]').onclick = function () { save((o.name || 'items') + '-sample', [{ name: 'Items', rows: [o.fields.map(function (f) { return f.en; }), 0, 1].map(function (r, i) { return i ? o.fields.map(function (f) { return (f.ex || [])[r]; }) : r; }) }]).catch(function () { first(T('Turn on internet and try again.', 'Internet chala kar dobara koshish karein.')); }); };
      box.querySelector('input').onchange = async function (e) {
        var f = e.target.files[0]; if (!f) return;
        try { await lib(); } catch (x) { return first(T('Turn on internet and try again.', 'Internet chala kar dobara koshish karein.')); }
        try {
          var X = window.XLSX, buf = new Uint8Array(await f.arrayBuffer()), csv = /\.csv$/i.test(f.name), wb = csv ? X.read(new TextDecoder('utf-8').decode(buf).replace(/^\ufeff/, ''), { type: 'string', raw: true }) : X.read(buf, { type: 'array' });
          rows = []; wb.SheetNames.some(function (n) { rows = X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '', blankrows: true }); return rows.length > 1; });
        } catch (x) { return first(T('This file did not open. Save it as .xlsx and try again.', 'Ye file nahi khuli. Use .xlsx bana kar dobara chunein.')); }
        // sarkhi wali line: shuru ki 10 lines mein jahan sab se zyada column pehchane jayein
        var best = 0, at = 0; rows.slice(0, 10).forEach(function (r, i) { var n = Object.keys(guess(r)).length; if (n > best) { best = n; at = i; } }); rows = rows.slice(at); skip = at;
        if (rows.length < 2) return first(T('No items were found in this file.', 'Is file mein koi cheez nahi mili.')); map = guess(rows[0]); second();
      };
    }
    function guess(r) {
      var m = {}, took = {}, h = r.map(norm), pick = function (f, test) { if (m[f.k] !== undefined) return; var i = h.findIndex(function (c, j) { return c && !took[j] && test(c, f); }); if (i >= 0) { m[f.k] = i; took[i] = 1; } }, nm = function (f) { return [f.en, f.ro].concat(f.names || []).map(norm); };
      o.fields.forEach(function (f) { pick(f, function (c) { return nm(f).indexOf(c) >= 0; }); });
      o.fields.forEach(function (f) { pick(f, function (c) { return nm(f).some(function (n) { return n.length > 3 && c.indexOf(n) >= 0; }); }); }); return m;
    }
    function read() {
      var good = [], bad = [];
      rows.slice(1).forEach(function (r, n) {
        var x = {}, why = ''; if (!r.some(function (c) { return String(c).trim() !== ''; })) return;
        o.fields.forEach(function (f) { var v = map[f.k] === undefined ? '' : r[map[f.k]]; if (f.num) { v = number(v); if (v === null || v < 0) { why = lab(f); v = ''; } } else v = String(v == null ? '' : v).trim(); if (f.req && (v === '' || (f.num && !v))) why = why || lab(f); x[f.k] = v; });
        if (why) bad.push([n + 2 + skip, why]); else good.push(x);
      }); return { good: good, bad: bad };
    }
    function second() {
      var d = read(), h = rows[0], tell = o.fields.filter(function (f) { return map[f.k] !== undefined; });
      draw('<h3 style="margin:6px 0">' + T('Which column is what?', 'Kaun sa column kya hai?') + '</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">' + o.fields.map(function (f) { return '<label style="font-size:13px;font-weight:600">' + esc(lab(f)) + (f.req ? ' *' : '') + '<select data-k="' + f.k + '" style="display:block;width:100%;padding:10px;border:1px solid #d5dbe6;border-radius:10px;font-size:15px;margin-top:4px;background:#fff"><option value="">' + T('Not in file', 'File mein nahi') + '</option>' + h.map(function (c, i) { return '<option value="' + i + '"' + (map[f.k] === i ? ' selected' : '') + '>' + esc(c || T('Column', 'Column') + ' ' + (i + 1)) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
        '<h3 style="margin:18px 0 6px">' + T('Items found', 'Cheezein mili') + ': ' + d.good.length + '</h3>' + (d.bad.length ? '<p style="background:#fff4e0;color:#8a5200;padding:10px 12px;border-radius:10px">' + T('These lines will be left out', 'Ye lines chhor di jayengi') + ': ' + d.bad.slice(0, 8).map(function (b) { return T('line', 'line') + ' ' + b[0] + ' (' + esc(b[1]) + ')'; }).join(', ') + (d.bad.length > 8 ? ' + ' + (d.bad.length - 8) : '') + '</p>' : '') +
        '<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:13px;width:100%"><tr>' + tell.map(function (f) { return '<th style="text-align:start;padding:7px;border-bottom:2px solid #d5dbe6;white-space:nowrap">' + esc(lab(f)) + '</th>'; }).join('') + '</tr>' + d.good.slice(0, 8).map(function (r) { return '<tr>' + tell.map(function (f) { return '<td style="padding:7px;border-bottom:1px solid #eef0f4">' + esc(r[f.k]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
        '<div style="display:flex;gap:8px;margin-top:16px"><button type="button" data-g style="' + main + 'flex:2"' + (d.good.length ? '' : ' disabled') + '>' + T('Add these items', 'Ye cheezein daal dein') + '</button><button type="button" data-o style="' + soft + 'flex:1">' + T('Other file', 'Doosri file') + '</button></div>');
      box.querySelectorAll('[data-k]').forEach(function (s) { s.onchange = function () { if (s.value === '') delete map[s.dataset.k]; else map[s.dataset.k] = +s.value; second(); }; });
      box.querySelector('[data-o]').onclick = function () { first(); };
      box.querySelector('[data-g]').onclick = async function (e) { e.target.disabled = true; var m = await o.save(read().good); if (m === false) { e.target.disabled = false; return; } draw('<div style="text-align:center;padding:40px 10px"><div style="font-size:48px">✅</div><h3>' + esc(m || T('Saved', 'Save ho gaya')) + '</h3><button type="button" data-d style="' + main + '">' + T('Close', 'Band karein') + '</button></div>'); box.querySelector('[data-d]').onclick = close; };
    }
    first();
  }
  return { open: open, close: close, save: save, number: number };
})();
