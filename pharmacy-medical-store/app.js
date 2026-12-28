/* Pharmacy (Medical Store) (Qureshi Software Hub module, hub code ph, table pharmacy_medical_store_records). 15 Dec 2026.
   Dawaen + stock (batch, expiry), packet aur khuli goli dono mein bechna, POS bill (discount, Cash/JazzCash/EasyPaisa/Card/Udhaar),
   thermal print + WhatsApp, expiry / kam stock alert, supplier se khareed + supplier ka udhaar, customer udhaar, reports (munafa).
   Stock kabhi seedha nahi likha jata: batch.units - bikri + adjust. Bechte waqt pehle expire hone wali batch se (FEFO).
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'ph', TBL = 'pharmacy_medical_store_records', LS = 'qsh_pharmacy_medical_store_';
const KINDS = ['medicine', 'batch', 'supplier', 'purchase', 'customer', 'sale', 'payment', 'adjust'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(num(n) * 100) / 100;
const money = n => QshRs(LG(), 'Rs ' + Math.round(num(n)).toLocaleString('en-PK'));
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const monKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = new Proxy([], { get: (a, i) => QshMonths(LG())[i] }); // mahinon ke naam chuni hui zubaan mein
const niceDay = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + MONTHS[+m - 1] + ' ' + y; };
const niceTime = t => { if (!t) return ''; const d = new Date(t); let h = d.getHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ' ' + ap; };
const niceExp = e => { if (!e) return '-'; const [y, m] = e.split('-'); return MONTHS[+m - 1] + ' ' + y; };
const PAYS = ['Cash', 'JazzCash', 'EasyPaisa', 'Card', 'Udhaar'];
const FORMS = { Tablet: ['💊', 'Strip', 'Tab', 10], Capsule: ['💊', 'Strip', 'Cap', 10], Syrup: ['🧴', 'Bottle', 'Bottle', 1], Injection: ['💉', 'Vial', 'Vial', 1], Drops: ['💧', 'Bottle', 'Bottle', 1], Cream: ['🧴', 'Tube', 'Tube', 1], Inhaler: ['🌬️', 'Piece', 'Piece', 1], Sachet: ['📦', 'Box', 'Sachet', 10], Surgical: ['🩹', 'Piece', 'Piece', 1], Other: ['📦', 'Piece', 'Piece', 1] };

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  'Dashboard': 'Dashboard', 'Medicines': 'Dawaen', 'New Sale': 'Naya Bill', 'Expiry': 'Expiry', 'Sales': 'Sales', 'Medicines & Stock': 'Dawaen aur Stock',
  'Expiry & Low Stock': 'Expiry aur Kam Stock', 'Purchases': 'Khareed (Maal aaya)', 'Suppliers': 'Suppliers', 'Customers & Udhaar': 'Customers aur Udhaar',
  'Sales History': 'Sales History', 'Deleted Bills': 'Mitaye gaye Bill', 'Reports': 'Reports', 'Settings': 'Settings', 'Language': 'Zaban', 'Logout': 'Logout',
  'Back': 'Wapas', 'Print': 'Print', "Today's Sale": 'Aaj ki Sale', 'Profit': 'Munafa', 'Bills': 'Bill', 'Expired': 'Expire ho chuki', 'Expiring soon': 'Jaldi expire',
  'Low stock': 'Kam stock', 'Out of stock': 'Stock khatam', 'Udhaar due': 'Udhaar baqi', 'Supplier due': 'Supplier ko dena', 'Top selling': 'Sab se zyada biki',
  'Search medicine, formula or barcode': 'Dawa, formula ya barcode likhein', 'Search': 'Talash karein', 'Stock': 'Stock', 'Add': 'Add karein', 'Save': 'Save karein',
  'Delete': 'Mitayein', 'Cancel': 'Wapas', 'Pay': 'Payment', 'Total': 'Total', 'Subtotal': 'Kul', 'Discount': 'Discount', 'Payment method': 'Payment ka tareeqa',
  'Cash received': 'Cash mila', 'Change': 'Wapas dena', 'Customer phone': 'Customer ka phone', 'Customer name': 'Customer ka naam', 'Doctor (optional)': 'Doctor (agar ho)',
  'Phone is needed for Udhaar': 'Udhaar ke liye customer ka phone zaroori', 'Cart is empty': 'Bill khali hai', 'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya',
  'Fill required fields': 'Zaroori khaane bharein', 'Name': 'Naam', 'Formula / generic': 'Formula (generic)', 'Company': 'Company', 'Form': 'Qism',
  'Units in one pack': 'Ek packet mein kitni', 'Pack name': 'Packet ka naam', 'Unit name': 'Khuli ka naam', 'Sale price (per pack)': 'Bechne ki qeemat (packet)',
  'Cost price (per pack)': 'Khareed qeemat (packet)', 'Low stock alert (packs)': 'Kam stock alert (packet)', 'Rack / shelf': 'Rack / khana', 'Barcode': 'Barcode',
  'Opening stock': 'Pehle se maujood stock', 'Batch no': 'Batch no', 'Expiry (month)': 'Expiry (mahina)', 'Packs': 'Packet', 'Free packs': 'Free packet',
  'Add stock': 'Stock add karein', 'Edit': 'Badlein', 'Batches': 'Batches', 'Left': 'Baqi', 'Remove from stock': 'Stock se nikalein', 'Reason': 'Wajah',
  'Stock adjust': 'Stock theek karein', 'Units to remove': 'Kitni nikalni hain', 'New purchase': 'Nayi khareed', 'Supplier': 'Supplier', 'Invoice no': 'Invoice no',
  'Date': 'Tareekh', 'Add medicine': 'Dawa add karein', 'Paid now': 'Abhi diye', 'Balance': 'Baqaya', 'Pay supplier': 'Supplier ko payment',
  'Receive udhaar': 'Udhaar wasool karein', 'Amount': 'Raqam', 'Phone': 'Phone', 'Address': 'Pata', 'Add supplier': 'Supplier add karein', 'Add customer': 'Customer add karein',
  'No sales on this day': 'Is din koi sale nahi', 'Delete bill': 'Bill mitayein', 'Reason for delete': 'Mitane ki wajah', 'Deleted by': 'Kis ne mitaya', 'Are you sure?': 'Pakka?',
  'Stock is short, bill saved anyway': 'Stock kam tha, bill phir bhi ban gaya', 'Only expired stock left!': 'Sirf expire stock baqi hai!', 'From': 'Se', 'To': 'Tak',
  'Sale': 'Sale', 'Cost': 'Khareed', 'Bills count': 'Bill ginti', 'By payment': 'Payment ke hisaab se', 'Stock value (cost)': 'Stock ki maaliyat (khareed)',
  'Stock value (sale)': 'Stock ki maaliyat (sale)', 'Expired stock value': 'Expire stock ki maaliyat', 'Store name': 'Store ka naam', 'Drug license no': 'Drug license no',
  'Bill footer': 'Bill ke neeche likhai', 'Printer paper': 'Printer ka kaghaz', 'Expiry alert (days before)': 'Expiry alert (kitne din pehle)', 'Done': 'Ho gaya',
  'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein', '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain',
  '☁️ Waiting to send online': '☁️ Online bhejni baqi', 'All': 'Sab', 'New bill': 'Naya bill', 'Walk-in': 'Aam customer', 'Rate': 'Rate', 'Qty': 'Tadaad',
  'Purchases total': 'Kul khareed', 'Paid': 'Diye', 'Received': 'Wasool', 'Only owner': 'Sirf malik', 'Stock already sold from this purchase': 'Is khareed ka maal bik chuka hai',
  'Delete purchase': 'Khareed mitayein', 'No medicines yet': 'Abhi koi dawa nahi', 'Nothing here': 'Yahan kuch nahi', 'Customers': 'Customers', 'Customer': 'Customer',
  'Medicine': 'Dawa', 'Purchase': 'Khareed', 'Expires in': 'Expire hogi', 'days': 'din', 'Value': 'Maaliyat', 'Note': 'Note', 'New medicine': 'Nayi dawa',
  'Clear': 'Saaf karein', 'Bill saved': 'Bill ban gaya', 'This month': 'Is mahine', 'Purchase saved, stock added': 'Khareed save, stock barh gaya',
  "Doctor's prescriptions": 'Doctor ki parchiyan', 'Token': 'Token', 'Bill made': 'Bill ban gaya', 'Not in your medicines': 'Aap ki dawaon mein nahi', 'Prescription added to bill': 'Parchi bill mein aa gayi', 'Cart will be cleared. Continue?': 'Bill saaf ho jayega. Theek hai?', 'Refresh': 'Taaza karein'
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
const T = s => LANG === 'en' ? String(s).replace(/\bUdhaar\b/g, 'Credit') : s in UR ? LX(s, UR[s]) : s;
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'printArea', 'pageForm', 'rc', 'toast']);
}

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', license: '', footer: 'Get well soon. Thank you!', paper: '80', expDays: 90 }, sync: { dirty: {}, pullAt: null, first: false } };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const S = () => db.setting;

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
    if (ch) VER++;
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
      const ch = await pull(); S.first = true; lsS(KEY, db); if (ch && !document.querySelector('.ovl.show')) render();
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

/* ---------- Dawa, batch, stock ---------- */
const pk = m => Math.max(1, Math.round(num(m && m.pack) || 1));
const formOf = m => FORMS[m && m.form] || FORMS.Other;
const packName = m => (m && m.packName) || formOf(m)[1];
const unitName = m => (m && m.unitName) || formOf(m)[2];
const unitRate = m => r2(num(m.price) / pk(m));
function expDays(e) { if (!e) return 9999; const [y, m] = e.split('-').map(Number); const end = new Date(y, m, 0); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((end - t) / 864e5); }
const isExpired = e => !!e && expDays(e) < 0;
let MEMO = null;
function stock() {
  if (MEMO && MEMO.v === VER) return MEMO;
  const used = {}, short = {}, left = {}, med = {};
  list('sale').forEach(s => { if (s.status === 'void') return; (s.lines || []).forEach(l => (l.take || []).forEach(t => { if (t.b) used[t.b] = (used[t.b] || 0) + num(t.u); else short[l.medId] = (short[l.medId] || 0) + num(t.u); })); });
  list('adjust').forEach(a => { used[a.batchId] = (used[a.batchId] || 0) - num(a.units); });
  list('batch').forEach(b => {
    const L = num(b.units) - (used[b.id] || 0); left[b.id] = L;
    const m = med[b.medId] || (med[b.medId] = { good: 0, expired: 0 });
    if (isExpired(b.exp)) m.expired += L; else m.good += L;
  });
  Object.keys(short).forEach(id => { const m = med[id] || (med[id] = { good: 0, expired: 0 }); m.good -= short[id]; });
  MEMO = { v: VER, left, med };
  return MEMO;
}
const goodUnits = id => (stock().med[id] || { good: 0 }).good;
const batchLeft = id => stock().left[id] || 0;
function fmtStock(u, m) {
  const p = pk(m); u = Math.round(u);
  if (p === 1) return u + ' ' + packName(m);
  const neg = u < 0; u = Math.abs(u); const a = Math.floor(u / p), b = u % p;
  return (neg ? '-' : '') + (a ? a + ' ' + packName(m) : '') + (a && b ? ' + ' : '') + (b || !a ? b + ' ' + unitName(m) : '');
}
const medBatches = id => list('batch').filter(b => b.medId === id).sort((a, b) => String(a.exp || '9999').localeCompare(b.exp || '9999'));
const isLow = m => { const g = goodUnits(m.id); return g > 0 && g <= num(m.min) * pk(m); };
const isOut = m => goodUnits(m.id) <= 0;
const medEmoji = m => formOf(m)[0];
const meds = () => list('medicine').sort((a, b) => String(a.name).localeCompare(b.name));
function findMeds(q) {
  q = String(q || '').trim().toLowerCase(); if (!q) return [];
  const exact = meds().filter(m => m.barcode && String(m.barcode).toLowerCase() === q); if (exact.length) return exact;
  return meds().filter(m => [m.name, m.generic, m.company].some(x => String(x || '').toLowerCase().includes(q)))
    .sort((a, b) => (String(a.name).toLowerCase().startsWith(q) ? 0 : 1) - (String(b.name).toLowerCase().startsWith(q) ? 0 : 1) || String(a.name).localeCompare(b.name)).slice(0, 40);
}
/* Bechte waqt: pehle expire hone wali batch se (expire wali nahi) */
function allocate(lines) {
  const tmp = Object.assign({}, stock().left); let shortAny = false, onlyExp = false;
  lines.forEach(l => {
    const m = db.medicine[l.medId] || {}; let need = l.units; l.take = [];
    const bs = medBatches(l.medId).filter(b => !isExpired(b.exp) && tmp[b.id] > 0);
    for (const b of bs) { if (need <= 0) break; const u = Math.min(need, tmp[b.id]); tmp[b.id] -= u; need -= u; l.take.push({ b: b.id, u, c: r2(num(b.cost || m.cost) / pk(m)), no: b.no || '', exp: b.exp || '' }); }
    if (need > 0) { shortAny = true; if (medBatches(l.medId).some(b => isExpired(b.exp) && tmp[b.id] > 0)) onlyExp = true; l.take.push({ b: '', u: need, c: r2(num(m.cost) / pk(m)) }); }
  });
  return { shortAny, onlyExp };
}
const lineCost = l => (l.take || []).reduce((a, t) => a + num(t.u) * num(t.c), 0);
function nextNo(kind) { let m = 1000; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
/* Customer / supplier hisaab */
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^92/, '0');
const waNum = p => { let n = String(p || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '92' + n.slice(1); return n; };
function custByPhone(ph) { const n = normPh(ph); if (n.length < 7) return null; return list('customer').find(c => normPh(c.phone) === n) || null; }
function custBal(id) {
  const due = list('sale').filter(s => s.status !== 'void' && s.custId === id && s.pay && s.pay.method === 'Udhaar').reduce((a, s) => a + num(s.total), 0);
  const rec = list('payment').filter(p => p.party === 'cust' && p.pid === id).reduce((a, p) => a + num(p.amount), 0);
  return { due, rec, bal: due - rec };
}
function supBal(id) {
  const bought = list('purchase').filter(p => p.supId === id).reduce((a, p) => a + num(p.total), 0);
  const paid = list('purchase').filter(p => p.supId === id).reduce((a, p) => a + num(p.paid), 0) + list('payment').filter(p => p.party === 'sup' && p.pid === id).reduce((a, p) => a + num(p.amount), 0);
  return { bought, paid, bal: bought - paid };
}

/* ---------- Clinic se doctor ki parchi (jab isi client ka Clinic module bhi ON ho) ---------- */
let CLINIC = false, RXS = [], CRX = null; // CRX = is bill mein kaun si parchi hai
const saveCrx = () => CRX ? lsS(LS + 'rx_' + HUB.bid, CRX) : localStorage.removeItem(LS + 'rx_' + HUB.bid);
const RXK = 'qsh_clinic_management_';
async function loadRx() {
  if (!CLINIC) return; let a = RXS;
  if (DEMO) { // demo: isi phone par Clinic ki demo parchiyan; Clinic abhi khola na ho to 2 namoone
    const c = lsJ(RXK + 'data_demo_' + HUB.bid, null), g = lsJ(RXK + 'given_' + HUB.bid, {}) || {}, t = dayKey();
    a = c && c.rx ? Object.values(c.rx).filter(r => r.date === t && r.send && (r.meds || []).length).sort((x, y) => num(y.at) - num(x.at))
      : [{ id: 'demo1', token: 3, name: 'Bilal Hussain', phone: '0301-2345678', doctor: 'Dr. Asif Mehmood', meds: [{ name: 'Panadol 500mg', dose: '1+1+1', days: 3, qty: 9 }, { name: 'Arinac', dose: '1+0+1', days: 5, qty: 10 }] }, { id: 'demo2', token: 1, name: 'Anaya', phone: '0333-1234567', doctor: 'Dr. Sana Tariq', meds: [{ name: 'Calpol Syrup 120ml', dose: '1+1+1', days: 3, qty: 1 }, { name: 'Hydryllin Syrup', dose: '1+0+1', days: 5, qty: 1 }] }];
    a = a.map(r => Object.assign({}, r, { bill: g[r.id] || null }));
  } else if (navigator.onLine) {
    try {
      const q = lsJ(LS + 'rxdone_' + HUB.bid, {}) || {}; // net na tha to "bill ban gaya" ab bhejo
      for (const id of Object.keys(q)) { const { error } = await sb.rpc('clinic_management_dispensed', { p_id: id, p_bill: q[id] }); if (error) break; delete q[id]; lsS(LS + 'rxdone_' + HUB.bid, q); }
      const { data, error } = await sb.rpc('clinic_management_prescriptions'); if (!error && Array.isArray(data)) a = data.map(r => q[r.id] ? Object.assign(r, { bill: q[r.id] }) : r);
    } catch (e) { }
  }
  const ch = JSON.stringify(a) !== JSON.stringify(RXS); RXS = a;
  if (ch) { const b = $('rxBtn'); if (b) b.outerHTML = rxBtn(); }
}
const rxBtn = () => { const n = RXS.filter(r => !r.bill).length; return `<div id="rxBtn">${CLINIC ? `<button class="btn ghost full" style="margin-bottom:12px" data-act="rxList">🩺 ${T("Doctor's prescriptions")} (${n})</button>` : ''}</div>`; };
async function rxList() {
  await loadRx();
  openSheet("Doctor's prescriptions", RXS.map(r => `<div class="med" data-rx="${esc(r.id)}" ${r.bill ? 'style="opacity:.55"' : ''}><div class="ic">🩺</div><div class="l"><b>${esc(r.name)}</b><small>${T('Token')} ${esc(r.token)} · ${esc(r.doctor)}</small><small>${esc((r.meds || []).map(m => m.name).join(', '))}</small></div><div class="r">${r.bill ? `<span class="tag grn">${T('Bill made')}</span>` : `<b>${(r.meds || []).length} 💊</b>`}</div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`);
  $('shBody').querySelectorAll('[data-rx]').forEach(b => b.onclick = () => rxToCart(RXS.find(r => r.id === b.dataset.rx)));
}
function rxToCart(r) {
  if (!r) return; if (CART.length && !confirm(T('Cart will be cleared. Continue?'))) return;
  const miss = []; CART = [];
  (r.meds || []).forEach(l => {
    const nm = String(l.name || '').trim().toLowerCase(), m = (l.medId && db.medicine[l.medId] && String(db.medicine[l.medId].name).trim().toLowerCase() === nm && db.medicine[l.medId]) || meds().find(x => String(x.name).trim().toLowerCase() === nm);
    if (!m) return miss.push(l.name + (num(l.qty) ? ' × ' + num(l.qty) : ''));
    const p = pk(m), q = Math.max(1, Math.ceil(num(l.qty))), whole = p === 1 || q % p === 0; // poore patte ya khuli goli
    CART.push({ id: uid(), medId: m.id, name: m.name, mode: whole ? 'pack' : 'unit', qty: whole ? (p === 1 ? q : q / p) : q, rate: whole ? num(m.price) : unitRate(m) });
  });
  CRX = { id: r.id, token: r.token, name: r.name || '', phone: r.phone || '', doctor: r.doctor || '', miss }; saveCrx(); saveCart(); closeSheet(); toast('Prescription added to bill'); if (PAGE !== 'sale') go('sale'); else render();
}
function rxDone(no) {
  if (!CRX) return; const id = CRX.id, r = RXS.find(x => x.id === id); if (r) r.bill = String(no); CRX = null; saveCrx();
  if (DEMO) { const g = lsJ(RXK + 'given_' + HUB.bid, {}) || {}; g[id] = String(no); lsS(RXK + 'given_' + HUB.bid, g); return; }
  const q = lsJ(LS + 'rxdone_' + HUB.bid, {}) || {}; q[id] = String(no); lsS(LS + 'rxdone_' + HUB.bid, q); loadRx();
}

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2600); }
function opts(arr, sel, blankLbl) { return (blankLbl !== undefined ? `<option value="">${esc(blankLbl)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
function openSheet(title, html) { $('shTitle').textContent = T(title); $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));
const fld = (id, label, val, type = 'text', ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(val ?? '')}" placeholder="${esc(ph)}"></div>`;
const sel = (id, label, arr, val) => `<div class="fld"><label for="${id}">${esc(T(label))}</label><select id="${id}">${opts(arr, val)}</select></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const seg = (name, arr, cur) => `<div class="seg" data-seg="${name}">${arr.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(T(l))}</button>`).join('')}</div>`;
function segVal(name) { const b = document.querySelector(`[data-seg="${name}"] .on`); return b ? b.dataset.v : ''; }
function wireSeg(root, cb) { root.querySelectorAll('[data-seg] button').forEach(b => b.onclick = () => { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb && cb(); }); }
function medRow(m, extra = '') {
  const g = goodUnits(m.id), st = g <= 0 ? `<span class="tag red">${T('Out of stock')}</span>` : isLow(m) ? `<span class="tag or">${T('Low stock')}</span>` : '';
  return `<div class="med ${g <= 0 ? 'out' : ''}" data-med="${m.id}"><div class="ic">${medEmoji(m)}</div><div class="l"><b>${esc(m.name)}</b><small>${esc([m.generic, m.company].filter(Boolean).join(' · '))}${m.rack ? ' · 📍' + esc(m.rack) : ''}</small></div><div class="r"><b>${money(m.price)}</b><small>${esc(fmtStock(g, m))}</small>${st}${extra}</div></div>`;
}

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, QRY = '', SDAY = dayKey(), MTAB = 'all', ATAB = 'expired', RFROM = monKey() + '-01', RTO = dayKey();
let CART = [], PUR = null;
const TITLES = { home: 'Dashboard', sale: 'New Sale', medicines: 'Medicines', med: 'Medicine', alerts: 'Expiry & Low Stock', purchases: 'Purchases', purchase: 'New purchase', purchaseView: 'Purchase', suppliers: 'Suppliers', supplier: 'Supplier', customers: 'Customers', customer: 'Customer', sales: 'Sales History', deleted: 'Deleted Bills', reports: 'Reports', settings: 'Settings' };
const OWN_PAGES = ['purchases', 'purchase', 'purchaseView', 'suppliers', 'supplier', 'deleted', 'reports', 'settings'];
function go(p, arg) {
  if (OWN_PAGES.includes(p) && !isOwner()) { toast('Only owner'); return; }
  PAGE = p; ARG = arg ?? null; QRY = '';
  render(); scrollTo(0, 0);
}
const saveCart = () => lsS(LS + 'cart_' + HUB.bid, CART);
function render() {
  if (!KEY) return;
  const nb = { home: 'home', medicines: 'medicines', med: 'medicines', sale: 'sale', alerts: 'alerts', sales: 'sales', deleted: 'sales' }[PAGE];
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  $('pgTitle').textContent = T(TITLES[PAGE] || 'Dashboard');
  $('bizName').textContent = S().name || 'Medical Store'; $('dName').textContent = S().name || 'Medical Store';
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note(); obar();
  const w = WIRE[PAGE]; if (w) w(ARG);
}
function cartTotals() { const sub = CART.reduce((a, l) => a + num(l.qty) * num(l.rate), 0); return { sub: r2(sub), n: CART.length }; }
function obar() {
  const show = PAGE === 'sale' && CART.length;
  $('obar').style.display = show ? 'flex' : 'none'; document.body.classList.toggle('ordering', !!show);
  if (!show) return; const c = cartTotals();
  $('obInfo').textContent = c.n + ' ' + T('Medicines'); $('obTotal').textContent = money(c.sub);
}
$('obGo').onclick = () => checkout();
const daySales = d => list('sale').filter(s => s.status !== 'void' && s.date === d);
const saleCost = s => (s.lines || []).reduce((a, l) => a + lineCost(l), 0);
function saleRow(s) {
  const names = (s.lines || []).map(l => l.name).join(', ');
  const st = s.status === 'void' ? `<span class="tag red">${T('Deleted')}</span>` : `<span class="tag ${s.pay && s.pay.method === 'Udhaar' ? 'red' : 'grn'}">${esc(s.pay ? T(s.pay.method) : '')}</span>`;
  return `<div class="row click" data-sale="${s.id}"><div class="l"><b>#${esc(s.no)} · ${esc(s.name || T('Walk-in'))}</b><small>${esc(names).slice(0, 70)}</small><small>${niceDay(s.date)} ${niceTime(s.created)}${s.by ? ' · ' + esc(s.by) : ''}</small></div><div class="r"><b>${money(s.total)}</b>${st}</div></div>`;
}
function alertLists() {
  const ed = num(S().expDays) || 90, ex = [], soon = [];
  list('batch').forEach(b => { const L = batchLeft(b.id); if (L <= 0 || !b.exp || !db.medicine[b.medId]) return; const d = expDays(b.exp); if (d < 0) ex.push(b); else if (d <= ed) soon.push(b); });
  const sortE = (a, b) => String(a.exp).localeCompare(b.exp);
  return { ex: ex.sort(sortE), soon: soon.sort(sortE), low: meds().filter(isLow), out: meds().filter(m => isOut(m) && (num(m.min) > 0 || list('batch').some(b => b.medId === m.id))) };
}
const PAGES = {
  home() {
    const d = dayKey(), ss = daySales(d), tot = ss.reduce((a, s) => a + num(s.total), 0), prof = tot - ss.reduce((a, s) => a + saleCost(s), 0);
    const A = alertLists(); let udh = 0; list('customer').forEach(c => udh += Math.max(0, custBal(c.id).bal));
    let sup = 0; list('supplier').forEach(s => sup += Math.max(0, supBal(s.id).bal));
    const wk = dayKey(new Date(Date.now() - 7 * 864e5)), top = {};
    list('sale').filter(s => s.status !== 'void' && s.date >= wk).forEach(s => s.lines.forEach(l => { top[l.medId] = (top[l.medId] || 0) + num(l.qty) * num(l.rate); }));
    const topA = Object.entries(top).filter(([id]) => db.medicine[id]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="hcard"><span>${T("Today's Sale")}</span><b>${money(tot)}</b>${isOwner() ? `<span class="pr">${T('Profit')}: ${money(prof)}</span>` : ''}<small>${niceDay(d)} · ${ss.length} ${T('Bills')}</small></div>
    <div class="btns" style="margin:0 0 12px"><button class="btn full" data-go="sale">＋ ${T('New Sale')}</button>${isOwner() ? `<button class="btn ghost" data-go="purchase">📦 ${T('New purchase')}</button>` : ''}</div>
    <div class="tiles">
      <div class="tile bad click" data-alert="expired"><span>${T('Expired')}</span><b>${A.ex.length}</b></div>
      <div class="tile warn click" data-alert="soon"><span>${T('Expiring soon')}</span><b>${A.soon.length}</b></div>
      <div class="tile warn click" data-alert="low"><span>${T('Low stock')}</span><b>${A.low.length}</b></div>
      <div class="tile bad click" data-alert="out"><span>${T('Out of stock')}</span><b>${A.out.length}</b></div>
      <div class="tile click" data-go="customers"><span>${T('Udhaar due')}</span><b>${money(udh)}</b></div>
      ${isOwner() ? `<div class="tile click" data-go="suppliers"><span>${T('Supplier due')}</span><b>${money(sup)}</b></div>` : ''}
    </div>
    ${topA.length ? `<div class="h2">${T('Top selling')} (7 ${T('days')})</div><div class="card">${topA.map(([id, v]) => { const m = db.medicine[id]; return `<div class="med" data-med="${id}"><div class="ic">${medEmoji(m)}</div><div class="l"><b>${esc(m.name)}</b><small>${esc(fmtStock(goodUnits(id), m))}</small></div><div class="r"><b>${money(v)}</b></div></div>`; }).join('')}</div>` : ''}`;
  },
  sale() {
    const rows = CART.map((l, i) => {
      const m = db.medicine[l.medId] || {}; const p = pk(m);
      return `<div class="cl"><div class="l"><b>${esc(l.name)}</b><small>${T('Rate')}: <b>${money(l.rate)}</b> / ${esc(l.mode === 'unit' ? unitName(m) : packName(m))} · ${T('Stock')}: ${esc(fmtStock(goodUnits(l.medId), m))}</small>
        ${p > 1 ? `<div class="mode" data-mode="${i}"><button data-v="pack" class="${l.mode !== 'unit' ? 'on' : ''}">${esc(packName(m))}</button><button data-v="unit" class="${l.mode === 'unit' ? 'on' : ''}">${esc(unitName(m))}</button></div>` : ''}</div>
        <div class="qty"><button data-q="${i}" data-d="-1">−</button><input data-qi="${i}" type="number" inputmode="numeric" min="1" value="${num(l.qty)}"><button data-q="${i}" data-d="1">＋</button></div>
        <div class="r">${money(num(l.qty) * num(l.rate))}</div></div>`;
    }).join('');
    return `<input class="search" id="sq" placeholder="🔍 ${esc(T('Search medicine, formula or barcode'))}" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="sres"></div>
    ${rxBtn()}${CRX ? `<div class="card" style="padding:10px 14px">🩺 <b>${esc(CRX.name)}</b> · ${T('Token')} ${esc(CRX.token)}<br><small class="mu">${esc(CRX.doctor)}</small>${(CRX.miss || []).length ? `<div class="rd" style="font-size:13px;margin-top:4px">${T('Not in your medicines')}: ${esc(CRX.miss.join(', '))}</div>` : ''}</div>` : ''}
    <div class="card cart"><h2>${T('New bill')} ${CART.length ? `<button class="btn sm red" data-act="clearCart">${T('Clear')}</button>` : ''}</h2>
    ${rows || `<div class="empty">💊 ${T('Search medicine, formula or barcode')}</div>`}
    ${CART.length ? `<div class="tot"><div class="gt"><span>${T('Subtotal')}</span><span>${money(cartTotals().sub)}</span></div></div><div class="btns"><button class="btn full" data-act="checkout">💵 ${T('Pay')} ›</button></div>` : ''}</div>`;
  },
  medicines() {
    const q = QRY.trim().toLowerCase();
    let ms = meds(); if (q) ms = ms.filter(m => [m.name, m.generic, m.company, m.barcode, m.rack].some(x => String(x || '').toLowerCase().includes(q)));
    if (MTAB === 'low') ms = ms.filter(isLow); else if (MTAB === 'out') ms = ms.filter(isOut);
    const all = meds();
    return `<input class="search" id="mq" placeholder="🔍 ${esc(T('Search'))}" value="${esc(QRY)}" autocomplete="off">
    <div class="tabs" data-mtab>${[['all', 'All', all.length], ['low', 'Low stock', all.filter(isLow).length], ['out', 'Out of stock', all.filter(isOut).length]].map(([v, l, n]) => `<button data-v="${v}" class="${MTAB === v ? 'on' : ''}">${T(l)}<i>${n}</i></button>`).join('')}</div>
    <div class="card" id="mlist">${ms.slice(0, 300).map(m => medRow(m)).join('') || `<div class="empty">${T(all.length ? 'Nothing here' : 'No medicines yet')}</div>`}</div>
    ${isOwner() ? `<button class="fab" data-act="newMed">＋ ${T('Medicine')}</button>` : ''}`;
  },
  med(id) {
    const m = db.medicine[id]; if (!m) return `<div class="empty">${T('Nothing here')}</div>`;
    const bs = medBatches(id), st = stock().med[id] || { good: 0, expired: 0 };
    const sold = {}; list('sale').filter(s => s.status !== 'void').forEach(s => s.lines.forEach(l => { if (l.medId === id) sold[s.date] = (sold[s.date] || 0) + num(l.units); }));
    const d30 = dayKey(new Date(Date.now() - 30 * 864e5)), s30 = Object.entries(sold).filter(([d]) => d >= d30).reduce((a, [, u]) => a + u, 0);
    return `<div class="card"><div class="med" style="border:0;cursor:default"><div class="ic">${medEmoji(m)}</div><div class="l"><b style="font-size:17px">${esc(m.name)}</b><small>${esc([m.generic, m.company, m.form].filter(Boolean).join(' · '))}</small></div></div>
      <div class="lrow"><span>${T('Stock')}</span><b>${esc(fmtStock(st.good, m))}</b></div>
      ${st.expired > 0 ? `<div class="lrow"><span class="rd">${T('Expired')}</span><b class="rd">${esc(fmtStock(st.expired, m))}</b></div>` : ''}
      <div class="lrow"><span>${T('Sale price (per pack)')}</span><b>${money(m.price)}${pk(m) > 1 ? ` <small class="mu">(${esc(unitName(m))} Rs ${unitRate(m)})</small>` : ''}</b></div>
      ${isOwner() ? `<div class="lrow"><span>${T('Cost price (per pack)')}</span><b>${money(m.cost)}</b></div>` : ''}
      <div class="lrow"><span>${T('Units in one pack')}</span><b>${pk(m)} ${esc(unitName(m))} / ${esc(packName(m))}</b></div>
      <div class="lrow"><span>Sold (30 ${T('days')})</span><b>${esc(fmtStock(s30, m))}</b></div>
      ${m.rack ? `<div class="lrow"><span>${T('Rack / shelf')}</span><b>${esc(m.rack)}</b></div>` : ''}
      <div class="btns"><button class="btn" data-act="sellMed" data-id="${id}">＋ ${T('New Sale')}</button>${isOwner() ? `<button class="btn ghost" data-act="editMed" data-id="${id}">✏️ ${T('Edit')}</button><button class="btn gold" data-act="addStock" data-id="${id}">📦 ${T('Add stock')}</button>` : ''}</div></div>
      <div class="h2">${T('Batches')}</div><div class="card">${bs.filter(b => batchLeft(b.id) !== 0).map(b => {
        const L = batchLeft(b.id), d = expDays(b.exp), tag = !b.exp ? '' : d < 0 ? `<span class="tag red">${T('Expired')}</span>` : d <= num(S().expDays) ? `<span class="tag or">${d} ${T('days')}</span>` : '';
        return `<div class="row"><div class="l"><b>${esc(b.no || '-')} · Exp ${esc(niceExp(b.exp))}</b><small>${niceDay(b.date)}${b.supId && db.supplier[b.supId] ? ' · ' + esc(db.supplier[b.supId].name) : ''}${isOwner() ? ' · ' + T('Cost') + ' ' + money(b.cost) : ''}</small></div><div class="r"><b>${esc(fmtStock(L, m))}</b>${tag}${isOwner() && L > 0 ? `<br><button class="btn sm ghost" data-act="adjust" data-id="${b.id}">${T('Stock adjust')}</button>` : ''}</div></div>`;
      }).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  alerts() {
    const A = alertLists(), cnt = { expired: A.ex.length, soon: A.soon.length, low: A.low.length, out: A.out.length };
    const bRow = b => { const m = db.medicine[b.medId], L = batchLeft(b.id), d = expDays(b.exp); return `<div class="row"><div class="l click" data-med="${m.id}"><b>${medEmoji(m)} ${esc(m.name)}</b><small>Batch ${esc(b.no || '-')} · Exp ${esc(niceExp(b.exp))} · ${d < 0 ? T('Expired') : T('Expires in') + ' ' + d + ' ' + T('days')}</small><small>${b.supId && db.supplier[b.supId] ? esc(db.supplier[b.supId].name) : ''}</small></div><div class="r"><b>${esc(fmtStock(L, m))}</b>${isOwner() ? `<small>${money(L * num(b.cost || m.cost) / pk(m))}</small><br><button class="btn sm ${d < 0 ? 'red' : 'ghost'}" data-act="adjust" data-id="${b.id}">${T('Remove from stock')}</button>` : ''}</div></div>`; };
    const body = ATAB === 'expired' ? A.ex.map(bRow).join('') : ATAB === 'soon' ? A.soon.map(bRow).join('') : (ATAB === 'low' ? A.low : A.out).map(m => medRow(m, ` <small>min ${num(m.min)}</small>`)).join('');
    return `<div class="tabs" data-atab>${[['expired', 'Expired'], ['soon', 'Expiring soon'], ['low', 'Low stock'], ['out', 'Out of stock']].map(([v, l]) => `<button data-v="${v}" class="${ATAB === v ? 'on' : ''}">${T(l)}<i>${cnt[v]}</i></button>`).join('')}</div>
    ${ATAB === 'soon' ? `<p class="hint">${T('Expiry alert (days before)')}: ${num(S().expDays)}</p>` : ''}
    <div class="card">${body || `<div class="empty">✅ ${T('Nothing here')}</div>`}</div>`;
  },
  purchases() {
    const ps = list('purchase').sort((a, b) => String(b.date).localeCompare(a.date) || num(b.no) - num(a.no));
    return `<div class="card">${ps.slice(0, 300).map(p => `<div class="row click" data-pur="${p.id}"><div class="l"><b>#${esc(p.no)} · ${esc((db.supplier[p.supId] || {}).name || '-')}</b><small>${niceDay(p.date)}${p.inv ? ' · Inv ' + esc(p.inv) : ''} · ${(p.lines || []).length} ${T('Medicines')}</small></div><div class="r"><b>${money(p.total)}</b>${num(p.total) - num(p.paid) > 0 ? `<small class="rd">${T('Balance')} ${money(num(p.total) - num(p.paid))}</small>` : ''}</div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-go="purchase">＋ ${T('New purchase')}</button>`;
  },
  purchase() {
    if (!PUR) PUR = lsJ(LS + 'pur_' + HUB.bid, null) || { id: uid(), supId: '', inv: '', date: dayKey(), lines: [], disc: 0, paid: 0, method: 'Cash' };
    const sups = list('supplier').sort((a, b) => String(a.name).localeCompare(b.name)).map(s => [s.id, s.name]);
    const lines = PUR.lines.map((l, i) => { const m = db.medicine[l.medId] || {}; return `<div class="bline"><div class="hd"><b>${medEmoji(m)} ${esc(m.name || '?')}</b><button class="btn sm red" data-act="purDel" data-i="${i}">✕</button></div>
      <div class="two"><div class="fld"><label>${T('Batch no')}</label><input data-pl="${i}" data-f="no" value="${esc(l.no)}"></div><div class="fld"><label>${T('Expiry (month)')}</label><input data-pl="${i}" data-f="exp" type="month" value="${esc(l.exp)}"></div></div>
      <div class="three"><div class="fld"><label>${T('Packs')} (${esc(packName(m))})</label><input data-pl="${i}" data-f="packs" type="number" inputmode="decimal" value="${esc(l.packs)}"></div><div class="fld"><label>${T('Free packs')}</label><input data-pl="${i}" data-f="free" type="number" inputmode="decimal" value="${esc(l.free)}"></div><div class="fld"><label>${T('Cost price (per pack)')}</label><input data-pl="${i}" data-f="cost" type="number" inputmode="decimal" value="${esc(l.cost)}"></div></div>
      <div class="two"><div class="fld"><label>${T('Sale price (per pack)')}</label><input data-pl="${i}" data-f="price" type="number" inputmode="decimal" value="${esc(l.price)}"></div><div class="fld"><label>${T('Total')}</label><input disabled data-lt="${i}" value="${money(num(l.packs) * num(l.cost))}"></div></div></div>`; }).join('');
    return `<div class="card">${sel('pSup', 'Supplier', sups, PUR.supId).replace('<select id="pSup">', `<select id="pSup"><option value="">-</option>`)}<button class="btn sm ghost" data-act="newSup" style="margin:-4px 0 10px">＋ ${T('Add supplier')}</button>
      <div class="two">${fld('pInv', 'Invoice no', PUR.inv)}${fld('pDate', 'Date', PUR.date, 'date')}</div></div>
      <div class="h2">${T('Medicines')} <button class="btn sm" data-act="purAdd">＋ ${T('Add medicine')}</button></div>
      ${lines || `<div class="card empty">📦 ${T('Add medicine')}</div>`}
      <div class="card"><div class="two">${fld('pDisc', 'Discount', PUR.disc || '', 'number')}${fld('pPaid', 'Paid now', PUR.paid || '', 'number')}</div>
      ${seg('pMeth', PAYS.filter(p => p !== 'Udhaar').map(p => [p, p]), PUR.method)}
      <div class="tot" id="pTot"></div>
      <div class="btns"><button class="btn full" data-act="purSave">✅ ${T('Save')}</button><button class="btn red" data-act="purClear">${T('Clear')}</button></div></div>`;
  },
  purchaseView(id) {
    const p = db.purchase[id]; if (!p) return `<div class="empty">${T('Nothing here')}</div>`;
    return `<div class="card"><h2>#${esc(p.no)} · ${esc((db.supplier[p.supId] || {}).name || '-')}</h2><small class="mu">${niceDay(p.date)}${p.inv ? ' · Inv ' + esc(p.inv) : ''} · ${esc(p.by || '')}</small>
      ${(p.lines || []).map(l => { const m = db.medicine[l.medId] || {}; return `<div class="row"><div class="l"><b>${esc(m.name || l.name || '')}</b><small>Batch ${esc(l.no || '-')} · Exp ${esc(niceExp(l.exp))} · ${num(l.packs)}${num(l.free) ? ' + ' + num(l.free) + ' free' : ''} × ${money(l.cost)}</small></div><div class="r"><b>${money(num(l.packs) * num(l.cost))}</b></div></div>`; }).join('')}
      <div class="tot">${num(p.disc) ? `<div><span>${T('Discount')}</span><span>-${money(p.disc)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(p.total)}</span></div><div><span>${T('Paid now')}</span><span>${money(p.paid)}</span></div></div>
      <div class="btns"><button class="btn red" data-act="purRemove" data-id="${p.id}">🗑️ ${T('Delete purchase')}</button></div></div>`;
  },
  suppliers() {
    const ss = list('supplier').sort((a, b) => supBal(b.id).bal - supBal(a.id).bal);
    return `<div class="card">${ss.map(s => { const b = supBal(s.id); return `<div class="row click" data-sup="${s.id}"><div class="l"><b>🚚 ${esc(s.name)}</b><small>${esc([s.company, s.phone].filter(Boolean).join(' · '))}</small></div><div class="r"><b class="${b.bal > 0 ? 'rd' : ''}">${money(b.bal)}</b><small>${T('Balance')}</small></div></div>`; }).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-act="newSup">＋ ${T('Supplier')}</button>`;
  },
  supplier(id) {
    const s = db.supplier[id]; if (!s) return `<div class="empty">${T('Nothing here')}</div>`; const b = supBal(id);
    const ev = list('purchase').filter(p => p.supId === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row click" data-pur="${p.id}"><div class="l"><b>📦 #${esc(p.no)}${p.inv ? ' · Inv ' + esc(p.inv) : ''}</b><small>${niceDay(p.date)}${num(p.paid) ? ' · ' + T('Paid now') + ' ' + money(p.paid) : ''}</small></div><div class="r"><b>${money(p.total)}</b></div></div>` }))
      .concat(list('payment').filter(p => p.party === 'sup' && p.pid === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row"><div class="l"><b>💵 ${T('Paid')} · ${esc(p.method)}</b><small>${niceDay(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div class="r"><b class="g">${money(p.amount)}</b></div></div>` })))
      .sort((a, b) => String(b.d).localeCompare(a.d) || num(b.t) - num(a.t));
    return `<div class="card"><h2>🚚 ${esc(s.name)}</h2><small class="mu">${esc([s.company, s.phone, s.address].filter(Boolean).join(' · '))}</small>
      <div class="tot"><div><span>${T('Purchases total')}</span><span>${money(b.bought)}</span></div><div><span>${T('Paid')}</span><span>${money(b.paid)}</span></div><div class="gt"><span>${T('Balance')}</span><span>${money(b.bal)}</span></div></div>
      <div class="btns"><button class="btn gold" data-act="paySup" data-id="${id}">💵 ${T('Pay supplier')}</button><button class="btn ghost" data-act="editSup" data-id="${id}">✏️ ${T('Edit')}</button>${s.phone ? `<a class="btn wa" href="https://wa.me/${waNum(s.phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>
      <div class="card">${ev.map(e => e.h).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  customers() {
    const q = QRY.trim().toLowerCase();
    let cs = list('customer').map(c => Object.assign({ b: custBal(c.id).bal }, c)); if (q) cs = cs.filter(c => (c.name + ' ' + c.phone).toLowerCase().includes(q));
    cs.sort((a, b) => b.b - a.b || String(a.name).localeCompare(b.name));
    return `<input class="search" id="cq" placeholder="🔍 ${esc(T('Search'))}" value="${esc(QRY)}" autocomplete="off">
    <div class="card" id="clist">${cs.slice(0, 300).map(c => `<div class="row click" data-cust="${c.id}"><div class="l"><b>👤 ${esc(c.name || c.phone)}</b><small>${esc(c.phone)}</small></div><div class="r"><b class="${c.b > 0 ? 'rd' : ''}">${money(c.b)}</b><small>${T('Udhaar due')}</small></div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-act="newCust">＋ ${T('Customer')}</button>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) return `<div class="empty">${T('Nothing here')}</div>`; const b = custBal(id);
    const ev = list('sale').filter(s => s.custId === id && s.status !== 'void').map(s => ({ d: s.date, t: s.created, h: saleRow(s) }))
      .concat(list('payment').filter(p => p.party === 'cust' && p.pid === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row"><div class="l"><b>💵 ${T('Received')} · ${esc(p.method)}</b><small>${niceDay(p.date)}${p.by ? ' · ' + esc(p.by) : ''}</small></div><div class="r"><b class="g">${money(p.amount)}</b></div></div>` })))
      .sort((a, b) => String(b.d).localeCompare(a.d) || num(b.t) - num(a.t));
    return `<div class="card"><h2>👤 ${esc(c.name || c.phone)}</h2><small class="mu">${esc([c.phone, c.address].filter(Boolean).join(' · '))}</small>
      <div class="tot"><div><span>Udhaar</span><span>${money(b.due)}</span></div><div><span>${T('Received')}</span><span>${money(b.rec)}</span></div><div class="gt"><span>${T('Balance')}</span><span>${money(b.bal)}</span></div></div>
      <div class="btns"><button class="btn gold" data-act="recvCust" data-id="${id}">💵 ${T('Receive udhaar')}</button><button class="btn ghost" data-act="editCust" data-id="${id}">✏️ ${T('Edit')}</button>${c.phone ? `<a class="btn wa" href="https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent((S().name || '') + ': ' + (c.name || '') + ', ' + 'your balance is ' + money(b.bal))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>
      <div class="card">${ev.map(e => e.h).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  sales() {
    const ss = list('sale').filter(s => s.date === SDAY && s.status !== 'void').sort((a, b) => num(b.created) - num(a.created));
    const tot = ss.reduce((a, s) => a + num(s.total), 0);
    return `<div class="card"><div class="two"><div class="fld"><label for="sDay">${T('Date')}</label><input id="sDay" type="date" value="${SDAY}"></div><div class="fld"><label>${T('Total')} (${ss.length})</label><input disabled value="${money(tot)}"></div></div>
      ${isOwner() ? `<button class="btn sm ghost" data-go="deleted">🗑️ ${T('Deleted Bills')}</button>` : ''}</div>
    <div class="card">${ss.map(saleRow).join('') || `<div class="empty">${T('No sales on this day')}</div>`}</div>`;
  },
  deleted() {
    const ss = list('sale').filter(s => s.status === 'void').sort((a, b) => num(b.voidAt) - num(a.voidAt));
    return `<div class="card">${ss.map(s => saleRow(s).replace('</small></div><div class="r">', `</small><small class="rd">🗑️ ${esc(s.voidBy || '')} · ${esc(s.voidReason || '')}</small></div><div class="r">`)).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  reports() {
    const ss = list('sale').filter(s => s.status !== 'void' && s.date >= RFROM && s.date <= RTO);
    const sale = ss.reduce((a, s) => a + num(s.total), 0), cost = ss.reduce((a, s) => a + saleCost(s), 0), disc = ss.reduce((a, s) => a + num(s.discAmt), 0);
    const byPay = {}; ss.forEach(s => { const m = s.pay ? s.pay.method : 'Cash'; byPay[m] = (byPay[m] || 0) + num(s.total); });
    const top = {}; ss.forEach(s => s.lines.forEach(l => { top[l.medId] = (top[l.medId] || 0) + num(l.qty) * num(l.rate); }));
    const topA = Object.entries(top).filter(([id]) => db.medicine[id]).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const purT = list('purchase').filter(p => p.date >= RFROM && p.date <= RTO).reduce((a, p) => a + num(p.total), 0);
    let sv = 0, rv = 0, xv = 0; list('batch').forEach(b => { const m = db.medicine[b.medId]; if (!m) return; const L = batchLeft(b.id); if (L <= 0) return; const c = L * num(b.cost || m.cost) / pk(m); if (isExpired(b.exp)) xv += c; else { sv += c; rv += L * num(m.price) / pk(m); } });
    return `<div class="card"><div class="two"><div class="fld"><label for="rFrom">${T('From')}</label><input id="rFrom" type="date" value="${RFROM}"></div><div class="fld"><label for="rTo">${T('To')}</label><input id="rTo" type="date" value="${RTO}"></div></div></div>
    <div class="tiles"><div class="tile"><span>${T('Sale')}</span><b>${money(sale)}</b></div><div class="tile"><span>${T('Profit')}</span><b class="${sale - cost < 0 ? 'rd' : 'g'}">${money(sale - cost)}</b></div>
    <div class="tile"><span>${T('Bills count')}</span><b>${ss.length}</b></div><div class="tile"><span>${T('Discount')}</span><b>${money(disc)}</b></div>
    <div class="tile"><span>${T('Cost')}</span><b>${money(cost)}</b></div><div class="tile"><span>${T('Purchases total')}</span><b>${money(purT)}</b></div></div>
    ${Object.keys(byPay).length ? `<div class="h2">${T('By payment')}</div>${PAYS.filter(m => byPay[m]).map(m => `<div class="lrow"><span>${esc(T(m))}</span><b>${money(byPay[m])}</b></div>`).join('')}` : ''}
    ${topA.length ? `<div class="h2">${T('Top selling')}</div><div class="card">${topA.map(([id, v], i) => `<div class="row"><div class="l"><b>${i + 1}. ${esc(db.medicine[id].name)}</b></div><div class="r"><b>${money(v)}</b></div></div>`).join('')}</div>` : ''}
    <div class="h2">${T('Stock')}</div><div class="lrow"><span>${T('Stock value (cost)')}</span><b>${money(sv)}</b></div><div class="lrow"><span>${T('Stock value (sale)')}</span><b>${money(rv)}</b></div><div class="lrow"><span>${T('Expired stock value')}</span><b class="rd">${money(xv)}</b></div>`;
  },
  settings() {
    const s = S();
    return `<div class="card">${fld('stName', 'Store name', s.name)}${fld('stPhone', 'Phone', s.phone)}${fld('stAddr', 'Address', s.address)}${fld('stLic', 'Drug license no', s.license)}${fld('stFoot', 'Bill footer', s.footer)}
      <div class="two">${sel('stPaper', 'Printer paper', [['80', '80 mm'], ['58', '58 mm']], s.paper)}${fld('stExp', 'Expiry alert (days before)', s.expDays, 'number')}</div>
      <div class="btns"><button class="btn full" data-act="saveSet">✅ ${T('Save')}</button></div></div>`;
  }
};

/* ---------- Page wiring ---------- */
const WIRE = {
  sale() {
    const q = $('sq'), res = $('sres');
    const show = () => {
      const ms = findMeds(q.value);
      res.innerHTML = q.value.trim() ? `<div class="sres">${ms.map(m => medRow(m)).join('') || `<div class="empty">${T('Nothing here')}${isOwner() ? `<br><button class="btn sm" data-act="newMed" style="margin-top:8px">＋ ${T('New medicine')}</button>` : ''}</div>`}</div>` : '';
    };
    q.oninput = show;
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const ms = findMeds(q.value); if (ms.length === 1 || (ms.length && ms[0].barcode && ms[0].barcode === q.value.trim())) { addToCart(ms[0].id); } } };
    document.querySelectorAll('[data-qi]').forEach(inp => inp.onchange = () => { const l = CART[+inp.dataset.qi]; l.qty = Math.max(1, num(inp.value) || 1); saveCart(); render(); });
    document.querySelectorAll('[data-mode] button').forEach(b => b.onclick = () => { const l = CART[+b.parentNode.dataset.mode], m = db.medicine[l.medId]; if (!m) return; l.mode = b.dataset.v; l.rate = l.mode === 'unit' ? unitRate(m) : num(m.price); saveCart(); render(); });
    if (!CART.length) setTimeout(() => q.focus(), 50);
  },
  medicines() {
    const q = $('mq'); q.oninput = () => { QRY = q.value; const c = q.selectionStart; render(); const n = $('mq'); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } };
    document.querySelectorAll('[data-mtab] button').forEach(b => b.onclick = () => { MTAB = b.dataset.v; render(); });
  },
  alerts() { document.querySelectorAll('[data-atab] button').forEach(b => b.onclick = () => { ATAB = b.dataset.v; render(); }); },
  customers() { const q = $('cq'); q.oninput = () => { QRY = q.value; const c = q.selectionStart; render(); const n = $('cq'); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } }; },
  sales() { $('sDay').onchange = () => { SDAY = $('sDay').value || dayKey(); render(); }; },
  reports() { $('rFrom').onchange = () => { RFROM = $('rFrom').value || RFROM; render(); }; $('rTo').onchange = () => { RTO = $('rTo').value || RTO; render(); }; },
  purchase() {
    const keep = () => { PUR.supId = gv('pSup'); PUR.inv = gv('pInv'); PUR.date = gv('pDate') || dayKey(); PUR.disc = num(gv('pDisc')); PUR.paid = num(gv('pPaid')); PUR.method = segVal('pMeth') || 'Cash'; lsS(LS + 'pur_' + HUB.bid, PUR); purTot(); };
    ['pSup', 'pInv', 'pDate', 'pDisc', 'pPaid'].forEach(id => { $(id).oninput = keep; $(id).onchange = keep; });
    wireSeg($('main'), keep);
    document.querySelectorAll('[data-pl]').forEach(inp => inp.oninput = () => {
      const l = PUR.lines[+inp.dataset.pl], f = inp.dataset.f; l[f] = ['packs', 'free', 'cost', 'price'].includes(f) ? num(inp.value) : inp.value.trim();
      const t = document.querySelector(`[data-lt="${inp.dataset.pl}"]`); if (t) t.value = money(num(l.packs) * num(l.cost)); keep();
    });
    purTot();
  }
};
function purTot() {
  const el = $('pTot'); if (!el || !PUR) return; const sub = PUR.lines.reduce((a, l) => a + num(l.packs) * num(l.cost), 0), tot = sub - num(PUR.disc);
  el.innerHTML = `<div><span>${T('Subtotal')}</span><span>${money(sub)}</span></div><div class="gt"><span>${T('Total')}</span><span>${money(tot)}</span></div><div><span>${T('Balance')}</span><span>${money(tot - num(PUR.paid))}</span></div>`;
}

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-go],[data-med],[data-sale],[data-cust],[data-sup],[data-pur],[data-alert],[data-q]'); if (!t) return;
  const d = t.dataset;
  if (d.q !== undefined) { const l = CART[+d.q]; l.qty = Math.max(0, num(l.qty) + num(d.d)); if (!l.qty) CART.splice(+d.q, 1); saveCart(); render(); return; }
  if (d.go) return go(d.go);
  if (d.alert) { ATAB = d.alert; return go('alerts'); }
  if (d.act) return ACT[d.act] && ACT[d.act](d.id, t);
  if (d.med) { if (PAGE === 'sale') { addToCart(d.med); return; } return go('med', d.med); }
  if (d.sale) return showBill(db.sale[d.sale]);
  if (d.cust) return go('customer', d.cust);
  if (d.sup) return go('supplier', d.sup);
  if (d.pur) return go('purchaseView', d.pur);
});
function addToCart(medId) {
  const m = db.medicine[medId]; if (!m) return;
  const g = goodUnits(medId); if (g <= 0) toast((stock().med[medId] || {}).expired > 0 ? 'Only expired stock left!' : 'Out of stock');
  const ex = CART.find(l => l.medId === medId && l.mode !== 'unit');
  if (ex) ex.qty = num(ex.qty) + 1; else CART.push({ id: uid(), medId, name: m.name, mode: 'pack', qty: 1, rate: num(m.price) });
  saveCart(); QRY = ''; render(); const q = $('sq'); if (q) q.focus();
}
const ACT = {
  clearCart() { if (!confirm(T('Are you sure?'))) return; CART = []; CRX = null; saveCrx(); saveCart(); render(); },
  rxList() { rxList(); },
  checkout() { checkout(); },
  newMed() { medForm(null); },
  editMed(id) { medForm(db.medicine[id]); },
  addStock(id) { stockForm(id); },
  sellMed(id) { PAGE = 'sale'; addToCart(id); },
  adjust(id) { adjustForm(id); },
  newSup() { supForm(null); }, editSup(id) { supForm(db.supplier[id]); },
  newCust() { custForm(null); }, editCust(id) { custForm(db.customer[id]); },
  paySup(id) { payForm('sup', id); }, recvCust(id) { payForm('cust', id); },
  purAdd() { pickMed(id => { const m = db.medicine[id]; PUR.lines.push({ medId: id, no: '', exp: '', packs: 1, free: 0, cost: num(m.cost), price: num(m.price) }); lsS(LS + 'pur_' + HUB.bid, PUR); render(); }); },
  purDel(_, t) { PUR.lines.splice(+t.dataset.i, 1); lsS(LS + 'pur_' + HUB.bid, PUR); render(); },
  purClear() { if (!confirm(T('Are you sure?'))) return; PUR = null; localStorage.removeItem(LS + 'pur_' + HUB.bid); render(); },
  purSave() { savePurchase(); },
  purRemove(id) {
    const p = db.purchase[id]; if (!p) return; const bs = list('batch').filter(b => b.purId === id);
    if (bs.some(b => batchLeft(b.id) !== num(b.units))) return toast('Stock already sold from this purchase');
    if (!confirm(T('Are you sure?'))) return; bs.forEach(b => del('batch', b.id)); del('purchase', id); toast('Deleted'); go('purchases');
  },
  saveSet() {
    const s = S(); s.name = gv('stName'); s.phone = gv('stPhone'); s.address = gv('stAddr'); s.license = gv('stLic'); s.footer = gv('stFoot'); s.paper = gv('stPaper') || '80'; s.expDays = Math.max(1, num(gv('stExp')) || 90);
    putSetting(); toast('Saved'); render();
  }
};

/* ---------- Forms ---------- */
function medForm(m) {
  const isNew = !m; m = m || { form: 'Tablet', pack: 10 };
  const f = formOf(m);
  openSheet(isNew ? 'New medicine' : 'Edit', `${fld('fName', 'Name', m.name, 'text', 'Panadol 500mg')}${fld('fGen', 'Formula / generic', m.generic, 'text', 'Paracetamol')}
    <div class="two">${fld('fCo', 'Company', m.company)}${sel('fForm', 'Form', Object.keys(FORMS).map(k => [k, k]), m.form || 'Tablet')}</div>
    <div class="three">${fld('fPack', 'Units in one pack', pk(m), 'number')}${fld('fPN', 'Pack name', m.packName || f[1])}${fld('fUN', 'Unit name', m.unitName || f[2])}</div>
    <div class="two">${fld('fPrice', 'Sale price (per pack)', m.price, 'number')}${fld('fCost', 'Cost price (per pack)', m.cost, 'number')}</div>
    <div class="three">${fld('fMin', 'Low stock alert (packs)', m.min ?? 5, 'number')}${fld('fRack', 'Rack / shelf', m.rack)}${fld('fBar', 'Barcode', m.barcode)}</div>
    ${isNew ? `<div class="sub">${T('Opening stock')}</div><div class="three">${fld('fBNo', 'Batch no', '')}${fld('fExp', 'Expiry (month)', '', 'month')}${fld('fQty', 'Packs', '', 'number')}</div>` : ''}
    <div class="btns"><button class="btn full" id="fSave">✅ ${T('Save')}</button>${!isNew && !list('batch').some(b => b.medId === m.id) ? `<button class="btn red" id="fDel">🗑️</button>` : ''}</div>`);
  $('fForm').onchange = () => { const x = FORMS[$('fForm').value] || FORMS.Other; $('fPN').value = x[1]; $('fUN').value = x[2]; $('fPack').value = x[3]; };
  $('fSave').onclick = () => {
    const name = gv('fName'), price = num(gv('fPrice')); if (!name || !price) return toast('Fill required fields');
    const o = Object.assign({}, isNew ? {} : m, { name, generic: gv('fGen'), company: gv('fCo'), form: gv('fForm'), pack: Math.max(1, Math.round(num(gv('fPack')) || 1)), packName: gv('fPN'), unitName: gv('fUN'), price, cost: num(gv('fCost')), min: num(gv('fMin')), rack: gv('fRack'), barcode: gv('fBar') });
    put('medicine', o);
    if (isNew && num(gv('fQty')) > 0) put('batch', { medId: o.id, no: gv('fBNo'), exp: gv('fExp'), units: Math.round(num(gv('fQty')) * pk(o)), cost: o.cost, price: o.price, date: dayKey(), purId: '', supId: '' });
    closeSheet(); toast('Saved');
    if (PAGE === 'sale') { addToCart(o.id); } else if (PAGE === 'purchase') render(); else go('med', o.id);
  };
  const dl = $('fDel'); if (dl) dl.onclick = () => { if (!confirm(T('Are you sure?'))) return; del('medicine', m.id); closeSheet(); go('medicines'); };
}
function stockForm(medId) {
  const m = db.medicine[medId];
  openSheet('Add stock', `<p class="hint">${esc(m.name)}</p><div class="two">${fld('aNo', 'Batch no', '')}${fld('aExp', 'Expiry (month)', '', 'month')}</div>
    <div class="three">${fld('aQty', 'Packs', '', 'number')}${fld('aCost', 'Cost price (per pack)', m.cost, 'number')}${fld('aPrice', 'Sale price (per pack)', m.price, 'number')}</div>
    <p class="hint">📦 ${T('New purchase')} (supplier) → ${T('Purchases')}</p>
    <div class="btns"><button class="btn full" id="aSave">✅ ${T('Save')}</button></div>`);
  $('aSave').onclick = () => {
    const q = num(gv('aQty')); if (q <= 0) return toast('Fill required fields');
    const cost = num(gv('aCost')), price = num(gv('aPrice'));
    put('batch', { medId, no: gv('aNo'), exp: gv('aExp'), units: Math.round(q * pk(m)), cost, price, date: dayKey(), purId: '', supId: '' });
    if (cost) m.cost = cost; if (price) m.price = price; put('medicine', m);
    closeSheet(); toast('Saved'); render();
  };
}
function adjustForm(batchId) {
  const b = db.batch[batchId], m = db.medicine[b.medId], L = batchLeft(batchId), exp = isExpired(b.exp);
  openSheet(exp ? 'Remove from stock' : 'Stock adjust', `<p class="hint">${esc(m.name)} · Batch ${esc(b.no || '-')} · Exp ${esc(niceExp(b.exp))}<br>${T('Left')}: <b>${esc(fmtStock(L, m))}</b> (${L} ${esc(unitName(m))})</p>
    ${fld('jU', 'Units to remove', L, 'number')}${sel('jR', 'Reason', [['Expired', 'Expired'], ['Returned to supplier', 'Returned to supplier'], ['Damaged / broken', 'Damaged / broken'], ['Count correction', 'Count correction']], exp ? 'Expired' : 'Count correction')}
    <p class="hint">${T('Count correction')}: − = ${T('Remove from stock')}, (-5 = +5)</p>
    <div class="btns"><button class="btn full red" id="jSave">✅ ${T('Save')}</button></div>`);
  $('jSave').onclick = () => {
    const u = Math.round(num(gv('jU'))); if (!u) return toast('Fill required fields');
    put('adjust', { batchId, medId: b.medId, units: -u, reason: gv('jR'), date: dayKey() });
    closeSheet(); toast('Saved'); render();
  };
}
function supForm(s) {
  const isNew = !s; s = s || {};
  openSheet(isNew ? 'Add supplier' : 'Edit', `${fld('uName', 'Name', s.name)}${fld('uCo', 'Company', s.company)}${fld('uPh', 'Phone', s.phone, 'tel')}${fld('uAd', 'Address', s.address)}<div class="btns"><button class="btn full" id="uSave">✅ ${T('Save')}</button></div>`);
  $('uSave').onclick = () => {
    const name = gv('uName'); if (!name) return toast('Fill required fields');
    const o = put('supplier', Object.assign({}, s, { name, company: gv('uCo'), phone: gv('uPh'), address: gv('uAd') })); closeSheet(); toast('Saved');
    if (PAGE === 'purchase') { PUR.supId = o.id; lsS(LS + 'pur_' + HUB.bid, PUR); } render();
  };
}
function custForm(c) {
  const isNew = !c; c = c || {};
  openSheet(isNew ? 'Add customer' : 'Edit', `${fld('kName', 'Name', c.name)}${fld('kPh', 'Phone', c.phone, 'tel')}${fld('kAd', 'Address', c.address)}<div class="btns"><button class="btn full" id="kSave">✅ ${T('Save')}</button></div>`);
  $('kSave').onclick = () => {
    const name = gv('kName'), phone = gv('kPh'); if (!name && !phone) return toast('Fill required fields');
    const o = put('customer', Object.assign({}, c, { name, phone, address: gv('kAd') })); closeSheet(); toast('Saved'); go('customer', o.id);
  };
}
function payForm(party, id) {
  const o = party === 'sup' ? db.supplier[id] : db.customer[id], bal = party === 'sup' ? supBal(id).bal : custBal(id).bal;
  openSheet(party === 'sup' ? 'Pay supplier' : 'Receive udhaar', `<p class="hint">${esc(o.name || o.phone)} · ${T('Balance')}: <b>${money(bal)}</b></p>
    ${fld('yAmt', 'Amount', bal > 0 ? Math.round(bal) : '', 'number')}${seg('yM', PAYS.filter(p => p !== 'Udhaar').map(p => [p, p]), 'Cash')}${fld('yNote', 'Note', '')}
    <div class="btns"><button class="btn full" id="ySave">✅ ${T('Save')}</button></div>`);
  wireSeg($('shBody'));
  $('ySave').onclick = () => {
    const a = num(gv('yAmt')); if (a <= 0) return toast('Fill required fields');
    put('payment', { party, pid: id, amount: a, method: segVal('yM') || 'Cash', note: gv('yNote'), date: dayKey() }); closeSheet(); toast('Saved'); render();
  };
}
function pickMed(cb) {
  openSheet('Add medicine', `<input class="search" id="pkq" placeholder="🔍 ${esc(T('Search medicine, formula or barcode'))}" autocomplete="off"><div id="pkr"></div><button class="btn sm" id="pkNew">＋ ${T('New medicine')}</button>`);
  const q = $('pkq'), r = $('pkr');
  const show = () => { const ms = q.value.trim() ? findMeds(q.value) : meds().slice(0, 40); r.innerHTML = ms.map(m => `<div class="med" data-pk="${m.id}"><div class="ic">${medEmoji(m)}</div><div class="l"><b>${esc(m.name)}</b><small>${esc([m.generic, m.company].filter(Boolean).join(' · '))}</small></div><div class="r"><small>${esc(fmtStock(goodUnits(m.id), m))}</small></div></div>`).join(''); };
  q.oninput = show; show(); setTimeout(() => q.focus(), 50);
  r.onclick = e => { const t = e.target.closest('[data-pk]'); if (t) { closeSheet(); cb(t.dataset.pk); } };
  $('pkNew').onclick = () => medForm(null);
}
function savePurchase() {
  if (!PUR.lines.length) return toast('Fill required fields');
  if (!PUR.supId) return toast(T('Supplier') + '?');
  const p = PUR, no = nextNo('purchase');
  const sub = p.lines.reduce((a, l) => a + num(l.packs) * num(l.cost), 0);
  p.lines.forEach(l => {
    const m = db.medicine[l.medId]; if (!m) return; const units = Math.round((num(l.packs) + num(l.free)) * pk(m)); if (units <= 0) return;
    const b = put('batch', { medId: l.medId, no: l.no, exp: l.exp, units, cost: num(l.cost), price: num(l.price) || num(m.price), date: p.date, purId: p.id, supId: p.supId }); l.batchId = b.id; l.name = m.name;
    if (num(l.cost)) m.cost = num(l.cost); if (num(l.price)) m.price = num(l.price); put('medicine', m);
  });
  put('purchase', { id: p.id, no, supId: p.supId, inv: p.inv, date: p.date, lines: p.lines, disc: num(p.disc), total: Math.round(sub - num(p.disc)), paid: num(p.paid), method: p.method });
  PUR = null; localStorage.removeItem(LS + 'pur_' + HUB.bid); toast('Purchase saved, stock added'); go('purchases');
}

/* ---------- Checkout + bill ---------- */
function checkout() {
  if (!CART.length) return toast('Cart is empty');
  const sub = cartTotals().sub;
  openSheet('Pay', `<div class="tot"><div class="gt"><span>${T('Subtotal')}</span><span>${money(sub)}</span></div></div>
    <div class="two">${fld('cPh', 'Customer phone', CRX ? CRX.phone : '', 'tel')}${fld('cName', 'Customer name', CRX ? CRX.name : '')}</div>${fld('cDoc', 'Doctor (optional)', CRX ? CRX.doctor.replace(/^dr\.?\s*/i, '') : '')}
    <div class="sub">${T('Discount')}</div><div class="two"><div>${seg('cDT', [['rs', 'Rs'], ['%', '%']], 'rs')}</div>${fld('cDV', 'Discount', '', 'number')}</div>
    <div class="sub">${T('Payment method')}</div>${seg('cPay', PAYS.map(p => [p, p]), 'Cash')}
    ${fld('cRecv', 'Cash received', '', 'number')}
    <div class="tot" id="cTot"></div>
    <div class="btns"><button class="btn full" id="cGo">✅ ${T('Save')} & ${T('Print')}</button></div>`);
  const upd = () => {
    const dt = segVal('cDT'), dv = num(gv('cDV')), disc = dt === '%' ? Math.round(sub * Math.min(100, dv) / 100) : Math.min(sub, dv), tot = Math.round(sub - disc), rc = num(gv('cRecv'));
    $('cTot').innerHTML = `${disc ? `<div><span>${T('Discount')}</span><span>-${money(disc)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(tot)}</span></div>${rc > tot ? `<div><span>${T('Change')}</span><span>${money(rc - tot)}</span></div>` : ''}`;
    return { disc, tot };
  };
  wireSeg($('shBody'), upd); ['cDV', 'cRecv'].forEach(id => $(id).oninput = upd); upd();
  $('cPh').oninput = () => { const c = custByPhone(gv('cPh')); if (c && !gv('cName')) $('cName').value = c.name || ''; };
  $('cGo').onclick = () => {
    const { disc, tot } = upd(), method = segVal('cPay') || 'Cash', phone = gv('cPh'), name = gv('cName');
    if (method === 'Udhaar' && normPh(phone).length < 7) return toast('Phone is needed for Udhaar');
    let custId = '';
    if (normPh(phone).length >= 7) { let c = custByPhone(phone); if (!c) c = put('customer', { name, phone, address: '' }); else if (name && c.name !== name) { c.name = name; put('customer', c); } custId = c.id; }
    const lines = CART.map(l => { const m = db.medicine[l.medId] || {}; return { id: l.id, medId: l.medId, name: l.name, mode: l.mode, qty: num(l.qty), rate: num(l.rate), units: Math.round(num(l.qty) * (l.mode === 'unit' ? 1 : pk(m))), uname: l.mode === 'unit' ? unitName(m) : packName(m) }; });
    const al = allocate(lines);
    const s = put('sale', { no: nextNo('sale'), date: dayKey(), created: Date.now(), lines, sub, discType: segVal('cDT'), discVal: num(gv('cDV')), discAmt: disc, total: tot, pay: { method, recv: num(gv('cRecv')) }, custId, name, phone, doctor: gv('cDoc'), status: 'paid' });
    CART = []; saveCart(); rxDone(s.no); closeSheet();
    if (al.shortAny) toast(al.onlyExp ? 'Only expired stock left!' : 'Stock is short, bill saved anyway'); else toast('Bill saved');
    showBill(s, true); setTimeout(() => printNow(billHtml(s)), 300);
  };
}
const W = () => S().paper === '58' ? 'w58' : 'w80';
function billHtml(s) { return QshBill(LG(), billHtmlEn(s)); }
function billHtmlEn(s) {
  const st = S();
  return `<div class="rc ${W()}"><div class="c"><h3>${esc(st.name || 'Medical Store')}</h3>${st.address ? esc(st.address) + '<br>' : ''}${st.phone ? '📞 ' + esc(st.phone) + '<br>' : ''}${st.license ? 'DL# ' + esc(st.license) : ''}</div><hr>
  <table><tr><td>Bill #${esc(s.no)}</td><td class="n">${niceDay(s.date)} ${niceTime(s.created)}</td></tr>${s.name || s.phone ? `<tr><td colspan="2">${esc(s.name || '')} ${esc(s.phone || '')}</td></tr>` : ''}${s.doctor ? `<tr><td colspan="2">Dr. ${esc(s.doctor)}</td></tr>` : ''}</table>${s.status === 'void' ? '<div class="void">DELETED</div>' : ''}<hr>
  <table>${(s.lines || []).map(l => { const t = (l.take || []).find(x => x.b) || {}; return `<tr><td>${esc(l.name)}<br>&nbsp;${num(l.qty)} ${esc(l.uname || '')} × ${r2(l.rate)}${t.exp ? `<br>&nbsp;<small>B:${esc(t.no || '-')} Exp:${esc(niceExp(t.exp))}</small>` : ''}</td><td class="n">${money(num(l.qty) * num(l.rate))}</td></tr>`; }).join('')}</table><hr>
  <table><tr><td>Subtotal</td><td class="n">${money(s.sub)}</td></tr>${num(s.discAmt) ? `<tr><td>Discount</td><td class="n">-${money(s.discAmt)}</td></tr>` : ''}
  <tr class="big"><td>TOTAL</td><td class="n">${money(s.total)}</td></tr>
  ${s.pay ? `<tr><td>Paid by</td><td class="n">${esc(s.pay.method)}</td></tr>${s.pay.recv > s.total ? `<tr><td>Cash</td><td class="n">${money(s.pay.recv)}</td></tr><tr><td>Change</td><td class="n">${money(s.pay.recv - s.total)}</td></tr>` : ''}` : ''}</table><hr>
  <div class="c">${esc(st.footer || '')}<br><small>Qureshi Software Hub · 0315-1088246</small></div></div>`;
}
function billText(s) { return QshBill(LG(), billTextEn(s)); }
function billTextEn(s) {
  const st = S();
  return `*${st.name || 'Medical Store'}*\nBill #${s.no} · ${niceDay(s.date)}\n\n` + (s.lines || []).map(l => `${l.name}: ${num(l.qty)} ${l.uname || ''} × ${r2(l.rate)} = ${money(num(l.qty) * num(l.rate))}`).join('\n') +
    `\n\n${num(s.discAmt) ? 'Discount: -' + money(s.discAmt) + '\n' : ''}*Total: ${money(s.total)}*\nPaid by: ${s.pay ? s.pay.method : ''}\n\n${st.footer || ''}`;
}
function printNow(html) {
  const mm = S().paper === '58' ? '58mm' : '80mm';
  $('printArea').innerHTML = `<style>@page{size:${mm} auto;margin:0}</style>` + html;
  setTimeout(() => { try { window.print(); } catch (e) { } }, 60);
}
let BILL = null;
function showBill(s, fresh) {
  if (!s) return; BILL = s; const acts = [];
  if (s.status !== 'void' && isOwner()) acts.push(`<button class="btn red" data-bact="void">🗑️ ${T('Delete bill')}</button>`);
  if (fresh) acts.push(`<button class="btn gold" data-bact="new">＋ ${T('New bill')}</button>`);
  if (s.status === 'void') acts.unshift(`<div class="card" style="width:100%">🗑️ <b>${esc(s.voidBy || '')}</b> · ${niceDay(dayKey(new Date(s.voidAt)))} ${niceTime(s.voidAt)}<br>${T('Reason for delete')}: ${esc(s.voidReason || '')}</div>`);
  $('billPage').innerHTML = billHtml(s) + (acts.length ? `<div class="btns" style="max-width:80mm;margin:0 auto 30px">${acts.join('')}</div>` : '');
  $('billWrap').classList.add('show');
  $('billPage').querySelectorAll('[data-bact]').forEach(b => b.onclick = () => { if (b.dataset.bact === 'void') voidSale(s); else { $('billWrap').classList.remove('show'); go('sale'); } });
}
function voidSale(s) {
  const r = prompt(T('Reason for delete')); if (r === null) return; if (!r.trim()) return toast('Fill required fields');
  s.status = 'void'; s.voidReason = r.trim(); s.voidBy = HUB.user || 'Owner'; s.voidAt = Date.now(); put('sale', s); toast('Deleted'); showBill(s);
}
$('billBack').onclick = () => { $('billWrap').classList.remove('show'); render(); };
$('billPrint').onclick = () => BILL && printNow(billHtml(BILL));
$('billWa').onclick = () => BILL && window.open('https://wa.me/' + (BILL.phone ? waNum(BILL.phone) : '') + '?text=' + encodeURIComponent(billText(BILL)), '_blank');

/* ---------- Menu / drawer / zaban ---------- */
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir app ka Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
const PARENT = { med: 'medicines', purchase: 'purchases', purchaseView: 'purchases', supplier: 'suppliers', customer: 'customers', deleted: 'sales' };
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PARENT[PAGE]) { go(PARENT[PAGE]); return armBack(); }
  if (PAGE !== 'home') { go('home'); return armBack(); }
  armBack();
});

/* ---------- Demo: Al-Shifa Medical Store (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 7; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Al-Shifa Medical Store', phone: '0300-1234567', address: 'Hospital Road, Faisalabad', license: 'DL-01-234-2026', footer: 'Get well soon. Shukriya!', expDays: 90 });
  const sup = [['s1', 'Ali Medicine Distributors', 'GSK, Abbott'], ['s2', 'Shaheen Pharma Traders', 'Getz, Searle'], ['s3', 'Madina Medical Agency', 'Sami, Hilton'], ['s4', 'Punjab Surgical House', 'Surgical']];
  sup.forEach(([id, name, company]) => put('supplier', { id, name, company, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad' }));
  // [naam, formula, company, qism, packet mein, qeemat (packet), khareed, min]
  const M = [
    ['Panadol 500mg', 'Paracetamol', 'GSK', 'Tablet', 10, 30, 24, 20], ['Panadol Extra', 'Paracetamol + Caffeine', 'GSK', 'Tablet', 10, 45, 36, 15], ['Calpol Syrup 120ml', 'Paracetamol', 'GSK', 'Syrup', 1, 120, 96, 10],
    ['Brufen 400mg', 'Ibuprofen', 'Abbott', 'Tablet', 10, 55, 44, 10], ['Ponstan 250mg', 'Mefenamic Acid', 'Pfizer', 'Capsule', 10, 70, 56, 8], ['Disprin', 'Aspirin', 'Reckitt', 'Tablet', 10, 25, 20, 10],
    ['Augmentin 625mg', 'Amoxicillin + Clavulanic Acid', 'GSK', 'Tablet', 6, 390, 320, 6], ['Amoxil 500mg', 'Amoxicillin', 'GSK', 'Capsule', 10, 160, 128, 5], ['Velosef 500mg', 'Cephradine', 'GSK', 'Capsule', 12, 420, 345, 4],
    ['Flagyl 400mg', 'Metronidazole', 'Sanofi', 'Tablet', 10, 45, 36, 10], ['Ciproxin 500mg', 'Ciprofloxacin', 'Bayer', 'Tablet', 10, 380, 310, 4], ['Azomax 500mg', 'Azithromycin', 'Novartis', 'Tablet', 6, 480, 395, 4],
    ['Risek 20mg', 'Omeprazole', 'Getz', 'Capsule', 14, 330, 270, 8], ['Nexum 40mg', 'Esomeprazole', 'Getz', 'Tablet', 14, 420, 345, 5], ['Motilium 10mg', 'Domperidone', 'Janssen', 'Tablet', 10, 85, 68, 6],
    ['Gravinate', 'Dimenhydrinate', 'Searle', 'Tablet', 10, 40, 32, 8], ['Imodium', 'Loperamide', 'Janssen', 'Capsule', 6, 95, 76, 5], ['ORS Sachet', 'Oral Rehydration Salts', 'Searle', 'Sachet', 20, 400, 320, 3],
    ['Softin 10mg', 'Loratadine', 'Hilton', 'Tablet', 10, 110, 88, 6], ['Rigix 10mg', 'Cetirizine', 'Sami', 'Tablet', 10, 75, 60, 6], ['Arinac', 'Ibuprofen + Pseudoephedrine', 'Abbott', 'Tablet', 10, 95, 76, 8],
    ['Hydryllin Syrup', 'Aminophylline + Diphenhydramine', 'Searle', 'Syrup', 1, 110, 88, 8], ['Ventolin Inhaler', 'Salbutamol', 'GSK', 'Inhaler', 1, 520, 430, 3], ['Montiget 10mg', 'Montelukast', 'Getz', 'Tablet', 14, 560, 460, 3],
    ['Glucophage 500mg', 'Metformin', 'Merck', 'Tablet', 10, 75, 60, 10], ['Getryl 2mg', 'Glimepiride', 'Getz', 'Tablet', 10, 140, 112, 6], ['Concor 5mg', 'Bisoprolol', 'Merck', 'Tablet', 10, 210, 170, 5],
    ['Norvasc 5mg', 'Amlodipine', 'Pfizer', 'Tablet', 10, 230, 185, 5], ['Lipiget 10mg', 'Atorvastatin', 'Getz', 'Tablet', 10, 260, 210, 5], ['Loprin 75mg', 'Aspirin', 'Highnoon', 'Tablet', 14, 60, 48, 8],
    ['Surbex Z', 'Multivitamin + Zinc', 'Abbott', 'Tablet', 30, 520, 425, 3], ['CaC 1000 Plus', 'Calcium + Vitamin C', 'Bayer', 'Tablet', 10, 330, 270, 4], ['Neurobion', 'Vitamin B1 B6 B12', 'Merck', 'Tablet', 10, 120, 96, 6],
    ['Fefol', 'Iron + Folic Acid', 'GSK', 'Capsule', 10, 95, 76, 5], ['Polyfax Ointment', 'Polymyxin B + Bacitracin', 'GSK', 'Cream', 1, 190, 155, 4], ['Betnovate-N Cream', 'Betamethasone + Neomycin', 'GSK', 'Cream', 1, 160, 130, 4],
    ['Otrivin Nasal Drops', 'Xylometazoline', 'Novartis', 'Drops', 1, 140, 115, 4], ['Tobradex Eye Drops', 'Tobramycin + Dexamethasone', 'Novartis', 'Drops', 1, 390, 320, 3], ['Dexa Injection', 'Dexamethasone', 'Searle', 'Injection', 1, 35, 26, 10],
    ['Ceftriaxone 1g Inj', 'Ceftriaxone', 'Sami', 'Injection', 1, 380, 300, 5], ['Disposable Syringe 3cc', '', 'BD', 'Surgical', 1, 25, 15, 50], ['Cotton Bandage', '', 'Local', 'Surgical', 1, 40, 25, 20],
    ['Sterile Gauze', '', 'Local', 'Surgical', 1, 30, 18, 20], ['Digital Thermometer', '', 'Omron', 'Surgical', 1, 650, 480, 2]
  ];
  const now = new Date(), ym = k => monKey(new Date(now.getFullYear(), now.getMonth() + k, 1));
  M.forEach((a, i) => {
    const f = FORMS[a[3]];
    put('medicine', { id: 'm' + i, name: a[0], generic: a[1], company: a[2], form: a[3], pack: a[4], packName: f[1], unitName: f[2], price: a[5], cost: a[6], min: a[7], rack: 'R' + (1 + rnd(6)) + '-' + (1 + rnd(4)), barcode: a[3] === 'Surgical' ? '' : String(8964000000000 + i * 1371) });
  });
  // Khareed 40 din pehle aur 15 din pehle (batches, kuch expire / jaldi expire)
  let pno = 1000;
  [[40, 's1'], [38, 's2'], [36, 's3'], [35, 's4'], [15, 's1'], [12, 's2']].forEach(([back, supId], k) => {
    const d = dayKey(new Date(Date.now() - back * 864e5)), pid = 'pu' + k, lines = [];
    M.forEach((a, i) => {
      const s4 = a[3] === 'Surgical'; if ((supId === 's4') !== s4) return; if (k >= 4 && !rnd(4)) return; if (k < 4 && !s4 && rnd(5) === 0) return;
      const m = db.medicine['m' + i], packs = s4 ? 90 + rnd(80) : (pk(m) > 1 ? 22 : 30) + rnd(30);
      let exp = ym(8 + rnd(24)); if (i % 11 === 3 && k < 4) exp = ym(-1); else if (i % 7 === 2 && k < 4) exp = ym(1 + rnd(2));
      const bid = 'b' + k + '_' + i, no = String.fromCharCode(65 + rnd(26)) + (100 + rnd(900));
      put('batch', { id: bid, medId: m.id, no, exp, units: packs * pk(m), cost: a[6], price: a[5], date: d, purId: pid, supId });
      lines.push({ medId: m.id, name: m.name, no, exp, packs, free: 0, cost: a[6], price: a[5], batchId: bid });
    });
    const tot = lines.reduce((x, l) => x + l.packs * l.cost, 0), paid = Math.round(tot * (k < 4 ? 0.8 : 0.4) / 1000) * 1000;
    put('purchase', { id: pid, no: ++pno, supId, inv: 'INV-' + (5000 + rnd(4000)), date: d, lines, disc: 0, total: tot, paid, method: 'Cash' });
  });
  put('payment', { id: 'sp1', party: 'sup', pid: 's1', amount: 15000, method: 'Cash', date: dayKey(new Date(Date.now() - 20 * 864e5)), note: '' });
  const cn = ['Ahmed Raza', 'Bilal Hussain', 'Usman Tariq', 'Hamza Ali', 'Saad Qureshi', 'Fahad Iqbal', 'Ali Haider', 'Zain Abbas', 'Kashif Mehmood', 'Imran Shah'];
  const cs = cn.map((n, i) => put('customer', { id: 'c' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad' }));
  const docs = ['', '', '', 'Dr. Asif', 'Dr. Sana', 'Dr. Kamran'], staff = ['Owner', 'Salesman Adeel', 'Salesman Nadeem'];
  let no = 1000;
  for (let back = 30; back >= 0; back--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), dk = dayKey(day), cnt = back ? 14 + rnd(14) : 11;
    for (let k = 0; k < cnt; k++) {
      let t = new Date(day.getTime() + (9 + rnd(13)) * 36e5 + rnd(60) * 6e4); if (!back) t = new Date(Math.max(day.getTime() + 6e4, now.getTime() - (10 + rnd(480)) * 6e4));
      const lines = [], n = 1 + rnd(4);
      for (let j = 0; j < n; j++) {
        const i = rnd(M.length), m = db.medicine['m' + i]; if (lines.some(l => l.medId === m.id)) continue;
        const loose = pk(m) > 1 && rnd(3) === 0, qty = loose ? 2 + rnd(6) : 1 + (rnd(4) ? 0 : 1);
        lines.push({ id: uid(), medId: m.id, name: m.name, mode: loose ? 'unit' : 'pack', qty, rate: loose ? unitRate(m) : num(m.price), units: qty * (loose ? 1 : pk(m)), uname: loose ? unitName(m) : packName(m) });
      }
      // purani tareekh par sirf us waqt maujood batches se
      VER++; const al = Object.assign({}, stock().left); lines.forEach(l => { const m = db.medicine[l.medId]; let need = l.units; l.take = []; medBatches(l.medId).filter(b => b.date <= dk && al[b.id] > 0 && !(b.exp && b.exp < dk.slice(0, 7))).forEach(b => { if (need <= 0) return; const u = Math.min(need, al[b.id]); al[b.id] -= u; need -= u; l.take.push({ b: b.id, u, c: r2(num(b.cost) / pk(m)), no: b.no, exp: b.exp }); }); if (need > 0) l.take.push({ b: '', u: need, c: r2(num(m.cost) / pk(m)) }); });
      const sub = r2(lines.reduce((a, l) => a + l.qty * l.rate, 0)), disc = rnd(8) ? 0 : Math.round(sub * 0.05), c = !rnd(4) ? cs[rnd(cs.length)] : null;
      const method = c && !rnd(4) ? 'Udhaar' : ['Cash', 'Cash', 'Cash', 'Cash', 'JazzCash', 'EasyPaisa', 'Card'][rnd(7)];
      const s = { id: 'x' + (no + 1), no: ++no, date: dk, created: t.getTime(), lines, sub, discType: 'rs', discVal: disc, discAmt: disc, total: Math.round(sub - disc), pay: { method, recv: 0 }, custId: c ? c.id : '', name: c ? c.name : '', phone: c ? c.phone : '', doctor: docs[rnd(docs.length)], status: 'paid', by: staff[rnd(3)] };
      if (!rnd(60)) Object.assign(s, { status: 'void', voidReason: 'Wrong entry', voidBy: 'Owner', voidAt: t.getTime() + 3e5 });
      put('sale', s);
    }
  }
  cs.slice(0, 4).forEach((c, i) => { const b = custBal(c.id).due; if (b) put('payment', { id: 'cp' + i, party: 'cust', pid: c.id, amount: Math.round(b * 0.5 / 50) * 50, method: 'Cash', date: dayKey(new Date(Date.now() - (2 + i) * 864e5)) }); });
  // namoona: kuch dawaen kam stock, do khatam
  VER++; [4, 12, 20, 28, 33].forEach(i => { const m = db.medicine['m' + i]; m.min = Math.ceil(goodUnits(m.id) / pk(m)) + 3; });
  [9, 25].forEach(i => medBatches('m' + i).forEach(b => { const L = batchLeft(b.id); if (L > 0 && !isExpired(b.exp)) put('adjust', { id: 'aj' + b.id, batchId: b.id, medId: 'm' + i, units: -L, reason: 'Count correction', date: dayKey() }); }));
  db.sync.dirty = {}; SEEDING = false; VER++; lsS(KEY, db);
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
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('ph',ctx,[LS+'cart_'+HUB.bid,LS+'pur_'+HUB.bid,LS+'rx_'+HUB.bid])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  CART = lsJ(LS + 'cart_' + HUB.bid, []) || [];
  CRX = CART.length ? lsJ(LS + 'rx_' + HUB.bid, null) : null;
  CLINIC = !!(ctx.modules || []).find(x => x.code === 'cl' && x.status === 'active');
  if (CLINIC) { loadRx(); setInterval(loadRx, 60000); }
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
if (!window.PH_TEST) hubBoot();
