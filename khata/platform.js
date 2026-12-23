/* ================= QURESHI SOFTWARE HUB: platform login + online sync =================
   My Account (Khata) module (hub code kh, table khata_records). Purani app (qureshisoftwarehub/khata) ka hisaab wahi.
   - Platform login: is page par alag login/admin/PIN nahi.
   - Har login ka khata alag (user_id), private: malik bhi nahi dekhta.
   - Phone par data (localStorage qsh_kh_data_<user>), har tabdeeli line (queue) mein, internet par khata_records mein.
   - Purani app se data: link #import=... (purani app ka "Naye app mein chalein" button) -> qsh_kh_import -> pooch kar shamil.
   index.html ke baad load hota hai: yahan ke function purane (same naam) ki jagah le lete hain. */

const HUB = { sb: null, ctx: null, bid: null, uid: null, demo: false, sync: false, me: null };
const KS = { snap: {}, queue: {}, cursor: null, timer: null, busy: false, err: false };
const K_ARR = ['tx', 'people', 'led', 'committees', 'bills', 'quick', 'assets', 'loans', 'accs', 'goals', 'recur'];
const K_BIZ = ['businesses', 'investors', 'profits', 'payouts'];
const K_OBJ = ['cats', 'subcats', 'budgets', 'billPaid', 'recurDone', 'zakat', 'set', 'users'];
const kk = (n) => 'qsh_kh_' + n + '_' + HUB.uid;
const lsJ = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsS = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

// ---------- purani app se aaya data (link ke # mein) ----------
function grabImport() {
  const h = location.hash || '';
  if (!h.startsWith('#import=')) return false;
  try { localStorage.setItem('qsh_kh_import_raw', h.slice(8)); } catch (e) { }
  history.replaceState(null, '', location.pathname + location.search);
  return true;
}
grabImport();
window.addEventListener('hashchange', () => { if (grabImport() && HUB.uid) checkImport(); });
function b64uBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
async function decodeImport(raw) {
  raw = decodeURIComponent(raw);
  if (raw.startsWith('z.')) {
    const st = new Blob([b64uBytes(raw.slice(2))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(st).text());
  }
  if (raw.startsWith('j.')) return JSON.parse(new TextDecoder().decode(b64uBytes(raw.slice(2))));
  throw new Error('format');
}

// ---------- D ko alag records mein todna ----------
function hashS(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }
function ensureIds(d) {
  K_ARR.forEach((k) => (d[k] || []).forEach((x) => { if (x && typeof x === 'object' && (x.id == null || x.id === '')) x.id = uid(); }));
  K_BIZ.forEach((k) => ((d.biz || {})[k] || []).forEach((x) => { if (x && typeof x === 'object' && (x.id == null || x.id === '')) x.id = uid(); }));
}
function toRecs(d) {
  const m = {};
  K_ARR.forEach((k) => (d[k] || []).forEach((x) => { if (x && x.id != null) m[k + '|' + x.id] = x; }));
  K_BIZ.forEach((k) => ((d.biz || {})[k] || []).forEach((x) => { if (x && x.id != null) m['biz.' + k + '|' + x.id] = x; }));
  K_OBJ.forEach((k) => { if (d[k] !== undefined) m['obj|' + k] = d[k]; });
  return m;
}
function arrOf(d, kind) {
  if (kind.startsWith('biz.')) { d.biz = d.biz || {}; const n = kind.slice(4); if (!K_BIZ.includes(n)) return null; return d.biz[n] = d.biz[n] || []; }
  if (!K_ARR.includes(kind)) return null;
  return d[kind] = d[kind] || [];
}
function applyRow(d, r) {
  if (r.kind === 'obj') { if (!r.deleted && K_OBJ.includes(r.id)) d[r.id] = r.data; return; }
  const a = arrOf(d, r.kind); if (!a) return;
  const i = a.findIndex((x) => x && String(x.id) === r.id);
  if (r.deleted) { if (i >= 0) a.splice(i, 1); return; }
  if (i >= 0) a[i] = r.data; else a.push(r.data);
}
function emptyD() { return { v: 2, tx: [], people: [], led: [], committees: [], bills: [], quick: [], assets: [], loans: [], accs: [], goals: [], recur: [], biz: { businesses: [], investors: [], profits: [], payouts: [] } }; }
function saveSync() { lsS(kk('snap'), KS.snap); lsS(kk('queue'), KS.queue); lsS(kk('cursor'), KS.cursor); }

// tabdeeliyan dhoondo -> line mein
function diffNow() {
  if (!HUB.sync) return;
  ensureIds(D);
  const cur = toRecs(D), seen = {};
  for (const key in cur) {
    seen[key] = 1;
    const s = JSON.stringify(cur[key]), h = hashS(s);
    if (KS.snap[key] !== h) { const p = key.indexOf('|'); KS.queue[key] = { k: key.slice(0, p), i: key.slice(p + 1), d: JSON.parse(s), del: false }; KS.snap[key] = h; }
  }
  for (const key in KS.snap) if (!seen[key]) { const p = key.indexOf('|'); KS.queue[key] = { k: key.slice(0, p), i: key.slice(p + 1), d: null, del: true }; delete KS.snap[key]; }
  saveSync();
}
async function flush() {
  if (!HUB.sync || !navigator.onLine) { setCloud(); return Object.keys(KS.queue).length === 0; }
  const keys = Object.keys(KS.queue);
  if (!keys.length) { KS.err = false; setCloud(); return true; }
  setCloud('busy');
  for (let s = 0; s < keys.length; s += 300) {
    const part = keys.slice(s, s + 300), items = part.map((k) => KS.queue[k]);
    const rows = items.map((q) => ({ user_id: HUB.uid, business_id: HUB.bid, kind: q.k, id: q.i, data: q.del ? null : q.d, deleted: q.del }));
    const { error } = await HUB.sb.from('khata_records').upsert(rows, { onConflict: 'user_id,kind,id' });
    if (error) { console.warn(error); KS.err = true; setCloud(); return false; }
    part.forEach((k, j) => { if (KS.queue[k] === items[j]) delete KS.queue[k]; });
    saveSync();
  }
  KS.err = false; setCloud(); return true;
}
// online se nayi tabdeeliyan (doosre phone wali)
async function pullRows() {
  const out = []; let cur = KS.cursor;
  for (let n = 0; n < 50; n++) {
    let q = HUB.sb.from('khata_records').select('kind,id,data,deleted,updated_at').eq('user_id', HUB.uid).order('updated_at', { ascending: true }).limit(1000);
    if (cur) q = q.gt('updated_at', cur);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...data);
    if (data.length) cur = data[data.length - 1].updated_at;
    if (data.length < 1000) break;
  }
  return { rows: out, cursor: cur };
}
async function pull() {
  if (!HUB.sync || !navigator.onLine) return false;
  const { rows, cursor } = await pullRows();
  let changed = false;
  for (const r of rows) {
    const key = r.kind + '|' + r.id;
    if (KS.queue[key]) continue; // is phone ki tabdeeli abhi jaani hai: wahi rahe
    applyRow(D, r); changed = true;
    if (r.deleted) delete KS.snap[key]; else KS.snap[key] = hashS(JSON.stringify(r.data));
  }
  KS.cursor = cursor || KS.cursor;
  if (changed) { D = migrate(D); try { localStorage.setItem(curKey, JSON.stringify(D)); } catch (e) { } }
  saveSync();
  return changed;
}
function softRender() { if (!$('modal').innerHTML) render(); }
async function syncCycle() {
  if (!HUB.sync || KS.busy) return; KS.busy = true;
  try { diffNow(); if (await flush()) { if (await pull()) softRender(); } } catch (e) { console.warn(e); KS.err = true; } finally { KS.busy = false; setCloud(); }
}

// ---------- purane function ki jagah ----------
function cloudOn() { return true; }
function setCloud() {
  const e = $('cloudSt'); if (!e) return;
  const n = Object.keys(KS.queue).length;
  e.style.display = 'inline';
  e.textContent = HUB.demo ? 'Demo' : !navigator.onLine ? '⚠️ Offline' + (n ? ' (' + n + ')' : '') : KS.busy ? '☁️ …' : KS.err ? '⚠️ Sync nahi' : n ? '☁️ ' + n : '☁️ Save';
}
function cloudPush(now) {
  if (HUB.demo || !HUB.sync) return;
  diffNow(); setCloud();
  clearTimeout(KS.timer);
  KS.timer = setTimeout(() => { flush().catch(() => { }); }, now ? 0 : 1500);
}
async function cloudPull() { await syncCycle(); }
function cloudCard() {
  if (HUB.demo) return `<div class="card"><h3>☁️ Demo</h3><div class="m" style="font-size:13px">Ye demo hai: data sirf is phone par hai, online save nahi hota.</div>
  <div class="btns2" style="margin-top:10px"><button class="btn light" style="color:var(--red)" onclick="logout()">Logout</button></div></div>`;
  const n = Object.keys(KS.queue).length;
  return `<div class="card"><h3>☁️ Online account <span class="pill ${!n && !KS.err ? 'g' : 'r'}">${!n && !KS.err ? 'Sab save ✓' : !navigator.onLine ? 'Internet nahi' : n + ' baaqi'}</span></h3>
  <div class="m" style="font-size:13px">👤 ${esc(HUB.me.name || '')}${HUB.me.username ? ' (' + esc(HUB.me.username) + ')' : ''}<br>Aap ka khata online mehfooz hai aur sirf aap dekh sakte hain. Naya phone ho to isi login se kholein, sab wapis aa jayega. (Raseed ki photos sirf isi phone mein rehti hain)</div>
  <div class="btns2" style="margin-top:10px"><button class="btn light" onclick="syncCycle().then(()=>{toast('Sync ✓');render()})">🔄 Abhi sync</button><button class="btn light" style="color:var(--red)" onclick="logout()">Logout</button></div></div>`;
}
async function logout() {
  if (!confirm('Logout karein?')) return;
  if (HUB.sync) { diffNow(); await flush().catch(() => { }); if (Object.keys(KS.queue).length && !confirm('Kuch entries abhi online nahi gayin (internet). Phir bhi logout karein? Wo is phone par rahengi aur agli dafa login par chali jayengi.')) return; }
  try { await HUB.sb.auth.signOut({ scope: 'local' }); } catch (e) { }
  location.href = '../';
}
function doLogout() { logout(); }
function loginScreen() { location.replace('../'); }
function loginScreen2() { location.replace('../'); }
function lockScreen() { }
function adminOpen() { }
function endPreview() { }
function viewing() { return null; }
function dataKey() { return 'qsh_kh_data_' + HUB.uid; }
function loggedIn() { return HUB.me; }
function curUser() { return HUB.me || { id: 'me', name: '', ghar: true, biz: true }; }
function touchUser() { }
async function setPin() {
  const p = $('sPin').value;
  if (p.length < 6) return toast('Password kam az kam 6 ka');
  if (!navigator.onLine) return toast('Password badalne ke liye internet zaroori hai');
  const { error } = await HUB.sb.auth.updateUser({ password: p });
  if (error) return toast('Password nahi badla: ' + error.message);
  $('sPin').value = ''; toast('Password badal gaya ✓');
}

// ---------- purani app ka data shamil karna ----------
function countOf(d) { return (d.tx || []).length + (d.led || []).length + (d.committees || []).length + (d.loans || []).length + ((d.biz || {}).profits || []).length + ((d.biz || {}).investors || []).length; }
function mergeOld(old) {
  if (!countOf(D)) { D = migrate(old); return; }
  ensureIds(old);
  K_ARR.forEach((k) => { const a = D[k] = D[k] || [], ids = new Set(a.map((x) => String(x.id))); (old[k] || []).forEach((x) => { if (x && !ids.has(String(x.id))) a.push(x); }); });
  D.biz = D.biz || {}; old.biz = old.biz || {};
  K_BIZ.forEach((k) => { const a = D.biz[k] = D.biz[k] || [], ids = new Set(a.map((x) => String(x.id))); (old.biz[k] || []).forEach((x) => { if (x && !ids.has(String(x.id))) a.push(x); }); });
  ['in', 'out'].forEach((t) => { if (old.cats && old.cats[t]) old.cats[t].forEach((c) => { if (!D.cats[t].includes(c)) D.cats[t].push(c); }); });
  ['billPaid', 'recurDone', 'budgets', 'subcats', 'zakat'].forEach((k) => { if (old[k] && typeof old[k] === 'object') D[k] = Object.assign({}, old[k], D[k] || {}); });
  D = migrate(D);
}
async function checkImport() {
  let raw = null; try { raw = localStorage.getItem('qsh_kh_import_raw'); } catch (e) { }
  if (!raw) return;
  let old;
  try { old = await decodeImport(raw); if (!old || !Array.isArray(old.tx)) throw 0; }
  catch (e) { localStorage.removeItem('qsh_kh_import_raw'); return alert('Purani app ka data parha nahi ja saka. Purani app mein "Backup download" kar ke yahan Settings > "Backup se data wapis layein" se daalein.'); }
  delete old.users; if (old.set) { delete old.set.pin; delete old.set.pinInit; }
  const n = (old.tx || []).length, p = (old.people || []).length, c = (old.committees || []).length;
  const msg = `Purani My Account app se aap ka hisaab aaya hai:\n${n} entries, ${p} udhaar wale log, ${c} committee.\n\n` + (countOf(D) ? 'Ye aap ke naye khate mein jor dein? (jo pehle se hai wo rahega)' : 'Ye naye khate mein daal dein?');
  if (!confirm(msg)) { if (confirm('Purani app wala data chhor dein? (dobara chahiye ho to purani app se phir bhejein)')) localStorage.removeItem('qsh_kh_import_raw'); return; }
  mergeOld(old);
  localStorage.removeItem('qsh_kh_import_raw');
  save(); stack = []; tab = 'home'; render(); toast('Purana hisaab aa gaya ✓');
  if (HUB.sync) flush().catch(() => { });
}

// ---------- msg screen ----------
function hubMsg(title, text, btns) {
  document.querySelector('.app').style.display = 'none'; $('fab').style.display = 'none';
  const b = btns || [['Home page par jayein', "location.href='../'"]];
  const l = document.createElement('div'); l.className = 'lock';
  l.innerHTML = `<div style="font-size:44px">📒</div><h2 style="margin:8px 0 4px">${esc(title)}</h2><div style="opacity:.9;max-width:300px;text-align:center">${esc(text)}</div>` +
    b.map(([t, f]) => `<button class="btn" style="background:#fff;color:var(--pri);margin-top:14px;width:260px" onclick="${f}">${esc(t)}</button>`).join('');
  document.body.appendChild(l);
}

/* ================= START ================= */
async function start() {
  let cfg = null;
  try { const r = await fetch('../config.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); lsS('qsh_cfg', cfg); } } catch (e) { }
  if (!cfg) cfg = lsJ('qsh_cfg', null);
  const mc = cfg && ((cfg.modules && cfg.modules.kh && cfg.modules.kh.url && cfg.modules.kh) || cfg.core);
  if (!mc || !mc.url || !mc.key || !window.supabase) return hubMsg('Internet check karein', 'App ki setting load nahi hui. Internet on kar ke dobara kholein.', [['Dobara koshish', 'location.reload()']]);
  const sb = HUB.sb = window.supabase.createClient(mc.url, mc.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace('../?m=kh');
  let ctx = null;
  if (navigator.onLine) { const { data, error } = await sb.rpc('hub_my_context'); if (!error && data) { ctx = data; lsS('qsh_kh_ctx', ctx); } }
  if (!ctx) ctx = lsJ('qsh_kh_ctx', null);
  if (!ctx) return hubMsg('Internet check karein', 'Pehli dafa kholne ke liye internet zaroori hai.', [['Dobara koshish', 'location.reload()']]);
  if(ctx.super_admin)return import('../module-admin.js').then(m=>m.show(sb,'kh')).catch(e=>alert('Admin page did not open: '+e.message));
  if (ctx.no_account || !ctx.business) return location.replace('../');
  const m = (ctx.modules || []).find((x) => x.code === 'kh');
  if (!ctx.business.active || ctx.member_active === false) return hubMsg('Account band hai', 'Aap ka account abhi band hai. Qureshi Software Hub se rabta karein.');
  if (!m || m.status === 'none') return hubMsg('Module nahi mila', 'Ye module lene ke liye Qureshi Software Hub se rabta karein.');
  if (m.status === 'off') return hubMsg('Module band hai', 'Ye module abhi band hai. Qureshi Software Hub se rabta karein.');
  if (m.status === 'expired' || (m.expires_on && m.expires_on < today())) return hubMsg('License khatam', 'License khatam, renew karwayein. Apni fee jama karwa kar license renew karwayein.');

  HUB.ctx = ctx; HUB.bid = ctx.business.id; HUB.uid = ss.session.user.id; HUB.demo = !!ctx.business.demo; HUB.sync = !HUB.demo;
  const em = ss.session.user.email || '';
  HUB.me = { id: 'me', name: ctx.full_name || ctx.business.name || '', username: ctx.username || (em.endsWith('@users.qureshibrothers.digital') ? em.split('@')[0] : ''), ghar: true, biz: true, admin: false };
  U = { users: [HUB.me] };
  curKey = dataKey();
  if (HUB.demo) await import('../module-admin.js').then(m=>m.demoNewDay('kh',ctx,[curKey,kk('demo_saaf')])).catch(()=>false);
  KS.snap = lsJ(kk('snap'), {}) || {}; KS.queue = lsJ(kk('queue'), {}) || {}; KS.cursor = lsJ(kk('cursor'), null);
  let hadLocal = false; try { hadLocal = localStorage.getItem(curKey) != null; } catch (e) { }

  if (HUB.sync && !KS.cursor) {
    // is phone par pehli dafa: pehle online wala khata lao (warna naye default bills dobara ban jate)
    if (!navigator.onLine) return hubMsg('Internet check karein', 'Pehli dafa kholne ke liye internet zaroori hai.', [['Dobara koshish', 'location.reload()']]);
    try {
      const { rows, cursor } = await pullRows();
      const live = rows.filter((r) => !r.deleted);
      if (live.length) {
        const d = emptyD(); live.forEach((r) => applyRow(d, r));
        D = migrate(d); KS.snap = {}; KS.queue = {};
        live.forEach((r) => { KS.snap[r.kind + '|' + r.id] = hashS(JSON.stringify(r.data)); });
        try { localStorage.setItem(curKey, JSON.stringify(D)); } catch (e) { }
      } else { D = load(); }
      KS.cursor = cursor || new Date(0).toISOString(); saveSync();
    } catch (e) { return hubMsg('Internet check karein', 'Khata online se load nahi ho saka. Dobara koshish karein.', [['Dobara koshish', 'location.reload()']]); }
  } else { D = load(); }
  if (HUB.demo && !(D.tx || []).length && !lsJ(kk('demo_saaf'), false)) khDemoSeed();

  ss_('khata_uid', 'me');
  enterUser('me');
  setCloud();
  if (HUB.sync) {
    diffNow();
    window.addEventListener('online', syncCycle);
    window.addEventListener('offline', () => setCloud());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { diffNow(); flush().catch(() => { }); } else syncCycle(); });
    setInterval(syncCycle, 60000);
    syncCycle();
  }
  checkImport();
}
function ss_(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }

const KH_DEMO_TX = [
  ['in', 'Salary', 85000, 30, 'bank', 'November salary'], ['in', 'Salary', 85000, 0, 'bank', 'December salary'],
  ['in', 'Kiraya Aamdani', 25000, 6, 'cash', 'Upar wala portion'], ['in', 'Business', 18000, 12, 'wallet', 'Online order profit'],
  ['out', 'Ration', 14500, 1, 'cash', 'Mahana sauda'], ['out', 'Ration', 3200, 4, 'cash', 'Doodh, sabzi'], ['out', 'Ration', 2800, 9, 'cash', 'Atta, chawal'],
  ['out', 'Bijli', 9800, 8, 'wallet', 'K-Electric bill'], ['out', 'Gas', 2100, 8, 'wallet', 'Sui gas bill'], ['out', 'Pani', 900, 8, 'cash', ''],
  ['out', 'Internet/Mobile', 3500, 5, 'wallet', 'PTCL + load'], ['out', 'School Fees', 12000, 7, 'bank', 'Bachon ki fees'],
  ['out', 'Petrol', 4500, 2, 'cash', 'Bike + car'], ['out', 'Petrol', 3000, 10, 'cash', ''], ['out', 'Dawai', 1850, 3, 'cash', 'Ammi ki dawai'],
  ['out', 'Bahar Khana', 2600, 6, 'cash', 'Family dinner'], ['out', 'Kapre', 7500, 15, 'bank', 'Shaadi ke kapre'],
  ['out', 'Committee Qist', 10000, 11, 'cash', 'Mohalla committee'], ['out', 'Zakat/Sadqa', 2000, 13, 'cash', ''], ['out', 'Miscellaneous', 1200, 2, 'cash', ''],
];
const KH_DEMO_LOG = [['Ahmed Raza', '0300-1234567', 'gave', 15000, 'Udhaar diya'], ['Kashif Bhai', '0321-7654321', 'took', 8000, 'Udhaar liya'], ['Nadia Baji', '0333-1122334', 'gave', 5000, 'Committee']];
const KH_DEMO_OPEN = { cash: 15000, bank: 120000, wallet: 8000 }, KH_DEMO_BILL = { Bijli: 9800, Gas: 2100, Pani: 900 };

// Demo account (demo / 12345): namoona (farzi) khata, sirf is phone par (Irum, 9 Dec)
function khDemoSeed() {
  const day = (n) => { const d = new Date(Date.now() - n * 864e5); return d.toISOString().slice(0, 10); };
  D.tx = KH_DEMO_TX.map(([type, cat, amount, ago, acc, note]) => ({ id: uid(), ts: Date.now() - ago * 864e5, type, cat, amount, date: day(ago), note, acc, demo: 1 }));
  (D.accs || []).forEach((a) => { if (KH_DEMO_OPEN[a.id]) a.open = KH_DEMO_OPEN[a.id]; });
  D.people = []; D.led = [];
  KH_DEMO_LOG.forEach(([name, phone, kind, amount, note], i) => { const id = uid(); D.people.push({ id, name, phone }); D.led.push({ id: uid(), ts: Date.now() - (i + 3) * 864e5, pid: id, kind, amount, date: day(i + 3), note, acc: 'cash', due: '', demo: 1 }); });
  (D.bills || []).forEach((b) => { if (KH_DEMO_BILL[b.cat]) b.amount = KH_DEMO_BILL[b.cat]; });
  try { save(); } catch (e) { }
}

/* ---------- Demo data delete (Irum, 23 Dec): sirf namoona hate, apni entries rahein ----------
   Namoona = 'demo' nishan (ya 23 Dec se pehle wala bina nishan) aur raqam/note abhi tak namoone wale hi.
   Client ne namoone ki entry badal kar apni bana li ho to wo nahi hatti. */
function khSeedTime(x, ago) { // purana namoona: id abhi ka, ts utne din pehle ka (asli entry mein dono ek waqt ke)
  return Math.abs(parseInt(String(x.id).slice(0, 8), 36) - x.ts - ago * 864e5) < 5000;
}
function khIsDemoTx(x) { return KH_DEMO_TX.some(([type, cat, amount, ago, , note]) => x.type === type && x.cat === cat && +x.amount === amount && (x.note || '') === note && (x.demo || khSeedTime(x, ago))); }
function khIsDemoLed(x) { return KH_DEMO_LOG.some(([, , kind, amount, note], i) => x.kind === kind && +x.amount === amount && (x.note || '') === note && (x.demo || khSeedTime(x, i + 3))); }
function khIsDemoPerson(p) { return KH_DEMO_LOG.some(([name, phone]) => p.name === name && p.phone === phone); }
function hasDemo() { return (D.tx || []).some(khIsDemoTx) || (D.led || []).some(khIsDemoLed) || (D.people || []).some((p) => khIsDemoPerson(p) && !D.led.some((l) => l.pid === p.id)) || K_BIZ.some((k) => (B()[k] || []).some((x) => x.demo)); }
function clearDemo() {
  if (!confirm('Saara demo data delete karein? Aap ki apni entries rahengi.')) return;
  const old = snapU(), b = B();
  D.tx = D.tx.filter((x) => !khIsDemoTx(x));
  D.led = D.led.filter((x) => !khIsDemoLed(x));
  D.people = D.people.filter((p) => !khIsDemoPerson(p) || D.led.some((l) => l.pid === p.id));
  D.accs.forEach((a) => { if (KH_DEMO_OPEN[a.id] && +a.open === KH_DEMO_OPEN[a.id]) a.open = 0; });
  D.bills.forEach((x) => { if (KH_DEMO_BILL[x.cat] && +x.amount === KH_DEMO_BILL[x.cat]) x.amount = 0; });
  b.profits = b.profits.filter((x) => !x.demo);
  b.payouts = b.payouts.filter((x) => !x.demo);
  b.investors = b.investors.filter((x) => !x.demo || b.payouts.some((p) => p.invId === x.id));
  b.businesses = b.businesses.filter((x) => !x.demo || b.profits.some((p) => p.bizId === x.id) || b.investors.some((v) => v.bizId === x.id));
  // jis par client ki apni entry lagi hai wo rahe, ab wo us ka apna hai
  b.investors.concat(b.businesses).forEach((x) => { delete x.demo; });
  lsS(kk('demo_saaf'), true);
  save(); stack = []; tab = D.set.mode === 'biz' ? 'bhome' : 'home'; render();
  toastUndo('Demo data delete ho gaya', () => { D = migrate(JSON.parse(old)); lsS(kk('demo_saaf'), null); save(); render(); });
}
function demoCard() {
  return `<div class="card" style="border:2px solid var(--amber)"><h3>🧹 Demo data</h3><div class="m" style="font-size:13px">Is khate mein namoone ki entries hain. Ek tap mein sab hat jayengi, aap ki apni entries rahengi.</div>
  <button class="btn full r" style="margin-top:10px" onclick="clearDemo()">🗑 Saara demo data delete karein</button></div>`;
}
const _vHome = vHome, _vMore = vMore;
vHome = function (v) { _vHome(v); if (hasDemo()) v.insertAdjacentHTML('afterbegin', demoCard()); };
vMore = function (v) { _vMore(v); if (hasDemo()) v.insertAdjacentHTML('afterbegin', demoCard()); };
