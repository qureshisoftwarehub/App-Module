/* Transport Management (Qureshi Software Hub module, hub code tm, table transport_management_records). 10 Dec 2026.
   Trips (company ka maal A se B), trip ke kharche, driver advance, bill (A4 print + WhatsApp),
   company khata, gaadiyan, drivers, maintenance, driver salary, reports.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'tm', TBL = 'transport_management_records', LS = 'qsh_transport_management_';
const KINDS = ['vehicle', 'driver', 'company', 'trip', 'payment', 'maint', 'salary'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const money = n => QshRs(LG(), 'Rs ' + Math.round(num(n)).toLocaleString('en-PK'));
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const monthOf = s => String(s || '').slice(0, 7);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = new Proxy([], { get: (a, i) => QshMonths(LG())[i] }); // mahinon ke naam chuni hui zubaan mein
const niceDay = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + MONTHS[+m - 1] + ' ' + y; };
const niceMonth = s => { const [y, m] = s.split('-'); return MONTHS[+m - 1] + ' ' + y; };

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  'Home': 'Home', 'Trips': 'Trips', 'New Trip': 'Naya Trip', 'Companies': 'Companies', 'Vehicles': 'Gaadiyan', 'Drivers': 'Drivers',
  'Trips & Bills': 'Trips aur Bill', 'Maintenance': 'Maintenance (Marammat)', 'Driver Salary': 'Driver ki Tankhwah', 'Reports': 'Reports',
  'Settings': 'Settings', 'Language': 'Zaban', 'Logout': 'Logout', 'Back': 'Wapas', 'Print (A4)': 'Print (A4)',
  'Trip income': 'Trips ki aamdan', 'Trip expenses': 'Trip ke kharche', 'Trip profit': 'Trip ka munafa', 'Receivable': 'Lene hain',
  'Running trips': 'Chalte hue trips', 'Recent bills': 'Naye bill', 'No trips yet': 'Abhi koi trip nahi', 'See all': 'Sab dekhein',
  'Running': 'Chal raha hai', 'Completed': 'Mukammal', 'All': 'Sab', 'Search': 'Talash karein', 'Save': 'Save karein', 'Delete': 'Mitayein',
  'Edit': 'Badlein', 'Cancel': 'Wapas', 'Date': 'Tareekh', 'Company': 'Company', 'Vehicle': 'Gaadi', 'Driver': 'Driver', 'From': 'Kahan se',
  'To': 'Kahan tak', 'Goods / material': 'Saman', 'Weight / quantity': 'Wazan / tadaad', 'Trip rent (bill amount)': 'Trip ka kiraya (bill)',
  'Advance to driver': 'Driver ko advance', 'Note': 'Note', 'Builty / reference no.': 'Bilty / reference no.', 'Expenses': 'Kharche',
  'Add expense': 'Kharcha likhein', 'Expense type': 'Kharche ki qism', 'Amount': 'Raqam', 'Paid by': 'Kis ne diya',
  'Driver (from advance)': 'Driver (advance se)', 'Office': 'Office', 'Mark trip complete': 'Trip mukammal karein', 'View bill': 'Bill dekhein',
  'Profit': 'Munafa', 'Total expenses': 'Kul kharche', 'Driver advance': 'Driver advance', 'Spent by driver': 'Driver ne kharch kiya',
  'Driver will return': 'Driver wapas dega', 'Pay to driver': 'Driver ko dena hai', 'Settled': 'Hisaab saaf', 'Mark settled': 'Hisaab saaf karein',
  'Name': 'Naam', 'WhatsApp number': 'WhatsApp number', 'Contact person': 'Rabte wala', 'Address': 'Pata', 'Add company': 'Company add karein',
  'Billed': 'Bill bane', 'Received': 'Wasool', 'Balance': 'Baqaya', 'Add payment': 'Payment likhein', 'Payment received': 'Payment wasool',
  'Method': 'Tareeqa', 'Monthly statement': 'Mahine ka statement', 'Vehicle no.': 'Gaadi no.', 'Type': 'Qism', 'Add vehicle': 'Gaadi add karein',
  'Add driver': 'Driver add karein', 'Phone': 'Phone', 'CNIC': 'CNIC', 'Monthly salary': 'Mahana tankhwah', 'Add maintenance': 'Marammat likhein',
  'Work': 'Kaam', 'Pay salary': 'Tankhwah dein', 'Paid': 'Diya', 'Due': 'Baqi', 'Month': 'Mahina', 'Net profit': 'Asal munafa',
  'Salaries': 'Tankhwahen', 'By vehicle': 'Gaadi ke hisaab se', 'By company': 'Company ke hisaab se', 'By expense type': 'Kharche ki qism se',
  'Business name': 'Business ka naam', 'Expense types (one per line)': 'Kharchon ki qismein (har line mein ek)', 'Bill note (bottom of bill)': 'Bill ke neeche note',
  'Trips this month': 'Is mahine trips', 'Bill sent on WhatsApp?': 'WhatsApp par bill bheja?', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.',
  'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya', 'Fill required fields': 'Zaroori khaane bharein', 'Trip completed, bill ready': 'Trip mukammal, bill tayyar',
  'Company WhatsApp number missing': 'Company ka WhatsApp number nahi likha', 'Completion date': 'Mukammal hone ki tareekh',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi',
  'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein', 'Maintenance cost': 'Marammat kharcha',
  'Driver advances not settled': 'Drivers ke advance jin ka hisaab baqi', 'Reopen trip': 'Trip dobara kholein', 'Trips': 'Trips',
  'Status': 'Haalat', 'Bill No.': 'Bill No.', 'Select': 'Chunein', 'Active trips': 'Chalte trips', 'Open': 'Kholein', 'Salary': 'Tankhwah'
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
const T = s => LANG !== 'en' && s in UR ? LX(s, UR[s]) : s;
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'toast']);
}

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '';
const DEF_EXP = ['Diesel', 'Driver food & tea', 'Labour (Mazdoori)', 'Puncture / Repair', 'Police', 'Toll tax', 'Other'];
let db = blank();
function blank() { const d = { setting: { name: '', phone: '', address: '', billNote: 'Thank you for your business.', expTypes: DEF_EXP.slice() }, sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } }
function save() { if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const V = id => db.vehicle[id] || {}, D = id => db.driver[id] || {}, C = id => db.company[id] || {};
const tripExp = t => (t.exp || []).reduce((a, e) => a + num(e.amount), 0);
const tripDrv = t => (t.exp || []).filter(e => e.by === 'driver').reduce((a, e) => a + num(e.amount), 0);
const tripProfit = t => num(t.rent) - tripExp(t);
const advBal = t => num(t.advance) - tripDrv(t); // + driver wapas dega, - driver ko dena hai
function nextTripNo() { let m = 1000; list('trip').forEach(t => { const n = parseInt(String(t.no || '').replace(/\D/g, '')); if (n > m) m = n; }); return 'TR-' + (m + 1); }

/* ---------- Cloud sync ---------- */
const Cloud = (() => {
  let ready = false, busy = false, tm = null;
  async function pull() {
    const S = db.sync; let q = sb.from(TBL).select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(1000);
    if (S.pullAt) q = q.gt('updated_at', S.pullAt);
    let ch = 0, more = true;
    while (more) {
      const { data, error } = await q; if (error) throw error;
      (data || []).forEach(r => {
        S.pullAt = r.updated_at; const k = r.kind + '|' + r.id;
        if (S.dirty[k]) return; // phone ki tabdeeli pehle jayegi
        if (r.kind === 'setting') { if (r.id === 'main') { db.setting = Object.assign(blank().setting, r.data || {}); ch++; } return; }
        if (!db[r.kind]) return;
        if (r.deleted) { if (db[r.kind][r.id]) { delete db[r.kind][r.id]; ch++; } return; }
        const o = Object.assign({}, r.data, { id: r.id });
        if (JSON.stringify(db[r.kind][r.id]) !== JSON.stringify(o)) { db[r.kind][r.id] = o; ch++; }
      });
      more = data && data.length === 1000;
      if (more) q = sb.from(TBL).select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).gt('updated_at', S.pullAt).order('updated_at', { ascending: true }).limit(1000);
    }
    return ch;
  }
  async function sync() {
    if (DEMO || !ready || busy || !navigator.onLine) { note(); return; }
    busy = true; const S = db.sync;
    try {
      const snap = Object.assign({}, S.dirty), rows = [];
      Object.keys(snap).forEach(k => {
        const i = k.indexOf('|'), kind = k.slice(0, i), id = k.slice(i + 1);
        if (kind === 'setting') { if (isOwner()) rows.push({ business_id: HUB.bid, kind, id, data: db.setting, deleted: false }); return; }
        const o = db[kind] && db[kind][id];
        if (snap[k] > 0 && o) { const d = Object.assign({}, o); delete d.id; rows.push({ business_id: HUB.bid, kind, id, data: d, deleted: false }); }
        else if (snap[k] < 0) { const g = (S.gone || {})[k] || {}; const d = Object.assign({}, g); delete d.id; rows.push({ business_id: HUB.bid, kind, id, data: d, deleted: true }); }
      });
      for (let i = 0; i < rows.length; i += 300) {
        const part = rows.slice(i, i + 300);
        const { error } = await sb.from(TBL).upsert(part, { onConflict: 'business_id,kind,id' });
        if (error) { let bad = 0; for (const r of part) { const { error: e2 } = await sb.from(TBL).upsert([r], { onConflict: 'business_id,kind,id' }); if (e2) { bad++; console.log('push', r.kind, e2.message); } } if (bad === part.length) throw error; }
      }
      Object.keys(snap).forEach(k => { if (S.dirty[k] === snap[k]) { delete S.dirty[k]; if (S.gone) delete S.gone[k]; } });
      const ch = await pull(); S.first = true; lsS(KEY, db); if (ch) render();
    } catch (e) { console.log('sync', e); }
    finally { busy = false; note(); }
  }
  function note() {
    const el = $('syncNote'); if (!el) return; if (!ready || DEMO) { el.style.display = 'none'; return; }
    const p = Object.keys(db.sync.dirty).length; el.style.display = 'block';
    el.textContent = (p || !db.sync.first) ? T('☁️ Waiting to send online') + (p ? ' (' + p + ')' : '') : T('☁️ All entries are safe online');
  }
  function later() { if (DEMO || !ready) return; clearTimeout(tm); tm = setTimeout(sync, 1500); }
  function start() { ready = true; addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); setInterval(sync, 60000); sync(); }
  return { start, sync, later, note };
})();

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2300); }
let MON = monthOf(dayKey());
function shiftMonth(n) { const [y, m] = MON.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); MON = d.getFullYear() + '-' + pad(d.getMonth() + 1); render(); }
function opts(arr, sel, blankLbl) { return (blankLbl !== undefined ? `<option value="">${esc(blankLbl)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
const vehOpts = () => list('vehicle').sort((a, b) => String(a.no).localeCompare(b.no)).map(v => [v.id, v.no + (v.type ? ' (' + v.type + ')' : '')]);
const drvOpts = () => list('driver').sort((a, b) => String(a.name).localeCompare(b.name)).map(d => [d.id, d.name]);
const comOpts = () => list('company').sort((a, b) => String(a.name).localeCompare(b.name)).map(c => [c.id, c.name]);

/* Form sheet: fields = [{k,l,type,opts,req,ph}] */
function openForm(title, fields, val, onSave, onDel) {
  val = val || {};
  const f = fields.map(x => {
    if (x.row) return `<div class="two">${x.row.map(y => fieldHtml(y, val)).join('')}</div>`;
    return fieldHtml(x, val);
  }).join('');
  openSheet(title, `<form id="frm">${f}<div class="btns"><button class="btn" type="submit">${T('Save')}</button>${onDel ? `<button class="btn red" type="button" id="frmDel">${T('Delete')}</button>` : ''}</div></form>`);
  const all = fields.flatMap(x => x.row || [x]);
  $('frm').onsubmit = e => {
    e.preventDefault(); const o = {};
    for (const x of all) { const el = $('f_' + x.k); let v = el.value.trim(); if (x.type === 'number') v = v === '' ? '' : num(v); if (x.req && (v === '' || v === null)) { el.focus(); return toast('Fill required fields'); } o[x.k] = v; }
    onSave(o); closeSheet();
  };
  if (onDel) $('frmDel').onclick = () => { if (confirm(T('Are you sure? This will be deleted.'))) { onDel(); closeSheet(); toast('Deleted'); } };
  all.forEach(x => { if (x.onchange) $('f_' + x.k).onchange = () => x.onchange($('f_' + x.k).value); });
}
function fieldHtml(x, val) {
  const v = val[x.k] ?? x.def ?? '', lbl = T(x.l) + (x.req ? ' *' : '');
  let inp;
  if (x.type === 'select') inp = `<select id="f_${x.k}">${opts(x.opts, v, x.blank !== undefined ? T(x.blank) : undefined)}</select>`;
  else if (x.type === 'textarea') inp = `<textarea id="f_${x.k}" placeholder="${esc(x.ph || '')}">${esc(v)}</textarea>`;
  else inp = `<input id="f_${x.k}" type="${x.type === 'number' ? 'number' : x.type || 'text'}" ${x.type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(v)}" placeholder="${esc(x.ph || '')}">`;
  return `<div class="fld"><label for="f_${x.k}">${esc(lbl)}</label>${inp}</div>`;
}
function openSheet(title, html) { $('shTitle').textContent = title; $('shBody').innerHTML = html; $('sheet').classList.add('show'); }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, FILTER = 'all', QRY = '';
function go(p, arg) { PAGE = p; ARG = arg ?? null; if (p !== 'trips') { FILTER = 'all'; QRY = ''; } render(); scrollTo(0, 0); }
function render() {
  if (!KEY) return;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === PAGE || (PAGE === 'trip' && b.dataset.p === 'trips') || (PAGE === 'company' && b.dataset.p === 'companies') || (PAGE === 'vehicle' && b.dataset.p === 'vehicles')));
  $('mLbl').textContent = niceMonth(MON);
  $('bizName').textContent = db.setting.name || 'Transport Management'; $('dName').textContent = db.setting.name || 'Transport Management';
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note();
  const s = $('qry'); if (s) { s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); }; }
}
const monTrips = () => list('trip').filter(t => monthOf(t.date) === MON);
function tripRow(t) {
  const c = C(t.companyId), v = V(t.vehicleId);
  return `<div class="row click" data-trip="${t.id}"><div class="l"><b>${esc(t.from || '?')} → ${esc(t.to || '?')}</b><small>${esc(t.no)} · ${niceDay(t.date)} · ${esc(c.name || '-')}</small><small>🚛 ${esc(v.no || '-')} · 👤 ${esc(D(t.driverId).name || '-')}</small></div>
  <div class="r"><b>${money(t.rent)}</b><small class="${tripProfit(t) >= 0 ? 'g' : 'rd'}">${T('Profit')} ${money(tripProfit(t))}</small><br><span class="tag ${t.status === 'done' ? 't-done' : 't-run'}">${T(t.status === 'done' ? 'Completed' : 'Running')}</span></div></div>`;
}
const sortTrips = a => a.sort((x, y) => String(y.date).localeCompare(x.date) || String(y.no).localeCompare(x.no));
function companyBal(id) { const billed = list('trip').filter(t => t.companyId === id && t.status === 'done').reduce((a, t) => a + num(t.rent), 0); const rec = list('payment').filter(p => p.companyId === id).reduce((a, p) => a + num(p.amount), 0); return { billed, rec, bal: billed - rec }; }

const PAGES = {
  home() {
    const ts = monTrips(), inc = ts.reduce((a, t) => a + num(t.rent), 0), exp = ts.reduce((a, t) => a + tripExp(t), 0);
    let recv = 0; list('company').forEach(c => recv += companyBal(c.id).bal);
    const run = sortTrips(list('trip').filter(t => t.status !== 'done')), done = sortTrips(ts.filter(t => t.status === 'done')).slice(0, 5);
    const unsettled = list('trip').filter(t => t.status === 'done' && !t.settled && advBal(t) !== 0).length;
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="stats"><div class="stat s1"><span>${T('Trip income')}</span><b>${money(inc)}</b></div><div class="stat s2"><span>${T('Trip expenses')}</span><b>${money(exp)}</b></div>
    <div class="stat s3"><span>${T('Trip profit')}</span><b>${money(inc - exp)}</b></div><div class="stat s4"><span>${T('Receivable')}</span><b>${money(recv)}</b></div></div>
    <div class="card"><h2>${T('Trips this month')}: ${ts.length}<button class="btn sm" data-go="new">＋ ${T('New Trip')}</button></h2>
    ${unsettled ? `<div class="row click" data-go="drivers"><div class="l"><b>⚠️ ${T('Driver advances not settled')}</b></div><div class="r"><b>${unsettled}</b></div></div>` : ''}</div>
    <div class="card"><h2>${T('Running trips')} (${run.length})</h2>${run.slice(0, 8).map(tripRow).join('') || `<div class="empty">${T('No trips yet')}</div>`}
    ${run.length > 8 ? `<button class="btn ghost full" data-filter="run">${T('See all')}</button>` : ''}</div>
    <div class="card"><h2>${T('Recent bills')}<button class="btn sm ghost" data-filter="done">${T('See all')}</button></h2>${done.map(tripRow).join('') || `<div class="empty">${T('No trips yet')}</div>`}</div>`;
  },
  trips() {
    let ts = monTrips(); if (FILTER === 'run') ts = list('trip').filter(t => t.status !== 'done'); else if (FILTER === 'done') ts = ts.filter(t => t.status === 'done');
    const q = QRY.toLowerCase(); if (q) ts = ts.filter(t => [t.no, t.from, t.to, t.goods, t.ref, C(t.companyId).name, V(t.vehicleId).no, D(t.driverId).name].join(' ').toLowerCase().includes(q));
    sortTrips(ts);
    return `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}">
    <div class="chips">${[['all', 'All'], ['run', 'Running'], ['done', 'Completed']].map(([k, l]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>
    <div class="card">${ts.map(tripRow).join('') || `<div class="empty">${T('No trips yet')}</div>`}</div>`;
  },
  trip(id) {
    const t = db.trip[id]; if (!t) return PAGES.trips();
    const c = C(t.companyId), ex = tripExp(t), ab = advBal(t);
    const exRows = (t.exp || []).map((e, i) => `<div class="row click" data-exp="${i}"><div class="l"><b>${esc(e.type)}</b><small>${niceDay(e.date || t.date)} · ${T(e.by === 'driver' ? 'Driver (from advance)' : 'Office')}${e.note ? ' · ' + esc(e.note) : ''}</small></div><div class="r"><b class="rd">${money(e.amount)}</b></div></div>`).join('');
    return `<div class="card"><h2><span>${esc(t.no)} <span class="tag ${t.status === 'done' ? 't-done' : 't-run'}">${T(t.status === 'done' ? 'Completed' : 'Running')}</span></span><button class="btn sm ghost" id="tEdit">${T('Edit')}</button></h2>
      <div class="kv"><span>${T('Date')}</span><b>${niceDay(t.date)}</b><span>${T('Company')}</span><b>${esc(c.name || '-')}</b><span>${T('From')} → ${T('To')}</span><b>${esc(t.from)} → ${esc(t.to)}</b>
      <span>${T('Vehicle')}</span><b>${esc(V(t.vehicleId).no || '-')}</b><span>${T('Driver')}</span><b>${esc(D(t.driverId).name || '-')}</b>
      ${t.goods ? `<span>${T('Goods / material')}</span><b>${esc(t.goods)}</b>` : ''}${t.weight ? `<span>${T('Weight / quantity')}</span><b>${esc(t.weight)}</b>` : ''}${t.ref ? `<span>${T('Builty / reference no.')}</span><b>${esc(t.ref)}</b>` : ''}
      ${t.note ? `<span>${T('Note')}</span><b>${esc(t.note)}</b>` : ''}</div></div>
    <div class="stats"><div class="stat s1"><span>${T('Trip rent (bill amount)')}</span><b>${money(t.rent)}</b></div><div class="stat s2"><span>${T('Total expenses')}</span><b>${money(ex)}</b></div>
      <div class="stat s3"><span>${T('Profit')}</span><b>${money(num(t.rent) - ex)}</b></div><div class="stat s4"><span>${T('Driver advance')}</span><b>${money(t.advance)}</b></div></div>
    <div class="card"><h2>${T('Expenses')}<button class="btn sm" id="tAddExp">＋ ${T('Add expense')}</button></h2>${exRows || `<div class="empty">-</div>`}</div>
    <div class="card"><h2>${T('Driver advance')}</h2><div class="kv"><span>${T('Driver advance')}</span><b>${money(t.advance)}</b><span>${T('Spent by driver')}</span><b>${money(tripDrv(t))}</b>
      <span>${ab >= 0 ? T('Driver will return') : T('Pay to driver')}</span><b class="${ab >= 0 ? 'g' : 'rd'}">${money(Math.abs(ab))}</b></div>
      ${t.settled ? `<p class="g">✓ ${T('Settled')}</p>` : (ab !== 0 ? `<div class="btns"><button class="btn sm ghost" id="tSettle">${T('Mark settled')}</button></div>` : '')}</div>
    <div class="btns">${t.status === 'done' ? `<button class="btn" id="tBill">🧾 ${T('View bill')}</button><button class="btn wa" id="tWa">WhatsApp</button>${isOwner() ? `<button class="btn ghost" id="tReopen">${T('Reopen trip')}</button>` : ''}`
      : `<button class="btn green" id="tDone">✓ ${T('Mark trip complete')}</button>`}${isOwner() ? `<button class="btn red" id="tDel">${T('Delete')}</button>` : ''}</div>`;
  },
  companies() {
    const q = QRY.toLowerCase(); let cs = list('company').filter(c => !q || [c.name, c.phone, c.contact].join(' ').toLowerCase().includes(q));
    cs.sort((a, b) => String(a.name).localeCompare(b.name));
    return `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}"><div class="card"><h2>${T('Companies')} (${cs.length})<button class="btn sm" id="addCom">＋ ${T('Add company')}</button></h2>
    ${cs.map(c => { const b = companyBal(c.id), n = monTrips().filter(t => t.companyId === c.id).length; return `<div class="row click" data-com="${c.id}"><div class="l"><b>${esc(c.name)}</b><small>${esc(c.phone || '')} · ${T('Trips')}: ${n}</small></div><div class="r"><b class="${b.bal > 0 ? 'rd' : 'g'}">${money(b.bal)}</b><small>${T('Balance')}</small></div></div>`; }).join('') || `<div class="empty">-</div>`}</div>`;
  },
  company(id) {
    const c = db.company[id]; if (!c) return PAGES.companies();
    const b = companyBal(id), ts = sortTrips(monTrips().filter(t => t.companyId === id)), mb = ts.filter(t => t.status === 'done').reduce((a, t) => a + num(t.rent), 0);
    const ps = list('payment').filter(p => p.companyId === id).sort((a, b) => String(b.date).localeCompare(a.date));
    const mp = ps.filter(p => monthOf(p.date) === MON);
    return `<div class="card"><h2>${esc(c.name)}<button class="btn sm ghost" id="cEdit">${T('Edit')}</button></h2><div class="kv">
      ${c.contact ? `<span>${T('Contact person')}</span><b>${esc(c.contact)}</b>` : ''}<span>${T('WhatsApp number')}</span><b>${esc(c.phone || '-')}</b>${c.address ? `<span>${T('Address')}</span><b>${esc(c.address)}</b>` : ''}</div></div>
    <div class="stats"><div class="stat s1"><span>${T('Billed')} (${niceMonth(MON)})</span><b>${money(mb)}</b></div><div class="stat s3"><span>${T('Received')} (${niceMonth(MON)})</span><b>${money(mp.reduce((a, p) => a + num(p.amount), 0))}</b></div>
      <div class="stat s2"><span>${T('Billed')} (${T('All')})</span><b>${money(b.billed)}</b></div><div class="stat s4"><span>${T('Balance')}</span><b>${money(b.bal)}</b></div></div>
    <div class="btns" style="margin-bottom:12px"><button class="btn" id="cPay">＋ ${T('Add payment')}</button><button class="btn ghost" id="cStmt">🧾 ${T('Monthly statement')}</button><button class="btn ghost" data-newfor="${id}">＋ ${T('New Trip')}</button></div>
    <div class="card"><h2>${T('Trips')} (${niceMonth(MON)}): ${ts.length}</h2>${ts.map(tripRow).join('') || `<div class="empty">-</div>`}</div>
    <div class="card"><h2>${T('Payment received')}</h2>${ps.slice(0, 30).map(p => `<div class="row click" data-pay="${p.id}"><div class="l"><b>${niceDay(p.date)}</b><small>${esc(p.method || '')}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div class="r"><b class="g">${money(p.amount)}</b></div></div>`).join('') || `<div class="empty">-</div>`}</div>`;
  },
  vehicles() {
    const q = QRY.toLowerCase(); const vs = list('vehicle').filter(v => !q || [v.no, v.type, v.model, D(v.driverId).name].join(' ').toLowerCase().includes(q)).sort((a, b) => String(a.no).localeCompare(b.no));
    return `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}"><div class="card"><h2>${T('Vehicles')} (${vs.length})<button class="btn sm" id="addVeh">＋ ${T('Add vehicle')}</button></h2>
    ${vs.map(v => { const s = vehStats(v.id); return `<div class="row click" data-veh="${v.id}"><div class="l"><b>${esc(v.no)} <small style="display:inline">${esc(v.type || '')}</small></b><small>👤 ${esc(D(v.driverId).name || '-')} · ${T('Trips')}: ${s.n}${s.run ? ' · 🟠 ' + T('Running') : ''}</small></div><div class="r"><b class="${s.net >= 0 ? 'g' : 'rd'}">${money(s.net)}</b><small>${T('Net profit')}</small></div></div>`; }).join('') || `<div class="empty">-</div>`}</div>`;
  },
  vehicle(id) {
    const v = db.vehicle[id]; if (!v) return PAGES.vehicles(); const s = vehStats(id);
    const ts = sortTrips(monTrips().filter(t => t.vehicleId === id)), ms = list('maint').filter(m => m.vehicleId === id).sort((a, b) => String(b.date).localeCompare(a.date));
    return `<div class="card"><h2>🚛 ${esc(v.no)}<button class="btn sm ghost" id="vEdit">${T('Edit')}</button></h2><div class="kv"><span>${T('Type')}</span><b>${esc(v.type || '-')}</b>${v.model ? `<span>Model</span><b>${esc(v.model)}</b>` : ''}<span>${T('Driver')}</span><b>${esc(D(v.driverId).name || '-')}</b></div></div>
    <div class="stats"><div class="stat s1"><span>${T('Trip income')}</span><b>${money(s.inc)}</b></div><div class="stat s2"><span>${T('Trip expenses')}</span><b>${money(s.exp)}</b></div>
      <div class="stat s4"><span>${T('Maintenance cost')}</span><b>${money(s.mnt)}</b></div><div class="stat s3"><span>${T('Net profit')}</span><b>${money(s.net)}</b></div></div>
    <div class="card"><h2>${T('Trips')} (${niceMonth(MON)}): ${ts.length}</h2>${ts.map(tripRow).join('') || `<div class="empty">-</div>`}</div>
    <div class="card"><h2>${T('Maintenance')}<button class="btn sm" data-addmaint="${id}">＋ ${T('Add maintenance')}</button></h2>${ms.slice(0, 30).map(maintRow).join('') || `<div class="empty">-</div>`}</div>`;
  },
  drivers() {
    const q = QRY.toLowerCase(); const ds = list('driver').filter(d => !q || [d.name, d.phone, d.cnic].join(' ').toLowerCase().includes(q)).sort((a, b) => String(a.name).localeCompare(b.name));
    return `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}"><div class="card"><h2>${T('Drivers')} (${ds.length})<button class="btn sm" id="addDrv">＋ ${T('Add driver')}</button></h2>
    ${ds.map(d => { const ab = drvAdv(d.id), veh = list('vehicle').find(v => v.driverId === d.id); return `<div class="row click" data-drv="${d.id}"><div class="l"><b>${esc(d.name)}</b><small>${esc(d.phone || '')}${veh ? ' · 🚛 ' + esc(veh.no) : ''}</small></div><div class="r">${ab ? `<b class="${ab > 0 ? 'g' : 'rd'}">${money(Math.abs(ab))}</b><small>${T(ab > 0 ? 'Driver will return' : 'Pay to driver')}</small>` : `<small>${T('Settled')}</small>`}</div></div>`; }).join('') || `<div class="empty">-</div>`}</div>`;
  },
  driver(id) {
    const d = db.driver[id]; if (!d) return PAGES.drivers();
    const open = sortTrips(list('trip').filter(t => t.driverId === id && !t.settled && advBal(t) !== 0)), mt = sortTrips(monTrips().filter(t => t.driverId === id));
    const sal = list('salary').filter(s => s.driverId === id).sort((a, b) => String(b.date).localeCompare(a.date));
    return `<div class="card"><h2>👤 ${esc(d.name)}<button class="btn sm ghost" id="dEdit">${T('Edit')}</button></h2><div class="kv"><span>${T('Phone')}</span><b>${esc(d.phone || '-')}</b>${d.cnic ? `<span>${T('CNIC')}</span><b>${esc(d.cnic)}</b>` : ''}${isOwner() ? `<span>${T('Monthly salary')}</span><b>${money(d.salary)}</b>` : ''}</div></div>
    <div class="card"><h2>${T('Driver advances not settled')}</h2>${open.map(t => { const ab = advBal(t); return `<div class="row click" data-trip="${t.id}"><div class="l"><b>${esc(t.no)} · ${esc(t.from)} → ${esc(t.to)}</b><small>${niceDay(t.date)} · ${T('Driver advance')} ${money(t.advance)}</small></div><div class="r"><b class="${ab > 0 ? 'g' : 'rd'}">${money(Math.abs(ab))}</b><small>${T(ab > 0 ? 'Driver will return' : 'Pay to driver')}</small></div></div>`; }).join('') || `<div class="empty">✓ ${T('Settled')}</div>`}</div>
    <div class="card"><h2>${T('Trips')} (${niceMonth(MON)}): ${mt.length}</h2>${mt.map(tripRow).join('') || `<div class="empty">-</div>`}</div>
    ${isOwner() ? `<div class="card"><h2>${T('Salary')}<button class="btn sm" data-paysal="${id}">＋ ${T('Pay salary')}</button></h2>${sal.slice(0, 24).map(salRow).join('') || `<div class="empty">-</div>`}</div>` : ''}`;
  },
  maint() {
    const ms = list('maint').filter(m => monthOf(m.date) === MON).sort((a, b) => String(b.date).localeCompare(a.date));
    return `<div class="card"><h2>${T('Maintenance')} · ${money(ms.reduce((a, m) => a + num(m.amount), 0))}<button class="btn sm" data-addmaint="">＋ ${T('Add maintenance')}</button></h2>${ms.map(maintRow).join('') || `<div class="empty">-</div>`}</div>`;
  },
  salary() {
    if (!isOwner()) return PAGES.home();
    const ds = list('driver').sort((a, b) => String(a.name).localeCompare(b.name)); let tp = 0, td = 0;
    const rows = ds.map(d => { const paid = list('salary').filter(s => s.driverId === d.id && s.month === MON).reduce((a, s) => a + num(s.amount), 0); const due = Math.max(0, num(d.salary) - paid); tp += paid; td += due;
      return `<div class="row"><div class="l click" data-drv="${d.id}"><b>${esc(d.name)}</b><small>${T('Monthly salary')} ${money(d.salary)} · ${T('Paid')} ${money(paid)}</small></div><div class="r">${due > 0 ? `<b class="rd">${money(due)}</b><button class="btn sm" data-paysal="${d.id}">${T('Pay salary')}</button>` : `<b class="g">✓ ${T('Paid')}</b>`}</div></div>`; }).join('');
    return `<div class="stats"><div class="stat s3"><span>${T('Paid')} (${niceMonth(MON)})</span><b>${money(tp)}</b></div><div class="stat s2"><span>${T('Due')}</span><b>${money(td)}</b></div></div><div class="card"><h2>${T('Driver Salary')}</h2>${rows || `<div class="empty">-</div>`}</div>`;
  },
  reports() {
    if (!isOwner()) return PAGES.home();
    const ts = monTrips(), inc = ts.reduce((a, t) => a + num(t.rent), 0), exp = ts.reduce((a, t) => a + tripExp(t), 0);
    const mnt = list('maint').filter(m => monthOf(m.date) === MON).reduce((a, m) => a + num(m.amount), 0);
    const sal = list('salary').filter(s => s.month === MON).reduce((a, s) => a + num(s.amount), 0);
    const byType = {}; ts.forEach(t => (t.exp || []).forEach(e => byType[e.type] = (byType[e.type] || 0) + num(e.amount)));
    const vrows = list('vehicle').map(v => ({ v, s: vehStats(v.id) })).filter(x => x.s.n || x.s.mnt).sort((a, b) => b.s.net - a.s.net);
    const crows = list('company').map(c => { const ct = ts.filter(t => t.companyId === c.id); return { c, n: ct.length, inc: ct.reduce((a, t) => a + num(t.rent), 0) }; }).filter(x => x.n).sort((a, b) => b.inc - a.inc);
    return `<div class="stats"><div class="stat s1"><span>${T('Trip income')}</span><b>${money(inc)}</b></div><div class="stat s2"><span>${T('Trip expenses')}</span><b>${money(exp)}</b></div>
      <div class="stat s4"><span>${T('Maintenance')} + ${T('Salaries')}</span><b>${money(mnt + sal)}</b></div><div class="stat s3"><span>${T('Net profit')}</span><b>${money(inc - exp - mnt - sal)}</b></div></div>
    <div class="card"><h2>${T('By expense type')}</h2>${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="row"><div class="l"><b>${esc(k)}</b></div><div class="r"><b>${money(v)}</b></div></div>`).join('') || `<div class="empty">-</div>`}
      <div class="row"><div class="l"><b>${T('Maintenance')}</b></div><div class="r"><b>${money(mnt)}</b></div></div><div class="row"><div class="l"><b>${T('Salaries')}</b></div><div class="r"><b>${money(sal)}</b></div></div></div>
    <div class="card"><h2>${T('By vehicle')}</h2><div class="scroll"><table class="tb"><tr><th>${T('Vehicle')}</th><th class="n">${T('Trips')}</th><th class="n">${T('Trip income')}</th><th class="n">${T('Expenses')}</th><th class="n">${T('Net profit')}</th></tr>
      ${vrows.map(({ v, s }) => `<tr class="click" data-veh="${v.id}"><td>${esc(v.no)}</td><td class="n">${s.n}</td><td class="n">${money(s.inc)}</td><td class="n">${money(s.exp + s.mnt)}</td><td class="n ${s.net >= 0 ? 'g' : 'rd'}">${money(s.net)}</td></tr>`).join('')}</table></div></div>
    <div class="card"><h2>${T('By company')}</h2><div class="scroll"><table class="tb"><tr><th>${T('Company')}</th><th class="n">${T('Trips')}</th><th class="n">${T('Trip income')}</th><th class="n">${T('Balance')}</th></tr>
      ${crows.map(({ c, n, inc }) => `<tr class="click" data-com="${c.id}"><td>${esc(c.name)}</td><td class="n">${n}</td><td class="n">${money(inc)}</td><td class="n">${money(companyBal(c.id).bal)}</td></tr>`).join('')}</table></div></div>`;
  },
  settings() {
    if (!isOwner()) return PAGES.home(); const s = db.setting;
    return `<div class="card"><h2>${T('Settings')}</h2><form id="setFrm">
      ${fieldHtml({ k: 'name', l: 'Business name' }, s)}${fieldHtml({ k: 'phone', l: 'Phone' }, s)}${fieldHtml({ k: 'address', l: 'Address' }, s)}
      ${fieldHtml({ k: 'billNote', l: 'Bill note (bottom of bill)', type: 'textarea' }, s)}
      ${fieldHtml({ k: 'expTypes', l: 'Expense types (one per line)', type: 'textarea' }, { expTypes: (s.expTypes || []).join('\n') })}
      <button class="btn" type="submit">${T('Save')}</button></form></div>`;
  }
};
PAGES.new = () => { setTimeout(() => tripForm(null), 0); PAGE = 'trips'; return PAGES.trips(); };
function vehStats(id) {
  const ts = monTrips().filter(t => t.vehicleId === id), inc = ts.reduce((a, t) => a + num(t.rent), 0), exp = ts.reduce((a, t) => a + tripExp(t), 0);
  const mnt = list('maint').filter(m => m.vehicleId === id && monthOf(m.date) === MON).reduce((a, m) => a + num(m.amount), 0);
  return { n: ts.length, inc, exp, mnt, net: inc - exp - mnt, run: list('trip').some(t => t.vehicleId === id && t.status !== 'done') };
}
const drvAdv = id => list('trip').filter(t => t.driverId === id && !t.settled).reduce((a, t) => a + advBal(t), 0);
const maintRow = m => `<div class="row click" data-maint="${m.id}"><div class="l"><b>${esc(m.work || '-')}</b><small>${niceDay(m.date)} · 🚛 ${esc(V(m.vehicleId).no || '-')}${m.note ? ' · ' + esc(m.note) : ''}</small></div><div class="r"><b class="rd">${money(m.amount)}</b></div></div>`;
const salRow = s => `<div class="row click" data-sal="${s.id}"><div class="l"><b>${niceMonth(s.month)}</b><small>${niceDay(s.date)}${s.note ? ' · ' + esc(s.note) : ''}</small></div><div class="r"><b>${money(s.amount)}</b></div></div>`;

/* ---------- Forms ---------- */
function tripForm(t, forCompany) {
  const isNew = !t; t = t || { date: dayKey(), companyId: forCompany || '', status: 'run' };
  openForm(isNew ? T('New Trip') : T('Edit') + ' ' + t.no, [
    { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'ref', l: 'Builty / reference no.' }] },
    { k: 'companyId', l: 'Company', type: 'select', opts: comOpts(), blank: 'Select', req: true },
    { row: [{ k: 'from', l: 'From', req: true, ph: 'Lahore' }, { k: 'to', l: 'To', req: true, ph: 'Karachi' }] },
    { k: 'vehicleId', l: 'Vehicle', type: 'select', opts: vehOpts(), blank: 'Select', req: true, onchange: v => { const d = V(v).driverId; if (d && !$('f_driverId').value) $('f_driverId').value = d; } },
    { k: 'driverId', l: 'Driver', type: 'select', opts: drvOpts(), blank: 'Select' },
    { row: [{ k: 'goods', l: 'Goods / material' }, { k: 'weight', l: 'Weight / quantity' }] },
    { row: [{ k: 'rent', l: 'Trip rent (bill amount)', type: 'number', req: true }, { k: 'advance', l: 'Advance to driver', type: 'number' }] },
    { k: 'note', l: 'Note', type: 'textarea' }
  ], t, o => {
    const n = Object.assign({}, t, o); if (isNew) { n.no = nextTripNo(); n.exp = []; n.status = 'run'; }
    put('trip', n); toast('Saved'); go('trip', n.id);
  });
}
function expForm(t, i) {
  const e = i === undefined ? { date: dayKey(), by: 'driver' } : t.exp[i];
  openForm(T(i === undefined ? 'Add expense' : 'Edit'), [
    { k: 'type', l: 'Expense type', type: 'select', opts: (db.setting.expTypes || DEF_EXP).map(x => [x, x]), req: true },
    { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date' }] },
    { k: 'by', l: 'Paid by', type: 'select', opts: [['driver', T('Driver (from advance)')], ['office', T('Office')]] },
    { k: 'note', l: 'Note' }
  ], e, o => { t.exp = t.exp || []; if (i === undefined) t.exp.push(o); else t.exp[i] = o; put('trip', t); toast('Saved'); render(); },
    i !== undefined ? () => { t.exp.splice(i, 1); put('trip', t); render(); } : null);
}
function companyForm(c) {
  openForm(c ? T('Edit') : T('Add company'), [{ k: 'name', l: 'Name', req: true }, { k: 'contact', l: 'Contact person' }, { k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'address', l: 'Address', type: 'textarea' }],
    c, o => { const n = put('company', Object.assign({}, c || {}, o)); toast('Saved'); go('company', n.id); },
    c && isOwner() ? () => { del('company', c.id); go('companies'); } : null);
}
function vehicleForm(v) {
  openForm(v ? T('Edit') : T('Add vehicle'), [{ k: 'no', l: 'Vehicle no.', req: true, ph: 'LES-1234' }, { row: [{ k: 'type', l: 'Type', type: 'select', opts: [['Truck', 'Truck'], ['Mazda', 'Mazda'], ['Shehzore', 'Shehzore'], ['Trailer', 'Trailer'], ['Other', 'Other']] }, { k: 'model', l: 'Model' }] },
    { k: 'driverId', l: 'Driver', type: 'select', opts: drvOpts(), blank: '-' }, { k: 'note', l: 'Note' }],
    v, o => { const n = put('vehicle', Object.assign({}, v || {}, o)); toast('Saved'); go('vehicle', n.id); },
    v && isOwner() ? () => { del('vehicle', v.id); go('vehicles'); } : null);
}
function driverForm(d) {
  const f = [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'cnic', l: 'CNIC' }] }];
  if (isOwner()) f.push({ k: 'salary', l: 'Monthly salary', type: 'number' });
  f.push({ k: 'note', l: 'Note' });
  openForm(d ? T('Edit') : T('Add driver'), f, d, o => { const n = put('driver', Object.assign({}, d || {}, o)); toast('Saved'); go('driver', n.id); },
    d && isOwner() ? () => { del('driver', d.id); go('drivers'); } : null);
}
function paymentForm(cid, p) {
  openForm(T(p ? 'Edit' : 'Add payment'), [{ row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] },
    { k: 'method', l: 'Method', type: 'select', opts: ['Cash', 'Bank transfer', 'Cheque', 'EasyPaisa / JazzCash', 'Other'].map(x => [x, x]) }, { k: 'note', l: 'Note' }],
    p || { date: dayKey() }, o => { put('payment', Object.assign({}, p || {}, o, { companyId: cid })); toast('Saved'); render(); },
    p && isOwner() ? () => { del('payment', p.id); render(); } : null);
}
function maintForm(vid, m) {
  openForm(T(m ? 'Edit' : 'Add maintenance'), [{ k: 'vehicleId', l: 'Vehicle', type: 'select', opts: vehOpts(), blank: 'Select', req: true },
    { k: 'work', l: 'Work', type: 'select', opts: ['Tyre', 'Engine oil', 'Repair', 'Service', 'Battery', 'Token / Fitness', 'Other'].map(x => [x, x]) },
    { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Note' }],
    m || { vehicleId: vid || '', date: dayKey() }, o => { put('maint', Object.assign({}, m || {}, o)); toast('Saved'); render(); },
    m && isOwner() ? () => { del('maint', m.id); render(); } : null);
}
function salaryForm(did, s) {
  const d = D(did);
  openForm(T('Pay salary') + ' · ' + (d.name || ''), [{ row: [{ k: 'month', l: 'Month', type: 'month', req: true }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }],
    s || { month: MON, amount: Math.max(0, num(d.salary) - list('salary').filter(x => x.driverId === did && x.month === MON).reduce((a, x) => a + num(x.amount), 0)) || '', date: dayKey() },
    o => { put('salary', Object.assign({}, s || {}, o, { driverId: did })); toast('Saved'); render(); },
    s ? () => { del('salary', s.id); render(); } : null);
}
function completeTrip(t) {
  openForm(T('Mark trip complete'), [{ k: 'doneDate', l: 'Completion date', type: 'date', req: true }], { doneDate: dayKey() }, o => {
    t.status = 'done'; t.doneDate = o.doneDate; put('trip', t); toast('Trip completed, bill ready'); showBill([t]);
  });
}

/* ---------- Bill ---------- */
let BILL = null;
function words(n) {
  n = Math.round(num(n)); if (!n) return 'Zero';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = x => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const parts = []; const cr = Math.floor(n / 1e7), lk = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000;
  if (cr) parts.push(three(cr) + ' Crore'); if (lk) parts.push(two(lk) + ' Lakh'); if (th) parts.push(two(th) + ' Thousand'); if (rest) parts.push(three(rest));
  return parts.join(' ');
}
const wordsLine = n => LANG === 'en' ? `Amount in words: <b>${words(n)} Rupees Only</b>` : `${LX('', 'Kul raqam')}: <b>${money(n)} ${LX('', 'sirf')}</b>`; // lafzon mein raqam sirf English bill par
function showBill(trips, stmtMonth) {
  const t0 = trips[0], c = C(t0.companyId), s = db.setting, total = trips.reduce((a, t) => a + num(t.rent), 0);
  const billNo = stmtMonth ? 'ST-' + stmtMonth.replace('-', '') : t0.no, date = stmtMonth ? dayKey() : (t0.doneDate || t0.date);
  BILL = { trips, c, total, billNo, date, stmtMonth };
  $('billPage').innerHTML = QshBill(LG(), `<div class="bHead"><div><h2>${esc(s.name || 'Transport Company')}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div>
    <div class="bTitle"><h3>${stmtMonth ? 'STATEMENT' : 'INVOICE'}</h3><p><b>Bill No:</b> ${esc(billNo)}</p><p><b>Date:</b> ${niceDay(date)}</p>${stmtMonth ? `<p><b>Month:</b> ${niceMonth(stmtMonth)}</p>` : ''}</div></div>
    <div class="bTo"><div><small>Bill To</small><b>${esc(c.name || '-')}</b>${c.contact ? `<br>${esc(c.contact)}` : ''}${c.address ? `<br>${esc(c.address)}` : ''}${c.phone ? `<br>📞 ${esc(c.phone)}` : ''}</div>
      ${!stmtMonth ? `<div><small>Trip</small><b>${esc(t0.from)} → ${esc(t0.to)}</b><br>Vehicle: ${esc(V(t0.vehicleId).no || '-')}${t0.driverId ? `<br>Driver: ${esc(D(t0.driverId).name || '')}` : ''}${t0.ref ? `<br>Builty: ${esc(t0.ref)}` : ''}</div>` : ''}</div>
    <table class="bt"><tr><th>#</th><th>Date</th><th>Trip No</th><th>Vehicle</th><th>From → To</th><th>Goods</th><th class="n">Amount (Rs)</th></tr>
      ${trips.map((t, i) => `<tr><td>${i + 1}</td><td>${niceDay(t.date)}</td><td>${esc(t.no)}</td><td>${esc(V(t.vehicleId).no || '-')}</td><td>${esc(t.from)} → ${esc(t.to)}</td><td>${esc(t.goods || '')}${t.weight ? ' (' + esc(t.weight) + ')' : ''}</td><td class="n">${Math.round(num(t.rent)).toLocaleString('en-PK')}</td></tr>`).join('')}</table>
    <div class="bTot"><table><tr class="gt"><td>Total</td><td class="n">${money(total)}</td></tr></table></div>
    <div class="bWords">${wordsLine(total)}</div>
    <div class="bFoot"><div>Received by</div><div>For ${esc(s.name || 'Transport Company')}</div></div>
    ${s.billNote ? `<div class="bNote">${esc(s.billNote)}</div>` : ''}`);
  $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; fitBill(); armBack();
}
function fitBill() { const z = Math.min(1, (innerWidth - 12) / 794); $('billPage').style.zoom = z < 1 ? z : ''; }
addEventListener('resize', () => { if ($('billWrap').classList.contains('show')) fitBill(); });
addEventListener('beforeprint', () => $('billPage').style.zoom = ''); addEventListener('afterprint', fitBill);
function waNumber(p) { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '92' + d.slice(1); if (d.length === 10 && d.startsWith('3')) d = '92' + d; return d; }
function sendWa(trips, stmtMonth) {
  const t0 = trips[0], c = C(t0.companyId), s = db.setting, total = trips.reduce((a, t) => a + num(t.rent), 0), n = waNumber(c.phone);
  if (!n) return toast('Company WhatsApp number missing');
  let msg = `*${s.name || 'Transport Company'}*\n`;
  if (stmtMonth) { msg += `*Statement: ${niceMonth(stmtMonth)}*\nTo: ${c.name}\n\n`; trips.forEach((t, i) => msg += `${i + 1}. ${niceDay(t.date)} · ${t.no} · ${V(t.vehicleId).no || ''} · ${t.from} → ${t.to} · Rs ${Math.round(num(t.rent)).toLocaleString('en-PK')}\n`); msg += `\n*Total: ${money(total)}*\nTrips: ${trips.length}`; }
  else msg += `*INVOICE ${t0.no}*\nDate: ${niceDay(t0.doneDate || t0.date)}\nTo: ${c.name}\n\nTrip: ${t0.from} → ${t0.to}\nVehicle: ${V(t0.vehicleId).no || '-'}${t0.goods ? '\nGoods: ' + t0.goods + (t0.weight ? ' (' + t0.weight + ')' : '') : ''}${t0.ref ? '\nBuilty: ' + t0.ref : ''}\n\n*Amount: ${money(total)}*\n${LANG === 'en' ? `(${words(total)} Rupees Only)` : ''}`;
  if (s.phone) msg += `\n\n📞 ${s.phone}`;
  window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(QshBill(LG(), msg)), '_blank');
  if (!stmtMonth) { t0.waAt = Date.now(); put('trip', t0); }
}
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billWa').onclick = () => BILL && sendWa(BILL.trips, BILL.stmtMonth);

/* ---------- Clicks ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-trip],[data-com],[data-veh],[data-drv],[data-go],[data-filter],[data-exp],[data-pay],[data-maint],[data-sal],[data-addmaint],[data-paysal],[data-newfor],button[id]');
  if (!el || !el.closest('#main')) return;
  const d = el.dataset, cur = ARG && db.trip[ARG];
  if (d.trip) return go('trip', d.trip); if (d.com) return go('company', d.com); if (d.veh) return go('vehicle', d.veh); if (d.drv) return go('driver', d.drv);
  if (d.go) return go(d.go);
  if (d.filter) { FILTER = d.filter; PAGE = 'trips'; render(); return; }
  if (d.exp !== undefined && cur) return expForm(cur, +d.exp);
  if (d.pay) return paymentForm(db.payment[d.pay].companyId, db.payment[d.pay]);
  if (d.maint) return maintForm('', db.maint[d.maint]);
  if (d.sal) return salaryForm(db.salary[d.sal].driverId, db.salary[d.sal]);
  if (d.addmaint !== undefined) return maintForm(d.addmaint);
  if (d.paysal) return salaryForm(d.paysal);
  if (d.newfor) return tripForm(null, d.newfor);
  switch (el.id) {
    case 'tEdit': return tripForm(cur);
    case 'tAddExp': return expForm(cur);
    case 'tDone': return completeTrip(cur);
    case 'tBill': return showBill([cur]);
    case 'tWa': return sendWa([cur]);
    case 'tReopen': cur.status = 'run'; put('trip', cur); return render();
    case 'tSettle': cur.settled = true; put('trip', cur); toast('Saved'); return render();
    case 'tDel': if (confirm(T('Are you sure? This will be deleted.'))) { del('trip', cur.id); toast('Deleted'); go('trips'); } return;
    case 'addCom': return companyForm(null);
    case 'cEdit': return companyForm(db.company[ARG]);
    case 'cPay': return paymentForm(ARG);
    case 'cStmt': { const ts = sortTrips(monTrips().filter(t => t.companyId === ARG && t.status === 'done')).reverse(); if (!ts.length) return toast('No trips yet'); return showBill(ts, MON); }
    case 'addVeh': return vehicleForm(null);
    case 'vEdit': return vehicleForm(db.vehicle[ARG]);
    case 'addDrv': return driverForm(null);
    case 'dEdit': return driverForm(db.driver[ARG]);
  }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'setFrm') return; e.preventDefault();
  const g = k => $('f_' + k).value.trim();
  Object.assign(db.setting, { name: g('name'), phone: g('phone'), address: g('address'), billNote: g('billNote'), expTypes: g('expTypes').split('\n').map(x => x.trim()).filter(Boolean) });
  if (!db.setting.expTypes.length) db.setting.expTypes = DEF_EXP.slice();
  putSetting(); toast('Saved'); render();
});
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
$('mPrev').onclick = () => shiftMonth(-1); $('mNext').onclick = () => shiftMonth(1);
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir app ka Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PAGE === 'trip' || PAGE === 'company' || PAGE === 'vehicle' || PAGE === 'driver') { go({ trip: 'trips', company: 'companies', vehicle: 'vehicles', driver: 'drivers' }[PAGE]); return armBack(); }
  if (PAGE !== 'home') { go('home'); return armBack(); }
  armBack();
});

/* ---------- Demo: 30 gaadiyan, 30 drivers, 30 companies, trips (farzi naam) ---------- */
function seedDemo() {
  SEEDING = true; let r = 7; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Al-Madina Goods Transport', phone: '0300-1234567', address: 'Truck Adda, Band Road, Lahore' });
  const fn = ['Muhammad Akram', 'Ghulam Rasool', 'Abdul Sattar', 'Muhammad Riaz', 'Allah Ditta', 'Muhammad Aslam', 'Zafar Iqbal', 'Shahid Mehmood', 'Nadeem Abbas', 'Khalid Hussain', 'Muhammad Ashraf', 'Bashir Ahmed', 'Sajid Ali', 'Imran Khan', 'Tariq Mehmood', 'Javed Iqbal', 'Rashid Ali', 'Asif Nawaz', 'Mushtaq Ahmed', 'Naveed Anjum', 'Qaiser Abbas', 'Waseem Akhtar', 'Faisal Shahzad', 'Amjad Ali', 'Sarfraz Ahmed', 'Liaqat Ali', 'Mumtaz Hussain', 'Iftikhar Ahmed', 'Arshad Mehmood', 'Ijaz Ahmed'];
  const cn = ['Al-Noor Textile Mills', 'Punjab Flour Mills', 'Crescent Cement Traders', 'Royal Rice Exporters', 'Faisal Steel Works', 'Sunrise Sugar Mills', 'Green Valley Fertilizers', 'Kohinoor Cotton Ginners', 'Star Packaging Industries', 'Pak Ghee Mills', 'Madina Marble Factory', 'City Tiles & Sanitary', 'Indus Paper Board', 'Margalla Beverages', 'Ravi Chemicals', 'Shan Poultry Feeds', 'Hamza Plastic Industries', 'Bismillah Furniture House', 'Haq Electric Store', 'United Bricks Company', 'Karachi Oil Traders', 'National Glass Works', 'Saeed Brothers Hardware', 'Prime Foods Pvt Ltd', 'Super Pipes Industries', 'Zam Zam Dates Traders', 'Gulshan Seeds Corporation', 'Tayyab Leather Works', 'Al-Habib Mango Exporters', 'Universal Auto Parts'];
  const cities = ['Lahore', 'Karachi', 'Faisalabad', 'Multan', 'Rawalpindi', 'Gujranwala', 'Sialkot', 'Peshawar', 'Hyderabad', 'Quetta', 'Sahiwal', 'Sargodha', 'Bahawalpur', 'Sukkur'];
  const goods = ['Cotton bales', 'Flour bags', 'Cement bags', 'Rice bags', 'Steel bars', 'Sugar bags', 'Fertilizer bags', 'Cartons', 'Ghee tins', 'Marble slabs', 'Tiles', 'Paper rolls', 'Bottles crates', 'Chemical drums', 'Feed bags', 'Furniture'];
  const pref = ['LES', 'LEA', 'FDA', 'MNA', 'RIK', 'GAA', 'TLA', 'KHI'];
  const drv = fn.map((n, i) => put('driver', { id: 'dd' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), salary: [25000, 28000, 30000, 32000, 35000][rnd(5)] }));
  const veh = Array.from({ length: 30 }, (_, i) => put('vehicle', { id: 'dv' + i, no: pref[rnd(pref.length)] + '-' + (1000 + rnd(8999)), type: i < 20 ? 'Truck' : 'Mazda', model: i < 20 ? ['Hino 2018', 'Nissan 2016', 'Isuzu 2020'][rnd(3)] : 'Mazda T3500', driverId: drv[i].id }));
  const com = cn.map((n, i) => put('company', { id: 'dc' + i, name: n, contact: ['Mr. ', 'Sh. ', 'Ch. ', 'Haji '][rnd(4)] + fn[(i * 7) % 30].split(' ').pop(), phone: '03' + (21 + rnd(25)) + '-' + (1000000 + rnd(8999999)), address: cities[rnd(cities.length)] }));
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(); let no = 1000;
  for (let mo = 1; mo >= 0; mo--) {
    const days = mo ? new Date(y, m, 0).getDate() : now.getDate();
    const count = mo ? 100 : Math.max(10, Math.round(100 * days / 30));
    for (let k = 0; k < count; k++) {
      const d = new Date(y, m - mo, 1 + rnd(days)), date = dayKey(d), v = veh[rnd(30)], big = v.type === 'Truck';
      let from = cities[rnd(cities.length)], to = cities[rnd(cities.length)]; if (to === from) to = cities[(cities.indexOf(from) + 3) % cities.length];
      const rent = (big ? 30000 + rnd(60) * 1000 : 12000 + rnd(20) * 500), dsl = Math.round(rent * (0.32 + rnd(12) / 100) / 100) * 100;
      const exp = [{ type: 'Diesel', amount: dsl, by: rnd(3) ? 'office' : 'driver', date }, { type: 'Driver food & tea', amount: 800 + rnd(8) * 100, by: 'driver', date }, { type: 'Labour (Mazdoori)', amount: 1000 + rnd(10) * 200, by: 'driver', date }];
      if (!rnd(3)) exp.push({ type: 'Police', amount: 500 + rnd(6) * 100, by: 'driver', date }); if (!rnd(5)) exp.push({ type: 'Puncture / Repair', amount: 300 + rnd(10) * 100, by: 'driver', date }); if (!rnd(2)) exp.push({ type: 'Toll tax', amount: 400 + rnd(10) * 100, by: 'driver', date });
      const drvSpend = exp.filter(e => e.by === 'driver').reduce((a, e) => a + e.amount, 0), adv = Math.round((drvSpend + rnd(5) * 500 - 1000) / 500) * 500;
      const recent = !mo && (now - d) < 3 * 864e5;
      put('trip', { id: 'dt' + no, no: 'TR-' + (++no), date, companyId: com[rnd(30)].id, vehicleId: v.id, driverId: v.driverId, from, to, goods: goods[rnd(goods.length)], weight: big ? (10 + rnd(20)) + ' ton' : (100 + rnd(300)) + ' bags', ref: 'B-' + (5000 + no), rent, advance: Math.max(0, adv), exp, status: recent && rnd(2) ? 'run' : 'done', doneDate: date, settled: mo === 1 || (!recent && !!rnd(3)) });
    }
  }
  com.forEach((c, i) => { const b = companyBal(c.id).billed; if (b) put('payment', { id: 'dp' + i, companyId: c.id, date: dayKey(new Date(y, m, Math.min(5 + rnd(10), now.getDate()))), amount: Math.round(b * (0.4 + rnd(5) / 10) / 1000) * 1000, method: ['Cash', 'Bank transfer', 'Cheque'][rnd(3)] }); });
  for (let i = 0; i < 14; i++) put('maint', { id: 'dm' + i, vehicleId: veh[rnd(30)].id, date: dayKey(new Date(y, m - rnd(2), 1 + rnd(Math.max(1, now.getDate() - 1)))), work: ['Tyre', 'Engine oil', 'Repair', 'Service', 'Battery'][rnd(5)], amount: [18000, 6500, 9000, 4500, 22000][rnd(5)] });
  const lm = monthOf(dayKey(new Date(y, m - 1, 1)));
  drv.forEach((d, i) => { put('salary', { id: 'ds' + i, driverId: d.id, month: lm, amount: d.salary, date: dayKey(new Date(y, m, 1)) }); });
  db.sync.dirty = {}; SEEDING = false; lsS(KEY, db);
}

/* ---------- Platform login ---------- */
/* "Delete all demo data" (../demo-clear.js): delete ke baad namoona dobara nahi bharta, phone wala apna data khulta hai */
let DSN = null;
function demoOpen(name) {
  const f = DemoSaaf.flag(CODE, KEY);
  if (f) { loadDb(); DSN = f.sn; if (!db.setting.name) db.setting.name = name || ''; } else { seedDemo(); DSN = DemoSaaf.snap(db, KINDS); }
}
function demoButton(name) {
  DemoSaaf.mount({ code: CODE, id: KEY, key: KEY, lang: LG, extra: { sn: DSN },
    clear: async () => { db = DemoSaaf.cleanDb(db, DSN, KINDS, blank(), name); if (!lsS(KEY, db)) throw new Error('storage'); } });
}
function hubMsg(title, text, retry) { $('pbT').textContent = title; $('pbM').textContent = text; $('pbRetry').style.display = retry ? '' : 'none'; $('payBlock').classList.add('show'); }
$('pbRetry').onclick = () => location.reload(); $('pbHome').onclick = () => location.replace('../');
async function initSb() {
  let cfg = null;
  try { const r = await fetch('../config.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) { cfg = await r.json(); lsS('qsh_cfg', cfg); } } catch (e) { }
  if (!cfg) cfg = lsJ('qsh_cfg', null);
  const mc = cfg && ((cfg.modules && cfg.modules[CODE] && cfg.modules[CODE].url && cfg.modules[CODE]) || cfg.core);
  if (!mc || !mc.url || !mc.key || !window.supabase) return false;
  sb = window.supabase.createClient(mc.url, mc.key, { auth: { persistSession: true, autoRefreshToken: true } });
  return true;
}
async function hubBoot() {
  if (!(await initSb())) return hubMsg('Check your internet', 'App settings did not load. Turn on internet and open again.', true);
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace('../?m=' + CODE);
  const uidv = ss.session.user.id, ck = LS + 'ctx_' + uidv;
  let ctx = null;
  try { const { data, error } = await sb.rpc('hub_my_context'); if (!error && data) { ctx = data; lsS(ck, data); } } catch (e) { }
  if (!ctx) ctx = lsJ(ck, null);
  if (!ctx) return hubMsg('Check your internet', 'Internet is needed the first time.', true);
  if (ctx.super_admin) return import('../module-admin.js').then(m => m.show(sb, CODE)).catch(e => alert('Admin page did not open: ' + e.message));
  if (ctx.no_account || !ctx.business) return location.replace('../');
  const m = (ctx.modules || []).find(x => x.code === CODE);
  if (!ctx.business.active || ctx.member_active === false) return hubMsg('Account is off', 'Your account is off. Please contact Qureshi Software Hub.');
  if (!m || m.status === 'none') return hubMsg('Module not available', 'Contact Qureshi Software Hub to get this module.');
  if (m.status !== 'active') return hubMsg('Module is off', 'Please contact Qureshi Software Hub.');
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.username || ctx.full_name || '' };
  DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid;
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('tm',ctx,[])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  $('todayLbl').textContent = niceDay(dayKey());
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
hubBoot();
