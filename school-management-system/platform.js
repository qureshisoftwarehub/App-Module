/* ================= QURESHI SOFTWARE HUB: platform login + online sync =================
   School Management System module (hub code sc, table school_records). Purani app (qureshisoftwarehub/school) ka kaam wahi.
   - Platform login: is page par alag Admin/PIN login nahi.
   - Data poore school (business) ka saanjha: malik + staff ek hi data dekhte hain.
   - Staff jis ka username = kisi teacher ka mobile: sirf "Haazri" screen (QR + GPS check-in).
   - Phone par data (localStorage qsh_sc_data_<business>), har tabdeeli line (queue) mein, internet par school_records mein.
   index.html ke baad load hota hai. */

const HUB = { sb: null, ctx: null, bid: null, uid: null, demo: false, sync: false, me: null };
const KS = { snap: {}, queue: {}, cursor: null, timer: null, busy: false, err: false };
const SC_ARR = ['students', 'teachers', 'fees', 'tatt'];
const SC_OBJ = ['settings', 'rcpt'];
const kk = (n) => 'qsh_sc_' + n + '_' + HUB.bid;
const lsJ = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsS = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

// naya school: demo/trial mein namoona data, asli client ke liye khaali
function freshMem() {
  const d = seed();
  const name = (HUB.ctx && HUB.ctx.business && HUB.ctx.business.name) || 'Mera School';
  d.settings.school = name;
  if (HUB.demo || (HUB.ctx && HUB.ctx.business && HUB.ctx.business.trial)) return d;
  d.settings.address = ''; d.settings.phone = '';
  d.students = []; d.teachers = []; d.fees = []; d.tatt = [];
  return d;
}
/* "Delete all demo data" (../demo-clear.js): namoone ke students/teachers naam + phone se pehchane jate hain */
function demoButton() {
  DemoSaaf.mount({ code: 'sc', id: HUB.bid, key: KEY, lang: () => LANG === 'ru' ? 'ro' : LANG, clear: async () => {
    const sd = seed(), is = (list, x) => list.some((s) => s.name === x.name && s.phone === x.phone), rec = (l) => l.map((r) => ({ id: r.id, r }));
    const dS = mem.students.filter((x) => is(sd.students, x)), dT = mem.teachers.filter((x) => is(sd.teachers, x));
    const own = [].concat(mem.students.filter((x) => !dS.includes(x)), mem.teachers.filter((x) => !dT.includes(x)), mem.fees, mem.tatt);
    const keep = DemoSaaf.used(rec(dS.concat(dT)), rec(own));
    mem.students = mem.students.filter((x) => !dS.includes(x) || keep.has(x.id)); mem.teachers = mem.teachers.filter((x) => !dT.includes(x) || keep.has(x.id));
    if (mem.settings.address === sd.settings.address) mem.settings.address = ''; if (mem.settings.phone === sd.settings.phone) mem.settings.phone = '';
    save();
  } });
}
function emptyMem() { return { settings: null, students: [], teachers: [], fees: [], tatt: [], rcpt: 1000 }; }

// ---------- mem ko alag records mein todna ----------
function hashS(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); }
function toRecs(d) {
  const m = {};
  SC_ARR.forEach((k) => (d[k] || []).forEach((x) => { if (x && x.id != null && x.id !== '') m[k + '|' + x.id] = x; }));
  SC_OBJ.forEach((k) => { if (d[k] !== undefined && d[k] !== null) m['obj|' + k] = d[k]; });
  return m;
}
function applyRow(d, r) {
  if (r.kind === 'obj') {
    if (r.deleted || !SC_OBJ.includes(r.id)) return;
    if (r.id === 'rcpt') d.rcpt = Math.max(+d.rcpt || 0, +r.data || 0); else d[r.id] = r.data;
    return;
  }
  if (!SC_ARR.includes(r.kind)) return;
  const a = d[r.kind] = d[r.kind] || [];
  const i = a.findIndex((x) => x && String(x.id) === r.id);
  if (r.deleted) { if (i >= 0) a.splice(i, 1); return; }
  if (i >= 0) a[i] = r.data; else a.push(r.data);
}
function saveSync() { lsS(kk('snap'), KS.snap); lsS(kk('queue'), KS.queue); lsS(kk('cursor'), KS.cursor); }
function diffNow() {
  if (!HUB.sync || !mem) return;
  const cur = toRecs(mem), seen = {};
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
  setCloud();
  for (let s = 0; s < keys.length; s += 100) {
    const part = keys.slice(s, s + 100), items = part.map((k) => KS.queue[k]);
    const rows = items.map((q) => ({ business_id: HUB.bid, kind: q.k, id: q.i, data: q.del ? null : q.d, deleted: q.del }));
    const { error } = await HUB.sb.from('school_records').upsert(rows, { onConflict: 'business_id,kind,id' });
    if (error) { console.warn(error); KS.err = true; setCloud(); return false; }
    part.forEach((k, j) => { if (KS.queue[k] === items[j]) delete KS.queue[k]; });
    saveSync();
  }
  KS.err = false; setCloud(); return true;
}
async function pullRows() {
  const out = []; let cur = KS.cursor;
  for (let n = 0; n < 100; n++) {
    let q = HUB.sb.from('school_records').select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(500);
    if (cur) q = q.gt('updated_at', cur);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...data);
    if (data.length) cur = data[data.length - 1].updated_at;
    if (data.length < 500) break;
  }
  return { rows: out, cursor: cur };
}
async function pull() {
  if (!HUB.sync || !navigator.onLine) return false;
  const { rows, cursor } = await pullRows();
  let changed = false;
  for (const r of rows) {
    const key = r.kind + '|' + r.id;
    if (KS.queue[key]) continue; // is phone ki tabdeeli abhi jaani hai
    applyRow(mem, r); changed = true;
    if (r.deleted) delete KS.snap[key]; else KS.snap[key] = hashS(JSON.stringify(r.kind === 'obj' && r.id === 'rcpt' ? mem.rcpt : r.data));
  }
  KS.cursor = cursor || KS.cursor;
  if (changed) { fixMem(); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } }
  saveSync();
  return changed;
}
function softRender() { if (!document.getElementById('mdl')) { const y = window.scrollY; setRole(); render(); window.scrollTo(0, y); } }
async function syncCycle() {
  if (!HUB.sync || KS.busy) return; KS.busy = true; setCloud();
  try { diffNow(); if (await flush()) { if (await pull()) softRender(); } } catch (e) { console.warn(e); KS.err = true; } finally { KS.busy = false; setCloud(); }
}
function cloudPush(now) {
  if (HUB.demo || !HUB.sync) return;
  diffNow(); setCloud();
  clearTimeout(KS.timer);
  KS.timer = setTimeout(() => { flush().catch(() => { }); }, now ? 0 : 1500);
}
function setCloud() {
  const e = document.getElementById('cloudSt'); if (!e) return;
  const n = Object.keys(KS.queue).length;
  e.textContent = HUB.demo ? '' : !navigator.onLine ? '· ⚠️ Offline' + (n ? ' (' + n + ')' : '') : KS.busy ? '· ☁️ …' : KS.err ? '· ⚠️ Sync nahi' : n ? '· ☁️ ' + n : '· ☁️ Save';
}
function cloudCard() {
  if (HUB.demo) return `<div class="card"><h3>☁️ Demo</h3><p class="mut">Ye demo hai: data sirf is phone par hai, online save nahi hota.</p>
  <div class="row"><button class="btn bad" onclick="ask('Saara demo data mita kar naya shuru karein?',()=>{mem=freshMem();fixMem();save();render()})">Demo reset</button><button class="btn sec" onclick="logout()">Logout</button></div></div>`;
  const n = Object.keys(KS.queue).length;
  return `<div class="card"><h3>☁️ Online account ${!n && !KS.err ? '<span class="tag t-ok">Sab save ✓</span>' : '<span class="tag t-bad">' + (!navigator.onLine ? 'Internet nahi' : n + ' baaqi') + '</span>'}</h3>
  <p class="mut">👤 ${esc(HUB.me.name || '')}${HUB.me.username ? ' (' + esc(HUB.me.username) + ')' : ''}<br>School ka data online mehfooz hai. Naya phone ho to isi login se kholein, sab wapis aa jayega. Staff (office/teacher) ke login Home page par "Staff" se banayein.</p>
  <div class="row"><button class="btn sec" onclick="syncCycle().then(()=>{toast('Sync ✓');render()})">🔄 Abhi sync</button><button class="btn sec" onclick="location.href='../'">🏠 Home page</button><button class="btn bad" onclick="logout()">Logout</button></div></div>`;
}
async function logout() {
  if (!confirm('Logout karein?')) return;
  if (HUB.sync) { diffNow(); await flush().catch(() => { }); if (Object.keys(KS.queue).length && !confirm('Kuch tabdeeliyan abhi online nahi gayin (internet). Phir bhi logout karein? Wo is phone par rahengi aur agli dafa login par chali jayengi.')) return; }
  try { await HUB.sb.auth.signOut({ scope: 'local' }); } catch (e) { }
  location.href = '../';
}

// malik / office staff = admin view; staff jis ka username kisi teacher ka mobile ho = teacher view
function digits(s) { return String(s || '').replace(/\D/g, '').replace(/^92/, '0').replace(/^3/, '03'); }
function setRole() {
  if (HUB.ctx && HUB.ctx.role === 'staff' && HUB.me.username) {
    const u = digits(HUB.me.username);
    const t = u.length >= 10 && (mem.teachers || []).find((x) => digits(x.phone) === u);
    if (t) { const was = S.user && S.user.role; S.user = { role: 'teacher', id: t.id }; if (was !== 'teacher') S.tab = 'tcheck'; return; }
  }
  const was = S.user && S.user.role; S.user = { role: 'admin' }; if (was !== 'admin') S.tab = 'dash';
}

function hubMsg(title, text, btns) {
  const b = btns || [['Home page par jayein', "location.href='../'"]];
  document.getElementById('app').innerHTML = `<header><div><h1>🏫 School Management System</h1></div></header><main><div class="card" style="text-align:center;margin-top:30px">
  <div style="font-size:44px">🏫</div><h2>${esc(title)}</h2><p class="mut">${esc(text)}</p>${b.map(([t, f]) => `<button class="btn full" style="margin-top:8px" onclick="${f}">${esc(t)}</button>`).join('')}</div></main>`;
}

/* ================= START ================= */
async function start() {
  let cfg = null;
  try { const r = await fetch('../config.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); lsS('qsh_cfg', cfg); } } catch (e) { }
  if (!cfg) cfg = lsJ('qsh_cfg', null);
  const mc = cfg && ((cfg.modules && cfg.modules.sc && cfg.modules.sc.url && cfg.modules.sc) || cfg.core);
  if (!mc || !mc.url || !mc.key || !window.supabase) return hubMsg('Internet check karein', 'App ki setting load nahi hui. Internet on kar ke dobara kholein.', [['Dobara koshish', 'location.reload()']]);
  const sb = HUB.sb = window.supabase.createClient(mc.url, mc.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace('../?m=sc');
  let ctx = null;
  if (navigator.onLine) { const { data, error } = await sb.rpc('hub_my_context'); if (!error && data) { ctx = data; lsS('qsh_sc_ctx', ctx); } }
  if (!ctx) ctx = lsJ('qsh_sc_ctx', null);
  if (!ctx) return hubMsg('Internet check karein', 'Pehli dafa kholne ke liye internet zaroori hai.', [['Dobara koshish', 'location.reload()']]);
  if(ctx.super_admin)return import('../module-admin.js').then(m=>m.show(sb,'sc')).catch(e=>alert('Admin page did not open: '+e.message));
  if (ctx.no_account || !ctx.business) return location.replace('../');
  const m = (ctx.modules || []).find((x) => x.code === 'sc');
  if (!ctx.business.active || ctx.member_active === false) return hubMsg('Account band hai', 'Aap ka account abhi band hai. Qureshi Software Hub se rabta karein.');
  if (!m || m.status === 'none') return hubMsg('Module nahi mila', 'Ye module lene ke liye Qureshi Software Hub se rabta karein.');
  if (m.status === 'off') return hubMsg('Module band hai', 'Ye module abhi band hai. Qureshi Software Hub se rabta karein.');
  if (m.status === 'expired' || (m.expires_on && m.expires_on < today())) return hubMsg('License khatam', 'Apni fee jama karwa kar license renew karwayein.');

  HUB.ctx = ctx; HUB.bid = ctx.business.id; HUB.uid = ss.session.user.id; HUB.demo = !!ctx.business.demo; HUB.sync = !HUB.demo;
  const em = ss.session.user.email || '';
  HUB.me = { name: ctx.full_name || ctx.business.name || '', username: ctx.username || (em.endsWith('@users.qureshibrothers.digital') ? em.split('@')[0] : '') };
  KEY = 'qsh_sc_data_' + HUB.bid;
  if (HUB.demo) await import('../module-admin.js').then(m=>m.demoNewDay('sc',ctx,[KEY])).catch(()=>false);
  KS.snap = lsJ(kk('snap'), {}) || {}; KS.queue = lsJ(kk('queue'), {}) || {}; KS.cursor = lsJ(kk('cursor'), null);

  if (HUB.sync && !KS.cursor) {
    // is phone par pehli dafa: pehle online wala data lao
    if (!navigator.onLine) return hubMsg('Internet check karein', 'Pehli dafa kholne ke liye internet zaroori hai.', [['Dobara koshish', 'location.reload()']]);
    try {
      const { rows, cursor } = await pullRows();
      const live = rows.filter((r) => !r.deleted);
      if (live.length) {
        mem = emptyMem(); live.forEach((r) => applyRow(mem, r)); fixMem();
        KS.snap = {}; KS.queue = {};
        live.forEach((r) => { KS.snap[r.kind + '|' + r.id] = hashS(JSON.stringify(r.data)); });
        try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { }
      } else { mem = null; try { localStorage.removeItem(KEY); } catch (e) { } load(); fixMem(); }
      KS.cursor = cursor || new Date(0).toISOString(); saveSync();
    } catch (e) { return hubMsg('Internet check karein', 'School ka data online se load nahi ho saka. Dobara koshish karein.', [['Dobara koshish', 'location.reload()']]); }
  } else { load(); fixMem(); }

  setRole();
  render();
  if (HUB.demo) demoButton();
  if (HUB.sync) {
    diffNow();
    window.addEventListener('online', syncCycle);
    window.addEventListener('offline', () => setCloud());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { diffNow(); flush().catch(() => { }); } else syncCycle(); });
    setInterval(syncCycle, 60000);
    syncCycle();
  }
}
