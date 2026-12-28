/* Qureshi Software Hub: "Delete all demo data" button, saari apps ka ek hi code (Irum, 23 Dec 2026).
   - Namoona data jaisa hai waisa rehta hai; button dabane par sirf namoona hat'ta hai, apni nayi entries rehti hain.
   - Namoone ki wo cheez jis par apni entry lagi ho (jaise customer) wo bhi rehti hai, warna apna hisaab toot jata.
   - Phone par nishan (qsh_demo_saaf_<code>_<id>) lagta hai: 'saaf' = namoona dobara khud na bhare, 'wapas' = Undo kiya.
     Saanjhe demo (demo / 12345) mein agle din module-admin.js ka demoNewDay ye nishan hata deta hai.
   - Delete ke baad 30 second tak Undo. Istemal: kisi bhi app mein DemoSaaf dekhein (NOTES.md, point 10). */
window.DemoSaaf = (() => {
  const PRE = 'qsh_demo_saaf_', UNDO_MS = 30000;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const TX = {
    btn: ['Delete all demo data', 'Saara demo data delete karein', 'سارا ڈیمو ڈیٹا حذف کریں'],
    ask: ['Delete all demo data? New entries that you added will stay.', 'Saara demo data delete karein? Aap ki apni nayi entries rahengi.', 'سارا ڈیمو ڈیٹا حذف کریں؟ آپ کے اپنے نئے اندراجات رہیں گے۔'],
    done: ['Demo data deleted.', 'Demo data delete ho gaya.', 'ڈیمو ڈیٹا حذف ہو گیا۔'],
    undo: ['Undo', 'Wapas layein', 'واپس لائیں'],
    fail: ['Could not delete. Please try again.', 'Delete nahi hua. Dobara koshish karein.', 'حذف نہیں ہوا۔ دوبارہ کوشش کریں۔'],
  };
  const flagKey = (code, id) => PRE + code + '_' + id;
  const flag = (code, id) => get(flagKey(code, id));
  const cleared = (code, id) => !!flag(code, id); // true: namoona dobara na bharo, jo phone par hai wahi kholo

  /* apni entries jin namoona ids ka zikr karti hain (aur wo aage jin ka) wo rehni chahiye.
     seeded, own: [{ id, r }] ; wapas: rehne wali namoona ids ka Set */
  function used(seeded, own) {
    const by = new Map(); seeded.forEach(x => { const k = String(x.id); if (!/^\d{4}-\d\d-\d\d/.test(k)) by.set(k, (by.get(k) || []).concat(x)); });
    const keep = new Set(), todo = own.map(x => x.r);
    const see = v => {
      if (v == null) return;
      if (typeof v === 'string') { if (by.has(v) && !keep.has(v)) { keep.add(v); by.get(v).forEach(x => todo.push(x.r)); } return; }
      if (typeof v === 'object') for (const k in v) { see(k); if (k !== 'id') see(v[k]); }
    };
    while (todo.length) see(todo.pop());
    return keep;
  }

  /* db[kind][id] wali apps: namoona bharne ke foran baad ids yaad rakho */
  const snap = (db, kinds) => { const seed = {}; kinds.forEach(k => seed[k] = Object.keys(db[k] || {})); return { seed, set: JSON.parse(JSON.stringify(db.setting || {})) }; };
  function cleanDb(db, sn, kinds, fresh, name) {
    const seeded = [], own = [];
    kinds.forEach(k => { const s = new Set(sn.seed[k] || []); Object.entries(db[k] || {}).forEach(([id, r]) => (s.has(id) ? seeded : own).push({ k, id, r })); });
    const keep = used(seeded, own);
    own.concat(seeded.filter(x => keep.has(String(x.id)))).forEach(x => { fresh[x.k][x.id] = x.r; });
    for (const f in db.setting) if (JSON.stringify(db.setting[f]) !== JSON.stringify(sn.set[f])) fresh.setting[f] = db.setting[f];
    if (!fresh.setting.name && name) fresh.setting.name = name;
    return fresh;
  }

  /* o: { code, id, key (localStorage ki key), lang: () => 'en' | 'ro' | 'ur', clear: async () => {} (naya data khud save kare),
          read / write (agar data localStorage ki ek key mein na ho), extra (nishan ke saath rakhne wali cheez) } */
  function mount(o) {
    if (window.QshDemo) window.QshDemo(); // farzi naam bhi chuni hui zubaan mein (urdu.js)
    const fk = flagKey(o.code, o.id), uk = fk + '_undo', f = get(fk);
    const read = o.read || (async () => localStorage.getItem(o.key)), write = o.write || (async v => { if (v == null) localStorage.removeItem(o.key); else localStorage.setItem(o.key, v); });
    const t = k => TX[k][{ en: 0, ro: 1, ur: 2 }[o.lang()] || 0];
    let undo = null; try { undo = JSON.parse(sessionStorage.getItem(uk)); } catch (e) { }
    const left = undo ? UNDO_MS - (Date.now() - undo.at) : 0;
    const forget = () => { try { sessionStorage.removeItem(uk); } catch (e) { } };
    if (undo && left <= 0) { forget(); undo = null; }
    if (f && f.s === 'saaf' && !undo) return;
    const isUndo = !!(f && f.s === 'saaf');
    const el = document.createElement('div'); el.id = 'demoSaaf';
    el.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:7px 10px;background:#fff7e6;color:#5b3b00;font-size:13px;font-weight:600;border-bottom:1px solid #f1dcae;position:relative;z-index:5';
    const sp = document.createElement('span'), b = document.createElement('button'); b.type = 'button'; b.className = 'notr'; sp.className = 'notr';
    b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;min-height:36px;padding:8px 16px;border-radius:10px;color:#fff;font-weight:700;font-size:13.5px;text-align:center;background:' + (isUndo ? '#1f4f8f' : '#c62828');
    const label = () => { const l = isUndo ? '↩ ' + t('undo') : '🗑 ' + t('btn'), s = isUndo ? t('done') : ''; if (b.textContent !== l) b.textContent = l; if (sp.textContent !== s) sp.textContent = s; sp.style.display = s ? '' : 'none'; el.dir = o.lang() === 'ur' ? 'rtl' : 'ltr'; };
    label(); document.addEventListener('click', () => setTimeout(label, 60)); // zubaan badle to button bhi
    el.append(sp, b);
    const bar = document.querySelector('body > .demoBar'); if (bar) bar.after(el); else document.body.prepend(el);
    let busy = false;
    b.onclick = async () => {
      if (busy) return;
      if (isUndo) { busy = true; await write(undo.v); put(fk, Object.assign({}, f, { s: 'wapas' })); forget(); location.reload(); return; }
      if (!window.confirm(t('ask'))) return;
      busy = true;
      try {
        const v = await read();
        await o.clear();
        if (!put(fk, Object.assign({ s: 'saaf' }, o.extra || {}))) throw new Error('storage');
        try { sessionStorage.setItem(uk, JSON.stringify({ at: Date.now(), v })); } catch (e) { forget(); } // bohat bara ho to Undo nahi
        location.reload();
      } catch (e) { console.error(e); busy = false; alert(t('fail')); }
    };
    if (isUndo) setTimeout(() => { forget(); el.remove(); }, left);
  }
  const mark = (code, id) => put(flagKey(code, id), { s: 'saaf' }), unmark = (code, id) => { try { localStorage.removeItem(flagKey(code, id)); } catch (e) { } };
  return { mark, unmark, cleared, flag, used, snap, cleanDb, mount };
})();
