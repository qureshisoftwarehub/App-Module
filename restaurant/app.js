/* Restaurant Management System (Qureshi Software Hub module, hub code rs, table restaurant_records). 13 Dec 2026.
   Part 1: menu (categories, photo, sizes, add-ons, deals), order (Dine-In / Take Away / Delivery), tables (free/busy,
   transfer, merge, split bill), bill (discount, service charge, GST ON/OFF, payment Cash/JazzCash/EasyPaisa/Card/Udhaar),
   KOT + bill print (thermal 58/80mm), WhatsApp (bill picture with logo), sales history + deleted sales, customers + udhaar.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'rs', TBL = 'restaurant_records', LS = 'qsh_restaurant_';
const KINDS = ['category', 'item', 'deal', 'rtable', 'customer', 'order', 'payment'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const money = n => 'Rs ' + Math.round(num(n)).toLocaleString('en-PK');
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const niceDay = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + MONTHS[+m - 1] + ' ' + y; };
const niceTime = t => { if (!t) return ''; const d = new Date(t); let h = d.getHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ' ' + ap; };
const PAYS = ['Cash', 'JazzCash', 'EasyPaisa', 'Card', 'Udhaar'];
const TYPES = { dine: 'Dine-In', take: 'Take Away', del: 'Delivery' };

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  'Dashboard': 'Dashboard', 'Tables': 'Tables', 'New Order': 'Naya Order', 'Sales': 'Sales', 'Menu': 'Menu', 'Running Orders': 'Chalte Orders',
  'Sales History': 'Sales History', 'Deleted Sales': 'Mitayi gayi Sales', 'Customers & Udhaar': 'Customers aur Udhaar', 'Settings': 'Settings',
  'Language': 'Zaban', 'Logout': 'Logout', 'Back': 'Wapas', 'Print': 'Print', "Today's Sale": 'Aaj ki Sale', 'Orders': 'Orders',
  'Running': 'Chal rahe', 'Udhaar due': 'Udhaar baqi', 'Average bill': 'Ausat bill', 'Top Selling': 'Sab se zyada bikne wale',
  'By payment': 'Payment ke hisaab se', 'Free': 'Khali', 'Busy': 'Masroof', 'Bill due': 'Bill baqi', 'Bill': 'Bill', 'Choose table': 'Table chunein',
  'Take Away': 'Take Away', 'Delivery': 'Delivery', 'Dine-In': 'Dine-In', 'Deals': 'Deals', 'All': 'Sab', 'Search': 'Talash karein',
  'items': 'cheezein', 'Save': 'Save karein', 'Delete': 'Mitayein', 'Cancel': 'Wapas', 'Add': 'Add karein', 'Add to order': 'Order mein daalein',
  'Size': 'Size', 'Add-ons': 'Add-ons (izafi)', 'Note for kitchen': 'Kitchen ke liye note', 'Send KOT': 'KOT bhejein', 'Bill & Pay': 'Bill aur Payment',
  'Save order': 'Order save karein', 'Customer phone': 'Customer ka phone', 'Customer name': 'Customer ka naam', 'Address': 'Pata',
  'Subtotal': 'Kul', 'Discount': 'Discount', 'Service charge': 'Service charge', 'Delivery charges': 'Delivery charges', 'Total': 'Total',
  'Payment method': 'Payment ka tareeqa', 'Cash received': 'Cash mila', 'Change': 'Wapas dena', 'Paid': 'Payment ho gayi', 'Print bill (unpaid)': 'Bill print (abhi payment nahi)',
  'Transfer table': 'Table badlein', 'Merge table': 'Table jorein', 'Split bill': 'Bill alag karein', 'Order is empty': 'Order khali hai',
  'Phone is needed for Udhaar': 'Udhaar ke liye customer ka phone zaroori', 'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya',
  'Fill required fields': 'Zaroori khaane bharein', 'Reason for delete': 'Mitane ki wajah', 'Delete sale': 'Sale mitayein', 'Deleted by': 'Kis ne mitaya',
  'Categories': 'Categories', 'Items': 'Items', 'Add item': 'Item add karein', 'Add category': 'Category add karein', 'Add deal': 'Deal add karein',
  'Name': 'Naam', 'Price': 'Qeemat', 'Category': 'Category', 'Photo': 'Tasveer', 'Emoji (if no photo)': 'Emoji (tasveer na ho to)',
  'Sizes (one per line: Name = Price)': 'Sizes (har line mein: Naam = Qeemat)', 'Add-ons (one per line: Name = Price)': 'Add-ons (har line mein: Naam = Qeemat)',
  'Deal items (what is included)': 'Deal mein kya hai', 'Not available today': 'Aaj nahi milega', 'Customers': 'Customers', 'Receive udhaar': 'Udhaar wasool karein',
  'Amount': 'Raqam', 'Phone': 'Phone', 'Restaurant name': 'Restaurant ka naam', 'Logo': 'Logo', 'Bill footer': 'Bill ke neeche likhai',
  'GST on bill': 'Bill par GST', 'GST %': 'GST %', 'Service charge %': 'Service charge %', 'Default delivery charges': 'Delivery charges (aam)',
  'Printer paper': 'Printer ka kaghaz', 'Tables list (one per line)': 'Tables (har line mein ek)', 'Date': 'Tareekh', 'No sales on this day': 'Is din koi sale nahi',
  'No running orders': 'Koi chalta order nahi', 'Open': 'Kholein', 'New order': 'Naya order', 'Bill printed, payment pending': 'Bill print, payment baqi',
  'Move items to new bill': 'Ye cheezein naye bill mein', 'Choose a free table': 'Khali table chunein', 'Choose table to merge into': 'Kis table mein jorna hai',
  'Done': 'Ho gaya', 'Total sale': 'Kul sale', 'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi', 'Udhaar': 'Udhaar',
  'KOT sent to kitchen': 'KOT kitchen ko chala gaya', 'Nothing new for kitchen': 'Kitchen ke liye kuch naya nahi', 'Token': 'Token', 'Table': 'Table',
  'Remove': 'Hatayein', 'Are you sure?': 'Pakka?', 'Order cancelled': 'Order cancel', 'Cancel order': 'Order cancel karein', 'Balance': 'Baqaya',
  'Received': 'Wasool', 'Customer': 'Customer', 'Walk-in': 'Aam customer', 'Paid by': 'Payment', 'Waiter / note': 'Waiter / note',
  'Rs': 'Rs', '%': '%', 'Fast Food': 'Fast Food', 'Restaurant': 'Restaurant', 'Menu type': 'Menu ki qism', 'Both': 'Dono', 'Amount Rs': 'Raqam Rs', 'Only owner can delete': 'Sirf malik mita sakta hai', 'Menu item': 'Menu item'
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur') LANG = 'en';
const T = s => LANG === 'ur' ? (UR[s] ?? s) : s;
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = LANG === 'ur' ? 'Roman Urdu' : 'English';
}

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '';
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', logo: '', footer: 'Thank you! Come again.', gstOn: false, gstRate: 16, svcOn: false, svcRate: 5, delCharge: 150, paper: '80', ffOn: true, rsOn: true }, sync: { dirty: {}, pullAt: null, first: false } };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } }
function save() { if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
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


/* ---------- Order hisaab ---------- */
function calc(o) {
  const lines = o.lines || [];
  const sub = lines.reduce((a, l) => a + num(l.price) * num(l.qty), 0), qty = lines.reduce((a, l) => a + num(l.qty), 0);
  const disc = o.discType === '%' ? Math.round(sub * Math.min(100, num(o.discVal)) / 100) : Math.min(sub, num(o.discVal));
  const base = sub - disc;
  const svc = o.svcOn ? Math.round(base * num(o.svcRate) / 100) : 0;
  const gst = o.gstOn ? Math.round((base + svc) * num(o.gstRate) / 100) : 0;
  const dl = o.type === 'del' ? num(o.delCharge) : 0;
  return { sub, disc, svc, gst, del: dl, total: base + svc + gst + dl, qty };
}
const oTotal = o => (o.status === 'paid' || o.status === 'void') && o.t ? o.t.total : calc(o).total;
function newOrder(type, tableId) {
  const s = S();
  return { id: uid(), type, tableId: tableId || '', lines: [], status: 'new', discType: 'rs', discVal: 0, svcOn: !!s.svcOn && type === 'dine', svcRate: num(s.svcRate), gstOn: !!s.gstOn, gstRate: num(s.gstRate), delCharge: type === 'del' ? num(s.delCharge) : 0, created: Date.now(), date: dayKey(), custId: '', name: '', phone: '', address: '', note: '' };
}
const isOpen = o => o.status === 'open' || o.status === 'billed';
const openOrders = () => list('order').filter(isOpen).sort((a, b) => a.created - b.created);
const tableOrders = tid => openOrders().filter(o => o.type === 'dine' && o.tableId === tid);
const TB = id => db.rtable[id] || {};
const tables = () => list('rtable').sort((a, b) => num(a.sort) - num(b.sort) || String(a.name).localeCompare(b.name, undefined, { numeric: true }));
function nextNo() { let m = 1000; list('order').forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
function nextTok() { const d = dayKey(); return list('order').filter(o => o.date === d && o.type !== 'dine' && o.tok).reduce((m, o) => Math.max(m, num(o.tok)), 0) + 1; }
function saveOrder(o) {
  if (o.status === 'new') { o.status = 'open'; o.no = nextNo(); if (o.type !== 'dine') o.tok = nextTok(); }
  return put('order', o);
}
function oLabel(o) {
  if (o.type === 'dine') return (TB(o.tableId).name || T('Table')) + (o.splitOf ? ' (split)' : '');
  return (o.type === 'take' ? T('Take Away') : T('Delivery')) + (o.tok ? ' #' + o.tok : '') + (o.name ? ' · ' + o.name : '');
}
function lineKey(l) { return [l.itemId || l.dealId, l.size || '', (l.addons || []).slice().sort().join(','), l.note || ''].join('|'); }
function addLine(o, l) {
  const k = lineKey(l), ex = o.lines.find(x => lineKey(x) === k);
  if (ex) ex.qty += l.qty; else o.lines.push(Object.assign({ id: uid(), kot: 0 }, l));
}
/* Customer: phone se dhoondo / banao */
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^92/, '0');
function custByPhone(ph) { const n = normPh(ph); if (n.length < 7) return null; return list('customer').find(c => normPh(c.phone) === n) || null; }
function ensureCustomer(o) {
  if (!o.phone) return; let c = custByPhone(o.phone);
  if (!c) c = put('customer', { name: o.name || '', phone: o.phone, address: o.address || '', created: Date.now() });
  else if ((o.name && c.name !== o.name) || (o.address && c.address !== o.address)) { c.name = o.name || c.name; c.address = o.address || c.address; put('customer', c); }
  o.custId = c.id;
}
function custBal(id) {
  const due = list('order').filter(o => o.status === 'paid' && o.custId === id && o.pay && o.pay.method === 'Udhaar').reduce((a, o) => a + oTotal(o), 0);
  const rec = list('payment').filter(p => p.custId === id).reduce((a, p) => a + num(p.amount), 0);
  return { due, rec, bal: due - rec };
}

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2300); }
function opts(arr, sel, blankLbl) { return (blankLbl !== undefined ? `<option value="">${esc(blankLbl)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
function openSheet(title, html) { $('shTitle').textContent = title; $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));
const fld = (id, label, val, type = 'text', ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type === 'number' ? 'number' : type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(val ?? '')}" placeholder="${esc(ph)}"></div>`;
const area = (id, label, val, ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><textarea id="${id}" placeholder="${esc(ph)}">${esc(val ?? '')}</textarea></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const icon = (o, cls = '') => o.photo ? `<img src="${esc(o.photo)}" alt="" loading="lazy">` : esc(o.emoji || '🍽️');
function resizePhoto(file, max = 360) {
  return new Promise((res, rej) => {
    const fr = new FileReader(); fr.onerror = rej;
    fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
const parsePairs = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => { const i = x.lastIndexOf('='); return i < 0 ? { n: x, p: 0 } : { n: x.slice(0, i).trim(), p: num(x.slice(i + 1).trim()) }; }).filter(x => x.n);
const pairsText = a => (a || []).map(x => x.n + ' = ' + x.p).join('\n');

/* ---------- Pages ---------- */
let GRP = lsJ(LS + 'grp', 'rs'), PAGE = 'home', ARG = null, CUR = null, CAT = '', QRY = '', SDAY = dayKey(), STYPE = 'all', MTAB = 'item';
const TITLES = { home: 'Dashboard', order: 'New Order', tables: 'Tables', sales: 'Sales History', deleted: 'Deleted Sales', running: 'Running Orders', menu: 'Menu', customers: 'Customers', customer: 'Customer', settings: 'Settings' };
function go(p, arg) {
  PAGE = p; ARG = arg ?? null; QRY = '';
  if (p === 'order' && (!CUR || (CUR.status !== 'new' && !isOpen(CUR)))) CUR = newOrder('dine', '');
  render(); scrollTo(0, 0);
}
function render() {
  if (!KEY) return;
  if (PAGE === 'order' && (!CUR || (CUR.status !== 'new' && !isOpen(CUR)))) CUR = newOrder('dine', '');
  const nb = { order: 'order', tables: 'tables', running: 'tables', sales: 'sales', deleted: 'sales', menu: 'menu', home: 'home' }[PAGE];
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  $('pgTitle').textContent = T(PAGE === 'order' && CUR && CUR.status !== 'new' ? 'Order' : TITLES[PAGE] || 'Dashboard');
  $('bizName').textContent = S().name || 'Restaurant'; $('dName').textContent = S().name || 'Restaurant';
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note(); obar();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } };
}
function obar() {
  const show = PAGE === 'order' && CUR && (CUR.lines.length || CUR.status !== 'new');
  $('obar').style.display = show ? 'flex' : 'none'; document.body.classList.toggle('ordering', !!show);
  if (!show) return; const c = calc(CUR);
  $('obInfo').textContent = (CUR.type === 'dine' ? (CUR.tableId ? TB(CUR.tableId).name : T('Choose table')) : oLabel(CUR)) + ' · ' + c.qty + ' ' + T('items');
  $('obTotal').textContent = money(c.sub);
}
const dayPaid = d => list('order').filter(o => o.status === 'paid' && o.date === d);
function orderRow(o, extra = '') {
  const c = o.t || calc(o), names = (o.lines || []).map(l => l.qty + ' ' + l.name).join(', ');
  const st = o.status === 'billed' ? `<span class="tag">${T('Bill due')}</span>` : o.status === 'open' ? `<span class="tag m">${T('Running')}</span>` : o.status === 'void' ? `<span class="tag red">${T('Deleted')}</span>` : `<span class="tag ${o.pay && o.pay.method === 'Udhaar' ? 'red' : 'grn'}">${esc(o.pay ? T(o.pay.method) : '')}</span>`;
  return `<div class="row click" data-ord="${o.id}"><div class="l"><b>#${esc(o.no)} · ${esc(oLabel(o))}</b><small>${esc(names).slice(0, 70)}</small><small>${niceTime(o.paidAt || o.created)}${o.by ? ' · ' + esc(o.by) : ''}${extra}</small></div><div class="r"><b>${money(c.total)}</b>${st}</div></div>`;
}
const PAGES = {
  home() {
    const d = dayKey(), ps = dayPaid(d), tot = ps.reduce((a, o) => a + oTotal(o), 0);
    let udh = 0; list('customer').forEach(c => udh += Math.max(0, custBal(c.id).bal));
    const byPay = {}; ps.forEach(o => { const m = o.pay ? o.pay.method : 'Cash'; byPay[m] = (byPay[m] || 0) + oTotal(o); });
    const run = openOrders(), voids = list('order').filter(o => o.status === 'void' && o.date === d).length;
    let src = ps, lbl = ''; if (!ps.length) { const wk = dayKey(new Date(Date.now() - 7 * 864e5)); src = list('order').filter(o => o.status === 'paid' && o.date >= wk); lbl = ' (7 days)'; }
    const top = {}; src.forEach(o => o.lines.forEach(l => { const k = l.name; top[k] = top[k] || { q: 0, e: l.emoji || '🍽️', p: l.photo || '' }; top[k].q += num(l.qty); }));
    const topA = Object.entries(top).sort((a, b) => b[1].q - a[1].q).slice(0, 6);
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="hcard"><span>${T("Today's Sale")}</span><b>${money(tot)}</b><small>${niceDay(d)}</small></div>
    <div class="tiles"><div class="tile"><span>${T('Orders')}</span><b>${ps.length}</b></div><div class="tile"><span>${T('Average bill')}</span><b>${money(ps.length ? tot / ps.length : 0)}</b></div>
    <div class="tile click" data-go="running"><span>${T('Running')}</span><b>${run.length}</b></div><div class="tile click" data-go="customers"><span>${T('Udhaar due')}</span><b>${money(udh)}</b></div></div>
    ${Object.keys(byPay).length ? `<div class="h2">${T('By payment')}</div>${PAYS.filter(m => byPay[m]).map(m => `<div class="lrow"><span>${esc(T(m))}</span><b>${money(byPay[m])}</b></div>`).join('')}` : ''}
    <div class="h2">${T('Top Selling')}${lbl}</div>
    ${topA.length ? topA.map(([n, v]) => `<div class="lrow"><span class="tp"><i>${v.p ? `<img src="${esc(v.p)}" alt="" loading="lazy">` : esc(v.e)}</i>${esc(n)}</span><b>${v.q}</b></div>`).join('') : `<div class="empty">—</div>`}
    ${voids && isOwner() ? `<div class="lrow click" data-go="deleted"><span>🗑️ ${T('Deleted Sales')} (today)</span><b class="rd">${voids}</b></div>` : ''}
    <div class="btns"><button class="btn gold" data-go="order">＋ ${T('New Order')}</button><button class="btn ghost" data-go="tables">🍽️ ${T('Tables')}</button></div>`;
  },
  order() {
    const o = CUR, cats = list('category').filter(inGrp).sort((a, b) => num(a.sort) - num(b.sort)), dls = list('deal').filter(inGrp);
    if (!CAT || (CAT !== '_deal' && CAT !== '_all' && !cats.some(c => c.id === CAT))) CAT = '_all';
    const both = S().ffOn !== false && S().rsOn !== false;
    const saved = o.status !== 'new';
    let info = '';
    if (o.type === 'dine') info = `<span>🍽️ ${T('Table')}: <b>${o.tableId ? esc(TB(o.tableId).name) : '—'}</b>${saved ? ' · #' + o.no : ''}</span><button class="btn sm ghost" data-act="pickTable">${o.tableId ? (saved ? T('Transfer table') : T('Choose table')) : T('Choose table')}</button>`;
    else if (o.type === 'take') info = `<span>🛍️ <b>${saved ? T('Token') + ' #' + o.tok + ' · #' + o.no : T('Take Away')}</b>${o.name ? ' · ' + esc(o.name) : ''}</span><button class="btn sm ghost" data-act="custInfo">👤 ${T('Customer')}</button>`;
    else info = `<span>🛵 <b>${o.name ? esc(o.name) : T('Delivery')}</b>${o.phone ? ' · ' + esc(o.phone) : ''}</span><button class="btn sm ghost" data-act="custInfo">${o.phone ? '✏️' : '＋'} ${T('Customer')}</button>`;
    const q = QRY.trim().toLowerCase(), inCart = {}; o.lines.forEach(l => { const k = l.itemId || l.dealId; inCart[k] = (inCart[k] || 0) + num(l.qty); });
    let cards;
    const catIds = new Set(cats.map(c => c.id)), its = list('item').filter(i => catIds.has(i.catId)), dd = dls.map(d => Object.assign({ isDeal: 1 }, d));
    const cOrd = id => num((db.category[id] || {}).sort);
    if (q) cards = [...its, ...dd].filter(x => String(x.name).toLowerCase().includes(q));
    else if (CAT === '_deal') cards = dd;
    else if (CAT === '_all') cards = [...dd, ...its];
    else cards = its.filter(i => i.catId === CAT);
    cards.sort((a, b) => (a.isDeal ? -1 : 0) - (b.isDeal ? -1 : 0) || cOrd(a.catId) - cOrd(b.catId) || String(a.name).localeCompare(b.name));
    const priceOf = x => x.sizes && x.sizes.length ? Math.min(...x.sizes.map(s => num(s.p))) : num(x.price);
    const chip = (id, name, ph, em) => `<button data-cat="${id}" class="${CAT === id && !q ? 'on' : ''}"><span class="ci">${ph ? `<img src="${esc(ph)}" alt="" loading="lazy">` : esc(em)}</span>${esc(name)}</button>`;
    return `${both ? `<div class="grp"><button data-grp="ff" class="${curGrp() === 'ff' ? 'on' : ''}">🍔 ${T('Fast Food')}</button><button data-grp="rs" class="${curGrp() === 'rs' ? 'on' : ''}">🍲 ${T('Restaurant')}</button></div>` : ''}
    <div class="modes">${['dine', 'take', 'del'].map(t => `<button data-mode="${t}" class="${o.type === t ? 'on' : ''}">${T(TYPES[t])}</button>`).join('')}</div>
    <div class="ordInfo">${info}</div>
    <input class="search" id="qry" placeholder="🔍 ${T('Search')}" value="${esc(QRY)}">
    <div class="chips">${chip('_all', T('All'), '', '🍽️')}${dls.length ? chip('_deal', T('Deals'), '', '🎁') : ''}${cats.map(c => chip(c.id, c.name, c.photo, c.emoji || '🍽️')).join('')}</div>
    ${cards.length ? `<div class="grid">${cards.map(x => `<button class="it${x.off ? ' off' : ''}${inCart[x.id] ? ' in' : ''}" data-${x.isDeal ? 'deal' : 'item'}="${x.id}">${inCart[x.id] ? `<span class="qn">${inCart[x.id]}</span>` : ''}${x.isDeal ? '<span class="dl">DEAL</span>' : ''}<div class="ph">${icon(x)}</div><b>${esc(x.name)}</b><span>${money(priceOf(x))}</span></button>`).join('')}</div>` : `<div class="empty">${isOwner() ? '📋 ' + T('Menu') + ' → ' + T('Add item') : '—'}</div>`}`;
  },
  tables() {
    const ts = tables(), others = openOrders().filter(o => o.type !== 'dine');
    return `<div class="legend"><span><i></i>${T('Free')}</span><span class="lb"><i></i>${T('Busy')}</span><span class="lp"><i></i>${T('Bill due')}</span></div>
    ${ts.length ? `<div class="tgrid">${ts.map(t => { const os = tableOrders(t.id), tot = os.reduce((a, o) => a + calc(o).total, 0), billed = os.length && os.every(o => o.status === 'billed');
      return `<button class="tb ${os.length ? (billed ? 'bill' : 'busy') : ''}" data-table="${t.id}"><b>${esc(t.name)}</b><small>${os.length ? (billed ? T('Bill') + ' · ' : '') + money(tot) : T('Free')}</small></button>`; }).join('')}</div>` : `<div class="empty">${isOwner() ? '⚙️ ' + T('Settings') + ' → ' + T('Tables list (one per line)') : '—'}</div>`}
    <div class="h2">${T('Take Away')} / ${T('Delivery')}<button class="btn sm gold" data-newtype="take">＋ ${T('Take Away')}</button></div>
    <div class="card">${others.length ? others.map(o => orderRow(o)).join('') : `<div class="empty">${T('No running orders')}</div>`}</div>`;
  },
  running() {
    const os = openOrders();
    return `<div class="card">${os.length ? os.map(o => orderRow(o)).join('') : `<div class="empty">${T('No running orders')}</div>`}</div>`;
  },
  sales() {
    let os = dayPaid(SDAY).sort((a, b) => b.paidAt - a.paidAt);
    if (STYPE === 'udh') os = os.filter(o => o.pay && o.pay.method === 'Udhaar'); else if (STYPE !== 'all') os = os.filter(o => o.type === STYPE);
    const tot = os.reduce((a, o) => a + oTotal(o), 0), byPay = {}; os.forEach(o => { const m = o.pay ? o.pay.method : 'Cash'; byPay[m] = (byPay[m] || 0) + oTotal(o); });
    const disc = os.reduce((a, o) => a + num(o.t && o.t.disc), 0), gst = os.reduce((a, o) => a + num(o.t && o.t.gst), 0), svc = os.reduce((a, o) => a + num(o.t && o.t.svc), 0);
    return `<div class="fld"><label>${T('Date')}</label><input type="date" id="sDay" value="${SDAY}" max="${dayKey()}"></div>
    <div class="seg">${[['all', 'All'], ['dine', 'Dine-In'], ['take', 'Take Away'], ['del', 'Delivery'], ['udh', 'Udhaar']].map(([k, l]) => `<button data-stype="${k}" class="${STYPE === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>
    <div class="hcard"><span>${T('Total sale')} · ${os.length} ${T('Orders').toLowerCase()}</span><b>${money(tot)}</b><small>${PAYS.filter(m => byPay[m]).map(m => T(m) + ' ' + money(byPay[m])).join(' · ')}</small>
    ${disc || gst || svc ? `<small style="display:block;margin-top:4px">${disc ? T('Discount') + ' ' + money(disc) + ' · ' : ''}${svc ? T('Service charge') + ' ' + money(svc) + ' · ' : ''}${gst ? 'GST ' + money(gst) : ''}</small>` : ''}</div>
    <div class="card">${os.length ? os.map(o => orderRow(o)).join('') : `<div class="empty">${T('No sales on this day')}</div>`}</div>
    ${isOwner() ? `<button class="btn ghost full" data-go="deleted">🗑️ ${T('Deleted Sales')}</button>` : ''}`;
  },
  deleted() {
    const os = list('order').filter(o => o.status === 'void').sort((a, b) => num(b.voidAt) - num(a.voidAt)).slice(0, 300);
    return `<div class="card">${os.length ? os.map(o => orderRow(o, `<br>🗑️ ${esc(o.voidBy || '')} · ${niceDay(dayKey(new Date(o.voidAt || o.created)))} ${niceTime(o.voidAt)} · <i>${esc(o.voidReason || '')}</i>`)).join('') : `<div class="empty">—</div>`}</div>`;
  },
  menu() {
    const own = isOwner(), cats = list('category').sort((a, b) => num(a.sort) - num(b.sort));
    let body = '';
    if (MTAB === 'item') {
      body = cats.map(c => { const its = list('item').filter(i => i.catId === c.id).sort((a, b) => String(a.name).localeCompare(b.name)); return `<div class="sub">${esc(c.name)} (${its.length})</div>` + its.map(i => `<div class="mitem" data-edit-item="${i.id}"><div class="ic">${icon(i)}</div><div class="l"><b>${esc(i.name)}${i.off ? ' <span class="tag red">' + T('Not available today') + '</span>' : ''}</b><small>${i.sizes && i.sizes.length ? i.sizes.map(s => esc(s.n) + ' ' + money(s.p)).join(' · ') : ''}${i.addons && i.addons.length ? ' · +' + i.addons.length + ' add-ons' : ''}</small></div><div class="r">${i.sizes && i.sizes.length ? '' : money(i.price)}</div></div>`).join(''); }).join('');
      const orphan = list('item').filter(i => !db.category[i.catId]); if (orphan.length) body += `<div class="sub">—</div>` + orphan.map(i => `<div class="mitem" data-edit-item="${i.id}"><div class="ic">${icon(i)}</div><div class="l"><b>${esc(i.name)}</b></div><div class="r">${money(i.price)}</div></div>`).join('');
    } else if (MTAB === 'cat') body = cats.map(c => `<div class="mitem" data-edit-cat="${c.id}"><div class="ic">${icon(c)}</div><div class="l"><b>${esc(c.name)}</b><small>${list('item').filter(i => i.catId === c.id).length} ${T('items')} · ${T((GROUPS.find(g => g[0] === (c.group || 'all')) || [])[1] || 'Both')}</small></div></div>`).join('');
    else body = list('deal').map(d => `<div class="mitem" data-edit-deal="${d.id}"><div class="ic">${icon(d)}</div><div class="l"><b>${esc(d.name)}</b><small>${esc(d.desc || '')}</small></div><div class="r">${money(d.price)}</div></div>`).join('');
    const addLbl = { item: 'Add item', cat: 'Add category', deal: 'Add deal' }[MTAB];
    return `<div class="seg">${[['item', 'Items'], ['cat', 'Categories'], ['deal', 'Deals']].map(([k, l]) => `<button data-mtab="${k}" class="${MTAB === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>
    ${own ? `<button class="btn gold full" data-add="${MTAB}" style="margin-bottom:12px">＋ ${T(addLbl)}</button>` : ''}
    <div class="card">${body || `<div class="empty">—</div>`}</div>`;
  },
  customers() {
    const q = QRY.trim().toLowerCase();
    const cs = list('customer').map(c => Object.assign({ b: custBal(c.id).bal }, c)).filter(c => !q || (c.name + ' ' + c.phone).toLowerCase().includes(q)).sort((a, b) => b.b - a.b || String(a.name).localeCompare(b.name));
    const tot = cs.reduce((a, c) => a + Math.max(0, c.b), 0);
    return `<div class="hcard"><span>${T('Udhaar due')}</span><b>${money(tot)}</b><small>${list('customer').length} ${T('Customers').toLowerCase()}</small></div>
    <input class="search" id="qry" placeholder="🔍 ${T('Search')} (${T('Name')} / ${T('Phone')})" value="${esc(QRY)}">
    <div class="card">${cs.length ? cs.slice(0, 200).map(c => `<div class="row click" data-cust="${c.id}"><div class="l"><b>${esc(c.name || T('Customer'))}</b><small>📞 ${esc(c.phone)}${c.address ? ' · ' + esc(c.address) : ''}</small></div><div class="r">${c.b > 0 ? `<b class="rd">${money(c.b)}</b><small>${T('Udhaar')}</small>` : ''}</div></div>`).join('') : `<div class="empty">—</div>`}</div>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) return PAGES.customers();
    const b = custBal(id), os = list('order').filter(o => o.custId === id && o.status === 'paid').sort((a, b2) => b2.paidAt - a.paidAt), ps = list('payment').filter(p => p.custId === id).sort((a, b2) => String(b2.date).localeCompare(a.date));
    return `<div class="card"><h2>${esc(c.name || T('Customer'))}<button class="btn sm ghost" data-act="editCust" data-id="${id}">✏️</button></h2><div class="mu">📞 ${esc(c.phone)}${c.address ? '<br>📍 ' + esc(c.address) : ''}</div>
    <div class="tot"><div><span>${T('Udhaar')}</span><b>${money(b.due)}</b></div><div><span>${T('Received')}</span><b class="g">${money(b.rec)}</b></div><div class="gt"><span>${T('Balance')}</span><span>${money(b.bal)}</span></div></div>
    <div class="btns"><button class="btn gold" data-act="recvUdh" data-id="${id}">💵 ${T('Receive udhaar')}</button>${c.phone ? `<a class="btn wa" href="https://wa.me/${waNum(c.phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>
    ${ps.length ? `<div class="h2">${T('Received')}</div><div class="card">${ps.map(p => `<div class="row"><div class="l"><b>${money(p.amount)}</b><small>${niceDay(p.date)} · ${esc(T(p.method || 'Cash'))}${p.by ? ' · ' + esc(p.by) : ''}</small></div></div>`).join('')}</div>` : ''}
    <div class="h2">${T('Orders')}</div><div class="card">${os.length ? os.slice(0, 100).map(o => orderRow(o, ' · ' + niceDay(o.date))).join('') : `<div class="empty">—</div>`}</div>`;
  },
  settings() {
    const s = S();
    return `<div class="card"><h2>${T('Settings')}</h2>
    ${fld('stName', 'Restaurant name', s.name)}${fld('stPhone', 'Phone', s.phone)}${fld('stAddr', 'Address', s.address)}
    <div class="fld"><label>${T('Logo')}</label><div class="phbox"><div class="ic" id="stLogoPrev">${s.logo ? `<img src="${esc(s.logo)}" alt="">` : '🍽️'}</div><input type="file" id="stLogo" accept="image/*"></div></div>
    ${fld('stFooter', 'Bill footer', s.footer)}
    <div class="sub">${T('Menu type')}</div>
    <label class="sw">🍔 ${T('Fast Food')}<input type="checkbox" id="stFf" ${s.ffOn !== false ? 'checked' : ''}></label>
    <label class="sw">🍲 ${T('Restaurant')}<input type="checkbox" id="stRs" ${s.rsOn !== false ? 'checked' : ''}></label>
    <label class="sw">${T('GST on bill')}<input type="checkbox" id="stGst" ${s.gstOn ? 'checked' : ''}></label>
    <div class="two">${fld('stGstR', 'GST %', s.gstRate, 'number')}${fld('stSvcR', 'Service charge %', s.svcRate, 'number')}</div>
    <label class="sw">${T('Service charge')} (Dine-In)<input type="checkbox" id="stSvc" ${s.svcOn ? 'checked' : ''}></label>
    ${fld('stDel', 'Default delivery charges', s.delCharge, 'number')}
    <div class="fld"><label>${T('Printer paper')}</label><select id="stPaper">${opts([['80', '80 mm'], ['58', '58 mm']], s.paper)}</select></div>
    ${area('stTables', 'Tables list (one per line)', tables().map(t => t.name).join('\n'), 'T-1')}
    <button class="btn full" id="stSave">${T('Save')}</button></div>`;
  }
};
const curGrp = () => { const s = S(); if (s.ffOn === false && s.rsOn !== false) return 'rs'; if (s.rsOn === false && s.ffOn !== false) return 'ff'; if (s.ffOn === false && s.rsOn === false) return ''; return GRP === 'ff' ? 'ff' : 'rs'; };
const inGrp = x => { const g = curGrp(); return !g || !x.group || x.group === 'all' || x.group === g; };
const itemGrp = i => { const c = db.category[i.catId]; return c ? c : {}; };
const GROUPS = [['rs', 'Restaurant'], ['ff', 'Fast Food'], ['all', 'Both']];
const waNum = p => { let n = String(p || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '92' + n.slice(1); return n; };

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-grp],[data-mode],[data-cat],[data-item],[data-deal],[data-table],[data-ord],[data-act],[data-stype],[data-mtab],[data-add],[data-edit-item],[data-edit-cat],[data-edit-deal],[data-cust],[data-newtype]');
  if (!t) return; const d = t.dataset;
  if (d.go) return go(d.go);
  if (d.mode) return switchMode(d.mode);
  if (d.cat) { CAT = d.cat; QRY = ''; return render(); }
  if (d.grp) { GRP = d.grp; lsS(LS + 'grp', GRP); CAT = '_all'; return render(); }
  if (d.item) return pickItem(d.item);
  if (d.deal) { const x = db.deal[d.deal]; addLine(CUR, { dealId: x.id, name: x.name, emoji: x.emoji || '🎁', photo: x.photo || '', price: num(x.price), qty: 1, desc: x.desc || '' }); toast('＋ ' + x.name); return render(); }
  if (d.table) return tapTable(d.table);
  if (d.ord) return openOrder(d.ord);
  if (d.newtype) { CUR = newOrder(d.newtype, ''); return go('order'); }
  if (d.stype) { STYPE = d.stype; return render(); }
  if (d.mtab) { MTAB = d.mtab; return render(); }
  if (d.add) return d.add === 'item' ? itemForm() : d.add === 'cat' ? catForm() : dealForm();
  if (d.editItem) return isOwner() ? itemForm(d.editItem) : null;
  if (d.editCat) return isOwner() ? catForm(d.editCat) : null;
  if (d.editDeal) return isOwner() ? dealForm(d.editDeal) : null;
  if (d.cust) return go('customer', d.cust);
  if (d.act === 'pickTable') return CUR.status === 'new' ? pickTableSheet(id => { CUR.tableId = id; render(); }) : transferSheet(CUR);
  if (d.act === 'custInfo') return custSheet(CUR, () => render());
  if (d.act === 'recvUdh') return recvUdh(d.id);
  if (d.act === 'editCust') return editCust(d.id);
});
$('main').addEventListener('change', e => {
  if (e.target.id === 'sDay') { SDAY = e.target.value || dayKey(); render(); }
  if (e.target.id === 'stLogo' && e.target.files[0]) resizePhoto(e.target.files[0], 240).then(u => { $('stLogo')._u = u; $('stLogoPrev').innerHTML = `<img src="${u}" alt="">`; });
});
$('main').addEventListener('click', e => { if (e.target.id === 'stSave') saveSettings(); });

function switchMode(t) {
  if (CUR.type === t) return;
  if (CUR.status !== 'new') { CUR = newOrder(t, ''); }
  else { CUR.type = t; CUR.svcOn = !!S().svcOn && t === 'dine'; CUR.delCharge = t === 'del' ? num(S().delCharge) : 0; if (t !== 'dine') CUR.tableId = ''; }
  render();
  if (t === 'dine' && !CUR.tableId) pickTableSheet(id => { CUR.tableId = id; render(); });
  if (t === 'del' && !CUR.phone) custSheet(CUR, () => render());
}
function pickItem(id) {
  const x = db.item[id]; if (!x) return;
  if (x.off) return toast('Not available today');
  const hasS = x.sizes && x.sizes.length, hasA = x.addons && x.addons.length;
  if (!hasS && !hasA) { addLine(CUR, { itemId: x.id, name: x.name, emoji: x.emoji || '', photo: x.photo || '', price: num(x.price), qty: 1 }); toast('＋ ' + x.name); return render(); }
  let size = hasS ? 0 : -1, adds = {}, qty = 1;
  const draw = () => {
    const base = hasS ? num(x.sizes[size].p) : num(x.price), ad = (x.addons || []).filter((a, i) => adds[i]).reduce((s, a) => s + num(a.p), 0);
    openSheet(x.name, `${hasS ? `<div class="sub">${T('Size')}</div>${x.sizes.map((s, i) => `<div class="opt${i === size ? ' on' : ''}" data-sz="${i}"><span>${esc(s.n)}</span><b>${money(s.p)}</b></div>`).join('')}` : ''}
      ${hasA ? `<div class="sub">${T('Add-ons')}</div>${x.addons.map((a, i) => `<div class="opt${adds[i] ? ' on' : ''}" data-ad="${i}"><span>${adds[i] ? '☑' : '☐'} ${esc(a.n)}</span><b>+${money(a.p)}</b></div>`).join('')}` : ''}
      ${fld('ioNote', 'Note for kitchen', $('ioNote') ? $('ioNote').value : '', 'text', 'e.g. less spicy')}
      <div class="sw"><span>${T('Items')}</span><div class="qty"><button data-q="-1">−</button><span>${qty}</span><button data-q="1">+</button></div></div>
      <button class="btn full" id="ioAdd">${T('Add to order')} · ${money((base + ad) * qty)}</button>`);
    $('shBody').querySelectorAll('[data-sz]').forEach(b => b.onclick = () => { size = +b.dataset.sz; draw(); });
    $('shBody').querySelectorAll('[data-ad]').forEach(b => b.onclick = () => { adds[b.dataset.ad] = !adds[b.dataset.ad]; draw(); });
    $('shBody').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { qty = Math.max(1, qty + +b.dataset.q); draw(); });
    $('ioAdd').onclick = () => {
      const an = (x.addons || []).filter((a, i) => adds[i]).map(a => a.n);
      addLine(CUR, { itemId: x.id, photo: x.photo || '', name: x.name + (hasS ? ' (' + x.sizes[size].n + ')' : ''), emoji: x.emoji || '', size: hasS ? x.sizes[size].n : '', addons: an, price: base + ad, qty, note: gv('ioNote') });
      closeSheet(); toast('＋ ' + x.name); render();
    };
  };
  draw();
}
function pickTableSheet(cb, onlyFree, exclude) {
  const ts = tables().filter(t => t.id !== exclude);
  openSheet(T(onlyFree ? 'Choose a free table' : 'Choose table'), ts.length ? `<div class="tgrid">${ts.map(t => { const busy = tableOrders(t.id).length; return `<button class="tb ${busy ? 'busy' : ''}" data-pt="${t.id}" ${onlyFree && busy ? 'disabled style="opacity:.35"' : ''}><b>${esc(t.name)}</b><small>${busy ? T('Busy') : T('Free')}</small></button>`; }).join('')}</div>` : `<div class="empty">⚙️ ${T('Settings')}</div>`);
  $('shBody').querySelectorAll('[data-pt]').forEach(b => b.onclick = () => {
    const id = b.dataset.pt; closeSheet();
    if (!onlyFree && tableOrders(id).length && CUR && CUR.status === 'new' && !CUR.lines.length && !exclude) { CUR = tableOrders(id)[0]; return go('order'); }
    cb(id);
  });
}
function tapTable(id) {
  const os = tableOrders(id);
  if (!os.length) { CUR = newOrder('dine', id); return go('order'); }
  if (os.length === 1) { CUR = os[0]; return go('order'); }
  openSheet(TB(id).name, os.map(o => orderRow(o)).join('') + `<div class="btns"><button class="btn gold" id="tNew">＋ ${T('New order')}</button></div>`);
  $('shBody').querySelectorAll('[data-ord]').forEach(r => r.onclick = () => { closeSheet(); openOrder(r.dataset.ord); });
  $('tNew').onclick = () => { closeSheet(); CUR = newOrder('dine', id); go('order'); };
}
function openOrder(id) {
  const o = db.order[id]; if (!o) return;
  if (isOpen(o)) { CUR = o; closeSheet(); return go('order'); }
  showBill(o);
}
function custSheet(o, cb) {
  openSheet(T('Customer'), `${fld('cPh', 'Customer phone', o.phone, 'tel', '03xx-xxxxxxx')}<div class="hint" id="cHint"></div>${fld('cNm', 'Customer name', o.name)}${o.type === 'del' ? area('cAd', 'Address', o.address) + fld('cDl', 'Delivery charges', o.delCharge, 'number') : ''}<button class="btn full" id="cOk">${T('Done')}</button>`);
  $('cPh').oninput = () => { const c = custByPhone($('cPh').value); $('cHint').textContent = c ? '✓ ' + (c.name || '') + (c.address ? ' · ' + c.address : '') + ' · ' + T('Udhaar') + ' ' + money(custBal(c.id).bal) : ''; if (c) { if (!gv('cNm')) $('cNm').value = c.name || ''; if ($('cAd') && !gv('cAd')) $('cAd').value = c.address || ''; } };
  $('cPh').oninput();
  $('cOk').onclick = () => { o.phone = gv('cPh'); o.name = gv('cNm'); if ($('cAd')) { o.address = gv('cAd'); o.delCharge = num(gv('cDl')); } if (o.status !== 'new') { ensureCustomer(o); put('order', o); } closeSheet(); cb && cb(); };
}

/* ---------- Cart (KOT / Bill) ---------- */
$('obGo').onclick = () => cartSheet();
function cartSheet() {
  const o = CUR, c = calc(o), saved = o.status !== 'new';
  const lines = o.lines.map((l, i) => `<div class="cl"><span class="th">${l.photo ? `<img src="${esc(l.photo)}" alt="">` : esc(l.emoji || '🍽️')}</span><div class="l"><b>${esc(l.name)}</b><small>${money(l.price)}${l.addons && l.addons.length ? ' · + ' + esc(l.addons.join(', ')) : ''}${l.note ? ' · 📝 ' + esc(l.note) : ''}${l.desc ? ' · ' + esc(l.desc) : ''}</small>${l.kot ? `<span class="kotd">✓ KOT ${l.kot}</span>` : ''}</div><div class="qty"><button data-ln="${i}" data-d="-1">−</button><span>${l.qty}</span><button data-ln="${i}" data-d="1">+</button></div><div class="r">${money(l.price * l.qty)}</div></div>`).join('');
  openSheet(oLabel(o) + (saved ? ' · #' + o.no : ''), `${lines || `<div class="empty">${T('Order is empty')}</div>`}
    ${fld('oNote', 'Waiter / note', o.note)}
    <div class="tot"><div class="gt"><span>${T('Subtotal')} (${c.qty})</span><span>${money(c.sub)}</span></div></div>
    <div class="btns"><button class="btn gold" id="kKot">🧾 ${T('Send KOT')}</button><button class="btn" id="kPay">💵 ${T('Bill & Pay')}</button></div>
    <div class="btns"><button class="btn ghost" id="kSave">💾 ${T('Save order')}</button>${o.type === 'dine' && saved ? `<button class="btn ghost" id="kTr">↔ ${T('Transfer table')}</button>` : ''}</div>
    ${o.type === 'dine' && saved ? `<div class="btns"><button class="btn ghost" id="kMg">⧉ ${T('Merge table')}</button><button class="btn ghost" id="kSp">✂ ${T('Split bill')}</button></div>` : ''}
    ${saved ? `<div class="btns"><button class="btn red" id="kCancel">✕ ${T('Cancel order')}</button></div>` : ''}`);
  const keepNote = () => { o.note = gv('oNote'); };
  $('shBody').querySelectorAll('[data-ln]').forEach(b => b.onclick = () => {
    keepNote(); const l = o.lines[+b.dataset.ln]; l.qty += +b.dataset.d;
    if (l.qty <= 0) { if (l.kot && !confirm(T('Remove') + ' ' + l.name + '? (KOT)')) { l.qty = 1; } else { if (l.kot) (o.removed = o.removed || []).push({ name: l.name, qty: -l.kot }); o.lines.splice(+b.dataset.ln, 1); } }
    if (saved) put('order', o); cartSheet(); render();
  });
  const ready = () => { keepNote(); if (!o.lines.length) { toast('Order is empty'); return false; } if (o.type === 'dine' && !o.tableId) { pickTableSheet(id => { o.tableId = id; render(); cartSheet(); }, true); return false; } if (o.type === 'del' && !o.phone) { custSheet(o, () => { render(); cartSheet(); }); return false; } return true; };
  $('kKot').onclick = () => { if (!ready()) return; sendKot(o); };
  $('kSave').onclick = () => { if (!ready()) return; if (o.phone) ensureCustomer(o); saveOrder(o); closeSheet(); toast('Saved'); render(); };
  $('kPay').onclick = () => { if (!ready()) return; checkout(o); };
  if ($('kTr')) $('kTr').onclick = () => transferSheet(o);
  if ($('kMg')) $('kMg').onclick = () => mergeSheet(o);
  if ($('kSp')) $('kSp').onclick = () => splitSheet(o);
  if ($('kCancel')) $('kCancel').onclick = () => voidOrder(o, true);
}
function sendKot(o) {
  const delta = [];
  o.lines.forEach(l => { const dq = num(l.qty) - num(l.kot); if (dq) delta.push({ name: l.name, qty: dq, note: l.note, addons: l.addons, desc: l.desc }); });
  (o.removed || []).forEach(r => delta.push(r)); o.removed = [];
  if (o.phone) ensureCustomer(o);
  saveOrder(o);
  if (!delta.length) { closeSheet(); toast('Nothing new for kitchen'); return render(); }
  o.lines.forEach(l => l.kot = l.qty); o.kots = num(o.kots) + 1; put('order', o);
  closeSheet(); render(); toast('KOT sent to kitchen');
  printNow(kotHtml(o, delta));
}
function transferSheet(o) {
  pickTableSheet(id => { o.tableId = id; put('order', o); toast(T('Saved') + ' → ' + TB(id).name); render(); }, true, o.tableId);
}
function mergeSheet(o) {
  const ts = tables().filter(t => t.id !== o.tableId && tableOrders(t.id).length);
  openSheet(T('Choose table to merge into'), ts.length ? `<div class="tgrid">${ts.map(t => `<button class="tb busy" data-mt="${t.id}"><b>${esc(t.name)}</b><small>${money(tableOrders(t.id).reduce((a, x) => a + calc(x).total, 0))}</small></button>`).join('')}</div>` : `<div class="empty">—</div>`);
  $('shBody').querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
    const tgt = tableOrders(b.dataset.mt)[0]; if (!tgt) return;
    o.lines.forEach(l => tgt.lines.push(Object.assign({}, l, { id: uid() })));
    tgt.status = 'open'; put('order', tgt);
    o.status = 'merged'; o.mergedInto = tgt.id; o.lines = []; put('order', o);
    CUR = tgt; closeSheet(); toast(T('Done')); go('order');
  });
}
function splitSheet(o) {
  const mv = o.lines.map(() => 0);
  const draw = () => {
    const amt = o.lines.reduce((a, l, i) => a + l.price * mv[i], 0);
    openSheet(T('Split bill'), `<div class="hint">${T('Move items to new bill')}</div>${o.lines.map((l, i) => `<div class="cl"><div class="l"><b>${esc(l.name)}</b><small>${l.qty} × ${money(l.price)}</small></div><div class="qty"><button data-si="${i}" data-d="-1">−</button><span>${mv[i]}</span><button data-si="${i}" data-d="1">+</button></div></div>`).join('')}
    <div class="tot"><div class="gt"><span>${T('New order')}</span><span>${money(amt)}</span></div></div><button class="btn full" id="spOk" ${amt ? '' : 'disabled'}>✂ ${T('Split bill')} → ${T('Bill & Pay')}</button>`);
    $('shBody').querySelectorAll('[data-si]').forEach(b => b.onclick = () => { const i = +b.dataset.si; mv[i] = Math.min(o.lines[i].qty, Math.max(0, mv[i] + +b.dataset.d)); draw(); });
    $('spOk').onclick = () => {
      const n = newOrder('dine', o.tableId); Object.assign(n, { svcOn: o.svcOn, gstOn: o.gstOn, splitOf: o.no, note: o.note });
      o.lines.forEach((l, i) => { if (!mv[i]) return; const k = Math.min(num(l.kot), mv[i]); n.lines.push(Object.assign({}, l, { id: uid(), qty: mv[i], kot: k })); l.qty -= mv[i]; l.kot = Math.max(0, num(l.kot) - k); });
      o.lines = o.lines.filter(l => l.qty > 0);
      if (!o.lines.length) { o.status = 'merged'; o.mergedInto = ''; }
      put('order', o); saveOrder(n); CUR = n; render(); checkout(n);
    };
  };
  draw();
}
function voidOrder(o, fromCart) {
  if (!isOwner()) return toast('Only owner can delete');
  const fresh = !o.kots && o.status === 'open';
  openSheet(T(fromCart ? 'Cancel order' : 'Delete sale') + ' #' + o.no, `${area('vR', 'Reason for delete', '', 'e.g. customer left / wrong entry')}<button class="btn red full" id="vOk">🗑️ ${T(fromCart ? 'Cancel order' : 'Delete sale')}</button>`);
  $('vOk').onclick = () => {
    const r = gv('vR'); if (!r && !fresh) { $('vR').focus(); return toast('Fill required fields'); }
    if (!o.t) o.t = calc(o);
    o.prevStatus = o.status; o.status = 'void'; o.voidReason = r || '-'; o.voidBy = HUB.user; o.voidAt = Date.now(); put('order', o);
    closeSheet(); $('billWrap').classList.remove('show'); toast(fromCart ? 'Order cancelled' : 'Deleted');
    if (CUR && CUR.id === o.id) CUR = null; go(fromCart ? 'tables' : PAGE === 'order' ? 'sales' : PAGE);
  };
}

/* ---------- Checkout ---------- */
function checkout(o) {
  let method = (o.pay && o.pay.method) || 'Cash';
  const draw = () => {
    const c = calc(o);
    openSheet(T('Bill & Pay') + ' · ' + oLabel(o), `
      <div class="sub">${T('Discount')}</div>
      <div class="two"><div class="seg" style="margin:0"><button data-dt="rs" class="${o.discType !== '%' ? 'on' : ''}">Rs</button><button data-dt="%" class="${o.discType === '%' ? 'on' : ''}">%</button></div>
      <div class="fld" style="margin:0"><input id="pDisc" type="number" inputmode="decimal" value="${o.discVal || ''}" placeholder="0"></div></div>
      <label class="sw">${T('Service charge')} ${num(o.svcRate)}%<input type="checkbox" id="pSvc" ${o.svcOn ? 'checked' : ''}></label>
      <label class="sw">GST ${num(o.gstRate)}%<input type="checkbox" id="pGst" ${o.gstOn ? 'checked' : ''}></label>
      ${o.type === 'del' ? fld('pDel', 'Delivery charges', o.delCharge, 'number') : ''}
      <div class="tot" id="pTot"></div>
      <div class="sub">${T('Payment method')}</div>
      <div class="seg">${PAYS.map(m => `<button data-pm="${m}" class="${method === m ? 'on' : ''}">${T(m)}</button>`).join('')}</div>
      <div id="pExtra"></div>
      <div class="btns"><button class="btn ghost" id="pBill">🖨️ ${T('Print bill (unpaid)')}</button><button class="btn gold" id="pPaid">✓ ${T('Paid')}</button></div>`);
    const upd = () => {
      o.discVal = num(gv('pDisc')); o.svcOn = $('pSvc').checked; o.gstOn = $('pGst').checked; if ($('pDel')) o.delCharge = num(gv('pDel'));
      const k = calc(o);
      $('pTot').innerHTML = `<div><span>${T('Subtotal')}</span><span>${money(k.sub)}</span></div>${k.disc ? `<div><span>${T('Discount')}</span><span>− ${money(k.disc)}</span></div>` : ''}${k.svc ? `<div><span>${T('Service charge')}</span><span>${money(k.svc)}</span></div>` : ''}${k.gst ? `<div><span>GST</span><span>${money(k.gst)}</span></div>` : ''}${k.del ? `<div><span>${T('Delivery charges')}</span><span>${money(k.del)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(k.total)}</span></div>`;
      if ($('pRecv')) { const r = num(gv('pRecv')); $('pChg').textContent = r ? T('Change') + ': ' + money(r - k.total) : ''; }
    };
    const extra = () => {
      $('pExtra').innerHTML = method === 'Cash' ? `${fld('pRecv', 'Cash received', '', 'number')}<div class="hint" id="pChg" style="font-size:15px;font-weight:700;color:var(--m1)"></div>`
        : method === 'Udhaar' ? `${fld('pPh', 'Customer phone', o.phone, 'tel')}${fld('pNm', 'Customer name', o.name)}<div class="hint" id="pHint"></div>` : '';
      if ($('pRecv')) $('pRecv').oninput = upd;
      if ($('pPh')) { $('pPh').oninput = () => { const cu = custByPhone($('pPh').value); $('pHint').textContent = cu ? '✓ ' + (cu.name || '') + ' · ' + T('Balance') + ' ' + money(custBal(cu.id).bal) : ''; if (cu && !gv('pNm')) $('pNm').value = cu.name || ''; }; $('pPh').oninput(); }
      upd();
    };
    $('shBody').querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { o.discType = b.dataset.dt; draw(); });
    $('shBody').querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { method = b.dataset.pm; $('shBody').querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('on', x === b)); extra(); });
    ['pDisc', 'pDel'].forEach(id => { if ($(id)) $(id).oninput = upd; }); $('pSvc').onchange = upd; $('pGst').onchange = upd;
    extra();
    $('pBill').onclick = () => { upd(); if (o.phone) ensureCustomer(o); if (o.status === 'new') saveOrder(o); o.status = 'billed'; o.billedAt = Date.now(); put('order', o); closeSheet(); render(); printNow(billHtml(o)); };
    $('pPaid').onclick = () => {
      upd();
      if (method === 'Udhaar') { const ph = gv('pPh'); if (normPh(ph).length < 7) { $('pPh').focus(); return toast('Phone is needed for Udhaar'); } o.phone = ph; o.name = gv('pNm') || o.name; }
      if (o.phone) ensureCustomer(o);
      if (o.status === 'new') saveOrder(o);
      o.t = calc(o); o.pay = { method, recv: $('pRecv') ? num(gv('pRecv')) : 0 }; o.status = 'paid'; o.paidAt = Date.now(); o.date = dayKey(); o.paidBy = HUB.user;
      put('order', o); closeSheet(); CUR = null; render(); showBill(o, true);
    };
  };
  draw();
}

/* ---------- Bill / KOT print ---------- */
const W = () => (S().paper === '58' ? 'w58' : 'w80');
function rcHead() { const s = S(); return `<div class="c">${s.logo ? `<img class="lg" src="${esc(s.logo)}" alt="">` : ''}<h3>${esc(s.name || 'Restaurant')}</h3>${s.address ? esc(s.address) + '<br>' : ''}${s.phone ? '📞 ' + esc(s.phone) : ''}</div><hr>`; }
function billHtml(o) {
  const c = o.t || calc(o), s = S(), d = new Date(o.paidAt || o.billedAt || o.created);
  return `<div class="rc ${W()}">${rcHead()}
  ${o.status === 'void' ? '<div class="void">DELETED / CANCELLED</div>' : ''}
  <table><tr><td>Bill # <b>${esc(o.no)}</b></td><td class="n">${niceDay(dayKey(d))} ${niceTime(d)}</td></tr>
  <tr><td colspan="2">${esc(TYPES[o.type])}${o.type === 'dine' ? ' · ' + esc(TB(o.tableId).name || '') : o.tok ? ' · Token #' + o.tok : ''}${o.by ? ' · ' + esc(o.by) : ''}</td></tr>
  ${o.name || o.phone ? `<tr><td colspan="2">${esc(o.name || '')} ${esc(o.phone || '')}${o.address ? '<br>' + esc(o.address) : ''}</td></tr>` : ''}</table><hr>
  <table>${o.lines.map(l => `<tr><td>${esc(l.name)}${l.addons && l.addons.length ? '<br>&nbsp;+ ' + esc(l.addons.join(', ')) : ''}<br>&nbsp;${l.qty} × ${Math.round(l.price).toLocaleString('en-PK')}</td><td class="n">${Math.round(l.price * l.qty).toLocaleString('en-PK')}</td></tr>`).join('')}</table><hr>
  <table><tr><td>Subtotal</td><td class="n">${money(c.sub)}</td></tr>
  ${c.disc ? `<tr><td>Discount${o.discType === '%' ? ' ' + o.discVal + '%' : ''}</td><td class="n">- ${money(c.disc)}</td></tr>` : ''}
  ${c.svc ? `<tr><td>Service ${num(o.svcRate)}%</td><td class="n">${money(c.svc)}</td></tr>` : ''}
  ${c.gst ? `<tr><td>GST ${num(o.gstRate)}%</td><td class="n">${money(c.gst)}</td></tr>` : ''}
  ${c.del ? `<tr><td>Delivery</td><td class="n">${money(c.del)}</td></tr>` : ''}
  <tr class="big"><td>TOTAL</td><td class="n">${money(c.total)}</td></tr>
  ${o.pay ? `<tr><td>Paid by</td><td class="n">${esc(o.pay.method)}</td></tr>${o.pay.recv ? `<tr><td>Cash</td><td class="n">${money(o.pay.recv)}</td></tr><tr><td>Change</td><td class="n">${money(o.pay.recv - c.total)}</td></tr>` : ''}` : '<tr><td colspan="2" class="c">— UNPAID —</td></tr>'}</table><hr>
  <div class="c">${esc(s.footer || '')}<br><small>Qureshi Software Hub · 0315-1088246</small></div></div>`;
}
function kotHtml(o, delta) {
  return `<div class="rc ${W()} kot"><div class="c"><h3>KITCHEN ORDER (KOT)</h3></div><hr>
  <table><tr><td><b>${esc(o.type === 'dine' ? TB(o.tableId).name || '' : TYPES[o.type] + (o.tok ? ' #' + o.tok : ''))}</b></td><td class="n">#${esc(o.no)} · KOT ${num(o.kots)}</td></tr><tr><td colspan="2">🕒 ${niceTime(Date.now())}${o.by ? ' · ' + esc(o.by) : ''}</td></tr></table><hr>
  <table>${delta.map(l => `<tr><td class="big">${l.qty < 0 ? '✕ CANCEL ' + (-l.qty) : l.qty} × ${esc(l.name)}${l.addons && l.addons.length ? '<br>&nbsp;+ ' + esc(l.addons.join(', ')) : ''}${l.desc ? '<br>&nbsp;(' + esc(l.desc) + ')' : ''}${l.note ? '<br>&nbsp;📝 ' + esc(l.note) : ''}</td></tr>`).join('')}</table>
  ${o.note ? `<hr>Note: ${esc(o.note)}` : ''}<hr></div>`;
}
function printNow(html) {
  const mm = S().paper === '58' ? '58mm' : '80mm';
  $('printArea').innerHTML = `<style>@page{size:${mm} auto;margin:0}</style>` + html;
  setTimeout(() => { try { window.print(); } catch (e) { } }, 60);
}
let BILL = null;
function showBill(o, fresh) {
  BILL = o;
  const acts = [];
  if (o.status === 'paid' && isOwner()) acts.push(`<button class="btn red" data-bact="void">🗑️ ${T('Delete sale')}</button>`);
  if (fresh) acts.push(`<button class="btn gold" data-bact="new">＋ ${T('New order')}</button>`);
  if (o.status === 'void') acts.unshift(`<div class="card" style="width:100%">🗑️ <b>${esc(o.voidBy || '')}</b> · ${niceDay(dayKey(new Date(o.voidAt)))} ${niceTime(o.voidAt)}<br>${T('Reason for delete')}: ${esc(o.voidReason || '')}</div>`);
  $('billPage').innerHTML = billHtml(o) + (acts.length ? `<div class="btns" style="max-width:80mm;margin:0 auto 30px">${acts.join('')}</div>` : '');
  $('billWrap').classList.add('show');
  $('billPage').querySelectorAll('[data-bact]').forEach(b => b.onclick = () => { if (b.dataset.bact === 'void') voidOrder(o); else { $('billWrap').classList.remove('show'); CUR = null; go('order'); } });
}
$('billBack').onclick = () => { $('billWrap').classList.remove('show'); render(); };
$('billPrint').onclick = () => BILL && printNow(billHtml(BILL));
$('billWa').onclick = () => BILL && shareBill(BILL);

/* WhatsApp: bill ki tasveer (logo ke saath) share; na ho sake to text */
function loadImg(src) { return new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
async function billImage(o) {
  const s = S(), c = o.t || calc(o), Wd = 600, lines = [];
  const L = (l, r = '', st = '') => lines.push({ l, r, st });
  L('Bill # ' + o.no, niceDay(o.date) + ' ' + niceTime(o.paidAt || o.created));
  L(TYPES[o.type] + (o.type === 'dine' ? ' · ' + (TB(o.tableId).name || '') : o.tok ? ' · Token #' + o.tok : ''));
  if (o.name || o.phone) L((o.name || '') + ' ' + (o.phone || ''));
  L('-'); o.lines.forEach(l => { L(l.qty + ' × ' + l.name, Math.round(l.price * l.qty).toLocaleString('en-PK')); if (l.addons && l.addons.length) L('   + ' + l.addons.join(', '), '', 'sm'); }); L('-');
  L('Subtotal', money(c.sub)); if (c.disc) L('Discount', '- ' + money(c.disc)); if (c.svc) L('Service charge', money(c.svc)); if (c.gst) L('GST ' + num(o.gstRate) + '%', money(c.gst)); if (c.del) L('Delivery', money(c.del));
  L('TOTAL', money(c.total), 'big'); if (o.pay) L('Paid by', o.pay.method);
  const lg = await loadImg(s.logo), top = 200, H = top + lines.length * 34 + 110;
  const cv = document.createElement('canvas'); cv.width = Wd; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = '#FBF6EE'; x.fillRect(0, 0, Wd, H);
  const g = x.createLinearGradient(0, 0, Wd, 170); g.addColorStop(0, '#7A1F2B'); g.addColorStop(1, '#5A1520'); x.fillStyle = g; x.fillRect(0, 0, Wd, 170);
  if (lg) { x.save(); x.beginPath(); x.arc(70, 85, 46, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip(); x.drawImage(lg, 24, 39, 92, 92); x.restore(); }
  else { x.beginPath(); x.arc(70, 85, 46, 0, 7); x.fillStyle = '#D4A24C'; x.fill(); x.fillStyle = '#5A1520'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText((s.name || 'R').trim().charAt(0).toUpperCase(), 70, 101); }
  x.textAlign = 'left'; x.fillStyle = '#D4A24C'; x.font = 'bold 32px sans-serif'; x.fillText((s.name || 'Restaurant').slice(0, 26), 136, 78);
  x.fillStyle = '#fff'; x.font = '18px sans-serif'; x.fillText((s.address || '').slice(0, 44), 136, 108); x.fillText(s.phone || '', 136, 134);
  let y = top + 4;
  lines.forEach(r => {
    if (r.l === '-') { x.strokeStyle = '#D4A24C'; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(24, y - 10); x.lineTo(Wd - 24, y - 10); x.stroke(); x.setLineDash([]); y += 20; return; }
    x.fillStyle = r.st === 'big' ? '#7A1F2B' : '#2b1a1c'; x.font = r.st === 'big' ? 'bold 28px sans-serif' : r.st === 'sm' ? '16px sans-serif' : '20px sans-serif';
    x.textAlign = 'left'; x.fillText(String(r.l).slice(0, 40), 28, y); x.textAlign = 'right'; x.fillText(r.r, Wd - 28, y); y += r.st === 'big' ? 40 : 34;
  });
  x.textAlign = 'center'; x.fillStyle = '#7A1F2B'; x.font = 'italic 18px sans-serif'; x.fillText(s.footer || '', Wd / 2, H - 52);
  x.fillStyle = '#8a7470'; x.font = '13px sans-serif'; x.fillText('Qureshi Software Hub · 0315-1088246', Wd / 2, H - 24);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
function billText(o) {
  const c = o.t || calc(o), s = S();
  return `*${s.name || 'Restaurant'}*\nBill # ${o.no} · ${niceDay(o.date)}\n` + o.lines.map(l => `${l.qty} x ${l.name} = ${Math.round(l.price * l.qty)}`).join('\n') +
    `\n------\n${c.disc ? 'Discount: -' + c.disc + '\n' : ''}${c.svc ? 'Service: ' + c.svc + '\n' : ''}${c.gst ? 'GST: ' + c.gst + '\n' : ''}${c.del ? 'Delivery: ' + c.del + '\n' : ''}*Total: ${money(c.total)}*\n${s.footer || ''}`;
}
async function shareBill(o) {
  try {
    const b = await billImage(o), f = new File([b], 'bill-' + o.no + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: (S().name || '') + ' · Bill # ' + o.no }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  window.open('https://wa.me/' + (o.phone ? waNum(o.phone) : '') + '?text=' + encodeURIComponent(billText(o)), '_blank');
}

/* ---------- Menu forms (malik) ---------- */
function photoField(o) { return `<div class="fld"><label>${T('Photo')}</label><div class="phbox"><div class="ic" id="fPhPrev">${icon(o)}</div><div><input type="file" id="fPh" accept="image/*"><br>${o.photo ? `<button class="btn sm red" type="button" id="fPhDel" style="margin-top:6px">✕ ${T('Photo')}</button>` : ''}</div></div></div>`; }
function bindPhoto(o) {
  $('fPh').onchange = () => { const f = $('fPh').files[0]; if (f) resizePhoto(f).then(u => { o._ph = u; $('fPhPrev').innerHTML = `<img src="${u}" alt="">`; }); };
  if ($('fPhDel')) $('fPhDel').onclick = () => { o._ph = ''; $('fPhPrev').textContent = o.emoji || '🍽️'; };
}
function itemForm(id) {
  const o = id ? Object.assign({}, db.item[id]) : { catId: CAT && CAT !== '_deal' ? CAT : '', emoji: '🍽️' };
  const cats = list('category').sort((a, b) => num(a.sort) - num(b.sort)).map(c => [c.id, c.name]);
  openSheet(T(id ? 'Menu item' : 'Add item'), `${fld('fN', 'Name', o.name)}<div class="fld"><label>${T('Category')}</label><select id="fC">${opts(cats, o.catId)}</select></div>
    <div class="two">${fld('fP', 'Price', o.price, 'number')}${fld('fE', 'Emoji (if no photo)', o.emoji)}</div>${photoField(o)}
    ${area('fS', 'Sizes (one per line: Name = Price)', pairsText(o.sizes), 'Half = 900\nFull = 1600')}
    ${area('fA', 'Add-ons (one per line: Name = Price)', pairsText(o.addons), 'Extra cheese = 100')}
    <label class="sw">${T('Not available today')}<input type="checkbox" id="fOff" ${o.off ? 'checked' : ''}></label>
    <div class="btns"><button class="btn" id="fSave">${T('Save')}</button>${id ? `<button class="btn red" id="fDel">${T('Delete')}</button>` : ''}</div>`);
  bindPhoto(o);
  $('fSave').onclick = () => {
    const n = gv('fN'), sz = parsePairs(gv('fS')); if (!n || !gv('fC') || (!gv('fP') && !sz.length)) return toast('Fill required fields');
    Object.assign(o, { name: n, catId: gv('fC'), price: num(gv('fP')), emoji: gv('fE') || '🍽️', sizes: sz, addons: parsePairs(gv('fA')), off: $('fOff').checked });
    if (o._ph !== undefined) o.photo = o._ph; delete o._ph; put('item', o); closeSheet(); toast('Saved'); render();
  };
  if (id) $('fDel').onclick = () => { if (confirm(T('Are you sure?'))) { del('item', id); closeSheet(); toast('Deleted'); render(); } };
}
function catForm(id) {
  const o = id ? Object.assign({}, db.category[id]) : { sort: list('category').length + 1, emoji: '🍽️' };
  openSheet(T(id ? 'Category' : 'Add category'), `${fld('fN', 'Name', o.name)}<div class="fld"><label>${T('Menu type')}</label><select id="fG">${opts(GROUPS.map(([v, l]) => [v, T(l)]), o.group || 'all')}</select></div><div class="two">${fld('fE', 'Emoji (if no photo)', o.emoji)}${fld('fO', '#', o.sort, 'number')}</div>${photoField(o)}
    <div class="btns"><button class="btn" id="fSave">${T('Save')}</button>${id ? `<button class="btn red" id="fDel">${T('Delete')}</button>` : ''}</div>`);
  bindPhoto(o);
  $('fSave').onclick = () => { const n = gv('fN'); if (!n) return toast('Fill required fields'); Object.assign(o, { name: n, emoji: gv('fE'), sort: num(gv('fO')), group: gv('fG') }); if (o._ph !== undefined) o.photo = o._ph; delete o._ph; put('category', o); closeSheet(); toast('Saved'); render(); };
  if (id) $('fDel').onclick = () => { if (list('item').some(i => i.catId === id)) return toast(T('Items') + ' > 0'); if (confirm(T('Are you sure?'))) { del('category', id); closeSheet(); render(); } };
}
function dealForm(id) {
  const o = id ? Object.assign({}, db.deal[id]) : { emoji: '🎁' };
  openSheet(T(id ? 'Deals' : 'Add deal'), `${fld('fN', 'Name', o.name)}<div class="two">${fld('fP', 'Price', o.price, 'number')}${fld('fE', 'Emoji (if no photo)', o.emoji)}</div>
    <div class="fld"><label>${T('Menu type')}</label><select id="fG">${opts(GROUPS.map(([v, l]) => [v, T(l)]), o.group || 'all')}</select></div>
    ${area('fD', 'Deal items (what is included)', o.desc, '2 Zinger + Fries + 1.5L drink')}${photoField(o)}
    <div class="btns"><button class="btn" id="fSave">${T('Save')}</button>${id ? `<button class="btn red" id="fDel">${T('Delete')}</button>` : ''}</div>`);
  bindPhoto(o);
  $('fSave').onclick = () => { const n = gv('fN'); if (!n || !gv('fP')) return toast('Fill required fields'); Object.assign(o, { name: n, price: num(gv('fP')), emoji: gv('fE') || '🎁', desc: gv('fD'), group: gv('fG') }); if (o._ph !== undefined) o.photo = o._ph; delete o._ph; put('deal', o); closeSheet(); toast('Saved'); render(); };
  if (id) $('fDel').onclick = () => { if (confirm(T('Are you sure?'))) { del('deal', id); closeSheet(); render(); } };
}
function recvUdh(id) {
  const b = custBal(id);
  openSheet(T('Receive udhaar'), `<div class="hint">${T('Balance')}: <b>${money(b.bal)}</b></div>${fld('uA', 'Amount', b.bal > 0 ? b.bal : '', 'number')}<div class="fld"><label>${T('Payment method')}</label><select id="uM">${opts(PAYS.filter(p => p !== 'Udhaar').map(p => [p, T(p)]), 'Cash')}</select></div><button class="btn full" id="uOk">${T('Save')}</button>`);
  $('uOk').onclick = () => { const a = num(gv('uA')); if (a <= 0) return toast('Fill required fields'); put('payment', { custId: id, amount: a, method: gv('uM'), date: dayKey() }); closeSheet(); toast('Saved'); render(); };
}
function editCust(id) {
  const c = Object.assign({}, db.customer[id]);
  openSheet(T('Customer'), `${fld('eN', 'Name', c.name)}${fld('eP', 'Phone', c.phone, 'tel')}${area('eA', 'Address', c.address)}<button class="btn full" id="eOk">${T('Save')}</button>`);
  $('eOk').onclick = () => { Object.assign(c, { name: gv('eN'), phone: gv('eP'), address: gv('eA') }); put('customer', c); closeSheet(); render(); };
}
function saveSettings() {
  const s = S();
  Object.assign(s, { name: gv('stName'), phone: gv('stPhone'), address: gv('stAddr'), footer: gv('stFooter'), gstOn: $('stGst').checked, gstRate: num(gv('stGstR')), svcOn: $('stSvc').checked, svcRate: num(gv('stSvcR')), delCharge: num(gv('stDel')), paper: gv('stPaper'), ffOn: $('stFf').checked, rsOn: $('stRs').checked });
  if ($('stLogo')._u) s.logo = $('stLogo')._u;
  putSetting();
  const names = gv('stTables').split('\n').map(x => x.trim()).filter(Boolean), have = tables();
  names.forEach((n, i) => { const ex = have.find(t => t.name === n); if (ex) { if (ex.sort !== i + 1) { ex.sort = i + 1; put('rtable', ex); } } else put('rtable', { name: n, sort: i + 1 }); });
  have.filter(t => !names.includes(t.name) && !tableOrders(t.id).length).forEach(t => del('rtable', t.id));
  toast('Saved'); render();
}

/* ---------- Menu / drawer / zaban ---------- */
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });
$('topLogout').onclick = hubLogout;

/* Back: pehle popup/bill/menu band, phir app ka Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PAGE === 'customer') { go('customers'); return armBack(); }
  if (PAGE === 'deleted') { go('sales'); return armBack(); }
  if (PAGE !== 'home') { go('home'); return armBack(); }
  armBack();
});

/* ---------- Demo: Shahi Dhaba & Fast Food (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 11; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Shahi Dhaba', phone: '0300-1234567', address: 'Main GT Road, Gujranwala', footer: 'Shukriya! Phir tashreef layen.', svcOn: true, svcRate: 5, gstOn: false, gstRate: 16, delCharge: 150 });
  const U = id => 'https://images.unsplash.com/photo-' + id + '?w=320&h=320&fit=crop&q=70&auto=format';
  const C = (id, name, emoji, sort, group, ph) => put('category', { id, name, emoji, sort, group, photo: ph ? U(ph) : '' });
  C('c1', 'BBQ', '🍗', 1, 'rs', '1626074353765-517a681e40be'); C('c2', 'Karahi & Handi', '🍲', 2, 'rs', '1603894584373-5ac82b2ae398'); C('c5', 'Rice', '🍛', 3, 'rs', '1563379091339-03b21ab4a4f8'); C('c6', 'Naan & Roti', '🫓', 4, 'rs', '1655979284091-eea0e93405ee');
  C('c3', 'Burgers', '🍔', 5, 'ff', '1568901346375-23c9450c58cd'); C('c4', 'Pizza', '🍕', 6, 'ff', '1565299624946-b28f40a0ae38'); C('c9', 'Snacks', '🍟', 7, 'ff', '1573080496219-bb080dd4f877'); C('c10', 'Chinese', '🍜', 8, 'ff', '1585032226651-759b368d7246');
  C('c7', 'Drinks', '🥤', 9, 'all', '1556679343-c7306c1976bc'); C('c8', 'Desserts', '🍨', 10, 'all', '1497034825429-c343d7c6a68f');
  const I = (id, catId, name, emoji, price, ph, sizes, addons) => put('item', { id, catId, name, emoji, price, photo: ph ? U(ph) : '', sizes: sizes || [], addons: addons || [] });
  const sz = a => a.map(([n, p]) => ({ n, p }));
  I('i1', 'c1', 'Chicken Tikka', '🍗', 450, '1626074353765-517a681e40be'); I('i2', 'c1', 'Seekh Kabab (4 pcs)', '🍢', 520, '1599487488170-d11ec9c172f0'); I('i3', 'c1', 'Malai Boti', '🍖', 650, '1567188040759-fb8a883dc6d8'); I('i4', 'c1', 'Reshmi Kabab', '🍢', 600, '1610057099443-fde8c4d50f91'); I('i6', 'c1', 'Grilled Chicken', '🍗', 900, '1598515214211-89d3c73ae83b');
  I('i7', 'c2', 'Chicken Karahi', '🍲', 1600, '1603894584373-5ac82b2ae398', sz([['Half', 900], ['Full', 1600]])); I('i8', 'c2', 'Mutton Karahi', '🍲', 3200, '1596797038530-2c107229654b', sz([['Half', 1700], ['Full', 3200]])); I('i9', 'c2', 'Chicken Handi', '🥘', 1500, '1606471191009-63994c53433b', sz([['Half', 850], ['Full', 1500]])); I('i11', 'c2', 'Chicken Makhni', '🍲', 1400, '1631452180519-c014fe946bc7', sz([['Half', 800], ['Full', 1400]])); I('i10', 'c2', 'Daal Mash', '🥣', 450, '1585937421612-70a008356fbe'); I('i37', 'c2', 'Palak Paneer', '🥬', 650, '1589647363585-f4a7d3877b10');
  I('i21', 'c5', 'Chicken Biryani', '🍛', 380, '1563379091339-03b21ab4a4f8', sz([['Single', 380], ['Double', 650]]), sz([['Raita', 60], ['Salad', 50]])); I('i22', 'c5', 'Chicken Pulao', '🍚', 350, '1631515243349-e0cb75fb8d3a'); I('i38', 'c5', 'Mutton Pulao', '🍚', 650, '1633945274405-b6c8069047b0'); I('i39', 'c5', 'Thali (Daal, Sabzi, Rice)', '🍱', 550, '1546833999-b9f581a1996d');
  I('i24', 'c6', 'Naan', '🫓', 40, '1655979284091-eea0e93405ee'); I('i25', 'c6', 'Roghni Naan', '🫓', 70, '1655979284091-eea0e93405ee'); I('i26', 'c6', 'Garlic Naan', '🫓', 90, '1655979284091-eea0e93405ee'); I('i27', 'c6', 'Tandoori Roti', '🫓', 25, '1630409351241-e90e7f5e434d'); I('i28', 'c6', 'Paratha', '🫓', 80, '1630409351241-e90e7f5e434d');
  const bAdd = sz([['Extra Cheese', 80], ['Fries', 150], ['Jalapeno', 50]]);
  I('i12', 'c3', 'Zinger Burger', '🍔', 550, '1606755962773-d324e0a13086', null, bAdd); I('i13', 'c3', 'Beef Burger', '🍔', 650, '1568901346375-23c9450c58cd', null, bAdd); I('i40', 'c3', 'Chicken Cheese Burger', '🍔', 600, '1586190848861-99aa4a171e90', null, bAdd); I('i41', 'c3', 'Double Patty Burger', '🍔', 850, '1571091718767-18b5b1457add', null, bAdd);
  const pAdd = sz([['Extra Cheese', 150], ['Extra Topping', 200], ['Stuffed Crust', 250]]);
  I('i18', 'c4', 'Chicken Tikka Pizza', '🍕', 1200, '1565299624946-b28f40a0ae38', sz([['Small', 650], ['Medium', 1200], ['Large', 1750]]), pAdd); I('i19', 'c4', 'Chicken Fajita Pizza', '🍕', 1250, '1513104890138-7c749659a591', sz([['Small', 700], ['Medium', 1250], ['Large', 1800]]), pAdd); I('i20', 'c4', 'Cheese Lover Pizza', '🍕', 1300, '1574071318508-1cdbab80d002', sz([['Small', 750], ['Medium', 1300], ['Large', 1850]]), pAdd); I('i42', 'c4', 'Pepperoni Pizza', '🍕', 1350, '1628840042765-356cda07504e', sz([['Small', 750], ['Medium', 1350], ['Large', 1900]]), pAdd);
  I('i15', 'c9', 'French Fries', '🍟', 250, '1573080496219-bb080dd4f877', sz([['Regular', 250], ['Large', 400]]), sz([['Masala', 30], ['Cheese', 100]])); I('i5', 'c9', 'Chicken Wings (6 pcs)', '🍗', 480, '1626082927389-6cd097cdc6ec'); I('i17', 'c9', 'Nuggets (8 pcs)', '🍗', 450, '1562967914-608f82629710'); I('i14', 'c9', 'Chicken Shawarma', '🌯', 350, '1529006557810-274b9b2fc783', null, sz([['Extra Cheese', 80], ['Garlic Sauce', 40]])); I('i16', 'c9', 'Club Sandwich', '🥪', 520, '1528735602780-2552fd46c7af'); I('i43', 'c9', 'Samosa (2 pcs)', '🥟', 120, '1601050690597-df0568f70950');
  I('i23', 'c10', 'Egg Fried Rice', '🍚', 550, '1603133872878-684f208fb84b'); I('i44', 'c10', 'Chicken Chowmein', '🍜', 600, '1585032226651-759b368d7246'); I('i45', 'c10', 'Spaghetti', '🍝', 700, '1600803907087-f56d462fd26b');
  I('i29', 'c7', 'Cold Drink', '🥤', 120, '1556679343-c7306c1976bc', sz([['Regular', 120], ['1.5 Litre', 250]])); I('i30', 'c7', 'Mineral Water', '💧', 80, '1523362628745-0c100150b504', sz([['Small', 80], ['Large', 150]])); I('i31', 'c7', 'Strawberry Shake', '🥤', 350, '1568909344668-6f14a07b56a0'); I('i32', 'c7', 'Doodh Patti Chai', '☕', 100, '1571934811356-5cc061b6821f'); I('i33', 'c7', 'Fresh Lime', '🍋', 150, '1551024709-8f23befc6f87'); I('i46', 'c7', 'Mint Margarita', '🍹', 250, '1595981267035-7b04ca84a82d'); I('i47', 'c7', 'Oreo Shake', '🥤', 450, '1563805042-7684c019e1cb');
  I('i36', 'c8', 'Ice Cream', '🍨', 250, '1497034825429-c343d7c6a68f'); I('i34', 'c8', 'Zarda', '🍚', 200, '1666190092689-e3968aa0c32c'); I('i35', 'c8', 'Tiramisu Cake', '🍰', 400, '1571877227200-a0d98ea607e9'); I('i48', 'c8', 'Chocolate Brownie', '🍫', 350, '1606312619070-d48b4c652a52');
  put('deal', { id: 'd1', name: 'Family Deal', emoji: '👨‍👩‍👧', price: 3200, photo: U('1546833999-b9f581a1996d'), group: 'rs', desc: 'Full Chicken Karahi + 6 Naan + Raita + 1.5L Drink' });
  put('deal', { id: 'd2', name: 'Zinger Deal', emoji: '🍔', price: 750, photo: U('1550547660-d9450f859349'), group: 'ff', desc: 'Zinger Burger + Fries + Regular Drink' });
  put('deal', { id: 'd3', name: 'Pizza Party', emoji: '🍕', price: 2600, photo: U('1600628421055-4d30de868b8f'), group: 'ff', desc: '2 Medium Pizza + 1.5L Drink' });
  put('deal', { id: 'd4', name: 'BBQ Platter', emoji: '🍢', price: 2400, photo: U('1617692855027-33b14f061079'), group: 'rs', desc: 'Tikka + Seekh Kabab + Malai Boti + 4 Naan' });
  db.setting.ffOn = true; db.setting.rsOn = true;
  for (let i = 1; i <= 12; i++) put('rtable', { id: 't' + i, name: 'T-' + i, sort: i });
  const cn = ['Ahmed Raza', 'Bilal Hussain', 'Usman Tariq', 'Hamza Ali', 'Saad Qureshi', 'Fahad Iqbal', 'Ali Haider', 'Zain Abbas', 'Kashif Mehmood', 'Imran Shah', 'Nouman Akhtar', 'Waqas Butt'];
  const areas = ['Satellite Town', 'Model Town', 'Peoples Colony', 'DC Colony', 'Civil Lines', 'Gulshan Colony'];
  const cs = cn.map((n, i) => put('customer', { id: 'u' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'House ' + (10 + rnd(300)) + ', ' + areas[rnd(areas.length)] }));
  const items = list('item'), deals = list('deal'), staff = ['Cashier Asif', 'Waiter Nadeem', 'Owner'];
  const mkLine = () => {
    if (!rnd(7)) { const d = deals[rnd(deals.length)]; return { id: uid(), dealId: d.id, name: d.name, emoji: d.emoji, photo: d.photo, price: d.price, qty: 1, kot: 1, desc: d.desc }; }
    const it = items[rnd(items.length)]; let name = it.name, price = it.price, size = '';
    if (it.sizes.length) { const s = it.sizes[rnd(it.sizes.length)]; name += ' (' + s.n + ')'; price = s.p; size = s.n; }
    const q = it.catId === 'c6' ? 2 + rnd(5) : 1 + (rnd(4) ? 0 : 1);
    return { id: uid(), itemId: it.id, name, emoji: it.emoji, photo: it.photo, price, size, qty: q, kot: q };
  };
  const now = new Date(); let no = 1000;
  for (let back = 30; back >= 0; back--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), dk = dayKey(day);
    const cnt = back ? 18 + rnd(16) : 14; let tok = 0;
    for (let k = 0; k < cnt; k++) {
      const type = ['dine', 'dine', 'dine', 'take', 'take', 'del'][rnd(6)];
      let t = new Date(day.getTime() + (12 + rnd(11)) * 36e5 + rnd(60) * 6e4);
      if (!back) t = new Date(Math.max(day.getTime() + 6e4, now.getTime() - (30 + rnd(360)) * 6e4));
      const o = newOrder(type, type === 'dine' ? 't' + (1 + rnd(12)) : ''); o.id = 'o' + (no + 1); o.no = ++no; o.created = t.getTime() - 25 * 6e4; o.date = dk; o.by = staff[rnd(3)];
      if (type !== 'dine') o.tok = ++tok;
      const n = 1 + rnd(4); for (let j = 0; j < n; j++) o.lines.push(mkLine());
      if (type === 'del' || !rnd(6)) { const c = cs[rnd(cs.length)]; Object.assign(o, { custId: c.id, name: c.name, phone: c.phone, address: c.address }); }
      if (!rnd(9)) { o.discType = rnd(2) ? '%' : 'rs'; o.discVal = o.discType === '%' ? 10 : 100; }
      const m = o.custId && !rnd(8) ? 'Udhaar' : ['Cash', 'Cash', 'Cash', 'JazzCash', 'EasyPaisa', 'Card'][rnd(6)];
      o.status = 'paid'; o.t = calc(o); o.pay = { method: m, recv: 0 }; o.paidAt = t.getTime(); o.kots = 1;
      if (!rnd(40)) { o.status = 'void'; o.voidReason = ['Customer left', 'Wrong entry', 'Order changed'][rnd(3)]; o.voidBy = 'Owner'; o.voidAt = t.getTime() + 6e5; }
      put('order', o);
    }
  }
  cs.slice(0, 5).forEach((c, i) => { const b = custBal(c.id).due; if (b) put('payment', { id: 'p' + i, custId: c.id, amount: Math.round(b * 0.5 / 100) * 100, method: 'Cash', date: dayKey(new Date(Date.now() - (2 + i) * 864e5)) }); });
  // Abhi chalte tables (namoona jaisa): T-1, T-4, T-7, T-11 busy; T-3, T-8 bill due; ek take away
  const run = (tid, st, lines) => { const o = newOrder('dine', tid); o.id = 'r' + tid; o.no = ++no; o.status = st; o.created = Date.now() - (20 + rnd(40)) * 6e4; o.by = 'Waiter Nadeem'; o.kots = 1; lines.forEach(([id, q, s]) => { const it = db.item[id]; let p = it.price, nm = it.name; if (s !== undefined) { p = it.sizes[s].p; nm += ' (' + it.sizes[s].n + ')'; } o.lines.push({ id: uid(), itemId: id, name: nm, emoji: it.emoji, price: p, qty: q, kot: q }); }); if (st === 'billed') o.billedAt = Date.now() - 5 * 6e4; put('order', o); };
  run('t1', 'open', [['i1', 2], ['i24', 4], ['i29', 2, 0], ['i34', 2]]); run('t4', 'open', [['i7', 1, 1], ['i24', 4], ['i29', 2, 0]]); run('t7', 'open', [['i14', 1], ['i15', 1, 0]]);
  run('t11', 'open', [['i8', 1, 1], ['i26', 6]]); run('t3', 'billed', [['i21', 3, 0], ['i30', 2, 1]]); run('t8', 'billed', [['i12', 2], ['i29', 2, 0]]);
  const ta = newOrder('take', ''); Object.assign(ta, { id: 'rtake', no: ++no, tok: 99, status: 'open', created: Date.now() - 8 * 6e4, by: 'Cashier Asif', name: 'Walk-in', kots: 1 }); ta.lines.push({ id: uid(), itemId: 'i12', name: 'Zinger Burger', emoji: '🍔', price: 550, qty: 1, kot: 1 }); put('order', ta);
  db.sync.dirty = {}; SEEDING = false; lsS(KEY, db);
}

/* ---------- Platform login ---------- */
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
  if (DEMO) { seedDemo(); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
async function hubLogout() { menu(false); if (!DEMO) { try { await Cloud.sync(); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
hubBoot();
