/* Welding Workshop (Qureshi Software Hub module, hub code ww, table welding_workshop_records). 23 Dec 2026.
   Gate, grill, shed, railing banane walon ke liye: quotation (naap ya wazan), order, design photo, material stock,
   karigar (haazri, dihari, theka, payment), kharche, har kaam ka munafa, customer khata.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'ww', TBL = 'welding_workshop_records', LS = 'qsh_welding_workshop_', BUCKET = 'welding-workshop-design-photos';
const KINDS = ['customer', 'order', 'payment', 'material', 'move', 'worker', 'attend', 'theka', 'wpay', 'expense'];
const STAFF_KINDS = ['customer', 'order', 'payment', 'move'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(num(n) * 100) / 100;
const fmt = n => r2(n).toLocaleString('en-PK');
const money = n => { const v = Math.round(num(n)); return QshRs(LG(), (v < 0 ? '-' : '') + 'Rs ' + Math.abs(v).toLocaleString('en-PK')); };
const sum = (a, f) => a.reduce((t, x) => t + num(f(x)), 0);
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const monthOf = s => String(s || '').slice(0, 7);
const addMonth = (s, n) => { const [y, m] = s.split('-').map(Number); return dayKey(new Date(y, m - 1 + n, 1)).slice(0, 7); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = new Proxy([], { get: (a, i) => QshMonths(LG())[i] }); // mahinon ke naam chuni hui zubaan mein
const niceDay = s => { if (!s) return '-'; const [y, m, d] = s.split('-'); return +d + ' ' + MONTHS[+m - 1] + ' ' + y; };
const niceMonth = s => { const [y, m] = s.split('-'); return MONTHS[+m - 1] + ' ' + y; };

/* ---------- Zaban: English default, Roman Urdu. Chuni hui zaban mein har cheez (Irum 23 Dec) ---------- */
const UR = {
  'Dashboard': 'Dashboard', 'Orders': 'Orders', 'Order': 'Order', 'New Quotation': 'Naya Rate', 'Edit quotation': 'Rate badlein', 'Edit order': 'Order badlein', 'Quotations': 'Rate diye hue', 'Quotation': 'Rate (Quotation)',
  'Material': 'Material', 'Material Stock': 'Material ka Stock', 'Customers': 'Customers', 'Customer': 'Customer', 'Balance Due': 'Baqaya Raqam', 'Attendance': 'Haazri', 'Workers': 'Karigar', 'Worker': 'Karigar',
  'Expenses': 'Kharche', 'Profit Report': 'Munafa Report', 'Settings': 'Settings', 'Language': 'Zaban', 'Logout': 'Logout', 'Back': 'Wapas', 'Print': 'Print', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham',
  'Quoted': 'Rate diya', 'Booked': 'Pakka order', 'In work': 'Kaam jari', 'Ready': 'Tayyar', 'Delivered': 'De diya', 'Cancelled': 'Cancel', 'Late': 'Late', 'Active': 'Jari', 'All': 'Sab',
  'Save': 'Save karein', 'Delete': 'Mitayein', 'Edit': 'Badlein', 'Search': 'Talash karein', 'Nothing here': 'Abhi kuch nahi', 'See all': 'Sab dekhein', 'Select': 'Chunein', 'Date': 'Tareekh', 'Note': 'Note', 'Amount': 'Raqam', 'Name': 'Naam', 'Phone': 'Phone', 'Address': 'Pata',
  'WhatsApp number': 'WhatsApp number', 'Total': 'Kul', 'Paid': 'Mil chuke', 'Balance': 'Baqaya', 'Advance': 'Advance', 'Method': 'Tareeqa', 'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya',
  'Cash': 'Naqad', 'Bank transfer': 'Bank transfer', 'EasyPaisa': 'EasyPaisa', 'JazzCash': 'JazzCash', 'Cheque': 'Cheque',
  'Fill required fields': 'Zaroori khaane bharein', 'Amount cannot be negative': 'Raqam minus mein nahi ho sakti', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.',
  'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi',
  'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein',
  'Jobs in work': 'Jari kaam', 'Ready to deliver': 'Dene ke liye tayyar', 'Received today': 'Aaj ki wasooli', 'To receive': 'Lene hain', 'Delivery dates': 'Dene ki tareekhein', 'Late or due in 7 days': 'Late ya 7 din mein dene wale', 'Material running low': 'Material kam reh gaya', 'Left': 'Baqi', 'Waiting quotations': 'Jin ka jawab baqi', 'Workers today': 'Aaj ke karigar', 'Attendance not marked yet': 'Abhi haazri nahi lagi', 'present': 'haazir', 'days late': 'din late', 'Today': 'Aaj',
  'Customer name': 'Customer ka naam', 'Work name': 'Kaam ka naam', 'Site address': 'Kaam ki jagah', 'Items': 'Kaam ki tafseel', 'Item': 'Cheez', 'Add item': 'Cheez add karein', 'Rate by': 'Rate kis hisaab se', 'Square foot': 'Square foot', 'Running foot': 'Running foot', 'Weight (kg)': 'Wazan (kg)', 'Per piece': 'Fi piece',
  'Width': 'Chorai', 'Height': 'Unchai', 'Length': 'Lambai', 'feet': 'foot', 'inch': 'inch', 'Pieces': 'Tadaad', 'Total weight (kg)': 'Kul wazan (kg)', 'Rate': 'Rate', 'Details (pipe, sheet, design)': 'Tafseel (pipe, sheet, design)', 'Fitting / transport charges': 'Fitting / kiraya', 'Discount': 'Riayat', 'Delivery date': 'Dene ki tareekh', 'Save quotation': 'Rate save karein', 'Save order': 'Order save karein', 'Old customer': 'Purana customer',
  'Write the customer name': 'Customer ka naam likhein', 'Write at least one item with size and rate': 'Kam se kam ek cheez ka naap aur rate likhein', 'Size or rate is missing': 'Naap ya rate nahi likha', 'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'Leave without saving?': 'Save kiye baghair wapas jayein?', 'This number is already saved for': 'Ye number pehle se is naam par hai', 'Use that customer?': 'Wohi customer rakhein?',
  'Confirm order': 'Order pakka karein', 'Start work': 'Kaam shuru karein', 'Mark ready': 'Tayyar ho gaya', 'Deliver': 'Customer ko de dein', 'One step back': 'Ek qadam wapas', 'Cancel order': 'Order cancel karein', 'Reason': 'Wajah', 'View quotation': 'Rate ka kaghaz', 'View bill': 'Bill dekhein', 'Tell customer it is ready': 'Customer ko tayyar ka message', 'Order confirmed': 'Order pakka ho gaya', 'Received now': 'Abhi kitne mile', 'Booked on': 'Order ki tareekh', 'Quoted on': 'Rate ki tareekh', 'Delivered on': 'Kis din diya', 'Written by': 'Kis ne likha',
  'Payments': 'Payments', 'Add payment': 'Payment likhein', 'Received': 'Mile', 'Returned to customer': 'Customer ko wapas diye', 'Payment type': 'Payment ki qism', 'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?', 'To return': 'Wapas dene hain',
  'Design photos': 'Design ki photos', 'Add photo': 'Photo lagayein', 'Internet is needed for photos': 'Photo ke liye internet chahiye', 'Saving photo...': 'Photo save ho rahi hai...', 'Photo not saved': 'Photo save nahi hui',
  'Material used': 'Laga hua material', 'From stock': 'Stock se', 'Bought for this job': 'Is kaam ke liye khareeda', 'Labour': 'Mazdoori', 'Add contract work': 'Theka likhein', 'Job expenses': 'Kaam ke kharche', 'Add expense': 'Kharcha likhein', 'Profit on this job': 'Is kaam ka munafa', 'Job total': 'Kaam ki raqam', 'Profit': 'Munafa', 'Loss': 'Nuqsan', 'days': 'din', 'Daily wage work': 'Dihari', 'Contract work': 'Theka',
  'Quantity': 'Miqdar', 'What was bought': 'Kya khareeda', 'Shop / supplier': 'Dukan / supplier', 'Stock left': 'Stock mein', 'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'First add material to the stock': 'Pehle stock mein material add karein',
  'Add material': 'Material add karein', 'Unit': 'Paimana', 'Stock in hand': 'Abhi maujood', 'Rate per unit': 'Fi unit rate', 'Warn when less than': 'Is se kam ho to batao', 'Stock value': 'Stock ki qeemat', 'Material bought': 'Material khareeda', 'Buy': 'Khareed', 'Use on job': 'Kaam par lagaya', 'Correct stock': 'Stock theek karein', 'Actual stock now': 'Asal mein kitna hai', 'Bought': 'Khareeda', 'Used': 'Laga', 'Corrected': 'Theek kiya', 'Average rate': 'Ausat rate', 'History': 'Record', 'Job': 'Kaam', 'Low': 'Kam', 'Stock at start': 'Shuru ka stock', 'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye mit nahi sakta.',
  'kg': 'kg', 'foot': 'foot', 'length': 'length', 'sheet': 'sheet', 'piece': 'piece', 'packet': 'packet', 'litre': 'litre', 'cylinder': 'cylinder',
  'Add customer': 'Customer add karein', 'Old balance': 'Purana baqaya', 'Account': 'Khata', 'Work': 'Kaam', 'Send balance on WhatsApp': 'WhatsApp par baqaya bhejein', 'WhatsApp number is missing': 'WhatsApp number nahi likha', 'Nobody owes you': 'Kisi se kuch nahi lena', 'Extra payment': 'Zaid payment', 'Payment is set against the oldest unpaid work first.': 'Payment pehle sab se purane baqaye mein lagti hai.',
  'Add worker': 'Karigar add karein', 'Paid by': 'Hisaab', 'Daily wage': 'Dihari', 'Contract (theka)': 'Theka', 'Wage per day': 'Ek din ki dihari', 'Old balance to pay': 'Purana dena baqi', 'Working now': 'Abhi kaam par hai', 'Yes': 'Haan', 'Earned': 'Kamaya', 'Given': 'Diya', 'To pay': 'Dena hai', 'Advance with worker': 'Karigar par advance', 'Pay worker': 'Karigar ko dein', 'Payment / advance': 'Payment / advance', 'Settled': 'Hisaab saaf', 'Left work': 'Kaam chhor diya', 'Send account on WhatsApp': 'WhatsApp par hisaab bhejein',
  'Present': 'Haazir', 'Half day': 'Aadha din', 'Absent': 'Ghair haazir', 'Which job?': 'Kis kaam par?', 'General work': 'Aam kaam', 'Overtime hours': 'Overtime ghante', 'Wages of this day': 'Is din ki dihari', 'Add daily wage workers first': 'Pehle dihari wale karigar add karein', 'A future date cannot be marked': 'Aane wale din ki haazri nahi lagti', 'overtime': 'overtime', 'hours': 'ghante',
  'Expense type': 'Kharche ki qism', 'Shop expense (no job)': 'Dukan ka kharcha (kisi kaam ka nahi)', 'Electricity': 'Bijli', 'Shop rent': 'Dukan ka kiraya', 'Gas / cylinder': 'Gas / cylinder', 'Transport': 'Kiraya / gaadi', 'Tools & repair': 'Auzaar aur marammat', 'Food & tea': 'Khana aur chai', 'Paint': 'Rang', 'Other': 'Doosra',
  'Work delivered': 'Jo kaam diya', 'Material cost': 'Material ka kharcha', 'Labour cost': 'Mazdoori', 'Profit from jobs': 'Kaamon ka munafa', 'Shop expenses': 'Dukan ke kharche', 'Labour not on any job': 'Mazdoori jo kisi kaam par nahi', 'Net profit': 'Asal munafa', 'Net loss': 'Asal nuqsan', 'Cash this month': 'Is mahine ki naqdi', 'Received from customers': 'Customers se mile', 'Given to workers': 'Karigaron ko diye', 'Expenses paid': 'Kharche', 'Profit of each job': 'Har kaam ka munafa', 'Profit counts jobs delivered in this month, with all their costs.': 'Munafa un kaamon ka hai jo is mahine de diye, un ke saare kharchon samet.',
  'Business name': 'Dukan ka naam', 'Quotation is valid for (days)': 'Rate kitne din tak hai', 'Note on quotation': 'Rate ke neeche note', 'Note on bill': 'Bill ke neeche note', 'Usual delivery time (days)': 'Aam taur par kitne din mein dete hain',
  'QUOTATION': 'QUOTATION', 'BILL': 'BILL', 'No': 'No', 'To': 'Naam', 'Site': 'Jagah', 'Size': 'Naap', 'Valid until': 'Is tareekh tak', 'Signature': 'Dastakhat', 'For': 'Az taraf', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein', 'sq ft': 'sq ft', 'ft': 'ft', 'pcs': 'adad',
  'Assalam o Alaikum': 'Assalam o Alaikum', 'your work is ready': 'aap ka kaam tayyar hai', 'Your balance is': 'Aap ka baqaya hai', 'Your account': 'Aap ka hisaab', 'Thank you': 'Shukriya', 'First remove its payments and costs': 'Pehle is ki payments aur kharche hatayein'
};
const URNO = 'Nahi'; // 'No' upar number ke liye hai
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
const MISSING = new Set();
const T = s => { if (!(s in UR)) MISSING.add(s); return LANG !== 'en' && s in UR ? LX(s, UR[s]) : s; };
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'printArea', 'pageForm', 'rc', 'toast']);
}
const UNITS = ['kg', 'foot', 'length', 'sheet', 'piece', 'packet', 'litre', 'cylinder'];
const METHODS = ['Cash', 'Bank transfer', 'EasyPaisa', 'JazzCash', 'Cheque'];
const EXP = ['Electricity', 'Shop rent', 'Gas / cylinder', 'Transport', 'Tools & repair', 'Food & tea', 'Paint', 'Other'];
const MODES = { sqft: 'Square foot', rft: 'Running foot', kg: 'Weight (kg)', pc: 'Per piece' };
const ST = { quote: 'Quoted', booked: 'Booked', working: 'In work', ready: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled' };
const FLOW = ['quote', 'booked', 'working', 'ready', 'delivered'];
const tOpts = a => a.map(x => [x, T(x)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', validDays: 7, days: 10, quoteNote: '', billNote: '' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(defSetting(), db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory is full. Data was not saved.'); Cloud.later(); }
const list = kind => Object.values(db[kind]);
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const photosOn = () => !HIDE.hide_photos;
const C = id => db.customer[id] || {}, M = id => db.material[id] || {}, W = id => db.worker[id] || {}, O = id => db.order[id] || {};

/* ---------- Hisaab ---------- */
/* Naap se miqdar: sqft = chorai x unchai x tadaad, rft = lambai x tadaad, kg = kul wazan, pc = tadaad. 2 hindse tak, taake bill par zarb sahi bane. */
const feet = (f, i) => num(f) + num(i) / 12;
function qtyOf(i) {
  const n = i.pcs === '' || i.pcs === undefined ? 1 : num(i.pcs);
  if (i.mode === 'sqft') return r2(feet(i.wf, i.wi) * feet(i.hf, i.hi) * n);
  if (i.mode === 'rft') return r2(feet(i.wf, i.wi) * n);
  if (i.mode === 'kg') return r2(i.kg);
  return r2(n);
}
const amtOf = i => Math.round(qtyOf(i) * num(i.rate));
const ftIn = (f, i) => `${num(f)}'${num(i) ? num(i) + '"' : ''}`;
function sizeTxt(i) { const n = num(i.pcs) || 1; if (i.mode === 'sqft') return `${ftIn(i.wf, i.wi)} × ${ftIn(i.hf, i.hi)}${n > 1 ? ' × ' + n : ''}`; if (i.mode === 'rft') return ftIn(i.wf, i.wi) + (n > 1 ? ' × ' + n : ''); return ''; }
const qUnit = i => T({ sqft: 'sq ft', rft: 'ft', kg: 'kg', pc: 'pcs' }[i.mode]);
const subOf = o => sum(o.items || [], amtOf);
const totalOf = o => subOf(o) + num(o.extra) - num(o.disc);
const real = o => o.status !== 'quote' && o.status !== 'cancelled';
const openO = o => ['booked', 'working', 'ready'].includes(o.status);
/* Ek dafa ginti, phir data badalne tak wohi (VER) */
let IX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, pay: {}, cpay: {}, mat: {}, lab: {}, exp: {}, stk: {}, bq: {}, ba: {}, earn: {}, wpaid: {}, cord: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); };
  list('payment').forEach(p => { add(x.pay, p.orderId, p.amount); add(x.cpay, p.custId, p.amount); });
  list('move').forEach(m => {
    if (m.type === 'use' || m.type === 'direct') add(x.mat, m.orderId, m.amount);
    if (m.type === 'buy') { add(x.stk, m.matId, m.qty); add(x.bq, m.matId, m.qty); add(x.ba, m.matId, m.amount); }
    if (m.type === 'use') add(x.stk, m.matId, -m.qty);
    if (m.type === 'adjust') add(x.stk, m.matId, m.qty);
  });
  list('attend').forEach(a => { add(x.lab, a.orderId, a.amount); add(x.earn, a.workerId, a.amount); });
  list('theka').forEach(a => { add(x.lab, a.orderId, a.amount); add(x.earn, a.workerId, a.amount); });
  list('wpay').forEach(a => add(x.wpaid, a.workerId, a.amount));
  list('expense').forEach(a => add(x.exp, a.orderId, a.amount));
  list('order').forEach(o => { if (real(o)) add(x.cord, o.custId, o.total); });
  return IX = x;
}
const paidOf = o => ix().pay[o.id] || 0;
const balOf = o => (real(o) ? num(o.total) : 0) - paidOf(o);
const custBal = id => num(C(id).open) + (ix().cord[id] || 0) - (ix().cpay[id] || 0);
const stockOf = id => r2(num(M(id).openQty) + (ix().stk[id] || 0));
const avgRate = id => { const m = M(id), q = num(m.openQty) + (ix().bq[id] || 0); return q > 0 ? (num(m.openQty) * num(m.openRate) + (ix().ba[id] || 0)) / q : num(m.openRate); };
const costOf = o => { const x = ix(), m = x.mat[o.id] || 0, l = x.lab[o.id] || 0, e = x.exp[o.id] || 0; return { m, l, e, all: m + l + e, profit: (real(o) ? num(o.total) : 0) - m - l - e }; };
const wkBal = id => num(W(id).open) + (ix().earn[id] || 0) - (ix().wpaid[id] || 0); // + dena hai, - advance
const attAmt = (st, ot, wage) => Math.round((st === 'P' ? num(wage) : st === 'H' ? num(wage) / 2 : 0) + (st === 'A' ? 0 : num(ot) * num(wage) / 8));
function nextNo() { let m = 100; list('order').forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
const byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at), byName = (a, b) => String(a.name).localeCompare(b.name);
const jobOpts = sel => list('order').filter(o => openO(o) || o.id === sel).sort(byNo).map(o => [o.id, '#' + o.no + ' ' + o.title + ' · ' + (C(o.custId).name || '')]);

/* ---------- Cloud sync ---------- */
const Cloud = (() => {
  let ready = false, busy = false, tm = null;
  async function pull() {
    const S = db.sync, ask = (op, at) => { let q = sb.from(TBL).select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(1000); return at ? q[op]('updated_at', at) : q; };
    // 10 second pehle se: do phone ek saath likhein to koi entry reh na jaye
    let q = ask('gte', S.pullAt && new Date(new Date(S.pullAt) - 10000).toISOString()), ch = 0, more = true;
    while (more) {
      const { data, error } = await q; if (error) throw error;
      (data || []).forEach(r => {
        if (!S.pullAt || r.updated_at > S.pullAt) S.pullAt = r.updated_at;
        const k = r.kind + '|' + r.id;
        if (S.dirty[k]) return; // phone ki tabdeeli pehle jayegi
        if (r.kind === 'setting') { if (r.id === 'main') { const n = Object.assign(defSetting(), r.data || {}); if (JSON.stringify(n) !== JSON.stringify(db.setting)) { db.setting = n; ch++; } } return; }
        if (!db[r.kind]) return;
        if (r.deleted) { if (db[r.kind][r.id]) { delete db[r.kind][r.id]; ch++; } return; }
        const o = Object.assign({}, r.data, { id: r.id });
        if (JSON.stringify(db[r.kind][r.id]) !== JSON.stringify(o)) { db[r.kind][r.id] = o; ch++; }
      });
      more = data && data.length === 1000;
      if (more) q = ask('gt', data[data.length - 1].updated_at);
    }
    return ch;
  }
  async function sync() {
    if (DEMO || !ready || busy || !navigator.onLine) { note(); return; }
    busy = true; const S = db.sync;
    try {
      const snap = Object.assign({}, S.dirty), rows = [], bad = {};
      Object.keys(snap).forEach(k => {
        const i = k.indexOf('|'), kind = k.slice(0, i), id = k.slice(i + 1);
        if (kind === 'setting') { if (isOwner()) rows.push({ business_id: HUB.bid, kind, id, data: db.setting, deleted: false }); return; }
        const o = db[kind] && db[kind][id];
        if (snap[k] > 0 && o) { const d = Object.assign({}, o); delete d.id; rows.push({ business_id: HUB.bid, kind, id, data: d, deleted: false }); }
        else if (snap[k] < 0) { const d = Object.assign({}, (S.gone || {})[k] || {}); delete d.id; rows.push({ business_id: HUB.bid, kind, id, data: d, deleted: true }); }
      });
      for (let i = 0; i < rows.length; i += 300) {
        const part = rows.slice(i, i + 300), up = r => sb.from(TBL).upsert(r, { onConflict: 'business_id,kind,id' });
        const { error } = await up(part);
        // Ek kharab entry baaqi sab ko na roke; jo na jaye wo line mein rahe
        if (error) { let n = 0; for (const r of part) { const { error: e2 } = await up([r]); if (e2) { n++; bad[r.kind + '|' + r.id] = 1; console.log('push', r.kind, e2.message); } } if (n === part.length) throw error; }
      }
      Object.keys(snap).forEach(k => { if (!bad[k] && S.dirty[k] === snap[k]) { delete S.dirty[k]; if (S.gone) delete S.gone[k]; } });
      const ch = await pull(); S.first = true; VER++; lsS(KEY, db); if (ch && PAGE !== 'form') render();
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
const opts = (arr, sel, blankLbl) => (blankLbl !== undefined ? `<option value="">${esc(blankLbl)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
const empty = (t = 'Nothing here') => `<div class="empty">${T(t)}</div>`;
const kv = a => `<div class="kv">${a.filter(x => x && x[1] !== '' && x[1] !== undefined && x[1] !== null).map(([l, v, c]) => `<span>${T(l)}</span><b class="${c || ''}">${esc(v)}</b>`).join('')}</div>`;
const stat = (n, l, v, goTo) => `<${goTo ? `button data-go="${goTo}"` : 'div'} class="stat s${n}"><span>${T(l)}</span><b>${v}</b></${goTo ? 'button' : 'div'}>`;
const tag = o => `<span class="tag t-${o.status}">${T(ST[o.status])}</span>${isLate(o) ? ` <span class="tag t-late">${T('Late')}</span>` : ''}`;
const isLate = o => (o.status === 'booked' || o.status === 'working') && o.due && o.due < dayKey();
const row = (attr, l, small, r, rs = '') => `<div class="row ${attr ? 'click' : ''}" ${attr}><div class="l"><b>${l}</b>${small.filter(Boolean).map(s => `<small>${s}</small>`).join('')}</div><div class="r">${r}${rs}</div></div>`;
/* Form sheet: fields = [{k,l,type,opts,req,ph,min}] ya {row:[...]}. onSave false de to form khula rahe. */
function openForm(title, fields, val, onSave, onDel) {
  val = val || {};
  openSheet(title, `<form id="frm" novalidate>${fields.map(x => x.row ? `<div class="two">${x.row.map(y => fieldHtml(y, val)).join('')}</div>` : x.html ? x.html : fieldHtml(x, val)).join('')}<div class="btns"><button class="btn" type="submit">${T('Save')}</button>${onDel ? `<button class="btn red" type="button" id="frmDel">${T('Delete')}</button>` : ''}</div></form>`);
  const all = fields.flatMap(x => x.row || (x.html ? [] : [x]));
  $('frm').onsubmit = e => {
    e.preventDefault(); const o = {};
    for (const x of all) {
      const el = $('f_' + x.k); let v = el.value.trim(); if (x.type === 'number') v = v === '' ? '' : num(v);
      if (x.req && (v === '' || (x.type === 'number' && v === 0 && !x.zero))) { el.focus(); return toast('Fill required fields'); }
      if (x.type === 'number' && v < 0) { el.focus(); return toast('Amount cannot be negative'); }
      o[x.k] = v;
    }
    if (onSave(o) !== false) { closeSheet(); toast('Saved'); render(); }
  };
  if (onDel) $('frmDel').onclick = () => { if (confirm(T('Are you sure? This will be deleted.'))) { if (onDel() === false) return; closeSheet(); toast('Deleted'); render(); } };
  all.forEach(x => { if (x.onchange) $('f_' + x.k).onchange = () => x.onchange($('f_' + x.k).value); });
}
function fieldHtml(x, val) {
  const v = val[x.k] ?? x.def ?? '', lbl = T(x.l) + (x.req ? ' *' : '');
  const inp = x.type === 'select' ? `<select id="f_${x.k}">${opts(x.opts, v, x.blank !== undefined ? T(x.blank) : undefined)}</select>`
    : x.type === 'textarea' ? `<textarea id="f_${x.k}">${esc(v)}</textarea>`
      : `<input id="f_${x.k}" type="${x.type || 'text'}" ${x.type === 'number' ? 'inputmode="decimal" step="any" min="0"' : ''} value="${esc(v)}" placeholder="${esc(x.ph || '')}">`;
  return `<div class="fld"><label for="f_${x.k}">${esc(lbl)}</label>${inp}</div>`;
}
function openSheet(title, html) { $('shTitle').textContent = title; $('shBody').innerHTML = html; $('sheet').classList.add('show'); }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
$('langPop').addEventListener('click', e => { if (e.target === $('langPop')) $('langPop').classList.remove('show'); });

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, FILTER = 'active', QRY = '', MON = dayKey().slice(0, 7), DAY = dayKey(), DR = null;
const TITLES = { home: 'Dashboard', orders: 'Orders', quotes: 'Quotations', order: 'Order', material: 'Material Stock', mat: 'Material', customers: 'Customers', customer: 'Customer', dues: 'Balance Due', attendance: 'Attendance', workers: 'Workers', worker: 'Worker', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings' };
const PARENT = { order: 'orders', quotes: 'orders', mat: 'material', customer: 'customers', dues: 'customers', worker: 'workers', form: 'new' };
const OWNER_PAGES = ['attendance', 'workers', 'worker', 'expenses', 'reports', 'settings'];
function leaveForm() { if (PAGE !== 'form' || !DR || !DR._dirty) return true; if (!confirm(T('Leave without saving?'))) return false; DR = null; return true; }
function go(p, arg) {
  if (!leaveForm()) return false;
  if (p === 'new') { DR = newDraft(arg); p = 'form'; arg = null; }
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home';
  if (p !== PAGE) { QRY = ''; if (p === 'orders') FILTER = 'active'; }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  $('bizName').textContent = $('dName').textContent = db.setting.name || 'Welding Workshop';
  const html = PAGES[PAGE](ARG);
  $('pgTitle').textContent = PAGE === 'form' ? T(!DR.id ? 'New Quotation' : DR.status === 'quote' ? 'Edit quotation' : 'Edit order') : PAGE === 'order' && O(ARG).no ? T(O(ARG).status === 'quote' ? 'Quotation' : 'Order') + ' #' + O(ARG).no : T(TITLES[PAGE]);
  $('main').innerHTML = html; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  if (PAGE === 'form') wireForm(); if (PAGE === 'order') wirePhotos(O(ARG));
}
const searchBox = () => `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}">`;
const hit = a => !QRY.trim() || a.join(' ').toLowerCase().includes(QRY.trim().toLowerCase());
const monthNav = () => `<div class="mn"><button data-mon="-1" aria-label="‹">‹</button><b>${niceMonth(MON)}</b><button data-mon="1" aria-label="›">›</button></div>`;
function orderRow(o) {
  const b = balOf(o), q = o.status === 'quote';
  return row(`data-order="${o.id}"`, `#${o.no} ${esc(o.title)}`, [esc(C(o.custId).name || '-'), openO(o) ? T('Delivery date') + ': ' + niceDay(o.due) : niceDay(o.doneDate || o.date)],
    `<b>${money(o.total)}</b>`, `${!q && b ? `<small class="${b > 0 ? 'rd' : 'g'}">${T(b > 0 ? 'Balance' : 'To return')} ${money(Math.abs(b))}</small><br>` : ''}${tag(o)}`);
}
const payRow = p => row(`data-pay="${p.id}"`, niceDay(p.date), [T(p.type === 'advance' ? 'Advance' : num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' · ' + T(p.method || 'Cash') + (p.orderId && PAGE !== 'order' ? ' · #' + (O(p.orderId).no || '') : ''), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const moveRow = (m, noJob) => {
  const mt = M(m.matId), u = T(mt.unit || 'piece'), q = m.type === 'use' ? -m.qty : m.qty;
  return row(`data-move="${m.id}"`, PAGE === 'order' ? esc(m.type === 'direct' ? m.name : mt.name || '-') : T({ buy: 'Bought', use: 'Used', adjust: 'Corrected' }[m.type]),
    [niceDay(m.date) + (m.orderId && !noJob ? ' · #' + (O(m.orderId).no || '') + ' ' + esc(O(m.orderId).title || '') : '') + (m.type === 'direct' ? ' · ' + T('Bought for this job') : ''), esc([m.supplier, m.note].filter(Boolean).join(' · '))],
    `<b class="${PAGE === 'order' ? '' : q < 0 ? 'rd' : 'g'}">${m.type === 'direct' ? '' : (PAGE === 'order' ? fmt(m.qty) : (q > 0 ? '+' : '') + fmt(q)) + ' ' + u}</b>`, m.type !== 'adjust' && isOwner() ? `<small>${money(m.amount)}</small>` : '');
};

const PAGES = {
  home() {
    const t = dayKey(), os = list('order'), act = os.filter(openO), wk = addDays(t, 7);
    const due = act.filter(o => o.status !== 'ready' && o.due && o.due <= wk).sort((a, b) => a.due.localeCompare(b.due)), ready = act.filter(o => o.status === 'ready').sort(byNo), qs = os.filter(o => o.status === 'quote').sort(byNo);
    const low = list('material').filter(m => num(m.low) > 0 && stockOf(m.id) <= num(m.low)).sort(byName);
    const recv = sum(list('customer'), c => Math.max(0, custBal(c.id)));
    const dw = isOwner() ? list('worker').filter(w => w.type === 'daily' && w.active !== 'no') : [], att = dw.map(w => db.attend[t + '_' + w.id]).filter(Boolean);
    const late = o => { const n = Math.round((new Date(t) - new Date(o.due)) / 864e5); return n > 0 ? `<small class="rd">${n} ${T('days late')}</small>` : `<small>${n === 0 ? T('Today') : niceDay(o.due)}</small>`; };
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="stats">${stat(1, 'Jobs in work', act.filter(o => o.status !== 'ready').length, 'orders')}${stat(3, 'Ready to deliver', ready.length, 'ready')}${stat(2, 'Received today', money(sum(list('payment').filter(p => p.date === t), p => p.amount)))}${stat(4, 'To receive', money(recv), 'dues')}</div>
    <div class="card"><h2>📅 ${T('Late or due in 7 days')} (${due.length})</h2>${due.slice(0, 8).map(o => row(`data-order="${o.id}"`, `#${o.no} ${esc(o.title)}`, [esc(C(o.custId).name || '-')], late(o), `<br>${tag(o)}`)).join('') || empty()}</div>
    ${ready.length ? `<div class="card"><h2>✅ ${T('Ready to deliver')} (${ready.length})</h2>${ready.slice(0, 6).map(orderRow).join('')}</div>` : ''}
    ${dw.length ? `<div class="card"><h2>👷 ${T('Workers today')}<button class="btn sm ghost" data-go="attendance">${T('Attendance')}</button></h2>${att.length ? `<b>${att.filter(a => a.st !== 'A').length} / ${dw.length} ${T('present')}</b>` : `<div class="empty">${T('Attendance not marked yet')}</div>`}</div>` : ''}
    ${low.length ? `<div class="card"><h2>⚠️ ${T('Material running low')} (${low.length})</h2>${low.slice(0, 8).map(matRow).join('')}</div>` : ''}
    <div class="card"><h2>📐 ${T('Waiting quotations')} (${qs.length})${qs.length > 4 ? `<button class="btn sm ghost" data-go="quotes">${T('See all')}</button>` : ''}</h2>${qs.slice(0, 4).map(orderRow).join('') || empty()}</div>`;
  },
  orders() {
    const F = [['active', 'Active'], ['booked', 'Booked'], ['working', 'In work'], ['ready', 'Ready'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'], ['all', 'All']];
    const os = list('order').filter(o => o.status !== 'quote' && (FILTER === 'all' || (FILTER === 'active' ? openO(o) : o.status === FILTER)) && hit([o.no, o.title, o.site, C(o.custId).name, C(o.custId).phone])).sort(byNo);
    return `${searchBox()}<div class="chips">${F.map(([k, l]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div><div class="card">${os.slice(0, 200).map(orderRow).join('') || empty()}</div>`;
  },
  quotes() {
    const os = list('order').filter(o => o.status === 'quote' && hit([o.no, o.title, C(o.custId).name, C(o.custId).phone])).sort(byNo);
    return `${searchBox()}<button class="btn full" data-go="new" style="margin-bottom:12px">＋ ${T('New Quotation')}</button><div class="card">${os.map(orderRow).join('') || empty()}</div>`;
  },
  order(id) {
    const o = db.order[id]; if (!o) { PAGE = 'orders'; return PAGES.orders(); }
    const c = C(o.custId), q = o.status === 'quote', x = costOf(o), own = isOwner(), can = o.status !== 'cancelled', step = FLOW.indexOf(o.status), b = balOf(o);
    const next = { quote: ['oConfirm', 'Confirm order'], booked: ['oStart', 'Start work'], working: ['oReady', 'Mark ready'], ready: ['oDeliver', 'Deliver'] }[o.status];
    const pays = list('payment').filter(p => p.orderId === id).sort(byDate), mv = list('move').filter(m => m.orderId === id).sort(byDate), at = own ? list('attend').filter(a => a.orderId === id && num(a.amount)) : [], th = own ? list('theka').filter(a => a.orderId === id).sort(byDate) : [], ex = own ? list('expense').filter(a => a.orderId === id).sort(byDate) : [];
    const byW = {}; at.forEach(a => { const k = byW[a.workerId] = byW[a.workerId] || { d: 0, m: 0 }; k.d += a.st === 'H' ? .5 : a.st === 'P' ? 1 : 0; k.m += num(a.amount); });
    return `<div class="card"><h2><span>${esc(o.title)}</span>${can && o.status !== 'delivered' || own && can ? `<button class="btn sm ghost" id="oEdit">${T('Edit')}</button>` : ''}</h2>${tag(o)}
      ${can ? `<div class="steps">${FLOW.map((f, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      ${kv([['Customer', c.name || '-'], ['Phone', c.phone], ['Site address', o.site], [q ? 'Quoted on' : 'Booked on', niceDay(o.date)], !q && can && ['Delivery date', niceDay(o.due)], o.status === 'delivered' && ['Delivered on', niceDay(o.doneDate)], ['Reason', o.reason], ['Note', o.note], ['Written by', o.by]])}
      <div class="btns">${next ? `<button class="btn green" id="${next[0]}">✓ ${T(next[1])}</button>` : ''}<button class="btn" id="oBill">🧾 ${T(q ? 'View quotation' : 'View bill')}</button>${o.status === 'ready' ? `<button class="btn wa" id="oTell">💬 ${T('Tell customer it is ready')}</button>` : ''}</div></div>
    <div class="card"><h2>${T('Items')}</h2>${(o.items || []).map(i => row('', esc(i.name), [[sizeTxt(i), fmt(qtyOf(i)) + ' ' + qUnit(i) + ' × ' + fmt(i.rate)].filter(Boolean).join(' = '), esc(i.note || '')], `<b>${money(amtOf(i))}</b>`)).join('')}
      ${num(o.extra) ? `<div class="tot"><span>${T('Fitting / transport charges')}</span><b>${money(o.extra)}</b></div>` : ''}${num(o.disc) ? `<div class="tot"><span>${T('Discount')}</span><b>-${money(o.disc)}</b></div>` : ''}<div class="tot gt"><span>${T('Total')}</span><span>${money(o.total)}</span></div></div>
    ${q ? '' : `<div class="card"><h2>${T('Payments')}<button class="btn sm" id="oPay">＋ ${T('Add payment')}</button></h2>${pays.map(payRow).join('')}<div class="tot"><span>${T('Paid')}</span><b class="g">${money(paidOf(o))}</b></div><div class="tot"><span>${T(b < 0 ? 'To return' : 'Balance')}</span><b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b></div></div>`}
    ${photoCard(o)}
    ${q ? '' : `<div class="card"><h2>${T('Material used')}</h2>${mv.map(m => moveRow(m, true)).join('') || empty()}${can ? `<div class="btns"><button class="btn sm" id="oUse">＋ ${T('From stock')}</button><button class="btn sm ghost" id="oDirect">＋ ${T('Bought for this job')}</button></div>` : ''}</div>`}
    ${q || !own ? '' : `<div class="card"><h2>${T('Labour')}${can ? `<button class="btn sm" id="oTheka">＋ ${T('Add contract work')}</button>` : ''}</h2>${Object.entries(byW).map(([w, k]) => row(`data-worker="${w}"`, esc(W(w).name || '-'), [T('Daily wage work') + ' · ' + k.d + ' ' + T('days')], `<b>${money(k.m)}</b>`)).join('')}${th.map(thekaRow).join('')}${at.length || th.length ? '' : empty()}</div>
    <div class="card"><h2>${T('Job expenses')}${can ? `<button class="btn sm" id="oExp">＋ ${T('Add expense')}</button>` : ''}</h2>${ex.map(expRow).join('') || empty()}</div>
    <div class="card"><h2>📈 ${T('Profit on this job')}</h2>${[['Job total', real(o) ? o.total : 0], ['Material cost', -x.m], ['Labour cost', -x.l], ['Job expenses', -x.e]].map(([l, v]) => `<div class="tot"><span>${T(l)}</span><b>${money(v)}</b></div>`).join('')}<div class="tot gt"><span>${T(x.profit < 0 ? 'Loss' : 'Profit')}</span><span class="${x.profit < 0 ? 'rd' : 'g'}">${money(Math.abs(x.profit))}</span></div></div>`}
    ${own ? `<div class="btns">${step > 0 ? `<button class="btn ghost" id="oBackStep">↩ ${T('One step back')}</button>` : ''}${q ? `<button class="btn red" id="oDel">${T('Delete')}</button>` : can ? `<button class="btn red" id="oCancel">${T('Cancel order')}</button>` : ''}</div>` : ''}`;
  },
  form() {
    const o = DR, q = o.status === 'quote';
    return `<div class="card"><div class="fld"><label for="d_cname">${T('Customer name')} *</label><input id="d_cname" autocomplete="off" value="${esc(o.cname)}"></div><div class="sug" id="sug"></div>
      <div class="two"><div class="fld"><label for="d_cphone">${T('WhatsApp number')}</label><input id="d_cphone" type="tel" value="${esc(o.cphone)}" placeholder="03XX XXXXXXX"></div><div class="fld"><label for="d_date">${T('Date')}</label><input id="d_date" type="date" value="${esc(o.date)}"></div></div>
      <div class="fld"><label for="d_title">${T('Work name')}</label><input id="d_title" value="${esc(o.title)}"></div>
      <div class="fld"><label for="d_site">${T('Site address')}</label><input id="d_site" value="${esc(o.site)}"></div>
      ${q ? '' : `<div class="fld"><label for="d_due">${T('Delivery date')}</label><input id="d_due" type="date" value="${esc(o.due)}"></div>`}</div>
    <div class="card"><h2>${T('Items')}</h2>${o.items.map(itemForm).join('')}<button class="btn ghost full" id="dAdd">＋ ${T('Add item')}</button></div>
    <div class="card"><div class="two"><div class="fld"><label for="d_extra">${T('Fitting / transport charges')}</label><input id="d_extra" type="number" inputmode="decimal" min="0" value="${esc(o.extra)}"></div><div class="fld"><label for="d_disc">${T('Discount')}</label><input id="d_disc" type="number" inputmode="decimal" min="0" value="${esc(o.disc)}"></div></div>
      <div class="fld"><label for="d_note">${T('Note')}</label><textarea id="d_note">${esc(o.note)}</textarea></div>
      <div class="tot gt"><span>${T('Total')}</span><span id="dTot"></span></div>
      <button class="btn full" id="dSave" style="margin-top:12px">${T(q ? 'Save quotation' : 'Save order')}</button></div>`;
  },
  material() {
    const ms = list('material').filter(m => hit([m.name])).sort(byName);
    return `${isOwner() ? `<div class="stats">${stat(2, 'Stock value', money(sum(list('material'), m => Math.max(0, stockOf(m.id)) * avgRate(m.id))))}${stat(1, 'Material bought', money(sum(list('move').filter(m => (m.type === 'buy' || m.type === 'direct') && monthOf(m.date) === dayKey().slice(0, 7)), m => m.amount)) + `<small> ${MONTHS[new Date().getMonth()]}</small>`)}</div>` : ''}
    ${searchBox()}<div class="card"><h2>${T('Material')} (${ms.length})${isOwner() ? `<button class="btn sm" id="addMat">＋ ${T('Add material')}</button>` : ''}</h2>${ms.map(matRow).join('') || empty()}</div>`;
  },
  mat(id) {
    const m = db.material[id]; if (!m) { PAGE = 'material'; return PAGES.material(); }
    const mv = list('move').filter(x => x.matId === id).sort(byDate), s = stockOf(id);
    return `<div class="card"><h2>${esc(m.name)}${isOwner() ? `<button class="btn sm ghost" id="mEdit">${T('Edit')}</button>` : ''}</h2><div class="big ${num(m.low) && s <= num(m.low) ? 'rd' : ''}">${fmt(s)} ${T(m.unit)}</div>
      ${kv([isOwner() && ['Average rate', money(avgRate(id))], isOwner() && ['Stock value', money(Math.max(0, s) * avgRate(id))], num(m.low) && ['Warn when less than', fmt(m.low) + ' ' + T(m.unit)]])}
      <div class="btns"><button class="btn" id="mBuy">＋ ${T('Buy')}</button><button class="btn ghost" id="mUse">${T('Use on job')}</button>${isOwner() ? `<button class="btn ghost" id="mFix">${T('Correct stock')}</button>` : ''}</div></div>
    <div class="card"><h2>${T('History')}</h2>${mv.slice(0, 100).map(x => moveRow(x)).join('')}${num(m.openQty) ? row('', T('Stock at start'), [], `<b class="g">+${fmt(m.openQty)} ${T(m.unit)}</b>`) : mv.length ? '' : empty()}</div>`;
  },
  customers() {
    const cs = list('customer').filter(c => hit([c.name, c.phone, c.address])).sort(byName);
    return `${searchBox()}<div class="card"><h2>${T('Customers')} (${cs.length})<button class="btn sm" id="addCust">＋ ${T('Add customer')}</button></h2>${cs.slice(0, 300).map(custRow).join('') || empty()}</div>`;
  },
  dues() {
    const cs = list('customer').filter(c => custBal(c.id) > 0 && hit([c.name, c.phone])).sort((a, b) => custBal(b.id) - custBal(a.id));
    return `<div class="stats">${stat(4, 'To receive', money(sum(cs, c => custBal(c.id))))}${stat(2, 'Customers', cs.length)}</div>${searchBox()}<div class="card">${cs.map(custRow).join('') || empty('Nobody owes you')}</div>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) { PAGE = 'customers'; return PAGES.customers(); }
    const os = list('order').filter(o => o.custId === id).sort(byNo), ps = list('payment').filter(p => p.custId === id).sort(byDate), b = custBal(id);
    return `<div class="card"><h2>${esc(c.name)}<button class="btn sm ghost" id="cEdit">${T('Edit')}</button></h2>${kv([['Phone', c.phone], ['Address', c.address], ['Note', c.note], num(c.open) && ['Old balance', money(c.open)]])}
      <div class="btns"><button class="btn" data-newfor="${id}">＋ ${T('New Quotation')}</button><button class="btn green" id="cPay">＋ ${T('Add payment')}</button>${b > 0 ? `<button class="btn wa" id="cWa">💬 ${T('Send balance on WhatsApp')}</button>` : ''}</div></div>
    <div class="stats">${stat(2, 'Work', money(num(c.open) + (ix().cord[id] || 0)))}${stat(3, 'Paid', money(ix().cpay[id] || 0))}${stat(4, b < 0 ? 'To return' : 'Balance', money(Math.abs(b)))}</div>
    <div class="card"><h2>${T('Orders')} (${os.length})</h2>${os.map(orderRow).join('') || empty()}</div><div class="card"><h2>${T('Payments')}</h2>${ps.map(payRow).join('') || empty()}</div>`;
  },
  attendance() {
    const ws = list('worker').filter(w => w.type === 'daily' && (w.active !== 'no' || db.attend[DAY + '_' + w.id])).sort(byName);
    return `<div class="mn"><button data-day="-1" aria-label="‹">‹</button><b>${DAY === dayKey() ? T('Today') + ' · ' : ''}${niceDay(DAY)}</b><button data-day="1" aria-label="›">›</button></div>
    <div class="card">${ws.map(w => {
      const a = db.attend[DAY + '_' + w.id] || {}, on = a.st === 'P' || a.st === 'H';
      return `<div class="att"><div class="a1"><div><b>${esc(w.name)}</b><br><small class="mu">${a.st ? money(a.amount) : money(w.wage)}</small></div><div class="seg">${[['P', 'Present'], ['H', 'Half day'], ['A', 'Absent']].map(([k, l]) => `<button class="${k} ${a.st === k ? 'on' : ''}" data-att="${w.id}" data-st="${k}">${T(l)}</button>`).join('')}</div></div>
      ${on ? `<div class="a2"><select data-ajob="${w.id}" aria-label="${T('Which job?')}">${opts(jobOpts(a.orderId), a.orderId, T('Which job?') + ' (' + T('General work') + ')')}</select><input type="number" min="0" max="16" step="0.5" inputmode="decimal" data-aot="${w.id}" value="${num(a.ot) || ''}" placeholder="${T('Overtime hours')}" aria-label="${T('Overtime hours')}"></div>` : ''}</div>`;
    }).join('') || empty('Add daily wage workers first')}
    ${ws.length ? `<div class="tot gt"><span>${T('Wages of this day')}</span><span>${money(sum(ws, w => (db.attend[DAY + '_' + w.id] || {}).amount))}</span></div>` : `<button class="btn full" id="addWk">＋ ${T('Add worker')}</button>`}</div>`;
  },
  workers() {
    const ws = list('worker').filter(w => hit([w.name, w.phone])).sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b));
    return `<div class="stats">${stat(4, 'To pay', money(sum(ws, w => Math.max(0, wkBal(w.id)))))}${stat(2, 'Advance with worker', money(sum(ws, w => Math.max(0, -wkBal(w.id)))))}</div>${searchBox()}<div class="card"><h2>${T('Workers')} (${ws.length})<button class="btn sm" id="addWk">＋ ${T('Add worker')}</button></h2>
    ${ws.map(w => { const b = wkBal(w.id); return row(`data-worker="${w.id}"`, esc(w.name), [w.type === 'daily' ? T('Daily wage') + ' ' + money(w.wage) : T('Contract (theka)'), w.active === 'no' ? T('Left work') : ''], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : `<small class="g">${T('Settled')}</small>`, b ? `<small>${T(b > 0 ? 'To pay' : 'Advance with worker')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  worker(id) {
    const w = db.worker[id]; if (!w) { PAGE = 'workers'; return PAGES.workers(); }
    const b = wkBal(id), s = wkMonth(id, MON), at = list('attend').filter(a => a.workerId === id && monthOf(a.date) === MON).sort(byDate), th = list('theka').filter(a => a.workerId === id && monthOf(a.date) === MON).sort(byDate), ps = list('wpay').filter(a => a.workerId === id && monthOf(a.date) === MON).sort(byDate);
    return `<div class="card"><h2>${esc(w.name)}<button class="btn sm ghost" id="wEdit">${T('Edit')}</button></h2>${kv([['Paid by', w.type === 'daily' ? T('Daily wage') : T('Contract (theka)')], w.type === 'daily' && ['Wage per day', money(w.wage)], ['Phone', w.phone], num(w.open) && ['Old balance to pay', money(w.open)]])}
      <div class="tot gt"><span>${T(b < 0 ? 'Advance with worker' : 'To pay')}</span><span class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</span></div>
      <div class="btns"><button class="btn green" id="wPay">${T('Pay worker')}</button><button class="btn ghost" id="wTheka">＋ ${T('Add contract work')}</button><button class="btn wa" id="wWa">💬 ${T('Send account on WhatsApp')}</button></div></div>
    ${monthNav()}<div class="stats">${stat(1, 'Earned', money(s.earn))}${stat(3, 'Given', money(s.paid))}</div>
    <div class="card"><h2>${T('Payment / advance')}</h2>${ps.map(p => row(`data-wpay="${p.id}"`, niceDay(p.date), [T(p.method || 'Cash') + (p.note ? ' · ' + esc(p.note) : '')], `<b>${money(p.amount)}</b>`)).join('') || empty()}</div>
    ${th.length ? `<div class="card"><h2>${T('Contract work')}</h2>${th.map(thekaRow).join('')}</div>` : ''}
    ${w.type === 'daily' || at.length ? `<div class="card"><h2>${T('Attendance')}: ${s.days} ${T('days')}</h2>${at.map(a => row(`data-aday="${a.date}"`, niceDay(a.date), [T({ P: 'Present', H: 'Half day', A: 'Absent' }[a.st]) + (num(a.ot) ? ' + ' + fmt(a.ot) + ' ' + T('hours') + ' ' + T('overtime') : '') + (a.orderId ? ' · #' + (O(a.orderId).no || '') : '')], `<b>${money(a.amount)}</b>`)).join('') || empty()}</div>` : ''}`;
  },
  expenses() {
    const es = list('expense').filter(e => monthOf(e.date) === MON).sort(byDate);
    return `${monthNav()}<div class="card"><h2>${T('Total')}: ${money(sum(es, e => e.amount))}<button class="btn sm" id="addExp">＋ ${T('Add expense')}</button></h2>${es.map(expRow).join('') || empty()}</div>`;
  },
  reports() {
    const done = list('order').filter(o => (o.status === 'delivered' || o.status === 'cancelled') && monthOf(o.doneDate) === MON).map(o => ({ o, x: costOf(o) })).filter(r => r.o.status === 'delivered' || r.x.all).sort((a, b) => b.x.profit - a.x.profit);
    const inM = k => list(k).filter(a => monthOf(a.date) === MON), S = f => sum(done, f);
    const rev = S(r => real(r.o) ? r.o.total : 0), mt = S(r => r.x.m), lb = S(r => r.x.l), ex = S(r => r.x.e), jp = rev - mt - lb - ex;
    const shop = sum(inM('expense').filter(e => !e.orderId), e => e.amount), gen = sum(inM('attend').concat(inM('theka')).filter(a => !a.orderId), a => a.amount), net = jp - shop - gen;
    const line = (l, v, c = '') => `<div class="tot"><span>${T(l)}</span><b class="${c}">${money(v)}</b></div>`;
    return `${monthNav()}<div class="card">${line('Work delivered', rev)}${line('Material cost', -mt)}${line('Labour cost', -lb)}${line('Job expenses', -ex)}${line('Profit from jobs', jp, jp < 0 ? 'rd' : 'g')}${line('Shop expenses', -shop)}${line('Labour not on any job', -gen)}
      <div class="tot gt"><span>${T(net < 0 ? 'Net loss' : 'Net profit')}</span><span class="${net < 0 ? 'rd' : 'g'}">${money(Math.abs(net))}</span></div><p class="hint">${T('Profit counts jobs delivered in this month, with all their costs.')}</p></div>
    <div class="card"><h2>${T('Cash this month')}</h2>${line('Received from customers', sum(inM('payment'), p => p.amount), 'g')}${line('Material bought', -sum(inM('move').filter(m => m.type === 'buy' || m.type === 'direct'), m => m.amount))}${line('Given to workers', -sum(inM('wpay'), p => p.amount))}${line('Expenses paid', -sum(inM('expense'), p => p.amount))}</div>
    <div class="card"><h2>${T('Profit of each job')} (${done.length})</h2>${done.map(({ o, x }) => row(`data-order="${o.id}"`, `#${o.no} ${esc(o.title)}`, [esc(C(o.custId).name || '-'), T('Job total') + ' ' + money(real(o) ? o.total : 0)], `<b class="${x.profit < 0 ? 'rd' : 'g'}">${money(x.profit)}</b>`, real(o) && num(o.total) ? `<small>${Math.round(x.profit / o.total * 100)}%</small>` : tag(o))).join('') || empty()}</div>`;
  },
  settings() {
    const s = db.setting;
    return `<div class="card"><form id="setFrm" novalidate>${fieldHtml({ k: 'name', l: 'Business name' }, s)}${fieldHtml({ k: 'phone', l: 'Phone', type: 'tel' }, s)}${fieldHtml({ k: 'address', l: 'Address' }, s)}
      ${fieldHtml({ k: 'validDays', l: 'Quotation is valid for (days)', type: 'number' }, s)}${fieldHtml({ k: 'days', l: 'Usual delivery time (days)', type: 'number' }, s)}
      ${fieldHtml({ k: 'quoteNote', l: 'Note on quotation', type: 'textarea' }, s)}${fieldHtml({ k: 'billNote', l: 'Note on bill', type: 'textarea' }, s)}<button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  }
};
const matRow = m => { const s = stockOf(m.id), low = num(m.low) > 0 && s <= num(m.low); return row(`data-mat="${m.id}"`, esc(m.name), [isOwner() ? T('Rate') + ' ' + money(avgRate(m.id)) + ' / ' + T(m.unit) : ''], `<b class="${low || s < 0 ? 'rd' : ''}">${fmt(s)} ${T(m.unit)}</b>`, low ? `<span class="tag t-late">${T('Low')}</span>` : ''); };
const custRow = c => { const b = custBal(c.id); return row(`data-cust="${c.id}"`, esc(c.name), [esc(c.phone || '')], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'Balance' : 'To return')}</small>` : ''); };
const expRow = e => row(`data-exp="${e.id}"`, esc(T(e.type)), [niceDay(e.date) + (e.orderId && PAGE !== 'order' ? ' · #' + (O(e.orderId).no || '') + ' ' + esc(O(e.orderId).title || '') : ''), esc(e.note || '')], `<b>${money(e.amount)}</b>`);
const thekaRow = t => row(`data-theka="${t.id}"`, esc(PAGE === 'worker' ? t.work : W(t.workerId).name || '-'), [T('Contract work') + (PAGE === 'worker' ? '' : ' · ' + esc(t.work)) + ' · ' + niceDay(t.date) + (t.orderId && PAGE !== 'order' ? ' · #' + (O(t.orderId).no || '') : '')], `<b>${money(t.amount)}</b>`);
function wkMonth(id, m) { const f = k => list(k).filter(a => a.workerId === id && monthOf(a.date) === m), at = f('attend'); return { days: sum(at, a => a.st === 'P' ? 1 : a.st === 'H' ? .5 : 0), earn: sum(at, a => a.amount) + sum(f('theka'), a => a.amount), paid: sum(f('wpay'), a => a.amount) }; }

/* ---------- Quotation / order ka form ---------- */
const newItem = mode => ({ name: '', mode: mode || 'sqft', wf: '', wi: '', hf: '', hi: '', kg: '', pcs: 1, rate: '', note: '' });
function newDraft(custId) { const c = C(custId); return { status: 'quote', custId: c.id || '', cname: c.name || '', cphone: c.phone || '', date: dayKey(), title: '', site: c.address || '', items: [newItem()], extra: '', disc: '', note: '' }; }
function editDraft(o) { const c = C(o.custId); return Object.assign(JSON.parse(JSON.stringify(o)), { cname: c.name || '', cphone: c.phone || '' }); }
function itemForm(i, n) {
  const f = (k, l, ph) => `<input type="number" inputmode="decimal" min="0" step="any" data-i="${n}" data-k="${k}" value="${esc(i[k])}" placeholder="${T(ph || l)}" aria-label="${T(l)} ${ph ? T(ph) : ''}">`;
  const dim = (l, a, b) => `<div class="fld"><label>${T(l)}</label><div class="ftin">${f(a, l, 'feet')}${f(b, l, 'inch')}</div></div>`;
  return `<div class="item"><div class="ih"><b>${T('Item')} ${n + 1}</b>${DR.items.length > 1 ? `<button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button>` : ''}</div>
    <div class="fld"><input list="itemNames" data-i="${n}" data-k="name" value="${esc(i.name)}" placeholder="${T('Name')}" aria-label="${T('Name')}"></div>
    <div class="fld"><label>${T('Rate by')}</label><select data-i="${n}" data-k="mode">${opts(Object.entries(MODES).map(([k, l]) => [k, T(l)]), i.mode)}</select></div>
    ${i.mode === 'sqft' ? `<div class="two">${dim('Width', 'wf', 'wi')}${dim('Height', 'hf', 'hi')}</div>` : i.mode === 'rft' ? dim('Length', 'wf', 'wi') : ''}
    <div class="two"><div class="fld"><label>${T(i.mode === 'kg' ? 'Total weight (kg)' : 'Pieces')}</label>${f(i.mode === 'kg' ? 'kg' : 'pcs', i.mode === 'kg' ? 'Total weight (kg)' : 'Pieces')}</div><div class="fld"><label>${T('Rate')}</label>${f('rate', 'Rate')}</div></div>
    <div class="fld"><input data-i="${n}" data-k="note" value="${esc(i.note)}" placeholder="${T('Details (pipe, sheet, design)')}" aria-label="${T('Details (pipe, sheet, design)')}"></div>
    <div class="amt" id="amt${n}"></div></div>${n ? '' : `<datalist id="itemNames">${[...new Set(list('order').flatMap(o => (o.items || []).map(x => x.name)))].slice(0, 60).map(x => `<option value="${esc(x)}">`).join('')}</datalist>`}`;
}
function drawTotals() { DR.items.forEach((i, n) => { $('amt' + n).textContent = `${fmt(qtyOf(i))} ${qUnit(i)} × ${fmt(i.rate)} = ${money(amtOf(i))}`; }); $('dTot').textContent = money(totalOf(DR)); }
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
function wireForm() {
  const box = $('main'), set = (k, v) => { DR[k] = v; DR._dirty = true; };
  ['cname', 'cphone', 'date', 'title', 'site', 'due', 'extra', 'disc', 'note'].forEach(k => { const el = $('d_' + k); if (el) el.oninput = () => { set(k, el.value); if (k === 'cname' || k === 'cphone') { DR.custId = ''; suggest(); } if (k === 'extra' || k === 'disc') drawTotals(); }; });
  box.querySelectorAll('[data-i]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { DR.items[+el.dataset.i][el.dataset.k] = el.value; DR._dirty = true; if (el.dataset.k === 'mode') render(); else drawTotals(); });
  box.querySelectorAll('[data-irem]').forEach(b => b.onclick = () => { DR.items.splice(+b.dataset.irem, 1); DR._dirty = true; render(); });
  $('dAdd').onclick = () => { DR.items.push(newItem(DR.items[DR.items.length - 1].mode)); DR._dirty = true; render(); };
  $('dSave').onclick = saveDraft; drawTotals();
}
function suggest() {
  const n = DR.cname.trim().toLowerCase(), p = normPh(DR.cphone);
  const cs = n.length < 2 && p.length < 4 ? [] : list('customer').filter(c => (n.length > 1 && String(c.name).toLowerCase().includes(n)) || (p.length > 3 && normPh(c.phone).includes(p))).slice(0, 4);
  $('sug').innerHTML = cs.map(c => `<button data-sug="${c.id}">👤 ${T('Old customer')}: <b>${esc(c.name)}</b> ${esc(c.phone || '')}</button>`).join('');
  $('sug').querySelectorAll('button').forEach(b => b.onclick = () => { const c = C(b.dataset.sug); Object.assign(DR, { custId: c.id, cname: c.name, cphone: c.phone || '', site: DR.site || c.address || '', _dirty: true }); render(); });
}
function saveDraft() {
  const d = DR, name = d.cname.trim(); if (!name) { $('d_cname').focus(); return toast('Write the customer name'); }
  const items = d.items.filter(i => i.name.trim() || num(i.rate) || num(i.wf) || num(i.kg));
  if (!items.length) return toast('Write at least one item with size and rate');
  if (items.some(i => !(amtOf(i) > 0))) return toast('Size or rate is missing');
  if (num(d.extra) < 0 || num(d.disc) < 0 || items.some(i => ['wf', 'wi', 'hf', 'hi', 'pcs'].some(k => num(i[k]) < 0))) return toast('Amount cannot be negative');
  if (totalOf(d) < 0) return toast('Discount is more than the total');
  items.forEach(i => { if (!i.name.trim()) i.name = T('Item'); });
  let cid = d.custId;
  if (!cid) {
    const ph = normPh(d.cphone), same = list('customer').filter(c => ph && normPh(c.phone) === ph), ex = same.find(c => c.name.trim().toLowerCase() === name.toLowerCase());
    if (ex) cid = ex.id;
    else if (same[0] && confirm(T('This number is already saved for') + ': ' + same[0].name + '. ' + T('Use that customer?'))) cid = same[0].id;
    else cid = put('customer', { name, phone: d.cphone.trim(), address: d.site.trim(), open: 0 }).id;
  }
  const o = Object.assign({}, d.id ? db.order[d.id] : { status: 'quote', no: nextNo(), photos: [] }, { custId: cid, date: d.date || dayKey(), title: d.title.trim() || items.map(i => i.name.trim()).slice(0, 2).join(' + '), site: d.site.trim(), items, extra: num(d.extra), disc: num(d.disc), note: d.note.trim() });
  if (d.due) o.due = d.due; o.total = totalOf(o);
  const old = d.id && db.order[d.id].custId;
  put('order', o); if (old && old !== cid) list('payment').filter(p => p.orderId === o.id).forEach(p => { p.custId = cid; put('payment', p); });
  DR = null; toast('Saved'); PAGE = 'order'; go('order', o.id);
}

/* ---------- Order ke qadam ---------- */
const setSt = (o, st, more) => put('order', Object.assign(o, { status: st }, more || {}));
const payF = (l, req) => ({ row: [{ k: 'amount', l, type: 'number', req }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] });
function takePay(o, p, date, type) { if (num(p.amount) > 0) put('payment', { custId: o.custId, orderId: o.id, amount: num(p.amount), method: p.method, date, type }); }
function confirmOrder(o) {
  openForm(T('Confirm order') + ' · ' + money(o.total), [{ row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'due', l: 'Delivery date', type: 'date', req: true }] }, payF('Advance')], { date: dayKey(), due: addDays(dayKey(), num(db.setting.days) || 10) }, v => {
    if (num(v.amount) > num(o.total) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
    setSt(o, 'booked', { quoteDate: o.date, date: v.date, due: v.due }); takePay(o, v, v.date, 'advance');
  });
}
function deliverOrder(o) {
  const b = balOf(o);
  openForm(T('Deliver') + ' · ' + T('Balance') + ' ' + money(b), [{ k: 'date', l: 'Date', type: 'date', req: true }, payF('Received now')], { date: dayKey() }, v => {
    if (num(v.amount) > Math.max(0, b) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
    takePay(o, v, v.date, 'payment'); setSt(o, 'delivered', { doneDate: v.date });
  });
}
function cancelOrder(o) { openForm(T('Cancel order') + ' #' + o.no, [{ k: 'reason', l: 'Reason', req: true }], {}, v => { setSt(o, 'cancelled', { reason: v.reason, doneDate: dayKey() }); }); }
/* Payment: order ki ho to us par; customer page se ho to purana baqaya, phir sab se purane kaam par khud taqseem */
function paymentForm(custId, orderId, p) {
  const bal = orderId ? balOf(O(orderId)) : custBal(custId), dir = p && num(p.amount) < 0 ? 'out' : 'in';
  openForm(T(p ? 'Edit' : 'Add payment') + ' · ' + T(bal < 0 ? 'To return' : 'Balance') + ' ' + money(Math.abs(bal)), [payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'dir', l: 'Payment type', type: 'select', opts: [['in', T('Received')], ['out', T('Returned to customer')]] }] }, { k: 'note', l: 'Note' },
    ...(orderId || p ? [] : [{ html: `<p class="hint">${T('Payment is set against the oldest unpaid work first.')}</p>` }])], p ? Object.assign({}, p, { amount: Math.abs(p.amount), dir }) : { date: dayKey(), dir: bal < 0 ? 'out' : 'in' }, v => {
    const amt = v.dir === 'out' ? -v.amount : v.amount, was = p ? num(p.amount) : 0;
    if (v.dir === 'in' && amt - was > Math.max(0, bal) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
    const base = { custId, amount: amt, method: v.method, date: v.date, note: v.note };
    if (p) { put('payment', Object.assign({}, p, base)); return; }
    if (orderId || amt < 0) { put('payment', Object.assign({ type: 'payment', orderId: orderId || '' }, base)); return; }
    let left = amt; const gen = sum(list('payment').filter(x => x.custId === custId && !x.orderId), x => x.amount), old = Math.min(left, Math.max(0, num(C(custId).open) - gen));
    const one = (n, oid) => { if (n > 0) { put('payment', Object.assign({}, base, { type: 'payment', orderId: oid, amount: n })); left -= n; } };
    one(old, ''); list('order').filter(o => o.custId === custId && balOf(o) > 0).sort((a, b) => byNo(b, a)).forEach(o => one(Math.min(left, balOf(o)), o.id)); one(left, '');
  }, p && isOwner() ? () => del('payment', p.id) : null);
}

/* ---------- Material, karigar, kharche ke form ---------- */
const matOpts = () => list('material').sort(byName).map(m => [m.id, m.name + ' (' + fmt(stockOf(m.id)) + ' ' + T(m.unit) + ')']);
function materialForm(m) {
  openForm(T(m ? 'Edit' : 'Add material'), [{ k: 'name', l: 'Name', req: true, ph: 'Square pipe 1.5"' }, { row: [{ k: 'unit', l: 'Unit', type: 'select', opts: tOpts(UNITS) }, { k: 'low', l: 'Warn when less than', type: 'number' }] }, { row: [{ k: 'openQty', l: m ? 'Stock at start' : 'Stock in hand', type: 'number' }, { k: 'openRate', l: 'Rate per unit', type: 'number' }] }],
    m, v => { put('material', Object.assign({}, m || {}, v)); }, m ? () => { if (list('move').some(x => x.matId === m.id)) { toast('This has records, so it cannot be deleted.'); return false; } del('material', m.id); PAGE = 'material'; } : null);
}
function buyForm(matId, m) {
  openForm(T('Buy') + ' · ' + M(matId).name, [{ row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'rate', l: 'Rate per unit', type: 'number', req: true }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'supplier', l: 'Shop / supplier' }] }, { k: 'note', l: 'Note' }],
    m || { date: dayKey(), rate: isOwner() ? Math.round(avgRate(matId)) || '' : '' }, v => { put('move', Object.assign({}, m || {}, v, { type: 'buy', matId, amount: Math.round(v.qty * v.rate) })); }, m && isOwner() ? () => del('move', m.id) : null);
}
function useForm(orderId, matId, m) {
  if (!list('material').length) return toast('First add material to the stock');
  const f = [];
  if (!matId) f.push({ k: 'matId', l: 'Material', type: 'select', opts: matOpts(), blank: 'Select', req: true });
  if (!orderId || m) f.push({ k: 'orderId', l: 'Job', type: 'select', opts: jobOpts(orderId), blank: 'Select', req: true });
  f.push({ row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Note' });
  openForm(T('Use on job') + (matId ? ' · ' + M(matId).name : ''), f, Object.assign({ date: dayKey(), orderId }, m || {}), v => {
    const mid = matId || v.matId, had = m ? num(m.qty) : 0;
    if (v.qty > stockOf(mid) + had && !confirm(T('This is more than the stock. Save anyway?'))) return false;
    const rate = m ? num(m.rate) : r2(avgRate(mid));
    put('move', Object.assign({}, m || {}, v, { type: 'use', matId: mid, orderId: v.orderId || orderId, rate, amount: Math.round(v.qty * rate) }));
  }, m && isOwner() ? () => del('move', m.id) : null);
}
function directForm(orderId, m) {
  openForm(T('Bought for this job'), [{ k: 'name', l: 'What was bought', req: true }, { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'supplier', l: 'Shop / supplier' }],
    m || { date: dayKey() }, v => { put('move', Object.assign({}, m || {}, v, { type: 'direct', orderId, qty: 1 })); }, m && isOwner() ? () => del('move', m.id) : null);
}
function fixForm(matId) {
  const s = stockOf(matId);
  openForm(T('Correct stock') + ' · ' + T('Stock left') + ' ' + fmt(s), [{ k: 'now', l: 'Actual stock now', type: 'number', req: true, zero: true }, { k: 'note', l: 'Reason' }], {}, v => { const d = r2(v.now - s); if (d) put('move', { type: 'adjust', matId, qty: d, date: dayKey(), note: v.note, amount: 0 }); });
}
function openMove(m) {
  if (m.type === 'buy') return buyForm(m.matId, m); if (m.type === 'use') return useForm(m.orderId, m.matId, m); if (m.type === 'direct') return directForm(m.orderId, m);
  if (isOwner() && confirm(T('Are you sure? This will be deleted.'))) { del('move', m.id); render(); }
}
function customerForm(c) {
  openForm(T(c ? 'Edit' : 'Add customer'), [{ k: 'name', l: 'Name', req: true }, { k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'address', l: 'Address' }, { k: 'open', l: 'Old balance', type: 'number' }, { k: 'note', l: 'Note' }], c,
    v => { const n = put('customer', Object.assign({}, c || {}, v)); PAGE = 'customer'; ARG = n.id; },
    c && isOwner() ? () => { if (list('order').some(o => o.custId === c.id) || list('payment').some(o => o.custId === c.id)) { toast('This has records, so it cannot be deleted.'); return false; } del('customer', c.id); PAGE = 'customers'; } : null);
}
function workerForm(w) {
  openForm(T(w ? 'Edit' : 'Add worker'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'type', l: 'Paid by', type: 'select', opts: [['daily', T('Daily wage')], ['theka', T('Contract (theka)')]] }, { k: 'wage', l: 'Wage per day', type: 'number' }] }, { k: 'phone', l: 'WhatsApp number', type: 'tel' }, { row: [{ k: 'open', l: 'Old balance to pay', type: 'number' }, { k: 'active', l: 'Working now', type: 'select', opts: [['yes', T('Yes')], ['no', LANG === 'ur' ? URNO : 'No']] }] }], w,
    v => { if (v.type === 'daily' && !num(v.wage)) { $('f_wage').focus(); toast('Fill required fields'); return false; } put('worker', Object.assign({}, w || {}, v)); },
    w ? () => { if (['attend', 'theka', 'wpay'].some(k => list(k).some(a => a.workerId === w.id))) { toast('This has records, so it cannot be deleted.'); return false; } del('worker', w.id); PAGE = 'workers'; } : null);
}
function thekaForm(orderId, workerId, t) {
  const ws = list('worker').filter(w => w.active !== 'no' || (t && t.workerId === w.id)).sort(byName).map(w => [w.id, w.name]), f = [];
  if (!workerId || t) f.push({ k: 'workerId', l: 'Worker', type: 'select', opts: ws, blank: 'Select', req: true });
  if (!orderId || t) f.push({ k: 'orderId', l: 'Job', type: 'select', opts: jobOpts(t ? t.orderId : ''), blank: 'General work' });
  f.push({ k: 'work', l: 'Work', req: true }, { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] });
  openForm(T('Contract work'), f, t || { date: dayKey() }, v => { put('theka', Object.assign({ orderId: orderId || '', workerId }, t || {}, v)); }, t ? () => del('theka', t.id) : null);
}
function wpayForm(workerId, p) {
  const b = wkBal(workerId);
  openForm(W(workerId).name + ' · ' + T(b < 0 ? 'Advance with worker' : 'To pay') + ' ' + money(Math.abs(b)), [payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], p || { date: dayKey() },
    v => { put('wpay', Object.assign({}, p || {}, v, { workerId })); }, p ? () => del('wpay', p.id) : null);
}
function expenseForm(orderId, e) {
  const f = [{ row: [{ k: 'type', l: 'Expense type', type: 'select', opts: tOpts(EXP) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }];
  if (!orderId) f.push({ k: 'orderId', l: 'Job', type: 'select', opts: jobOpts(e ? e.orderId : ''), blank: 'Shop expense (no job)' });
  f.push({ k: 'note', l: 'Note' });
  openForm(T('Add expense'), f, e || { date: dayKey(), type: orderId ? 'Transport' : 'Electricity' }, v => { put('expense', Object.assign({}, e || {}, orderId ? { orderId } : {}, v)); }, e ? () => del('expense', e.id) : null);
}
/* Haazri: id = tareekh_karigar, is liye ek din mein ek hi. Us din ki dihari entry mein likhi rehti hai (baad mein rate badle to purana hisaab na badle). */
function mark(wid, ch) {
  const id = DAY + '_' + wid, a = db.attend[id], w = W(wid);
  if (ch.st && a && a.st === ch.st) { del('attend', id); return render(); }
  const n = Object.assign({ id, date: DAY, workerId: wid, ot: 0, orderId: '', wage: num(w.wage) }, a || {}, ch);
  if (!a) { const last = list('attend').filter(x => x.workerId === wid && x.date < DAY && x.orderId && openO(O(x.orderId))).sort(byDate)[0]; if (last) n.orderId = last.orderId; }
  if (n.st === 'A') { n.ot = 0; n.orderId = ''; } n.amount = attAmt(n.st, n.ot, n.wage); put('attend', n); render();
}

/* ---------- Design photos (Super Admin OFF kar sakta: features.hide_photos) ---------- */
const PH_URL = {};
function photoCard(o) {
  const ph = o.photos || []; if (!photosOn() && !ph.length) return '';
  return `<div class="card"><h2><span>📷 ${T('Design photos')}</span>${photosOn() && ph.length < 4 && o.status !== 'cancelled' ? `<label class="btn sm ghost">＋ ${T('Add photo')}<input type="file" accept="image/*" id="phIn" hidden></label>` : ''}</h2>
    ${ph.length ? `<div class="phs">${ph.map((x, i) => `<div class="phx"><img data-ph="${i}" alt="">${isOwner() ? `<button data-phdel="${i}" aria-label="${T('Delete')}">✕</button>` : ''}</div>`).join('')}</div>` : empty()}</div>`;
}
async function photoSrc(x) {
  if (x.d) return x.d; if (PH_URL[x.p]) return PH_URL[x.p];
  try { const { data } = await sb.storage.from(BUCKET).createSignedUrl(x.p, 86400); if (data) return PH_URL[x.p] = data.signedUrl; } catch (e) { }
  return '';
}
function wirePhotos(o) {
  document.querySelectorAll('[data-ph]').forEach(async img => { const x = (o.photos || [])[+img.dataset.ph]; if (!x) return; img.src = await photoSrc(x); img.onclick = () => openSheet(T('Design photos'), `<img src="${esc(img.src)}" alt="" style="width:100%;border-radius:12px">`); });
  document.querySelectorAll('[data-phdel]').forEach(b => b.onclick = async () => {
    if (!confirm(T('Are you sure? This will be deleted.'))) return; const x = o.photos.splice(+b.dataset.phdel, 1)[0]; put('order', o); render();
    if (x && x.p && !DEMO) { try { await sb.storage.from(BUCKET).remove([x.p]); } catch (e) { } }
  });
  const inp = $('phIn'); if (!inp) return;
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (!DEMO && !navigator.onLine) return toast('Internet is needed for photos');
    toast('Saving photo...');
    try {
      const blob = await shrink(f); let ph;
      if (DEMO) ph = { d: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }) };
      else { const p = HUB.bid + '/' + o.id + '/' + uid() + '.jpg'; const { error } = await sb.storage.from(BUCKET).upload(p, blob, { contentType: 'image/jpeg' }); if (error) throw error; ph = { p }; }
      const n = db.order[o.id]; if (!n) return; // upload ke dauran sync ne record badla ho to naye par lagao
      n.photos = (n.photos || []).concat(ph); put('order', n); toast('Saved'); render();
    } catch (e) { console.log('photo', e); toast('Photo not saved'); }
  };
}
/* Lambi taraf 1000 px, JPEG: storage ka load kam */
async function shrink(file) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(img.src); return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.65));
}

/* ---------- Quotation / bill: A4 print, WhatsApp tasveer, WhatsApp paigham ---------- */
let BILL = null;
const shop = () => db.setting.name || 'Welding Workshop';
function billData(o) {
  const q = o.status === 'quote', c = C(o.custId), s = db.setting, sums = [];
  if (num(o.extra) || num(o.disc)) sums.push([T('Items'), money(subOf(o))]);
  if (num(o.extra)) sums.push([T('Fitting / transport charges'), money(o.extra)]); if (num(o.disc)) sums.push([T('Discount'), '-' + money(o.disc)]);
  sums.push([T('Total'), money(o.total), 1]);
  if (!q) { sums.push([T('Paid'), money(paidOf(o))]); const b = balOf(o); sums.push([T(b < 0 ? 'To return' : 'Balance'), money(Math.abs(b)), 1]); }
  return { q, c, sums, title: T(q ? 'QUOTATION' : 'BILL'), date: niceDay(o.status === 'delivered' ? o.doneDate : o.date), valid: q && num(s.validDays) ? niceDay(addDays(o.date, num(s.validDays))) : '', due: !q && openO(o) ? niceDay(o.due) : '', note: q ? s.quoteNote : s.billNote };
}
function showBill(o) {
  const d = billData(o), s = db.setting; BILL = o.id;
  $('billPage').innerHTML = `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>#${o.no}</b></p><p>${T('Date')}: ${d.date}</p>${d.valid ? `<p>${T('Valid until')}: ${d.valid}</p>` : ''}${d.due ? `<p>${T('Delivery date')}: ${d.due}</p>` : ''}</div></div>
    <div class="bTo"><div><small>${T('Customer')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}</div><div><small>${T('Work')}</small><b>${esc(o.title)}</b>${o.site ? `<br>${esc(o.site)}` : ''}</div></div>
    <table class="bt"><tr><th>#</th><th>${T('Item')}</th><th>${T('Size')}</th><th class="n">${T('Quantity')}</th><th class="n">${T('Rate')}</th><th class="n">${T('Amount')}</th></tr>${o.items.map((i, n) => `<tr><td>${n + 1}</td><td><b>${esc(i.name)}</b>${i.note ? `<br>${esc(i.note)}` : ''}</td><td>${sizeTxt(i) || '-'}</td><td class="n">${fmt(qtyOf(i))} ${qUnit(i)}</td><td class="n">${fmt(i.rate)}</td><td class="n">${amtOf(i).toLocaleString('en-PK')}</td></tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${v}</td></tr>`).join('')}</table></div>
    ${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${T('Customer')}</div><div>${esc(shop())}</div></div>`;
  $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; fitBill(); armBack();
}
function fitBill() { const z = Math.min(1, (innerWidth - 12) / 794); $('billPage').style.zoom = z < 1 ? z : ''; }
addEventListener('resize', () => { if ($('billWrap').classList.contains('show')) fitBill(); });
addEventListener('beforeprint', () => $('billPage').style.zoom = ''); addEventListener('afterprint', fitBill);
function wrap(x, t, w) { const out = []; let c = ''; String(t).split(/\s+/).forEach(p => { const q = c ? c + ' ' + p : p; if (c && x.measureText(q).width > w) { out.push(c); c = p; } else c = q; }); if (c) out.push(c); return out; }
/* Tasveer: phone par seedhi parhi jaye, is liye chaurai 900 aur bare harf */
function billCanvas(o) {
  const d = billData(o), s = db.setting, W0 = 900, P = 44, cv = document.createElement('canvas'), x = cv.getContext('2d'), F = (n, b) => x.font = (b ? 'bold ' : '') + n + 'px system-ui, Roboto, sans-serif';
  const paint = dr => {
    let y = 0; const tx = (t, X, Y, al, col) => { if (!dr) return; x.textAlign = al || 'left'; x.fillStyle = col || '#1f2937'; x.fillText(t, X, Y); };
    F(42, 1); const nm = wrap(x, shop(), W0 - P * 2 - 260), sub = [s.address, s.phone].filter(Boolean), hh = Math.max(150, 40 + nm.length * 50 + sub.length * 32 + 16);
    if (dr) { x.fillStyle = '#1F2A37'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#F97316'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, P, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#d5dbe3'; x.fillText(l, P, y, W0 - P * 2 - 200); } });
    F(30, 1); tx(d.title, W0 - P, 68, 'right', '#FDBA74'); F(28, 1); tx('#' + o.no, W0 - P, 108, 'right', '#fff');
    y = hh + 60; F(32, 1); tx(d.c.name || '-', P, y); F(24); tx(d.date, W0 - P, y, 'right', '#4b5563'); y += 36;
    F(25); wrap(x, [o.title, o.site].filter(Boolean).join(' · '), W0 - P * 2).forEach(l => { tx(l, P, y, 'left', '#4b5563'); y += 34; });
    if (d.valid || d.due) { tx(T(d.valid ? 'Valid until' : 'Delivery date') + ': ' + (d.valid || d.due), P, y, 'left', '#9a3412'); y += 34; }
    y += 6; o.items.forEach((i, n) => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(P, y, W0 - P * 2, 2); } y += 44; F(28, 1); const a = money(amtOf(i)), aw = x.measureText(a).width + 24;
      tx(a, W0 - P, y, 'right'); wrap(x, (n + 1) + '. ' + i.name, W0 - P * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, P, y); });
      F(24); y += 34; tx([sizeTxt(i), fmt(qtyOf(i)) + ' ' + qUnit(i) + ' × ' + fmt(i.rate)].filter(Boolean).join(' = '), P + 34, y, 'left', '#4b5563');
      if (i.note) wrap(x, i.note, W0 - P * 2 - 34).forEach(l => { y += 32; tx(l, P + 34, y, 'left', '#6b7280'); }); y += 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => { if (g) { if (dr) { x.fillStyle = '#fff3ea'; x.fillRect(P, y, W0 - P * 2, 60); } F(32, 1); tx(l, P + 16, y + 42, 'left', '#9a3412'); tx(v, W0 - P - 16, y + 42, 'right', '#9a3412'); y += 68; } else { F(26); tx(l, P + 16, y + 32); tx(v, W0 - P - 16, y + 32, 'right'); y += 46; } });
    if (d.note) { y += 14; F(23); String(d.note).split('\n').forEach(q => wrap(x, q, W0 - P * 2).forEach(l => { y += 32; tx(l, P, y, 'left', '#4b5563'); })); }
    return y + 44;
  };
  cv.width = W0; cv.height = 10; const H = Math.ceil(paint(false)); cv.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W0, H); paint(true); return cv;
}
async function sharePic(o) {
  const b = await new Promise(r => billCanvas(o).toBlob(r, 'image/png')), f = new File([b], (o.status === 'quote' ? 'quotation-' : 'bill-') + o.no + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Picture saved. Attach it in WhatsApp');
}
function waNumber(p) { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '92' + d.slice(1); if (d.length === 10 && d.startsWith('3')) d = '92' + d; return d; }
function wa(phone, msg) { const n = waNumber(phone); if (!n) return toast('WhatsApp number is missing'); window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(msg + '\n\n' + shop() + (db.setting.phone ? '\n📞 ' + db.setting.phone : '')), '_blank'); }
function billText(o) {
  const d = billData(o);
  return `*${d.title} #${o.no}*\n${T('Date')}: ${d.date}\n${T('Customer')}: ${d.c.name || '-'}\n${T('Work')}: ${o.title}\n\n` + o.items.map((i, n) => `${n + 1}. ${i.name}${i.note ? ' (' + i.note + ')' : ''}\n   ${sizeTxt(i) ? sizeTxt(i) + ' = ' : ''}${fmt(qtyOf(i))} ${qUnit(i)} × ${fmt(i.rate)} = ${money(amtOf(i))}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n')
    + (d.valid ? `\n${T('Valid until')}: ${d.valid}` : '') + (d.due ? `\n${T('Delivery date')}: ${d.due}` : '') + (d.note ? '\n\n' + d.note : '');
}
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billPic').onclick = () => sharePic(O(BILL));
$('billWa').onclick = () => wa(C(O(BILL).custId).phone, billText(O(BILL)));

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  const el = e.target.closest('[data-order],[data-cust],[data-mat],[data-worker],[data-move],[data-pay],[data-wpay],[data-theka],[data-exp],[data-aday],[data-go],[data-filter],[data-mon],[data-day],[data-att],[data-newfor],button[id]'); if (!el || PAGE === 'form') return;
  const d = el.dataset, o = PAGE === 'order' ? db.order[ARG] : null;
  if (d.order) return go('order', d.order); if (d.cust) return go('customer', d.cust); if (d.mat) return go('mat', d.mat); if (d.worker) { MON = dayKey().slice(0, 7); return go('worker', d.worker); }
  if (d.move) return openMove(db.move[d.move]); if (d.pay) { const p = db.payment[d.pay]; return paymentForm(p.custId, p.orderId, p); }
  if (d.wpay) return wpayForm(db.wpay[d.wpay].workerId, db.wpay[d.wpay]); if (d.theka) { const t = db.theka[d.theka]; return thekaForm(t.orderId, t.workerId, t); } if (d.exp) return expenseForm('', db.expense[d.exp]);
  if (d.aday) { DAY = d.aday; return go('attendance'); }
  if (d.go) { if (d.go === 'ready') { go('orders'); FILTER = 'ready'; return render(); } return go(d.go); }
  if (d.filter) { FILTER = d.filter; return render(); }
  if (d.mon) { MON = addMonth(MON, +d.mon); return render(); }
  if (d.day) { const n = addDays(DAY, +d.day); if (n > dayKey()) return toast('A future date cannot be marked'); DAY = n; return render(); }
  if (d.att) return mark(d.att, { st: d.st }); if (d.newfor) return go('new', d.newfor);
  switch (el.id) {
    case 'oEdit': DR = editDraft(o); PAGE = 'form'; render(); return scrollTo(0, 0);
    case 'oConfirm': return confirmOrder(o);
    case 'oStart': setSt(o, 'working'); return render();
    case 'oReady': setSt(o, 'ready'); return render();
    case 'oDeliver': return deliverOrder(o);
    case 'oBackStep': { const st = FLOW[FLOW.indexOf(o.status) - 1]; if (st === 'quote' && (paidOf(o) || costOf(o).all)) return toast('First remove its payments and costs'); setSt(o, st, Object.assign({ doneDate: '' }, st === 'quote' && o.quoteDate ? { date: o.quoteDate } : {})); return render(); }
    case 'oCancel': return cancelOrder(o);
    case 'oDel': if (confirm(T('Are you sure? This will be deleted.'))) { del('order', o.id); toast('Deleted'); go('quotes'); } return;
    case 'oBill': return showBill(o);
    case 'oTell': return wa(C(o.custId).phone, hello(C(o.custId).name) + T('your work is ready') + ': ' + o.title + ' (#' + o.no + ')' + (balOf(o) > 0 ? '\n' + T('Balance') + ': ' + money(balOf(o)) : ''));
    case 'oPay': return paymentForm(o.custId, o.id);
    case 'oUse': return useForm(o.id); case 'oDirect': return directForm(o.id);
    case 'oTheka': return thekaForm(o.id); case 'oExp': return expenseForm(o.id);
    case 'addMat': return materialForm(null); case 'mEdit': return materialForm(db.material[ARG]); case 'mBuy': return buyForm(ARG); case 'mUse': return useForm('', ARG); case 'mFix': return fixForm(ARG);
    case 'addCust': return customerForm(null); case 'cEdit': return customerForm(db.customer[ARG]); case 'cPay': return paymentForm(ARG, '');
    case 'cWa': return wa(C(ARG).phone, hello(C(ARG).name) + T('Your balance is') + ': *' + money(custBal(ARG)) + '*\n' + list('order').filter(x => x.custId === ARG && balOf(x) > 0).sort(byNo).map(x => `#${x.no} ${x.title}: ${money(balOf(x))}`).join('\n'));
    case 'addWk': return workerForm(null); case 'wEdit': return workerForm(db.worker[ARG]); case 'wPay': return wpayForm(ARG); case 'wTheka': return thekaForm('', ARG);
    case 'wWa': { const s = wkMonth(ARG, MON), b = wkBal(ARG); return wa(W(ARG).phone, hello(W(ARG).name) + `${T('Your account')} (${niceMonth(MON)})\n${T('Attendance')}: ${s.days} ${T('days')}\n${T('Earned')}: ${money(s.earn)}\n${T('Given')}: ${money(s.paid)}\n*${T(b < 0 ? 'Advance with worker' : 'To pay')}: ${money(Math.abs(b))}*`); }
    case 'addExp': return expenseForm('');
  }
});
$('main').addEventListener('change', e => { const d = e.target.dataset; if (d.ajob) mark(d.ajob, { orderId: e.target.value }); if (d.aot) mark(d.aot, { ot: Math.min(16, Math.max(0, num(e.target.value))) }); });
$('main').addEventListener('submit', e => {
  if (e.target.id !== 'setFrm') return; e.preventDefault(); const g = k => $('f_' + k).value.trim();
  Object.assign(db.setting, { name: g('name'), phone: g('phone'), address: g('address'), validDays: Math.max(0, num(g('validDays'))), days: Math.max(0, num(g('days'))), quoteNote: g('quoteNote'), billNote: g('billNote') }); putSetting(); toast('Saved'); render();
});
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else { if (m === 'attendance') DAY = dayKey(); if (m === 'reports' || m === 'expenses') MON = dayKey().slice(0, 7); go(m); } });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir pichli screen, phir Dashboard. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  armBack();
  for (const id of ['langPop', 'sheet', 'billWrap']) if ($(id).classList.contains('show')) return $(id).classList.remove('show');
  if ($('drawer').classList.contains('show')) return menu(false);
  if (PAGE === 'form') { const id = DR && DR.id; return id ? go('order', id) : go('home'); }
  if (PAGE === 'order' && O(ARG).status === 'quote') return go('quotes');
  if (['order', 'mat', 'customer', 'worker'].includes(PAGE)) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: Al-Noor Steel & Welding Works (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 11; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); }, t = dayKey();
  db = blank(); Object.assign(db.setting, { name: 'Al-Noor Steel & Welding Works', phone: '0300-1234567', address: 'Main Samundri Road, Faisalabad', quoteNote: '50% advance with order.', billNote: 'Thank you.' });
  const names = ['Haji Muhammad Aslam', 'Rana Tariq Mehmood', 'Ch. Nadeem Akhtar', 'Sheikh Imran', 'Malik Shahbaz', 'Usman Ghani', 'Dr. Khalid Mahmood', 'Zahid Hussain', 'Muhammad Bilal', 'Fahad Builders', 'Al-Rehman Marriage Hall', 'City Grammar School', 'Naveed Traders', 'Syed Waqar Shah', 'Ghulam Mustafa', 'Kashif Ali'];
  const areas = ['Madina Town', 'Peoples Colony', 'Gulistan Colony', 'Samanabad', 'Eden Valley', 'Millat Town'];
  names.forEach((n, i) => put('customer', { id: 'c' + i, name: n, phone: '0300-' + (1110000 + i * 137), address: areas[i % 6] + ', Faisalabad', open: i === 4 ? 12000 : 0 }));
  const mats = [['Square pipe 1.5"', 'kg', 265, 80], ['Round pipe 2"', 'kg', 270, 60], ['Iron sheet 18 gauge', 'sheet', 7200, 4], ['Angle iron 1.5"', 'kg', 255, 80], ['Iron rod 10 mm', 'kg', 250, 60], ['Welding rod', 'packet', 1150, 5], ['Red oxide primer', 'litre', 620, 6], ['Cutting disc', 'piece', 140, 12]];
  mats.forEach(([name, unit, openRate, low], i) => put('material', { id: 'm' + i, name, unit, low, openQty: 0, openRate }));
  [['Ustad Rafiq', 'daily', 2500], ['Imran Welder', 'daily', 2000], ['Saleem Helper', 'daily', 1200], ['Ashfaq Painter', 'theka', '']].forEach(([name, type, wage], i) => put('worker', { id: 'w' + i, name, type, wage, phone: '0301-' + (2220000 + i * 211), open: 0, active: 'yes' }));
  const I = (name, mode, x, rate, note = '') => Object.assign(newItem(mode), x, { name, rate, note });
  const jobs = [
    () => ['Main gate', [I('Main gate', 'sqft', { wf: 10 + rnd(4), wi: rnd(2) * 6, hf: 7, hi: 0 }, 950 + rnd(4) * 50, '18 gauge sheet, 1.5" pipe frame')]],
    () => ['Window grills', [I('Window grill', 'sqft', { wf: 4 + rnd(3), wi: 0, hf: 4, hi: 6, pcs: 4 + rnd(5) }, 380 + rnd(3) * 20, '10 mm rod')]],
    () => ['Stair railing', [I('Stair railing', 'rft', { wf: 24 + rnd(20), wi: 0 }, 1500 + rnd(4) * 100, '2" round pipe')]],
    () => ['Shed', [I('Shed structure', 'kg', { kg: 380 + rnd(8) * 40 }, 420, 'Angle and pipe')]],
    () => ['Gate + railing', [I('Main gate', 'sqft', { wf: 12, wi: 0, hf: 7, hi: 6 }, 1000), I('Roof railing', 'rft', { wf: 36, wi: 0 }, 1300)]],
    () => ['Iron doors', [I('Iron door', 'pc', { pcs: 2 + rnd(3) }, 24000, '7 x 3.5 foot')]]];
  let no = 100; const active = [];
  for (let back = 72; back >= 0; back -= 2 + rnd(3)) {
    const date = addDays(t, -back), [title, items] = jobs[rnd(6)](), ci = rnd(16), age = back;
    const status = age > 20 ? (rnd(14) ? 'delivered' : 'quote') : age > 13 ? ['delivered', 'ready'][rnd(2)] : age > 5 ? ['working', 'working', 'booked'][rnd(3)] : ['quote', 'booked'][rnd(2)];
    const o = { id: 'o' + (++no), no, custId: 'c' + ci, title, items, date, site: C('c' + ci).address, extra: rnd(2) * 3000, disc: 0, status, note: '', photos: [], by: 'Owner', due: addDays(date, 10 + rnd(4)) };
    o.total = totalOf(o); if (o.total % 500) { o.disc = o.total % 500; o.total = totalOf(o); }
    if (status === 'delivered') o.doneDate = addDays(date, 9 + rnd(4)) > t ? t : addDays(date, 9 + rnd(4)); if (o.doneDate > t) o.doneDate = t;
    put('order', o); if (status === 'quote') continue;
    const adv = Math.round(o.total * .5 / 1000) * 1000; put('payment', { id: 'pa' + no, custId: o.custId, orderId: o.id, amount: adv, method: 'Cash', date, type: 'advance' });
    if (status === 'delivered') { const b = o.total - adv, g = rnd(5) ? b : Math.round(b / 2000) * 1000; if (g) put('payment', { id: 'pb' + no, custId: o.custId, orderId: o.id, amount: g, method: METHODS[rnd(3)], date: o.doneDate, type: 'payment' }); }
    if (status === 'booked') continue; active.push(o);
    const ud = addDays(date, 2) > t ? t : addDays(date, 2), part = status === 'working' ? .3 : .46; let left = o.total * part;
    const use = (m, v) => { const rate = mats[m][2], qty = Math.max(1, Math.round(v / rate)); put('move', { id: 'u' + no + '_' + m, type: 'use', matId: 'm' + m, orderId: o.id, qty, rate, amount: qty * rate, date: ud }); };
    const main = { 'Main gate': [0, 2], 'Window grills': [4, 0], 'Stair railing': [1, 3], 'Shed': [3, 0], 'Gate + railing': [0, 1], 'Iron doors': [2, 0] }[title];
    use(main[0], left * .6); use(main[1], left * .28); use(5, left * .05); use(6, left * .05);
    if (rnd(2)) put('expense', { id: 'e' + no, orderId: o.id, type: 'Transport', amount: 1500 + rnd(4) * 500, date: o.doneDate || ud, note: '' });
    if (status !== 'working') put('theka', { id: 't' + no, workerId: 'w3', orderId: o.id, work: 'Paint', amount: Math.round(o.total * .05 / 100) * 100, date: o.doneDate || t });
  }
  // Khareed: jitna laga us se thora zyada, taake stock kabhi minus na ho
  mats.forEach(([, , rate, low], i) => { const u = sum(list('move').filter(m => m.matId === 'm' + i && m.type === 'use'), m => m.qty), spare = i === 5 || i === 2 ? Math.floor(low / 2) : low * 2, q = u + spare, a = Math.ceil(q * .6); [[a, 74], [q - a, 12]].forEach(([n, bk], k) => { if (n > 0) put('move', { id: 'b' + i + k, type: 'buy', matId: 'm' + i, qty: n, rate, amount: n * rate, date: addDays(t, -bk), supplier: 'Madina Steel Store' }); }); });
  for (let b = 60; b >= 0; b--) {
    const day = addDays(t, -b), [y, mo, dd] = day.split('-').map(Number); if (new Date(y, mo - 1, dd).getDay() === 5) continue; // Juma chhutti
    const jobsOn = active.filter(o => o.date <= day && (o.doneDate || t) >= day);
    ['w0', 'w1', 'w2'].forEach((w, i) => { const st = rnd(16) ? (rnd(14) ? 'P' : 'H') : 'A', ot = st === 'P' && !rnd(7) ? 2 : 0, j = st !== 'A' && jobsOn.length ? jobsOn[(i + dd) % jobsOn.length].id : '', wage = W(w).wage; put('attend', { id: day + '_' + w, date: day, workerId: w, st, ot, orderId: j, wage, amount: attAmt(st, ot, wage) }); });
  }
  ['w0', 'w1', 'w2', 'w3'].forEach((w, i) => { const e = ix().earn[w] || 0; [50, 35, 21, 7].forEach((bk, k) => put('wpay', { id: 'wp' + i + k, workerId: w, amount: Math.round(e * .23 / 500) * 500, date: addDays(t, -bk), method: 'Cash', note: '' })); });
  [2, 32, 62].forEach((bk, k) => { put('expense', { id: 'sr' + k, type: 'Shop rent', amount: 25000, date: addDays(t, -bk), note: '', orderId: '' }); put('expense', { id: 'se' + k, type: 'Electricity', amount: 14000 + rnd(6) * 700, date: addDays(t, -bk - 3), note: '', orderId: '' }); });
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
function startApp(ctx, uidv, features) {
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.username || ctx.full_name || '' }; HIDE = features || {}; DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid + '_' + uidv; // har login ki apni copy: staff ko malik wala data phone par na mile
  if (DEMO) { demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar" data-t>DEMO: sample data, saved only on this phone</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  render(); $('hubWait').classList.remove('show'); armBack(); if (!DEMO) Cloud.start();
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
  if (ctx.business.demo) await import('../module-admin.js').then(x => x.demoNewDay(CODE, ctx, [])).catch(() => false);
  startApp(ctx, uidv, m.features);
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { if (!leaveForm()) return; menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
if (!window.WW_TEST) hubBoot();
