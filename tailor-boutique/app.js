/* Tailor & Boutique (Qureshi Software Hub module, hub code tb, table tailor_boutique_records). 15 Dec 2026.
   Customers + naap (Kameez, Shalwar, Pant, Waistcoat, Coat, Ladies Suit), order (tadaad, kapra, design, order/delivery date),
   total / advance / baqaya, status (Booked > Cutting > Stitching > Ready > Delivered), delivery dates (late / aaj / kal),
   order slip (thermal print + WhatsApp, naap ke saath), karigar ko kaam aur mazdoori (Settings se ON/OFF), reports.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'tb', TBL = 'tailor_boutique_records', LS = 'qsh_tailor_boutique_';
const KINDS = ['customer', 'order', 'payment', 'worker', 'wpay'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const money = n => QshRs(LG(), 'Rs ' + Math.round(num(n)).toLocaleString('en-PK'));
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const monKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
const diffDays = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); }; return Math.round((p(a) - p(b)) / 864e5); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = new Proxy([], { get: (a, i) => QshMonths(LG())[i] }); // mahinon ke naam chuni hui zubaan mein
const DAYS = new Proxy([], { get: (a, i) => QshDays(LG())[i] });
const niceDay = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + MONTHS[+m - 1] + ' ' + y; };
const weekDay = s => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return DAYS[new Date(y, m - 1, d).getDay()]; };
const PAYS = ['Cash', 'JazzCash', 'EasyPaisa', 'Bank'];

/* Naap ke hisse (inch). Har item kin hisson ka naap leta hai. */
/* Client ki farmaish (Irum 29 Dec): naap ek ek line mein, har line ke aage option. [naap ke khane, [option: radio = ek chuno, check = haan/na]] */
const MLINES = {
  kameez: [['Length', [['r', 'neck', ['Collar', 'Sherwani']], ['r', 'hem', ['Round', 'Straight']]]], ['Chest', [['r', 'cufft', ['Cuff', 'Plain']]]], ['Shoulder', [['c', 'patti', 'Patti']]],
    ['Sleeve', [['r', 'wc', ['Wrist', 'Cuff']]]], ['Collar', [['c', 'pf', 'Front pocket']]]],
  shalwar: [['Length', []], ['Paincha', []], ['Pocket', [['r', 'pocket', ['Yes', 'No']]], true]]
};
/* Har dukaan apni naap ki tarteeb (Irum 31 Dec): Settings > Naap ki tarteeb. S().mlay[g] = { order: [naam], hide: [naam], add: [naya naam], bottom: true (options sab se neeche) } */
const mlay = g => ((db.setting || {}).mlay || {})[g] || null;
function ML(g) {
  const c = mlay(g); if (!MLINES[g] && !c) return null;
  let rows = (MLINES[g] || MEAS[g][1].map(k => [k, []])).concat((c && c.add || []).map(n => [n, []]));
  if (c && c.order) { const ix = n => { const i = c.order.indexOf(n); return i < 0 ? 999 : i; }; rows = rows.map((r, i) => [r, i]).sort((a, b) => ix(a[0][0]) - ix(b[0][0]) || a[1] - b[1]).map(x => x[0]); }
  return c && c.hide ? rows.filter(r => !c.hide.includes(r[0])) : rows;
}
const mBottom = g => !!(mlay(g) || {}).bottom;
const mKeys = g => [...new Set((ML(g) || []).filter(l => !l[2]).map(l => l[0]).concat(MEAS[g][1]))];
const measOpts = (g, v) => (ML(g) || []).flatMap(l => l[1].map(o => [o, l[2] ? l[0] : ''])).filter(([o]) => v && v['_' + o[1]]).map(([o, lb]) => o[0] === 'c' ? T(o[2]) : (lb ? T(lb) + ': ' : '') + T(v['_' + o[1]]));
/* Parchi par naap usi tarteeb se, har cheez apni line mein (Irum 29 Dec): "Lambai: 10 · Collar · Gol" */
function measLines(g, v) {
  if (!ML(g)) { const t = MEAS[g][1].filter(k => v[k]).map(k => T(k) + ': ' + v[k]); return t.length ? [t.join(' · ')] : []; }
  const out = [], used = new Set(), bot = mBottom(g), later = [];
  ML(g).forEach(l => { const ops = l[1].filter(o => v['_' + o[1]]).map(o => o[0] === 'c' ? T(o[2]) : T(v['_' + o[1]]));
    if (!l[2]) used.add(l[0]); if ((l[2] || !v[l[0]]) && !ops.length) return;
    if (bot) { if (!l[2] && v[l[0]]) out.push(T(l[0]) + ': ' + v[l[0]]); if (ops.length) later.push(T(l[0]) + ': ' + ops.join(' · ')); return; }
    out.push(T(l[0]) + ':' + (l[2] ? '' : ' ' + (v[l[0]] || '-')) + (ops.length ? (l[2] ? ' ' : ' · ') + ops.join(' · ') : '')); });
  out.push(...later);
  const rest = MEAS[g][1].filter(k => !used.has(k) && v[k]).map(k => T(k) + ': ' + v[k]); if (rest.length) out.push(rest.join(' · '));
  return out;
}
const MEAS = {
  kameez: ['Kameez', ['Length', 'Chest', 'Shoulder', 'Sleeve', 'Wrist', 'Cuff', 'Collar', 'Waist', 'Daman', 'Armhole']],
  shalwar: ['Shalwar', ['Length', 'Paincha', 'Hip (Asan)']],
  pant: ['Pant / Trouser', ['Length', 'Waist', 'Hip', 'Thigh', 'Bottom']],
  waistcoat: ['Waistcoat', ['Length', 'Shoulder', 'Chest', 'Waist', 'Hip', 'Collar']],
  coat: ['Coat', ['Length', 'Shoulder', 'Chest', 'Waist', 'Hip', 'Sleeve', 'Collar']],
  ladies: ['Ladies Suit', ['Shirt Length', 'Shoulder', 'Bust', 'Waist', 'Hip', 'Sleeve', 'Armhole', 'Neck Front', 'Neck Back', 'Trouser Length', 'Bottom']]
};
// item: [naam, emoji, naap ke hisse, aam silai rate]
const ITEMS = {
  suit: ['Shalwar Kameez', '👔', ['kameez', 'shalwar'], 1500], kameez: ['Kameez only', '👕', ['kameez'], 1000], shalwar: ['Shalwar only', '👖', ['shalwar'], 600],
  pant: ['Pant / Trouser', '👖', ['pant'], 900], waistcoat: ['Waistcoat', '🦺', ['waistcoat'], 2000], coat: ['Coat / Sherwani', '🧥', ['coat'], 6000],
  ladies: ['Ladies Suit', '👗', ['ladies'], 1800], other: ['Other', '🧵', [], 0]
};
const STATUS = ['booked', 'cutting', 'stitching', 'ready', 'delivered'];
const ST_NAME = { booked: 'Booked', cutting: 'Cutting', stitching: 'Stitching', ready: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled' };

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  'write the number yourself': 'number khud likhein', 'e.g.': 'masalan', 'Write the customer number': 'Customer number likhein', 'Customer number': 'Customer number', 'Automatic': 'Khud bane', 'Write it myself': 'Main khud likhunga',
  'Send measurements on WhatsApp': 'Naap WhatsApp par bhejein', 'Backup (Excel file)': 'Backup (Excel file)', 'Customers with measurements, orders and payments.': 'Customers naap ke saath, orders aur payments.', 'Last backup': 'Aakhri backup', 'Daily': 'Rozana', 'Weekly': 'Haftawar', 'Monthly': 'Mahana', 'Quarterly': '3 mahine', 'Yearly': 'Saalana', 'All': 'Sab', 'Backup saved': 'Backup ban gaya', 'Customer no': 'Customer number', 'Order no': 'Order number', 'Order date': 'Order ki tareekh', 'Delivery date': 'Delivery ki tareekh', 'Method': 'Tareeqa', 'Amount': 'Raqam', 'Worker': 'Karigar', 'Balance': 'Baqaya', 'Paid': 'Diye', 'Status': 'Haalat', 'Orders': 'Orders', 'Address': 'Pata', 'Name': 'Naam',
  'Measurement order': 'Naap ki tarteeb', 'Move lines up or down. Each shop can keep its own order.': 'Lines ko oopar ya neeche karein. Har dukaan apni tarteeb rakh sakti hai.', 'Add measurement': 'Naya naap shamil karein', 'New measurement name': 'Naye naap ka naam', 'Options (Collar, Gol, Kaf...)': 'Options (Collar, Gol, Kaf waghera)', 'Next to each line': 'Har line ke saath', 'All at the bottom': 'Sab se neeche', 'Default order': 'Pehle wali tarteeb', 'Already there': 'Ye pehle se mojood hai', 'Seena': 'Seena', 'Style': 'Design', 'Add': 'Shamil karein',
  'Delete customer': 'Customer delete karein', 'Delete this customer?': 'Kya ye customer delete karna hai?', 'orders will stay in the record.': 'order record mein rahenge.', 'Deleted': 'Delete ho gaya',
  'Wrist': 'Kalai', 'Sherwani': 'Sherwani', 'Round': 'Gol', 'Straight': 'Seedha', 'Plain': 'Saadi', 'Patti': 'Patti', 'Front pocket': 'Pocket front', 'Pocket': 'Jeb', 'Yes': 'Haan', 'No': 'Nahi',
  'Daman': 'Daman', 'Paincha': 'Bottom', 'Kameez': 'Kameez', 'Shalwar': 'Shalwar', 'Shalwar Kameez': 'Shalwar Kameez', 'Pant / Trouser': 'Pant / Trouser', 'Waistcoat': 'Waistcoat', 'Coat': 'Coat',
  'Your part': 'Aap ka hissa', 'Your part is ready. Owner can see it.': 'Aap ka hissa tayyar. Malik ko nazar aa raha hai.',
  '0 = no limit': '0 = koi hadd nahi', 'Ban collar, 2 pockets...': 'Ban collar, 2 jeben...', 'Weekly': 'Haftawar',
  'Collar': 'Collar',
  'Coat / Sherwani': 'Coat / Sherwani',
  'Ladies Suit': 'Zanana suit',
  'Other': 'Deegar',
  'Shalwar only': 'Sirf shalwar',
  'Kameez only': 'Sirf kameez',
  'Trouser Length': 'Trouser ki lambai',
  'Neck Back': 'Gala peeche',
  'Neck Front': 'Gala aage',
  'Shirt Length': 'Shirt ki lambai',
  'Bust': 'Seena',
  'Bottom': 'Mohri',
  'Thigh': 'Raan',
  'Hip': 'Kulha',
  'Hip (Asan)': 'Asan',
  'Armhole': 'Baghal',
  'Cuff': 'Kaf',
  'Sleeve': 'Bazu',
  'Waist': 'Kamar',
  'Chest': 'Chaurai',
  'Shoulder': 'Teera',
  'Length': 'Lambai',
  'Dashboard': 'Dashboard', 'Orders': 'Orders', 'New Order': 'Naya Order', 'Delivery': 'Delivery', 'Customers': 'Customers', 'Delivery Dates': 'Delivery ki Tareekhen',
  'Customers & Measurements': 'Customers aur Naap', 'Balance Due': 'Baqaya', 'Workers (Karigar)': 'Karigar', 'Reports': 'Reports', 'Settings': 'Settings', 'Language': 'Zaban',
  'Logout': 'Logout', 'Back': 'Wapas', 'Print': 'Print karein', 'Booked': 'Book hua', 'Cutting': 'Kataai', 'Stitching': 'Silai', 'Ready': 'Tayyar', 'Delivered': 'De diya',
  'Cancelled': 'Cancel', 'Late': 'Der', 'Today': 'Aaj', 'Tomorrow': 'Kal', 'This week': 'Is hafte', 'Later': 'Baad mein', 'All': 'Sab', 'Active': 'Chal rahe',
  "Today's delivery": 'Aaj ki delivery', 'Late orders': 'Der wale orders', 'Ready to deliver': 'Dene ke liye tayyar', "Today's collection": 'Aaj ki wasooli',
  'Total balance due': 'Kul baqaya', 'Active orders': 'Chal rahe orders', 'New orders today': 'Aaj naye order', 'Search name, phone or order no': 'Naam, phone ya order no likhein',
  'Customer phone': 'Customer ka phone', 'Customer name': 'Customer ka naam', 'Address': 'Pata', 'Phone': 'Fone', 'Name': 'Naam', 'Item': 'Cheez', 'Qty': 'Tadaad',
  'Rate (stitching)': 'Silai rate', 'Cloth': 'Kapra', "Customer's own": 'Customer ka apna', 'From shop': 'Dukaan ka', 'Cloth price': 'Kapre ki qeemat',
  'Design / notes': 'Design / tafseel', 'Add item': 'Cheez add karein', 'Order date': 'Order ki tareekh', 'Delivery date': 'Delivery ki tareekh', 'Total': 'Kul',
  'Discount': 'Riayat', 'Advance': 'Peshgi', 'Balance': 'Baqaya', 'Paid': 'Diye', 'Payment method': 'Payment ka tareeqa', 'Save order': 'Order save karein',
  'Save': 'Save karein', 'Cancel': 'Wapas', 'Delete': 'Mitayein', 'Edit': 'Badlein', 'Measurements': 'Naap', 'Style notes': 'Design ki tafseel (collar, jeb waghera)',
  'Saved': 'Save ho gaya', 'Fill required fields': 'Zaroori khaane bharein', 'Add at least one item': 'Kam az kam ek cheez add karein', 'Status': 'Haalat',
  'Receive payment': 'Raqam wasool karein', 'Amount': 'Raqam', 'Deliver': 'Deliver karein', 'Mark delivered': 'Delivered kar dein', 'Order slip': 'Order parchi',
  'Tell customer: ready': 'Customer ko batayein: tayyar', 'Cancel order': 'Order cancel karein', 'Reason': 'Wajah', 'Are you sure?': 'Pakka?', 'Worker': 'Karigar',
  'Wage': 'Mazdoori', 'Add worker': 'Karigar add karein', 'Earned': 'Kamaye', 'Pay worker': 'Karigar ko payment', 'Due to worker': 'Karigar ka baqi',
  'Nothing here': 'Yahan kuch nahi', 'No orders yet': 'Abhi koi order nahi', 'Add customer': 'Customer add karein', 'New customer': 'Naya customer',
  'Orders history': 'Orders ki history', 'Order': 'Order', 'Customer': 'Customer', 'From': 'Se', 'To': 'Tak', 'Orders booked': 'Book hue orders',
  'Booking amount': 'Booking ki raqam', 'Collected': 'Wasool hua', 'Delivered orders': 'Diye gaye orders', 'Wages': 'Mazdoori', 'By item': 'Cheez ke hisaab se',
  'By payment': 'Payment ke hisaab se', 'Shop name': 'Dukaan ka naam', 'Slip footer': 'Parchi ke neeche likhai', 'Printer paper': 'Printer ka kaghaz',
  'Default delivery days': 'Delivery kitne din mein (aam)', 'Workers feature': 'Karigar wala hissa', 'ON': 'Chalu', 'OFF': 'Band', 'Only owner': 'Sirf malik',
  'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein', '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain',
  '☁️ Waiting to send online': '☁️ Online bhejni baqi', 'Walk-in': 'Aam customer', 'days late': 'din late', 'day late': 'din late', 'Use saved measurement': 'Purana naap', 'Order saved': 'Order save ho gaya',
  'Payment saved': 'Raqam save ho gayi', 'Delivered!': 'De diya!', 'Old customer found': 'Purana customer mil gaya', 'Not assigned': 'Kisi ko nahi diya',
  'Customer total due': 'Customer ka kul baqaya', 'Suits': 'Suit', 'Note': 'Tafseel', 'Done': 'Ho gaya', 'Date': 'Tareekh', 'This month': 'Is mahine', 'Pending': 'Baqi',
  'each': 'har ek', 'Track link': 'Haalat ka link', 'Customer can see order status on this link': 'Customer is link par apne order ki haalat dekh sakta hai', 'Copy': 'Copy karein', 'Open': 'Kholein', 'Copied': 'Copy ho gaya', 'My work': 'Mera kaam', 'suits to make': 'suit banane hain', 'Ready this week': 'Is hafte tayyar kiye', 'Due to me': 'Mera baqi', 'Worker view': 'Karigar ki nazar',
  'Exit': 'Wapas', '✂️ Start cutting': '✂️ Cutting shuru', '🧵 Start stitching': '🧵 Silai shuru', '✅ Ready': '✅ Tayyar', 'Owner and customer can now see: Ready': 'Malik aur customer ko ab "Tayyar" nazar aa raha hai',
  'Worker login': 'Karigar ki login', 'Username': 'Login naam', 'Password': 'Khufia code', 'New password': 'Naya password', 'Make login': 'Login banayein', 'Login made': 'Login ban gayi',
  'See as worker': 'Karigar ki nazar se dekhein', 'Username 3+ and password 6+ letters': 'Username 3+ aur password 6+ harf',
  'Worker gets his own login: sees only his orders and marks Cutting, Stitching, Ready. No money is shown.': 'Karigar ki apni login: sirf apne orders dekhe aur Cutting, Silai, Tayyar dabaye. Paise nazar nahi aate.',
  'Design photos': 'Design ki photos', 'Add photo': 'Photo lagayein', 'Saving photo...': 'Photo save ho rahi hai...', 'Internet is needed for photos': 'Photo ke liye internet zaroori hai', 'Photo not saved': 'Photo save nahi hui',
  'Status history': 'Haalat ki history', "Remind tomorrow's customers": 'Kal wale customers ko yaad-dihani', 'Tap Send for each customer. WhatsApp opens with the message ready.': 'Har customer ke aage Send dabayein. WhatsApp mein message tayyar khulega.',
  'Send': 'Bhejein', 'Sent': 'Bhej diya', 'Rush day!': 'Rush ka din!', 'suits already due on this date': 'suit pehle se is tareekh par hain', 'limit': 'hadd', 'Choose another date?': 'Koi aur tareekh rakhein?',
  'suits on this date': 'suit is tareekh par', 'Suits per day (Eid rush limit)': 'Ek din mein kitne suit (Eid rush ki hadd)', 'Customer no': 'Customer number', 'Old customer: number, name or phone': 'Purana customer: number, naam ya phone', 'Customer details changed': 'Customer ki detail badli hai', 'Update customer': 'Customer update karein', 'Keep old details': 'Purani rehne dein', 'The order is saved with the new details either way.': 'Order dono soorat mein nayi detail ke saath save hoga.', 'old customer': 'purana customer', 'new, auto': 'naya, khud', 'Name, phone or customer no': 'Naam, phone ya customer number', 'Status comes from the parts below. Ready for the customer when all parts are ready.': 'Haalat neeche ke hisson se banti hai. Customer ko Ready tab dikhega jab saare hisse tayyar hon.', 'All parts ready: customer can see Ready': 'Saare hisse tayyar: customer ko Ready nazar aa raha hai', 'Whole suit to one worker': 'Poora suit ek karigar ko', 'Separate worker for each part': 'Har hissa alag karigar ko', 'you can change it': 'badal sakte hain', 'This customer no is already given to': 'Ye customer number pehle se is ka hai:', 'Show cancelled': 'Cancel wale dikhayein', 'Phone is needed': 'Phone zaroori hai', 'Overpaid': 'Zyada diye',
  'Bluetooth print': 'Bluetooth se print', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp par likhai', 'Printing...': 'Print ho raha hai...', 'Printed': 'Print ho gaya',
  'Print failed': 'Print nahi hua', 'Printer not selected': 'Printer nahi chuna', 'This is not a printer': 'Ye printer nahi hai', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein',
  'No Bluetooth print here. Use the Print button': 'Yahan Bluetooth print nahi chalta. Print button dabayein'
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
/* Irum (23 Dec): jo zaban chuni ho, har cheez usi mein. English mein Roman lafz nahi, Roman mein English jumle nahi. */
const EN = { 'Seena': 'Chest (Seena)', 'Daman': 'Hem', 'Paincha': 'Bottom', 'Hip (Asan)': 'Seat', 'Workers (Karigar)': 'Workers', 'Karigar': 'Worker' };
const T = s => LANG === 'en' ? (EN[s] ?? s) : s in UR ? LX(s, UR[s]) : s;
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'printArea', 'pageForm', 'rc', 'toast']);
}

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, HIDE = {}, KEY = '', VER = 0, VIEW_AS = '';
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', footer: 'Please bring this slip at delivery. Thank you!', paper: '58', days: 7, workers: true, cap: 20 }, sync: { dirty: {}, pullAt: null, first: false } };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
/* Client ki farmaish (Irum 1 Jan): Settings se customer number khud na bane, malik apni marzi se likhe */
const cnoHand = () => !!(db.setting && db.setting.cnoHand);
function put(kind, o) { if (!o.id) o.id = uid(); if (kind === 'customer' && !o.cno && !cnoHand()) o.cno = nextCno(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const S = () => db.setting;
const wkOn = () => S().workers !== false;
/* Karigar ki apni login (23 Dec): staff login jis ka worker.uid = us ka user id. Malik "Karigar ki nazar se dekhein" se bhi dekh sakta hai. */
const myWk = () => VIEW_AS ? db.worker[VIEW_AS] : (!isOwner() && HUB.uid ? list('worker').find(w => w.uid === HUB.uid && !w.off) : null);
const photosOn = () => DEMO || !!HIDE.on_photos;
const cap = () => num(S().cap);
const duePcs = (d, skip) => orders().filter(o => open(o) && o.due === d && o.id !== skip).reduce((a, o) => a + pcs(o), 0);
function setStatus(o, s) {
  o.status = s; if (s === 'ready' && !o.readyAt) o.readyAt = Date.now();
  (o.hist = o.hist || []).push({ s, at: Date.now(), by: HUB.user || '' }); put('order', o);
}

/* ---------- Cloud sync (Pharmacy jaisa) ---------- */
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
        if (S.dirty[k]) return;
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
      const ch = await pull(); S.first = true; lsS(KEY, db); if (ch && !document.querySelector('.ovl.show') && PAGE !== 'newOrder') render();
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

/* ---------- Hisaab ---------- */
const orders = () => list('order');
const live = o => o.status !== 'cancelled';
const open = o => live(o) && o.status !== 'delivered';
const paidOf = id => list('payment').filter(p => p.orderId === id).reduce((a, p) => a + num(p.amount), 0);
const balOf = o => live(o) ? num(o.total) - paidOf(o.id) : 0;
const pcs = o => (o.items || []).reduce((a, i) => a + num(i.qty), 0);
const itemTxt = o => (o.items || []).map(i => num(i.qty) + ' ' + (ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type)).join(', ');
const custOrders = id => orders().filter(o => o.custId === id).sort((a, b) => num(b.no) - num(a.no));
const custBal = id => custOrders(id).reduce((a, o) => a + balOf(o), 0);
function nextNo() { let m = 100; orders().forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^92/, '0');
const waNum = p => QshWaNum(p);
/* Customer ka number (Irum 23 Dec): 1001 se shuru, har naye customer ko agla. Purane customers ko khud mil jata hai. */
const sameMeas = (a, b) => { const n = o => JSON.stringify(Object.keys(o || {}).sort().map(k => [k, String(o[k]).trim()])); return n(a) === n(b); };
function nextCno() { let m = Math.max(1000, num(db.setting.maxCno)); list('customer').forEach(c => { if (num(c.cno) > m) m = num(c.cno); }); return m + 1; }
function fixCno() { list('customer').filter(c => !c.cno).sort((a, b) => num(a.at) - num(b.at)).forEach(c => put('customer', c)); }
function findCust(q) {
  q = String(q || '').trim().toLowerCase(); if (!q) return [];
  const n = q.replace(/^#/, ''), ph = normPh(q);
  return list('customer').filter(c => String(c.cno) === n || String(c.name || '').toLowerCase().includes(q) || (ph.length >= 4 && normPh(c.phone).includes(ph)))
    .sort((a, b) => (String(a.cno) === n ? -1 : 0) - (String(b.cno) === n ? -1 : 0) || String(a.name).localeCompare(b.name)).slice(0, 6);
}
function custByPhone(ph) { const n = normPh(ph); if (n.length < 7) return null; return list('customer').find(c => normPh(c.phone) === n) || null; }
/* Kameez / Shalwar alag karigar (Irum 23 Dec): o.split = true, o.parts = [{ g, workerId, wage, st }]. Order ki haalat hisson se banti hai:
   sab hisse Ready to order Ready (tab hi customer ko Ready dikhe), warna sab se aage wala kaam (Ready se pehle). */
const partsOf = o => o.split ? (o.parts || []) : [];
const partQty = (o, g) => (o.items || []).filter(i => (ITEMS[i.type] || ITEMS.other)[2].includes(g)).reduce((a, i) => a + num(i.qty), 0);
const partName = g => MEAS[g] ? MEAS[g][0] : g;
function deriveStatus(o) {
  const ps = partsOf(o); if (!ps.length) return o.status;
  if (ps.every(p => p.st === 'ready')) return 'ready';
  return STATUS[Math.max(0, ...ps.map(p => Math.min(STATUS.indexOf(p.st || 'booked'), 2)))];
}
function setPart(o, g, st) {
  const p = partsOf(o).find(x => x.g === g); if (!p) return;
  p.st = st; p.at = Date.now(); (o.hist = o.hist || []).push({ s: st, part: g, at: Date.now(), by: HUB.user || '' });
  const ns = deriveStatus(o); if (ns !== o.status && open(o)) { o.status = ns; if (ns === 'ready' && !o.readyAt) o.readyAt = Date.now(); }
  put('order', o);
}
/* Karigar ke kaam: poora order (workerId) ya us ka hissa (parts) */
function jobsOf(id) {
  const out = [];
  orders().filter(live).forEach(o => {
    if (!o.split && o.workerId === id) out.push({ o, g: '', st: o.status, wage: num(o.wage) });
    partsOf(o).forEach(p => { if (p.workerId === id) out.push({ o, g: p.g, st: o.status === 'delivered' ? 'delivered' : (p.st || 'booked'), wage: num(p.wage), at: p.at }); });
  });
  return out;
}
const jobDone = j => j.st === 'ready' || j.st === 'delivered';
function wkStats(id) {
  const js = jobsOf(id), os = [...new Set(js.map(j => j.o))];
  const earned = js.filter(jobDone).reduce((a, j) => a + j.wage, 0);
  const paid = list('wpay').filter(p => p.workerId === id).reduce((a, p) => a + num(p.amount), 0);
  return { js, os, earned, paid, bal: earned - paid, open: js.filter(j => open(j.o) && !jobDone(j)).length };
}
const orderWages = o => o.split ? partsOf(o).reduce((a, p) => a + num(p.wage), 0) : (o.workerId ? num(o.wage) : 0);
const partChips = o => partsOf(o).map(p => `<span class="pill">${esc(T(partName(p.g)))} ${p.st === 'ready' ? '✅' : p.st === 'stitching' ? '🧵' : p.st === 'cutting' ? '✂️' : '⏳'}</span>`).join(' ');
function dueTag(o) {
  if (!open(o) || !o.due) return '';
  if (o.status === 'ready') return `<span class="due g">✅ ${T('Ready')}</span>`;
  const d = diffDays(o.due, dayKey());
  if (d < 0) return `<span class="due late">⚠ ${-d} ${T(d === -1 ? 'day late' : 'days late')}</span>`;
  if (d === 0) return `<span class="due today">📅 ${T('Today')}</span>`;
  if (d === 1) return `<span class="due">📅 ${T('Tomorrow')}</span>`;
  return `<span class="due mu">📅 ${niceDay(o.due)}</span>`;
}
const stTag = s => `<span class="st ${s}">${esc(T(ST_NAME[s] || s))}</span>`;

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2600); }
function opts(arr, sel) { return arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
function openSheet(title, html) { $('shTitle').textContent = T(title); $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; }
/* Settings > Naap ki tarteeb: lines oopar/neeche, chhupana, naya naap, options line ke saath ya neeche */
const MEXTRA = { kameez: ['Seena', 'Waist', 'Daman', 'Armhole', 'Hip'], shalwar: ['Hip (Asan)', 'Waist', 'Thigh'] };
function mlaySheet(g, cfg) {
  const st = S(); st.mlay = st.mlay || {}; cfg = cfg || JSON.parse(JSON.stringify(st.mlay[g] || {}));
  const all = (MLINES[g] || MEAS[g][1].map(k => [k, []])).concat((cfg.add || []).map(n => [n, []]));
  const ix = n => { const i = (cfg.order || []).indexOf(n); return i < 0 ? 999 : i; };
  const rows = all.map((r, i) => [r, i]).sort((a, b) => ix(a[0][0]) - ix(b[0][0]) || a[1] - b[1]).map(x => x[0]);
  cfg.order = rows.map(r => r[0]); const hid = cfg.hide || [];
  const extra = [...new Set((MEXTRA[g] || []).concat(MEAS[g][1]))].filter(k => !all.some(r => r[0] === k));
  openSheet('Measurement order', `${seg('mlG', Object.keys(MEAS).map(k => [k, MEAS[k][0]]), g)}
    <div class="hint" style="margin:8px 0">${T('Move lines up or down. Each shop can keep its own order.')}</div>
    ${rows.map((r, i) => `<div class="mlr ${hid.includes(r[0]) ? 'off' : ''}"><b>${esc(T(r[0]))}</b>${r[1].length ? `<small>${r[1].map(o => o[0] === 'c' ? T(o[2]) : o[2].map(T).join('/')).join(', ')}</small>` : ''}
      <span><button data-mu="${i}" ${i ? '' : 'disabled'}>▲</button><button data-md="${i}" ${i < rows.length - 1 ? '' : 'disabled'}>▼</button><button data-mh="${i}">${hid.includes(r[0]) ? '🚫' : '👁'}</button>${(cfg.add || []).includes(r[0]) ? `<button data-mx="${i}">✕</button>` : ''}</span></div>`).join('')}
    <div class="sub">${T('Add measurement')}</div>
    ${extra.length ? `<div class="mopts" style="margin-bottom:8px">${extra.map(k => `<div class="mopt"><button type="button" data-ma="${esc(k)}">＋ ${esc(T(k))}</button></div>`).join('')}</div>` : ''}
    <div class="two">${fld('mlN', 'New measurement name', '')}<div class="fld"><label>&nbsp;</label><button class="btn" id="mlAdd" style="width:100%">＋ ${T('Add')}</button></div></div>
    <div class="sub">${T('Options (Collar, Gol, Kaf...)')}</div>${seg('mlB', [['0', 'Next to each line'], ['1', 'All at the bottom']], cfg.bottom ? '1' : '0')}
    <div class="btns"><button class="btn full" id="mlSave">✔ ${T('Save')}</button></div><button class="btn ghost full" id="mlReset" style="margin-top:8px">↺ ${T('Default order')}</button>`);
  const box = $('shBody'), again = () => mlaySheet(g, cfg);
  wireSeg(box, b => { if (b.parentNode.dataset.seg === 'mlG') { st.mlay[g] = cfg; mlaySheet(b.dataset.v); } else { cfg.bottom = b.dataset.v === '1'; } });
  box.querySelectorAll('[data-mu],[data-md]').forEach(b => b.onclick = () => { const i = +(b.dataset.mu ?? b.dataset.md), j = b.dataset.mu !== undefined ? i - 1 : i + 1; [cfg.order[i], cfg.order[j]] = [cfg.order[j], cfg.order[i]]; again(); });
  box.querySelectorAll('[data-mh]').forEach(b => b.onclick = () => { const n = cfg.order[+b.dataset.mh]; cfg.hide = hid.includes(n) ? hid.filter(x => x !== n) : hid.concat(n); again(); });
  box.querySelectorAll('[data-mx]').forEach(b => b.onclick = () => { const n = cfg.order[+b.dataset.mx]; cfg.add = cfg.add.filter(x => x !== n); cfg.order = cfg.order.filter(x => x !== n); again(); });
  const add = n => { n = String(n || '').trim(); if (!n || all.some(r => r[0].toLowerCase() === n.toLowerCase())) return toast('Already there'); cfg.add = (cfg.add || []).concat(n); cfg.order = cfg.order.concat(n); again(); };
  box.querySelectorAll('[data-ma]').forEach(b => b.onclick = () => add(b.dataset.ma));
  $('mlAdd').onclick = () => add(gv('mlN'));
  $('mlSave').onclick = () => { st.mlay[g] = cfg; putSetting(); closeSheet(); toast('Saved'); };
  $('mlReset').onclick = () => { delete st.mlay[g]; putSetting(); mlaySheet(g); toast('Saved'); };
}
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));
const fld = (id, label, val, type = 'text', ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} ${type === 'tel' ? 'inputmode="tel"' : ''} value="${esc(val ?? '')}" placeholder="${esc(T(ph))}"></div>`;
const sel = (id, label, arr, val) => `<div class="fld"><label for="${id}">${esc(T(label))}</label><select id="${id}">${opts(arr, val)}</select></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const seg = (name, arr, cur) => `<div class="seg" data-seg="${name}">${arr.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(T(l))}</button>`).join('')}</div>`;
function segVal(name) { const b = document.querySelector(`[data-seg="${name}"] .on`); return b ? b.dataset.v : ''; }
function wireSeg(root, cb) { root.querySelectorAll('[data-seg] button').forEach(b => b.onclick = () => { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb && cb(b); }); }
function orderRow(o) {
  const bal = balOf(o);
  return `<div class="row click" data-ord="${o.id}"><div class="l"><b>#${esc(o.no)} · ${esc(o.name || T('Walk-in'))}</b><small>${esc(itemTxt(o))}</small>${o.split && open(o) ? `<small>${partChips(o)}</small>` : ''}<small>${dueTag(o) || niceDay(o.due)}</small></div><div class="r">${stTag(o.status)}<b>${money(o.total)}</b>${bal > 0 ? `<small class="rd">${T('Balance')} ${money(bal)}</small>` : ''}</div></div>`;
}
function measView(m) {
  let h = '';
  Object.keys(MEAS).forEach(g => {
    const v = m && m[g]; if (!v) return; const f = mKeys(g).filter(k => v[k]), op = measOpts(g, v); if (!f.length && !v._note && !op.length) return;
    h += `<div class="mbox"><h4>${esc(T(MEAS[g][0]))}</h4><div class="mview">${f.map(k => `<div><small>${esc(T(k))}</small><b>${esc(v[k])}</b></div>`).join('')}</div>${op.length ? `<div class="mopv">${op.map(x => `<span>✔ ${esc(x)}</span>`).join('')}</div>` : ''}${v._note ? `<div class="hint" style="margin:8px 0 0">📝 ${esc(v._note)}</div>` : ''}</div>`;
  });
  return h || `<div class="empty">${T('Nothing here')}</div>`;
}
function measForm(groups, m, pre = 'm') {
  return groups.map(g => {
    const v = (m && m[g]) || {};
    const box = k => `<div class="fld"><label>${esc(T(k))}</label><input data-mg="${g}" data-mk="${esc(k)}" inputmode="decimal" value="${esc(v[k] || '')}"></div>`;
    const opt = o => { const key = '_' + o[1], cur = v[key] || ''; const hid = `<input type="hidden" data-mg="${g}" data-mk="${key}" value="${esc(cur)}">`;
      return o[0] === 'c' ? `<div class="mopt">${hid}<button type="button" data-mo="c" class="${cur ? 'on' : ''}">${cur ? '☑' : '☐'} ${esc(T(o[2]))}</button></div>`
        : `<div class="mopt">${o[3] ? `<span>${esc(T(o[3]))}</span>` : ''}${hid}${o[2].map(x => `<button type="button" data-mo="r" data-v="${x}" class="${cur === x ? 'on' : ''}">${esc(T(x))}</button>`).join('')}</div>`; };
    const R = ML(g), bot = mBottom(g), row = (l, withBox, withOpt) => `<div class="mrow"><label>${esc(T(l[0]))}</label>${withBox && !l[2] ? `<input data-mg="${g}" data-mk="${esc(l[0])}" inputmode="decimal" value="${esc(v[l[0]] || '')}">` : ''}${withOpt && l[1].length ? `<div class="mopts">${l[1].map(opt).join('')}</div>` : ''}</div>`;
    if (R) return `<div class="mbox"><h4>${esc(T(MEAS[g][0]))}</h4>${bot ? R.filter(l => !l[2]).map(l => row(l, 1, 0)).join('') + (R.some(l => l[1].length) ? `<div class="sub" style="margin:10px 0 2px">✂️ ${T('Style')}</div>` + R.filter(l => l[1].length).map(l => row(l, 0, 1)).join('') : '') : R.map(l => row(l, 1, 1)).join('')}
      <div class="fld" style="margin-top:6px"><input data-mg="${g}" data-mk="_note" placeholder="${esc(T('Style notes'))}" value="${esc(v._note || '')}"></div></div>`;
    return `<div class="mbox"><h4>${esc(T(MEAS[g][0]))}</h4><div class="mgrid">${MEAS[g][1].map((k, i) => box(k)).join('')}</div>
      <div class="fld" style="margin-top:6px"><input data-mg="${g}" data-mk="_note" placeholder="${esc(T('Style notes'))}" value="${esc(v._note || '')}"></div></div>`;
  }).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mo]'); if (!b) return; const box = b.parentNode, h = box.querySelector('input[type=hidden]');
  if (b.dataset.mo === 'c') { h.value = h.value ? '' : '1'; b.classList.toggle('on', !!h.value); b.textContent = (h.value ? '☑ ' : '☐ ') + b.textContent.slice(2); }
  else { h.value = h.value === b.dataset.v ? '' : b.dataset.v; box.querySelectorAll('[data-mo]').forEach(x => x.classList.toggle('on', x.dataset.v === h.value)); }
});
function readMeas(root, into) {
  root.querySelectorAll('[data-mg]').forEach(i => { const g = i.dataset.mg, k = i.dataset.mk; into[g] = into[g] || {}; const v = i.value.trim(); if (v) into[g][k] = v; else delete into[g][k]; });
  Object.keys(into).forEach(g => { if (!Object.keys(into[g]).length) delete into[g]; });
  return into;
}

/* ---------- Design photos (Super Admin ON/OFF: features.on_photos), status history ---------- */
const PHOTO_BUCKET = 'tailor-boutique-design-photos', PH_URL = {};
function photoCard(o) {
  const ph = o.photos || []; if (!photosOn() && !ph.length) return '';
  return `<div class="card"><h2><span>📷 ${T('Design photos')}</span>${photosOn() && ph.length < 4 && live(o) ? `<label class="btn sm ghost">＋ ${T('Add photo')}<input type="file" accept="image/*" id="phIn" hidden></label>` : ''}</h2>
    ${ph.length ? `<div class="phs">${ph.map((x, i) => `<div class="phx"><img data-ph="${i}" alt="">${isOwner() && !myWk() ? `<button data-phdel="${i}">✕</button>` : ''}</div>`).join('')}</div>` : `<div class="empty">${T('Nothing here')}</div>`}</div>`;
}
async function photoSrc(x) {
  if (x.d) return x.d; if (PH_URL[x.p]) return PH_URL[x.p];
  try { const { data } = await sb.storage.from(PHOTO_BUCKET).createSignedUrl(x.p, 3600); if (data) return PH_URL[x.p] = data.signedUrl; } catch (e) { }
  return '';
}
function wirePhotos(o) {
  document.querySelectorAll('[data-ph]').forEach(async img => { const x = (o.photos || [])[+img.dataset.ph]; if (!x) return; img.src = await photoSrc(x); img.onclick = () => img.src && window.open(img.src, '_blank'); });
  document.querySelectorAll('[data-phdel]').forEach(b => b.onclick = async () => {
    if (!confirm(T('Are you sure?'))) return; const x = o.photos[+b.dataset.phdel]; o.photos.splice(+b.dataset.phdel, 1); put('order', o);
    if (x && x.p && !DEMO) { try { await sb.storage.from(PHOTO_BUCKET).remove([x.p]); } catch (e) { } } render();
  });
  const inp = $('phIn'); if (!inp) return;
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    if (!DEMO && !navigator.onLine) return toast('Internet is needed for photos');
    toast('Saving photo...');
    try {
      const blob = await shrink(f);
      if (DEMO) { const d = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); (o.photos = o.photos || []).push({ d }); }
      else { const path = HUB.bid + '/' + o.id + '/' + uid() + '.jpg'; const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg' }); if (error) throw error; (o.photos = o.photos || []).push({ p: path }); }
      put('order', o); toast('Saved'); render();
    } catch (e) { toast((e && e.message) || 'Photo not saved'); }
  };
}
/* Photo chhoti kar ke (lambi taraf 1000 px, JPEG): storage ka load kam */
async function shrink(file) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, 1000 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(img.src);
  return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.65));
}
function histCard(o) {
  const h = o.hist || []; if (!h.length) return '';
  return `<div class="card"><h2>🕒 ${T('Status history')}</h2>${h.slice().reverse().map(x => `<div class="row"><div class="l"><b>${esc(T(ST_NAME[x.s] || x.s))}</b><small>${esc(x.by || '')}</small></div><div class="r"><small>${niceDay(dayKey(new Date(x.at)))} ${niceTime(x.at)}</small></div></div>`).join('')}</div>`;
}
const niceTime = t => { const d = new Date(t); let h = d.getHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ' ' + ap; };
async function hubFn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } throw new Error(m); }
  if (data && data.error) throw new Error(data.error); return data;
}

/* ---------- Karigar ki screens (sirf apne orders, paise nahi) ---------- */
const NEXT = { booked: 'cutting', cutting: 'stitching', stitching: 'ready' };
const NEXT_BTN = { cutting: '✂️ Start cutting', stitching: '🧵 Start stitching', ready: '✅ Ready' };
const KPAGES = {
  home() {
    const w = myWk(), t = dayKey(), s = wkStats(w.id), js = s.js.filter(j => live(j.o));
    const act = js.filter(j => open(j.o) && !jobDone(j)).sort((a, b) => String(a.o.due).localeCompare(b.o.due) || num(a.o.no) - num(b.o.no));
    const rAt = j => j.g ? j.at : j.o.readyAt;
    const late = act.filter(j => j.o.due < t), done = js.filter(j => jobDone(j) && rAt(j) && Date.now() - rAt(j) < 7 * 864e5);
    const row = j => { const o = j.o, key = o.id + (j.g ? ':' + j.g : ''); return `<div class="row click" data-ord="${key}"><div class="l"><b>#${esc(o.no)} · ${esc(o.name || '')}</b><small>${j.g ? `✂️ <b>${esc(T(partName(j.g)))} × ${partQty(o, j.g)}</b>` : esc(itemTxt(o))}</small><small>${dueTag(o)}</small></div><div class="r">${stTag(j.st)}${NEXT[j.st] && open(o) ? `<button class="btn sm" data-next="${key}">${T(NEXT_BTN[NEXT[j.st]])}</button>` : ''}</div></div>`; };
    return (VIEW_AS ? `<div class="opt on"><span>👁 ${T('Worker view')}: <b>${esc(w.name)}</b></span><button class="btn sm" id="kExit">${T('Exit')}</button></div>` : '') + syncBox() +
    `<div class="hcard"><span>✂️ ${esc(w.name)}</span><b>${act.length} ${T('suits to make')}</b><small>${late.length ? '⚠ ' + late.length + ' ' + T('Late') : ''}</small></div>
    <div class="tiles"><div class="tile ${late.length ? 'bad' : ''}"><span>${T('Late')}</span><b>${late.length}</b></div><div class="tile"><span>${T('Ready this week')}</span><b>${done.length}</b></div>
      <div class="tile"><span>${T('Earned')}</span><b>${money(s.earned)}</b></div><div class="tile"><span>${T('Due to me')}</span><b>${money(s.bal)}</b></div></div>
    <div class="h2">🧵 ${T('My work')}</div><div class="card">${act.length ? act.map(row).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>
    ${done.length ? `<div class="h2">✅ ${T('Ready this week')}</div><div class="card">${done.sort((a, b) => rAt(b) - rAt(a)).map(row).join('')}</div>` : ''}`;
  },
  order(key) {
    const [id, g = ''] = String(key || '').split(':'), o = db.order[id], w = myWk();
    const j = o && jobsOf(w.id).find(x => x.o === o && x.g === g);
    if (!j) return `<div class="empty">${T('Nothing here')}</div>`;
    const meas = g ? { [g]: (o.meas || {})[g] } : o.meas;
    return `<div class="card"><h2><span>#${esc(o.no)} · ${esc(o.name || '')}</span>${stTag(j.st)}</h2>
      ${g ? `<div class="hint" style="margin:0 0 8px">✂️ ${T('Your part')}: <b>${esc(T(partName(g)))} × ${partQty(o, g)}</b></div>` : ''}
      <div class="row"><div class="l"><small>${T('Delivery date')}</small><b>${niceDay(o.due)}</b></div><div class="r">${dueTag(o)}</div></div>
      ${NEXT[j.st] && open(o) ? `<button class="btn full" data-next="${key}" style="margin-top:10px">${T(NEXT_BTN[NEXT[j.st]])}</button>` : ''}</div>
    <div class="card"><h2>${T('Item')}</h2>${(o.items || []).filter(i => !g || (ITEMS[i.type] || ITEMS.other)[2].includes(g)).map(i => `<div class="row"><div class="l"><b>${ITEMS[i.type] ? ITEMS[i.type][1] : '🧵'} ${num(i.qty)} × ${esc(ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type)}</b><small>${T('Cloth')}: ${i.cloth === 'shop' ? T('From shop') : T("Customer's own")}</small>${i.notes ? `<small>📝 ${esc(i.notes)}</small>` : ''}</div></div>`).join('')}</div>
    ${photoCard(o)}
    <div class="card"><h2>${T('Measurements')}</h2>${measView(meas)}</div>`;
  }
};
function wireKarigar() {
  document.querySelectorAll('[data-next]').forEach(b => b.onclick = e => {
    e.stopPropagation(); const [id, g] = b.dataset.next.split(':'), o = db.order[id]; if (!o || !open(o)) return;
    if (g) { const p = partsOf(o).find(x => x.g === g); if (!p || !NEXT[p.st || 'booked']) return; setPart(o, g, NEXT[p.st || 'booked']); toast(o.status === 'ready' ? 'Owner and customer can now see: Ready' : p.st === 'ready' ? 'Your part is ready. Owner can see it.' : 'Saved'); }
    else { if (!NEXT[o.status]) return; setStatus(o, NEXT[o.status]); toast(o.status === 'ready' ? 'Owner and customer can now see: Ready' : 'Saved'); }
    render();
  });
  if ($('kExit')) $('kExit').onclick = () => { const w = VIEW_AS; VIEW_AS = ''; document.body.classList.remove('kg'); go('worker', w); };
  const oid = PAGE === 'order' && String(ARG || '').split(':')[0]; if (oid && db.order[oid]) wirePhotos(db.order[oid]);
}

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, QRY = '', OTAB = 'active', RFROM = monKey() + '-01', RTO = dayKey(), DRAFT = null;
const TITLES = { home: 'Dashboard', orders: 'Orders', order: 'Order', newOrder: 'New Order', delivery: 'Delivery Dates', customers: 'Customers', customer: 'Customer', dues: 'Balance Due', workers: 'Workers (Karigar)', worker: 'Worker', reports: 'Reports', settings: 'Settings' };
const OWN_PAGES = ['workers', 'worker', 'reports', 'settings'];
function go(p, arg) {
  if (myWk() && !['home', 'order'].includes(p)) p = 'home';
  if (OWN_PAGES.includes(p) && !isOwner() && !myWk()) { toast('Only owner'); return; }
  if (p === 'newOrder' && PAGE !== 'newOrder') DRAFT = null;
  PAGE = p; ARG = arg ?? null; QRY = '';
  render(); scrollTo(0, 0);
}
function render() {
  if (!KEY) return;
  if (!SEEDING && list('customer').some(c => !c.cno)) fixCno();
  const nb = { home: 'home', orders: 'orders', order: 'orders', newOrder: 'newOrder', delivery: 'delivery', customers: 'customers', customer: 'customers' }[PAGE];
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  $('pgTitle').textContent = T(PAGE === 'newOrder' && ARG && db.order[ARG] ? 'Edit' : (TITLES[PAGE] || 'Dashboard'));
  $('bizName').textContent = S().name || 'Tailor & Boutique'; $('dName').textContent = S().name || 'Tailor & Boutique';
  document.querySelectorAll('.drawer .wk').forEach(b => b.style.display = isOwner() && wkOn() ? '' : 'none');
  const K = myWk(); document.body.classList.toggle('kg', !!K);
  if (K) { if (!KPAGES[PAGE]) PAGE = 'home'; $('pgTitle').textContent = T(PAGE === 'order' ? 'Order' : 'My work'); $('main').innerHTML = KPAGES[PAGE](ARG); applyStatic(); Cloud.note(); wireKarigar(); $('main').querySelectorAll('[data-ord]').forEach(r => r.onclick = () => go('order', r.dataset.ord)); return; }
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note();
  const w = WIRE[PAGE]; if (w) w(ARG);
  if (PAGE === 'order' && db.order[ARG]) wirePhotos(db.order[ARG]);
  $('main').querySelectorAll('[data-ord]').forEach(r => r.onclick = () => go('order', r.dataset.ord));
  $('main').querySelectorAll('[data-cust]').forEach(r => r.onclick = () => go('customer', r.dataset.cust));
  $('main').querySelectorAll('[data-go]').forEach(r => r.onclick = () => { const [p, a] = r.dataset.go.split(':'); if (p === 'orders' && a) OTAB = a; go(p); });
}
const syncBox = () => `<div class="sync" id="syncNote" style="display:none"></div>`;

const PAGES = {
  home() {
    const t = dayKey(), os = orders(), op = os.filter(open);
    const late = op.filter(o => o.due && o.due < t && o.status !== 'ready'), today = op.filter(o => o.due === t), ready = os.filter(o => o.status === 'ready');
    const coll = list('payment').filter(p => p.date === t).reduce((a, p) => a + num(p.amount), 0);
    const dueAll = os.reduce((a, o) => a + Math.max(0, balOf(o)), 0), newT = os.filter(o => live(o) && o.date === t);
    const sorted = a => a.sort((x, y) => String(x.due).localeCompare(y.due) || num(x.no) - num(y.no));
    return syncBox() + `<div class="hcard"><span>${T("Today's collection")}</span><b>${money(coll)}</b><small>${newT.length} ${T('New orders today')} · ${money(newT.reduce((a, o) => a + num(o.total), 0))}</small></div>
    <div class="tiles">
      <div class="tile ${today.length ? 'warn' : ''} click" data-go="delivery"><span>${T("Today's delivery")}</span><b>${today.length}</b></div>
      <div class="tile ${late.length ? 'bad' : ''} click" data-go="delivery"><span>${T('Late orders')}</span><b>${late.length}</b></div>
      <div class="tile click" data-go="orders:ready"><span>${T('Ready to deliver')}</span><b>${ready.length}</b></div>
      <div class="tile click" data-go="orders:active"><span>${T('Active orders')}</span><b>${op.length}</b></div>
    </div>
    <div class="lrow click" data-go="dues"><span>💰 ${T('Total balance due')}</span><b class="rd">${money(dueAll)}</b></div>
    ${late.length ? `<div class="h2">⚠ ${T('Late orders')}</div><div class="card">${sorted(late).map(orderRow).join('')}</div>` : ''}
    <div class="h2">📅 ${T("Today's delivery")}</div><div class="card">${today.length ? sorted(today).map(orderRow).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>
    ${ready.length ? `<div class="h2">✅ ${T('Ready to deliver')}</div><div class="card">${sorted(ready).slice(0, 15).map(orderRow).join('')}</div>` : ''}`;
  },
  orders() {
    const tabs = [['active', 'Active'], ['booked', 'Booked'], ['cutting', 'Cutting'], ['stitching', 'Stitching'], ['ready', 'Ready'], ['delivered', 'Delivered'], ['all', 'All']];
    const f = { active: open, all: () => true }[OTAB] || (o => o.status === OTAB);
    const cnt = k => orders().filter({ active: open, all: () => true }[k] || (o => o.status === k)).length;
    return `<input class="search" id="q" placeholder="${esc(T('Search name, phone or order no'))}" value="${esc(QRY)}">
    <div class="tabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${OTAB === k ? 'on' : ''}">${esc(T(l))}<i>${cnt(k)}</i></button>`).join('')}</div>
    <div class="card" id="olist">${orderList(f)}</div>`;
  },
  order(id) {
    const o = db.order[id]; if (!o) return `<div class="empty">${T('Nothing here')}</div>`;
    const paid = paidOf(o.id), bal = balOf(o), w = o.workerId && db.worker[o.workerId], pays = list('payment').filter(p => p.orderId === o.id).sort((a, b) => a.at - b.at);
    const idx = STATUS.indexOf(o.status);
    return syncBox() + `<div class="card"><h2><span>#${esc(o.no)} · ${esc(o.name || T('Walk-in'))}</span>${stTag(o.status)}</h2>
      <div class="row"><div class="l"><small>${T('Phone')}</small><b>${esc(o.phone || '-')}</b></div><div class="r"><small>${T('Delivery date')}</small><b>${niceDay(o.due)}</b>${dueTag(o)}</div></div>
      <div class="row"><div class="l"><small>${T('Order date')}</small><b>${niceDay(o.date)}</b></div><div class="r">${o.custId ? `<button class="btn sm ghost" data-cust="${o.custId}">👤 ${T('Customer')}</button>` : ''}</div></div>
      ${o.split && open(o) ? `<div class="sub">${T('Status')}</div><div class="hint" style="margin:0">${T('Status comes from the parts below. Ready for the customer when all parts are ready.')}</div>` : o.status !== 'cancelled' ? `<div class="sub">${T('Status')}</div><div class="flow">${STATUS.map((s, i) => `<button data-st="${s}" class="${s === o.status ? 'on' : i < idx ? 'done' : ''}">${esc(T(ST_NAME[s]))}</button>`).join('')}</div>` : `<div class="hint">${T('Reason')}: ${esc(o.cancelReason || '')}</div>`}
    </div>
    <div class="card"><h2>${T('Item')}</h2>${(o.items || []).map(i => `<div class="row"><div class="l"><b>${ITEMS[i.type] ? ITEMS[i.type][1] : '🧵'} ${num(i.qty)} × ${esc(ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type)}</b><small>${T('Cloth')}: ${i.cloth === 'shop' ? T('From shop') + ' (' + money(i.clothPrice) + ')' : T("Customer's own")}</small>${i.notes ? `<small>📝 ${esc(i.notes)}</small>` : ''}</div><div class="r"><b>${money(num(i.qty) * num(i.rate) + (i.cloth === 'shop' ? num(i.clothPrice) : 0))}</b><small>${money(i.rate)} ${T('each')}</small></div></div>`).join('')}
      <div class="tot">${num(o.disc) ? `<div><span>${T('Total')}</span><b>${money(num(o.total) + num(o.disc))}</b></div><div><span>${T('Discount')}</span><b>-${money(o.disc)}</b></div>` : ''}
      <div class="gt"><span>${T('Total')}</span><span>${money(o.total)}</span></div><div><span>${T('Paid')}</span><b class="g">${money(paid)}</b></div><div><span>${T('Balance')}</span><b class="${bal > 0 ? 'rd' : 'g'}">${money(bal)}</b></div></div>
      ${pays.length ? `<div class="sub">${T('Paid')}</div>${pays.map(p => `<div class="row"><div class="l"><small>${niceDay(p.date)} · ${esc(p.method || '')}${p.type === 'advance' ? ' · ' + T('Advance') : ''}${p.by ? ' · ' + esc(p.by) : ''}</small></div><div class="r"><b>${money(p.amount)}</b></div></div>`).join('')}` : ''}
    </div>
    ${wkOn() && isOwner() ? (o.split ? `<div class="card"><h2>✂️ ${T('Workers (Karigar)')}</h2>${partsOf(o).map(p => { const pw = db.worker[p.workerId]; return `<div class="mbox"><h4><span>${esc(T(partName(p.g)))} × ${partQty(o, p.g)}</span>${stTag(p.st || 'booked')}</h4>
        <div class="row"><div class="l"><small>${T('Worker')}</small><b>${pw ? esc(pw.name) : T('Not assigned')}</b></div><div class="r"><small>${T('Wage')}</small><b>${money(p.wage)}</b></div></div>
        ${open(o) ? `<div class="flow">${['booked', 'cutting', 'stitching', 'ready'].map((st, i) => `<button data-pst="${p.g}:${st}" class="${st === (p.st || 'booked') ? 'on' : i < STATUS.indexOf(p.st || 'booked') ? 'done' : ''}">${esc(T(ST_NAME[st]))}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`
      : `<div class="card"><div class="row"><div class="l"><small>${T('Worker')}</small><b>${w ? esc(w.name) : T('Not assigned')}</b></div><div class="r"><small>${T('Wage')}</small><b>${money(o.wage)}</b></div></div></div>`) : ''}
    ${photoCard(o)}
    <div class="card"><h2>${T('Measurements')}</h2>${measView(o.meas)}${Object.keys(o.meas || {}).length ? `<div class="btns"><button class="btn wa full" id="oMwa">💬 ${T('Send measurements on WhatsApp')}</button></div>` : ''}</div>
    ${histCard(o)}
    <div class="btns">
      ${open(o) && bal > 0 ? `<button class="btn" id="bPay">💵 ${T('Receive payment')}</button>` : ''}
      ${open(o) ? `<button class="btn gold" id="bDel">✅ ${T('Deliver')}</button>` : ''}
      <button class="btn ghost" id="bSlip">🧾 ${T('Order slip')}</button>
      ${live(o) ? `<button class="btn ghost" id="bTrack">🔗 ${T('Track link')}</button>` : ''}
      ${o.status === 'ready' && o.phone ? `<button class="btn wa" id="bReady">📲 ${T('Tell customer: ready')}</button>` : ''}
      ${open(o) ? `<button class="btn ghost" id="bEdit">✏️ ${T('Edit')}</button>` : ''}
      ${open(o) && isOwner() ? `<button class="btn red" id="bCancel">✕ ${T('Cancel order')}</button>` : ''}
    </div>`;
  },
  newOrder(id) {
    if (!DRAFT) {
      const o = id && db.order[id];
      DRAFT = o ? JSON.parse(JSON.stringify(o)) : { date: dayKey(), due: addDays(dayKey(), num(S().days) || 7), items: [{ id: uid(), type: 'suit', qty: 1, rate: ITEMS.suit[3], cloth: 'own', clothPrice: 0, notes: '' }], disc: 0, adv: '', method: 'Cash', meas: {}, workerId: '', wage: 0, status: 'booked' };
      if (!o && ARG && ARG.startsWith && ARG.startsWith('c:')) { const c = db.customer[ARG.slice(2)]; if (c) { Object.assign(DRAFT, { custId: c.id, name: c.name, phone: c.phone, meas: JSON.parse(JSON.stringify(c.meas || {})) }); } DRAFT._edit = false; }
      else DRAFT._edit = !!o;
    }
    const d = DRAFT, groups = [...new Set(d.items.flatMap(i => (ITEMS[i.type] || ITEMS.other)[2]))];
    const sub = d.items.reduce((a, i) => a + num(i.qty) * num(i.rate) + (i.cloth === 'shop' ? num(i.clothPrice) : 0), 0);
    const itemOpts = Object.keys(ITEMS).map(k => [k, ITEMS[k][1] + ' ' + T(ITEMS[k][0])]);
    const wk = list('worker').filter(w => !w.off).sort((a, b) => String(a.name).localeCompare(b.name));
    return `<div class="card"><h2>👤 ${T('Customer')}</h2>
      ${(() => { const oc = d.custId && db.customer[d.custId]; if (d.cno === undefined || d.cno === '') d.cno = oc ? String(oc.cno || '') : cnoHand() ? '' : String(nextCno()); return `<div class="fld"><label for="fCode">${T('Customer no')} <span class="mu">(${oc ? T('old customer') : cnoHand() ? T('write the number yourself') : T('new, auto')}${cnoHand() ? '' : ' · ' + T('you can change it')})</span></label><input id="fCode" value="${esc(d.cno)}" placeholder="${cnoHand() ? T('e.g.') + ' ' + nextCno() : ''}" style="font-weight:800;color:var(--m1)"></div>`; })()}
      ${fld('fName', 'Customer name', d.name, 'text', T('Name, phone or customer no'))}${fld('fPhone', 'Customer phone', d.phone, 'tel', '03xx-xxxxxxx')}<div id="custHit"></div></div>
    <div class="card"><h2>🧵 ${T('Item')}</h2>${d.items.map((i, n) => `<div class="bline" data-it="${i.id}">
        <div class="hd"><b>${n + 1}.</b>${d.items.length > 1 ? `<button class="btn sm red" data-rm="${i.id}">✕</button>` : ''}</div>
        <div class="two itq">${sel('iT_' + i.id, 'Item', itemOpts, i.type)}${fld('iQ_' + i.id, 'Qty', i.qty, 'number')}</div>
        <div class="two">${fld('iR_' + i.id, 'Rate (stitching)', i.rate, 'number')}${sel('iC_' + i.id, 'Cloth', [['own', T("Customer's own")], ['shop', T('From shop')]], i.cloth)}</div>
        ${i.cloth === 'shop' ? fld('iP_' + i.id, 'Cloth price', i.clothPrice, 'number') : ''}
        ${fld('iN_' + i.id, 'Design / notes', i.notes, 'text', 'Ban collar, 2 pockets...')}</div>`).join('')}
      <button class="btn ghost full" id="addIt">＋ ${T('Add item')}</button></div>
    ${groups.length ? `<div class="card"><h2>📏 ${T('Measurements')} <small class="mu">inch</small></h2>${measForm(groups, d.meas)}</div>` : ''}
    <div class="card"><div class="two">${fld('fDate', 'Order date', d.date, 'date')}${fld('fDue', 'Delivery date', d.due, 'date')}</div><div id="capNote"></div>
      ${wkOn() && isOwner() ? (groups.length > 1 ? `<div class="sub">✂️ ${T('Workers (Karigar)')}</div>${seg('fSplit', [['0', 'Whole suit to one worker'], ['1', 'Separate worker for each part']], d.split ? '1' : '0')}` : '') +
        (d.split && groups.length > 1 ? groups.map(g => { const p = (d.parts || []).find(x => x.g === g) || {}; return `<div class="two">${sel('fPW_' + g, T(partName(g)) + ' · ' + T('Worker'), [['', T('Not assigned')]].concat(wk.map(w => [w.id, w.name])), p.workerId)}${fld('fPG_' + g, T(partName(g)) + ' · ' + T('Wage'), p.wage || '', 'number')}</div>`; }).join('')
        : `<div class="two">${sel('fWk', 'Worker', [['', T('Not assigned')]].concat(wk.map(w => [w.id, w.name])), d.workerId)}${fld('fWage', 'Wage', d.wage || '', 'number')}</div>`) : ''}
      <div class="tot"><div><span>${T('Total')}</span><b id="tSub">${money(sub)}</b></div></div>
      <div class="two">${fld('fDisc', 'Discount', d.disc || '', 'number')}${d._edit ? '' : fld('fAdv', 'Advance', d.adv, 'number')}</div>
      ${d._edit ? '' : seg('fMeth', PAYS.map(p => [p, p]), d.method)}
      <div class="tot"><div class="gt"><span>${T('Balance')}</span><span id="tBal"></span></div></div>
      <div class="btns"><button class="btn full" id="saveOrd">✔ ${T('Save order')}</button></div></div>`;
  },
  delivery() {
    const t = dayKey(), op = orders().filter(open).sort((a, b) => String(a.due).localeCompare(b.due) || num(a.no) - num(b.no));
    const grp = [['⚠ ' + T('Late'), op.filter(o => o.due < t && o.status !== 'ready')], ['📅 ' + T('Today'), op.filter(o => o.due === t)], ['📅 ' + T('Tomorrow'), op.filter(o => o.due === addDays(t, 1))],
      ['🗓 ' + T('This week'), op.filter(o => o.due > addDays(t, 1) && o.due <= addDays(t, 7))], ['🗓 ' + T('Later'), op.filter(o => o.due > addDays(t, 7))]];
    const tm = op.filter(o => o.due === addDays(t, 1) && o.phone);
    return syncBox() + (tm.length ? `<button class="btn wa full" id="remTm" style="margin-bottom:6px">📲 ${T('Remind tomorrow\'s customers')} (${tm.length})</button>` : '') + grp.map(([h, a]) => `<div class="h2">${h} <span class="pill">${a.length}</span>${cap() && a.length && h.includes(T('Tomorrow')) ? ` <small class="mu">${a.reduce((x, o) => x + pcs(o), 0)} / ${cap()} ${T('Suits')}</small>` : ''}</div><div class="card">${a.length ? a.map(o => orderRow(o).replace('<small>' + dueTag(o), `<small>${weekDay(o.due)} ${niceDay(o.due)} ` + dueTag(o))).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>`).join('');
  },
  customers() {
    return `<input class="search" id="q" placeholder="${esc(T('Search name, phone or order no'))}" value="${esc(QRY)}"><div class="card" id="clist">${custList()}</div>
      <button class="fab" id="addCust">＋ ${T('Add customer')}</button>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) return `<div class="empty">${T('Nothing here')}</div>`;
    const os = custOrders(id), bal = custBal(id);
    return `<div class="card"><h2><span>👤 ${esc(c.name)} <span class="pill">#${esc(c.cno || '')}</span></span><button class="btn sm ghost" id="cEdit">✏️ ${T('Edit')}</button></h2>
      <div class="row"><div class="l"><small>${T('Phone')}</small><b>${esc(c.phone || '-')}</b>${c.address ? `<small>${esc(c.address)}</small>` : ''}</div><div class="r"><small>${T('Customer total due')}</small><b class="${bal > 0 ? 'rd' : 'g'}">${money(bal)}</b></div></div>
      <div class="btns"><button class="btn" id="cNew">＋ ${T('New Order')}</button>${c.phone ? `<button class="btn wa" id="cWa">WhatsApp</button>` : ''}</div></div>
    <div class="card"><h2><span>📏 ${T('Measurements')}</span><button class="btn sm ghost" id="cMeas">✏️ ${T('Edit')}</button></h2>${measView(c.meas)}${Object.keys(c.meas || {}).length ? `<div class="btns"><button class="btn wa full" id="cMwa">💬 ${T('Send measurements on WhatsApp')}</button></div>` : ''}</div>
    <div class="h2">${T('Orders history')} <span class="pill">${os.length}</span></div><div class="card">${os.length ? os.map(orderRow).join('') : `<div class="empty">${T('No orders yet')}</div>`}</div>`;
  },
  dues() {
    const map = {};
    orders().forEach(o => { const b = balOf(o); if (b <= 0) return; const k = o.custId || 'o_' + o.id; (map[k] = map[k] || { name: o.name, phone: o.phone, custId: o.custId, bal: 0, n: 0 }); map[k].bal += b; map[k].n++; });
    const a = Object.values(map).sort((x, y) => y.bal - x.bal), tot = a.reduce((s, x) => s + x.bal, 0);
    return `<div class="hcard"><span>${T('Total balance due')}</span><b>${money(tot)}</b><small>${a.length} ${T('Customers')}</small></div>
      <div class="card">${a.length ? a.map(x => `<div class="row ${x.custId ? 'click' : ''}" ${x.custId ? `data-cust="${x.custId}"` : ''}><div class="l"><b>${esc(x.name || T('Walk-in'))}</b><small>${esc(x.phone || '')} · ${x.n} ${T('Orders')}</small></div><div class="r"><b class="rd">${money(x.bal)}</b></div></div>`).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  workers() {
    const ws = list('worker').sort((a, b) => String(a.name).localeCompare(b.name));
    return `<div class="card">${ws.length ? ws.map(w => { const s = wkStats(w.id); return `<div class="row click" data-wk="${w.id}"><div class="l"><b>✂️ ${esc(w.name)}${w.off ? ` <span class="tag red">${T('OFF')}</span>` : ''}</b><small>${esc(w.phone || '')} · ${s.open} ${T('Active orders')}</small></div><div class="r"><small>${T('Due to worker')}</small><b>${money(s.bal)}</b></div></div>`; }).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>
      <button class="fab" id="addWk">＋ ${T('Add worker')}</button>`;
  },
  worker(id) {
    const w = db.worker[id]; if (!w) return `<div class="empty">${T('Nothing here')}</div>`;
    const s = wkStats(id), pays = list('wpay').filter(p => p.workerId === id).sort((a, b) => b.at - a.at);
    return `<div class="card"><h2><span>✂️ ${esc(w.name)}</span><button class="btn sm ghost" id="wEdit">✏️ ${T('Edit')}</button></h2>
      <div class="tot"><div><span>${T('Earned')}</span><b>${money(s.earned)}</b></div><div><span>${T('Paid')}</span><b class="g">${money(s.paid)}</b></div><div class="gt"><span>${T('Due to worker')}</span><span>${money(s.bal)}</span></div></div>
      <div class="btns"><button class="btn" id="wPay">💵 ${T('Pay worker')}</button></div></div>
    <div class="card"><h2>🔑 ${T('Worker login')}</h2>${w.uid ? `<div class="row"><div class="l"><small>${T('Username')}</small><b>${esc(w.username || '')}</b></div><div class="r"><span class="tag ${w.loginOff ? 'red' : 'grn'}">${T(w.loginOff ? 'OFF' : 'ON')}</span></div></div>
      <div class="btns"><button class="btn sm ghost" id="wPw">🔒 ${T('New password')}</button><button class="btn sm ${w.loginOff ? '' : 'red'}" id="wOn">${T(w.loginOff ? 'ON' : 'OFF')}</button></div>`
      : `<div class="hint" style="margin:0 0 8px">${T('Worker gets his own login: sees only his orders and marks Cutting, Stitching, Ready. No money is shown.')}</div><button class="btn full" id="wLogin">＋ ${T('Make login')}</button>`}
      <button class="btn ghost full" id="wView" style="margin-top:8px">👁 ${T('See as worker')}</button></div>
    <div class="h2">${T('Orders')}</div><div class="card">${s.os.length ? s.os.sort((a, b) => num(b.no) - num(a.no)).slice(0, 60).map(o => orderRow(o).replace('<div class="r">', `<div class="r"><small>${T('Wage')} ${money(o.wage)}</small>`)).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>
    ${pays.length ? `<div class="h2">${T('Paid')}</div><div class="card">${pays.map(p => `<div class="row"><div class="l"><b>${niceDay(p.date)}</b><small>${esc(p.note || '')}</small></div><div class="r"><b>${money(p.amount)}</b>${isOwner() ? `<button class="btn sm red" data-dwp="${p.id}">✕</button>` : ''}</div></div>`).join('')}</div>` : ''}`;
  },
  reports() {
    const inR = d => d >= RFROM && d <= RTO, os = orders().filter(o => live(o) && inR(o.date)), ps = list('payment').filter(p => inR(p.date));
    const byItem = {}, byPay = {};
    os.forEach(o => (o.items || []).forEach(i => { byItem[i.type] = (byItem[i.type] || 0) + num(i.qty); }));
    ps.forEach(p => { byPay[p.method || 'Cash'] = (byPay[p.method || 'Cash'] || 0) + num(p.amount); });
    const dl = orders().filter(o => o.status === 'delivered' && o.deliveredAt && inR(o.deliveredAt));
    const wages = orders().filter(o => live(o) && inR(o.date)).reduce((a, o) => a + orderWages(o), 0);
    const wpaid = list('wpay').filter(p => inR(p.date)).reduce((a, p) => a + num(p.amount), 0);
    return `<div class="card"><div class="two">${fld('rF', 'From', RFROM, 'date')}${fld('rT', 'To', RTO, 'date')}</div></div>
    <div class="tiles"><div class="tile"><span>${T('Orders booked')}</span><b>${os.length}</b></div><div class="tile"><span>${T('Booking amount')}</span><b>${money(os.reduce((a, o) => a + num(o.total), 0))}</b></div>
      <div class="tile"><span>${T('Collected')}</span><b>${money(ps.reduce((a, p) => a + num(p.amount), 0))}</b></div><div class="tile"><span>${T('Delivered orders')}</span><b>${dl.length}</b></div></div>
    <div class="card"><div class="row"><div class="l"><b>${T('Discount')}</b></div><div class="r"><b>${money(os.reduce((a, o) => a + num(o.disc), 0))}</b></div></div>
      ${wkOn() ? `<div class="row"><div class="l"><b>${T('Wages')}</b><small>${T('Pay worker')}: ${money(wpaid)}</small></div><div class="r"><b>${money(wages)}</b></div></div>` : ''}
      <div class="row"><div class="l"><b>${T('Total balance due')}</b></div><div class="r"><b class="rd">${money(orders().reduce((a, o) => a + Math.max(0, balOf(o)), 0))}</b></div></div></div>
    <div class="h2">${T('By item')}</div><div class="card">${Object.keys(byItem).length ? Object.keys(byItem).sort((a, b) => byItem[b] - byItem[a]).map(k => `<div class="row"><div class="l"><b>${ITEMS[k] ? ITEMS[k][1] + ' ' + esc(T(ITEMS[k][0])) : esc(k)}</b></div><div class="r"><b>${byItem[k]}</b></div></div>`).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>
    <div class="h2">${T('By payment')}</div><div class="card">${Object.keys(byPay).length ? Object.keys(byPay).map(k => `<div class="row"><div class="l"><b>${esc(k)}</b></div><div class="r"><b>${money(byPay[k])}</b></div></div>`).join('') : `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  settings() {
    const s = S();
    return `<div class="card">${fld('sN', 'Shop name', s.name)}${fld('sP', 'Phone', s.phone, 'tel')}${fld('sA', 'Address', s.address)}${fld('sF', 'Slip footer', s.footer)}
      <div class="two">${sel('sW', 'Printer paper', [['58', '58 mm (2 inch)'], ['80', '80 mm (3 inch)'], ['104', '104 mm (4 inch)']], s.paper)}${fld('sD', 'Default delivery days', s.days, 'number')}</div>
      ${fld('sC', 'Suits per day (Eid rush limit)', s.cap || '', 'number', '0 = no limit')}
      <button class="btn ghost full" id="sMlay" style="margin:4px 0 10px">📏 ${T('Measurement order')}</button>
      <div class="sub">💾 ${T('Backup (Excel file)')}</div><div class="hint" style="margin:0 0 6px">${T('Customers with measurements, orders and payments.')}${s.lastBackup ? ' ' + T('Last backup') + ': ' + niceDay(dayKey(new Date(s.lastBackup))) : ''}</div>
      <div class="bkp">${[['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly'], ['quarter', 'Quarterly'], ['year', 'Yearly'], ['all', 'All']].map(([k, l]) => `<button class="btn sm ghost" data-bk="${k}">${T(l)}</button>`).join('')}</div>
      <div class="sub">${T('Customer number')}</div>${seg('sCn', [['0', 'Automatic'], ['1', 'Write it myself']], s.cnoHand ? '1' : '0')}
      <div class="sub">${T('Workers feature')}</div>${seg('sWk', [['1', 'ON'], ['0', 'OFF']], wkOn() ? '1' : '0')}
      <div class="btns"><button class="btn full" id="sSave">✔ ${T('Save')}</button></div></div>`;
  }
};
function orderList(f) {
  const q = QRY.trim().toLowerCase();
  let a = orders().filter(f);
  if (q) a = a.filter(o => String(o.no) === q.replace('#', '') || String(custNo(o)) === q.replace('#', '') || String(o.name || '').toLowerCase().includes(q) || normPh(o.phone).includes(normPh(q) || '@@'));
  a.sort((x, y) => (OTAB === 'delivered' || OTAB === 'all') ? num(y.no) - num(x.no) : String(x.due).localeCompare(y.due) || num(x.no) - num(y.no));
  return a.length ? a.slice(0, 200).map(orderRow).join('') : `<div class="empty">${T('Nothing here')}</div>`;
}
function custList() {
  const q = QRY.trim().toLowerCase();
  let a = list('customer');
  if (q) a = a.filter(c => String(c.cno) === q.replace(/^#/, '') || String(c.name || '').toLowerCase().includes(q) || normPh(c.phone).includes(normPh(q) || '@@'));
  a.sort((x, y) => String(x.name).localeCompare(y.name));
  return a.length ? a.slice(0, 300).map(c => { const b = custBal(c.id), n = custOrders(c.id).length; return `<div class="row click" data-cust="${c.id}"><div class="l"><b>${esc(c.name)} <span class="pill">#${esc(c.cno || '')}</span></b><small>${esc(c.phone || '')} · ${n} ${T('Orders')}</small></div><div class="r">${b > 0 ? `<b class="rd">${money(b)}</b>` : ''}</div></div>`; }).join('') : `<div class="empty">${T('Nothing here')}</div>`;
}

/* ---------- Wiring ---------- */
const WIRE = {
  orders() {
    $('q').oninput = e => { QRY = e.target.value; const f = { active: open, all: () => true }[OTAB] || (o => o.status === OTAB); $('olist').innerHTML = orderList(f); $('olist').querySelectorAll('[data-ord]').forEach(r => r.onclick = () => go('order', r.dataset.ord)); };
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { OTAB = b.dataset.tab; const q = QRY; render(); QRY = q; });
  },
  customers() {
    $('q').oninput = e => { QRY = e.target.value; $('clist').innerHTML = custList(); $('clist').querySelectorAll('[data-cust]').forEach(r => r.onclick = () => go('customer', r.dataset.cust)); };
    $('addCust').onclick = () => custSheet();
  },
  customer(id) {
    const c = db.customer[id]; if (!c) return;
    $('cEdit').onclick = () => custSheet(c);
    $('cNew').onclick = () => { DRAFT = null; PAGE = 'x'; go('newOrder', 'c:' + c.id); };
    if ($('cWa')) $('cWa').onclick = () => window.open('https://wa.me/' + waNum(c.phone), '_blank');
    if ($('cMwa')) $('cMwa').onclick = () => QshWa(c.phone, measText(c), LG());
    $('cMeas').onclick = () => {
      openSheet('Measurements', `<div id="mw">${measForm(Object.keys(MEAS), c.meas)}</div><div class="btns"><button class="btn full" id="mSave">✔ ${T('Save')}</button></div>`);
      $('mSave').onclick = () => { c.meas = readMeas($('mw'), {}); put('customer', c); closeSheet(); toast('Saved'); render(); };
    };
  },
  order(id) {
    const o = db.order[id]; if (!o) return;
    document.querySelectorAll('[data-pst]').forEach(b => b.onclick = () => { const [g, st] = b.dataset.pst.split(':'); setPart(o, g, st); toast(o.status === 'ready' ? 'All parts ready: customer can see Ready' : 'Saved'); render(); });
    document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
      const s = b.dataset.st; if (s === o.status) return;
      if (s === 'delivered') return deliverSheet(o);
      setStatus(o, s); toast('Saved'); render();
    });
    if ($('bPay')) $('bPay').onclick = () => paySheet(o);
    if ($('bDel')) $('bDel').onclick = () => deliverSheet(o);
    $('bSlip').onclick = () => showSlip(o);
    if ($('bReady')) $('bReady').onclick = () => window.open('https://wa.me/' + waNum(o.phone) + '?text=' + encodeURIComponent(readyText(o)), '_blank');
    if ($('oMwa')) $('oMwa').onclick = () => QshWa(o.phone, measText({ name: o.name, cno: custNo(o), meas: o.meas }), LG());
    if ($('bTrack')) $('bTrack').onclick = () => {
      const url = trackUrl(o);
      openSheet('Track link', `<div class="hint" style="margin:0 0 10px">${T('Customer can see order status on this link')}</div><div class="fld"><input id="tkU" readonly value="${esc(url)}"></div>
        <div class="btns">${o.phone ? `<button class="btn wa" id="tkWa">📲 WhatsApp</button>` : ''}<button class="btn ghost" id="tkCp">📋 ${T('Copy')}</button><button class="btn ghost" id="tkOp">👁 ${T('Open')}</button></div>`);
      if ($('tkWa')) $('tkWa').onclick = () => window.open('https://wa.me/' + waNum(o.phone) + '?text=' + encodeURIComponent(trackText(o)), '_blank');
      $('tkCp').onclick = async () => { try { await navigator.clipboard.writeText(url); } catch (e) { $('tkU').select(); document.execCommand('copy'); } toast('Copied'); };
      $('tkOp').onclick = () => window.open(url, '_blank');
    };
    if ($('bEdit')) $('bEdit').onclick = () => { DRAFT = null; PAGE = 'x'; go('newOrder', o.id); };
    if ($('bCancel')) $('bCancel').onclick = () => {
      openSheet('Cancel order', `${fld('xR', 'Reason', '')}<div class="btns"><button class="btn red full" id="xGo">✕ ${T('Cancel order')}</button></div>`);
      $('xGo').onclick = () => { const r = gv('xR'); if (!r) return toast('Fill required fields'); o.status = 'cancelled'; o.cancelReason = r; o.cancelBy = HUB.user; o.cancelAt = Date.now(); put('order', o); closeSheet(); toast('Saved'); render(); };
    };
  },
  newOrder() {
    const d = DRAFT, m = $('main');
    const read = () => {
      d.phone = gv('fPhone'); d.name = gv('fName'); if ($('fCode')) d.cno = gv('fCode'); d.date = gv('fDate') || dayKey(); d.due = gv('fDue') || d.date;
      d.items.forEach(i => { i.type = gv('iT_' + i.id) || i.type; i.qty = num(gv('iQ_' + i.id)) || 1; i.rate = num(gv('iR_' + i.id)); i.cloth = gv('iC_' + i.id) || 'own'; if ($('iP_' + i.id)) i.clothPrice = num(gv('iP_' + i.id)); i.notes = gv('iN_' + i.id); });
      readMeas(m, d.meas); d.disc = num(gv('fDisc')); if ($('fAdv')) d.adv = gv('fAdv'); if ($('fWk')) { d.workerId = gv('fWk'); d.wage = num(gv('fWage')); }
      if (document.querySelector('[id^="fPW_"]')) { const old = d.parts || []; d.parts = [...document.querySelectorAll('[id^="fPW_"]')].map(el => { const g = el.id.slice(4), op = old.find(x => x.g === g) || {}; return { g, workerId: el.value, wage: num(gv('fPG_' + g)), st: op.st || 'booked', at: op.at }; }); }
      const sm = segVal('fMeth'); if (sm) d.method = sm;
    };
    const totals = () => {
      read(); const sub = d.items.reduce((a, i) => a + num(i.qty) * num(i.rate) + (i.cloth === 'shop' ? num(i.clothPrice) : 0), 0);
      const tot = Math.max(0, sub - d.disc), paid = d._edit ? paidOf(d.id) : num(d.adv);
      $('tSub').textContent = money(sub); $('tBal').textContent = money(tot - paid); return { sub, tot };
    };
    const rerender = () => { const y = scrollY; render(); scrollTo(0, y); };
    m.querySelectorAll('input').forEach(i => i.addEventListener('input', totals));
    m.querySelectorAll('select[id^="iT_"]').forEach(s => s.onchange = () => { const i = d.items.find(x => 'iT_' + x.id === s.id); const old = i.type; read(); if (ITEMS[i.type] && (!i.rate || i.rate === (ITEMS[old] || [])[3])) i.rate = ITEMS[i.type][3]; rerender(); });
    m.querySelectorAll('select[id^="iC_"]').forEach(s => s.onchange = () => { read(); rerender(); });
    m.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { read(); d.items = d.items.filter(i => i.id !== b.dataset.rm); rerender(); });
    $('addIt').onclick = () => { read(); d.items.push({ id: uid(), type: 'suit', qty: 1, rate: ITEMS.suit[3], cloth: 'own', clothPrice: 0, notes: '' }); rerender(); };
    m.querySelectorAll('[id^="fPW_"]').forEach(el => el.onchange = () => { const g = el.id.slice(4), w = db.worker[el.value], f = $('fPG_' + g); if (w && f && !num(f.value) && num(w.rate)) f.value = Math.round(num(w.rate) * partQty(d, g) / 2); });
    if ($('fWk')) $('fWk').onchange = () => { totals(); const w = db.worker[d.workerId]; if (w && !num(gv('fWage'))) { const r = num((w.rates || {})[d.items[0] && d.items[0].type]) || num(w.rate); if (r) $('fWage').value = d.items.reduce((a, i) => a + num(i.qty) * (num((w.rates || {})[i.type]) || num(w.rate)), 0); } };
    wireSeg(m, b => { if (b && b.parentNode.dataset.seg === 'fSplit') { read(); d.split = b.dataset.v === '1'; if (d.split && !(d.parts || []).length) d.parts = [...new Set(d.items.flatMap(i => (ITEMS[i.type] || ITEMS.other)[2]))].map(g => ({ g, workerId: '', wage: 0, st: 'booked' })); rerender(); } else totals(); });
    const useC = c => { read(); d.cno = String(c.cno || ''); d.custId = c.id; d.name = c.name; d.phone = c.phone; d.meas = JSON.parse(JSON.stringify(c.meas || {})); rerender(); };
    const hit = e => {
      const el = $('custHit'), src = e && e.target ? e.target.id : 'fPhone', q = gv(src);
      let a = src === 'fName' && q.length < 2 && !/^\d/.test(q) ? [] : findCust(q); const exact = custByPhone(gv('fPhone')); if (exact && !a.includes(exact)) a.unshift(exact);
      a = a.filter(c => c.id !== d.custId);
      el.innerHTML = a.length ? `<div class="sres">${a.map(c => `<div class="row click" data-usec="${c.id}"><div class="l"><b>👤 ${esc(c.name)} <span class="pill">#${esc(c.cno)}</span></b><small>${esc(c.phone || '')} · ${custOrders(c.id).length} ${T('Orders')}</small></div><div class="r"><b>${T('Use saved measurement')} ›</b></div></div>`).join('')}</div>` : '';
      el.querySelectorAll('[data-usec]').forEach(r => r.onclick = () => useC(db.customer[r.dataset.usec]));
    };
    ['fPhone', 'fName'].forEach(id => $(id) && $(id).addEventListener('input', hit)); hit(); totals();
    const capNote = () => {
      const due = gv('fDue'), el = $('capNote'); if (!el || !due) return; const have = duePcs(due, d.id), add = d.items.reduce((a, i) => a + num(i.qty), 0), c = cap();
      if (!c) { el.innerHTML = have ? `<div class="hint">📅 ${have} ${T('suits already due on this date')}</div>` : ''; return; }
      el.innerHTML = have + add > c ? `<div class="opt" style="border-color:var(--rd);background:#fde8e6"><span class="rd">⚠ <b>${T('Rush day!')}</b> ${have} ${T('suits already due on this date')} (${T('limit')} ${c}). ${T('Choose another date?')}</span></div>`
        : `<div class="hint">📅 ${have} / ${c} ${T('suits on this date')}</div>`;
    };
    $('fDue').addEventListener('change', capNote); m.querySelectorAll('[id^="iQ_"]').forEach(i => i.addEventListener('input', capNote)); capNote();
    $('saveOrd').onclick = () => {
      const { tot } = totals();
      if (!d.name && !d.phone) return toast('Fill required fields');
      if (!d.items.length) return toast('Add at least one item');
      const taken = d.cno && list('customer').find(x => String(x.cno) === String(d.cno) && x.id !== d.custId && !(custByPhone(d.phone) && custByPhone(d.phone).id === x.id));
      if (taken) return toast(T('This customer no is already given to') + ' ' + taken.name);
      if (cnoHand() && !d.cno && (d.name || d.phone) && !(d.custId && db.customer[d.custId]) && !custByPhone(d.phone)) { if ($('fCode')) $('fCode').focus(); return toast('Write the customer number'); }
      // customer: phone se dhoondo ya banao. Purane customer ki detail badli ho to poochho: update karein ya purani rehne dein (Irum 23 Dec)
      let c = (d.custId && db.customer[d.custId]) || custByPhone(d.phone);
      if (c && db.customer[c.id] && !d._custAsked) {
        const ch = [];
        if (d.name && d.name !== c.name) ch.push(`${T('Name')}: <s>${esc(c.name)}</s> → <b>${esc(d.name)}</b>`);
        if (d.cno && String(d.cno) !== String(c.cno)) ch.push(`${T('Customer no')}: <s>#${esc(c.cno || '-')}</s> → <b>#${esc(d.cno)}</b>`);
        if (d.phone && normPh(d.phone) !== normPh(c.phone)) ch.push(`${T('Phone')}: <s>${esc(c.phone || '-')}</s> → <b>${esc(d.phone)}</b>`);
        Object.keys(d.meas).forEach(g => { if (MEAS[g] && sameMeas(d.meas[g], (c.meas || {})[g]) === false) ch.push(`${T('Measurements')}: <b>${esc(T(MEAS[g][0]))}</b>`); });
        if (ch.length) {
          openSheet('Customer details changed', `<div class="hint" style="margin:0 0 8px">👤 ${esc(c.name)} #${esc(c.cno || '')}</div>${ch.map(x => `<div class="row"><div class="l">${x}</div></div>`).join('')}
            <div class="btns"><button class="btn" id="chUp">✔ ${T('Update customer')}</button><button class="btn ghost" id="chKeep">${T('Keep old details')}</button></div><div class="hint">${T('The order is saved with the new details either way.')}</div>`);
          $('chUp').onclick = () => { closeSheet(); d._custAsked = 'up'; $('saveOrd').click(); };
          $('chKeep').onclick = () => { closeSheet(); d._custAsked = 'keep'; $('saveOrd').click(); };
          return;
        }
      }
      if (!c && (d.name || d.phone)) c = { name: d.name || d.phone, phone: d.phone, address: '', meas: {} };
      if (c && d.cno && !db.customer[c.id || '-']) c.cno = /^\d+$/.test(d.cno) ? num(d.cno) : d.cno;
      if (c && d._custAsked === 'keep') d.custId = c.id;
      else if (c) { if (d.cno) c.cno = /^\d+$/.test(d.cno) ? num(d.cno) : d.cno; if (d.name) c.name = d.name; if (d.phone) c.phone = d.phone; c.meas = Object.assign({}, c.meas || {}, JSON.parse(JSON.stringify(d.meas))); c = put('customer', c); d.custId = c.id; }
      const o = d._edit ? db.order[d.id] : { no: nextNo(), status: 'booked', created: Date.now() };
      Object.assign(o, { custId: d.custId || '', name: d.name, phone: d.phone, date: d.date, due: d.due, items: d.items, disc: d.disc, total: tot, meas: Object.fromEntries(Object.entries(JSON.parse(JSON.stringify(d.meas))).filter(([g]) => d.items.some(i => (ITEMS[i.type] || ITEMS.other)[2].includes(g)))), workerId: d.split ? '' : (d.workerId || ''), wage: d.split ? 0 : num(d.wage), split: !!d.split, parts: d.split ? (d.parts || []).filter(p => d.items.some(i => (ITEMS[i.type] || ITEMS.other)[2].includes(p.g))) : [] });
      if (o.split) { const ns = deriveStatus(o); if (open(o) && ns !== o.status) o.status = ns; }
      if (!o.tk) o.tk = newTk();
      const so = put('order', o);
      if (!d._edit && num(d.adv) > 0) put('payment', { orderId: so.id, custId: so.custId, amount: num(d.adv), method: d.method || 'Cash', date: d.date, type: 'advance' });
      DRAFT = null; toast('Order saved');
      if (d._edit) go('order', so.id); else { PAGE = 'order'; ARG = so.id; render(); showSlip(so, true); }
    };
  },
  delivery() {
    if (!$('remTm')) return;
    $('remTm').onclick = () => {
      const t = addDays(dayKey(), 1), a = orders().filter(o => open(o) && o.due === t && o.phone);
      const draw = () => { $('shBody').innerHTML = `<div class="hint" style="margin:0 0 8px">${T('Tap Send for each customer. WhatsApp opens with the message ready.')}</div>` + a.map(o => `<div class="row"><div class="l"><b>#${esc(o.no)} · ${esc(o.name || '')}</b><small>${esc(o.phone)} · ${esc(itemTxt(o))}</small></div><div class="r">${o.remindAt && dayKey(new Date(o.remindAt)) === dayKey() ? '<span class="tag grn">✓ ' + T('Sent') + '</span> ' : ''}<button class="btn sm wa" data-rem="${o.id}">${T('Send')}</button></div></div>`).join('');
        $('shBody').querySelectorAll('[data-rem]').forEach(b => b.onclick = () => { const o = db.order[b.dataset.rem]; window.open('https://wa.me/' + waNum(o.phone) + '?text=' + encodeURIComponent(remindText(o)), '_blank'); o.remindAt = Date.now(); put('order', o); draw(); }); };
      openSheet("Remind tomorrow's customers", ''); draw();
    };
  },
  workers() { $('addWk').onclick = () => wkSheet(); document.querySelectorAll('[data-wk]').forEach(r => r.onclick = () => go('worker', r.dataset.wk)); },
  worker(id) {
    const w = db.worker[id]; if (!w) return;
    $('wEdit').onclick = () => wkSheet(w);
    $('wView').onclick = () => { VIEW_AS = w.id; document.body.classList.add('kg'); go('home'); };
    if ($('wLogin')) $('wLogin').onclick = () => {
      openSheet('Make login', `${fld('lU', 'Username', w.name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 20), 'text', 'rafiq')}${fld('lP', 'Password', '', 'text', '6+')}<div class="btns"><button class="btn full" id="lGo">✔ ${T('Save')}</button></div>`);
      $('lGo').onclick = async () => {
        const u = gv('lU').toLowerCase(), pw = gv('lP'); if (u.length < 3 || pw.length < 6) return toast('Username 3+ and password 6+ letters');
        $('lGo').disabled = true;
        try { const r = DEMO ? { user_id: 'demo_' + uid() } : await hubFn({ action: 'create_user', username: u, password: pw, full_name: w.name }); w.uid = r.user_id; w.username = u; w.loginOff = false; put('worker', w); closeSheet(); toast('Login made'); render(); }
        catch (e) { $('lGo').disabled = false; toast(e.message); }
      };
    };
    if ($('wPw')) $('wPw').onclick = () => {
      openSheet('New password', `${fld('lP', 'Password', '', 'text', '6+')}<div class="btns"><button class="btn full" id="lGo">✔ ${T('Save')}</button></div>`);
      $('lGo').onclick = async () => { const pw = gv('lP'); if (pw.length < 6) return toast('Username 3+ and password 6+ letters'); try { if (!DEMO) await hubFn({ action: 'reset_password', user_id: w.uid, password: pw }); closeSheet(); toast('Saved'); } catch (e) { toast(e.message); } };
    };
    if ($('wOn')) $('wOn').onclick = async () => { const on = !!w.loginOff; try { if (!DEMO) await hubFn({ action: 'set_active', user_id: w.uid, active: on }); w.loginOff = !on; put('worker', w); render(); } catch (e) { toast(e.message); } };
    $('wPay').onclick = () => {
      const s = wkStats(id);
      openSheet('Pay worker', `${fld('pA', 'Amount', s.bal > 0 ? s.bal : '', 'number')}${fld('pD', 'Date', dayKey(), 'date')}${fld('pN', 'Note', '')}<div class="btns"><button class="btn full" id="pGo">✔ ${T('Save')}</button></div>`);
      $('pGo').onclick = () => { const a = num(gv('pA')); if (a <= 0) return toast('Fill required fields'); put('wpay', { workerId: id, amount: a, date: gv('pD') || dayKey(), note: gv('pN') }); closeSheet(); toast('Saved'); render(); };
    };
    document.querySelectorAll('[data-dwp]').forEach(b => b.onclick = e => { e.stopPropagation(); if (confirm(T('Are you sure?'))) { del('wpay', b.dataset.dwp); render(); } });
  },
  reports() { ['rF', 'rT'].forEach(i => $(i).onchange = () => { RFROM = gv('rF') || RFROM; RTO = gv('rT') || RTO; render(); }); },
  settings() {
    wireSeg($('main'));
    $('sMlay').onclick = () => mlaySheet('kameez');
    document.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => makeBackup(b.dataset.bk));
    $('sSave').onclick = () => { Object.assign(S(), { name: gv('sN'), phone: gv('sP'), address: gv('sA'), footer: gv('sF'), paper: gv('sW'), days: num(gv('sD')) || 7, cap: num(gv('sC')), workers: segVal('sWk') !== '0', cnoHand: segVal('sCn') === '1' }); putSetting(); toast('Saved'); render(); };
  }
};
function custSheet(c) {
  const n = !c; c = c || { name: '', phone: '', address: '', meas: {} };
  openSheet(n ? 'New customer' : 'Edit', `${fld('cK', 'Customer no', c.cno || (cnoHand() ? '' : nextCno()))}${fld('cN', 'Name', c.name)}${fld('cP', 'Phone', c.phone, 'tel')}${fld('cA', 'Address', c.address)}<div class="btns"><button class="btn full" id="cGo">✔ ${T('Save')}</button></div>${!n && isOwner() ? `<button class="btn red full" id="cDel" style="margin-top:10px">🗑 ${T('Delete customer')}</button>` : ''}`);
  if ($('cDel')) $('cDel').onclick = () => {
    const k = custOrders(c.id).length;
    if (!confirm(T('Delete this customer?') + '\n\n#' + (c.cno || '') + ' ' + c.name + (k ? '\n' + k + ' ' + T('orders will stay in the record.') : ''))) return;
    if (num(c.cno) > num(db.setting.maxCno)) { db.setting.maxCno = num(c.cno); putSetting(); } // mita hua number dobara kisi ko na mile
    del('customer', c.id); closeSheet(); toast('Deleted'); go('customers');
  };
  $('cGo').onclick = () => {
    const name = gv('cN'); if (!name) return toast('Fill required fields');
    const dup = custByPhone(gv('cP')); if (dup && dup.id !== c.id) { closeSheet(); toast('Old customer found'); return go('customer', dup.id); }
    const k = gv('cK'); if (cnoHand() && !k && !c.cno) return toast('Write the customer number'); const tk = k && list('customer').find(x => String(x.cno) === k && x.id !== c.id); if (tk) return toast(T('This customer no is already given to') + ' ' + tk.name);
    Object.assign(c, { name, phone: gv('cP'), address: gv('cA') }); if (k) c.cno = /^\d+$/.test(k) ? num(k) : k; const s = put('customer', c);
    custOrders(s.id).forEach(o => { if (o.name !== s.name || o.phone !== s.phone) { o.name = s.name; o.phone = s.phone; put('order', o); } });
    closeSheet(); toast('Saved'); go('customer', s.id);
  };
}
function wkSheet(w) {
  const n = !w; w = w || { name: '', phone: '', rate: '', off: false };
  openSheet(n ? 'Add worker' : 'Edit', `${fld('wN', 'Name', w.name)}${fld('wP', 'Phone', w.phone, 'tel')}${fld('wR', 'Wage', w.rate, 'number')}<div class="hint">${T('Wage')} / ${T('Suits')}</div>
    ${n ? '' : seg('wOff', [['0', 'ON'], ['1', 'OFF']], w.off ? '1' : '0')}<div class="btns"><button class="btn full" id="wGo">✔ ${T('Save')}</button></div>`);
  wireSeg($('shBody'));
  $('wGo').onclick = () => { const name = gv('wN'); if (!name) return toast('Fill required fields'); Object.assign(w, { name, phone: gv('wP'), rate: num(gv('wR')), off: segVal('wOff') === '1' }); const s = put('worker', w); closeSheet(); toast('Saved'); go('worker', s.id); };
}
function paySheet(o, after) {
  const bal = balOf(o);
  openSheet('Receive payment', `<div class="lrow"><span>${T('Balance')}</span><b class="rd">${money(bal)}</b></div>${fld('pA', 'Amount', bal > 0 ? bal : '', 'number')}${seg('pM', PAYS.map(p => [p, p]), 'Cash')}${fld('pD', 'Date', dayKey(), 'date')}
    <div class="btns"><button class="btn full" id="pGo">✔ ${T('Save')}</button></div>`);
  wireSeg($('shBody'));
  $('pGo').onclick = () => { const a = num(gv('pA')); if (a <= 0) return toast('Fill required fields'); put('payment', { orderId: o.id, custId: o.custId, amount: a, method: segVal('pM') || 'Cash', date: gv('pD') || dayKey(), type: 'payment' }); closeSheet(); toast('Payment saved'); after ? after() : render(); };
}
function deliverSheet(o) {
  const bal = balOf(o);
  openSheet('Deliver', `<div class="lrow"><span>#${esc(o.no)} · ${esc(o.name || '')}</span><b>${esc(itemTxt(o))}</b></div><div class="lrow"><span>${T('Balance')}</span><b class="${bal > 0 ? 'rd' : 'g'}">${money(bal)}</b></div>
    ${bal > 0 ? fld('dA', 'Amount', bal, 'number') + seg('dM', PAYS.map(p => [p, p]), 'Cash') : ''}<div class="btns"><button class="btn gold full" id="dGo">✅ ${T('Mark delivered')}</button></div>`);
  wireSeg($('shBody'));
  $('dGo').onclick = () => {
    const a = num(gv('dA')); if (a > 0) put('payment', { orderId: o.id, custId: o.custId, amount: a, method: segVal('dM') || 'Cash', date: dayKey(), type: 'payment' });
    o.deliveredAt = dayKey(); o.deliveredBy = HUB.user; setStatus(o, 'delivered'); closeSheet(); toast('Delivered!'); render();
  };
}

/* ---------- Order parchi (print + WhatsApp) ---------- */
const W = () => S().paper === '58' ? 'w58' : S().paper === '104' ? 'w104' : 'w80';
function slipHtml(o) { return QshBill(LG(), slipHtmlEn(o)); }
function slipHtmlEn(o) {
  const st = S(), paid = paidOf(o.id), bal = balOf(o);
  const meas = Object.keys(o.meas || {}).filter(g => MEAS[g]).map(g => { const v = o.meas[g], ls = measLines(g, v); if (!ls.length && !v._note) return ''; return `<b>${esc(T(MEAS[g][0]))}</b><br>` + ls.map(esc).join('<br>') + (v._note ? `<br>${esc(v._note)}` : ''); }).filter(Boolean).join('<br>');
  return `<div class="rc ${W()}"><div class="c"><h3>${esc(st.name || 'Tailor & Boutique')}</h3>${st.address ? esc(st.address) + '<br>' : ''}${st.phone ? '📞 ' + esc(st.phone) : ''}</div><hr>
  <div class="c big">ORDER # ${esc(o.no)}</div>${o.status === 'cancelled' ? '<div class="void">CANCELLED</div>' : ''}
  <table><tr><td>${esc(o.name || '')}${custNo(o) ? ' (#' + custNo(o) + ')' : ''}</td><td class="n">${esc(o.phone || '')}</td></tr><tr><td>Order: ${niceDay(o.date)}</td><td class="n"></td></tr></table>
  <div class="c big">Delivery: ${weekDay(o.due)} ${niceDay(o.due)}</div><hr>
  <table>${(o.items || []).map(i => `<tr><td>${num(i.qty)} × ${esc(ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type)}${i.cloth === 'shop' ? '<br>&nbsp;+ ' + T('Cloth') + ' ' + money(i.clothPrice) : ''}${i.notes ? '<br>&nbsp;<small>' + esc(i.notes) + '</small>' : ''}</td><td class="n">${money(num(i.qty) * num(i.rate) + (i.cloth === 'shop' ? num(i.clothPrice) : 0))}</td></tr>`).join('')}</table><hr>
  <table>${num(o.disc) ? `<tr><td>Discount</td><td class="n">-${money(o.disc)}</td></tr>` : ''}<tr class="big"><td>TOTAL</td><td class="n">${money(o.total)}</td></tr>
  <tr><td>Paid</td><td class="n">${money(paid)}</td></tr><tr class="big"><td>BALANCE</td><td class="n">${money(bal)}</td></tr></table>
  ${meas ? `<hr><div>${meas}</div>` : ''}<hr>
  <div class="c">${esc(st.footer || '')}<br><small>Qureshi Software Hub · 0315-1088246</small></div></div>`;
}
/* Ek customer ka naap WhatsApp par (Irum 31 Dec) */
function measText(c) {
  const st = S(), gs = Object.keys(c.meas || {}).filter(g => MEAS[g]);
  return `*${st.name || 'Tailor & Boutique'}*\n${T('Measurements')}: ${c.name || ''}${c.cno ? ' (#' + c.cno + ')' : ''}\n` +
    gs.map(g => { const v = c.meas[g], ls = measLines(g, v); return ls.length || v._note ? `\n*${T(MEAS[g][0])}*\n` + ls.join('\n') + (v._note ? '\n📝 ' + v._note : '') : ''; }).join('') + `\n\n${st.phone ? '📞 ' + st.phone : ''}`;
}
/* Backup (Irum 31 Dec): roz, hafta, mahina, 3 mahine, saal ya sab. Excel file: Customers (sab, naap ke saath), Orders aur Payments us muddat ke */
function backupRange(k) {
  const t = dayKey(), d = new Date();
  if (k === 'day') return [t, t];
  if (k === 'week') return [addDays(t, -6), t];
  if (k === 'month') return [t.slice(0, 8) + '01', t];
  if (k === 'quarter') { const m = Math.floor(d.getMonth() / 3) * 3; return [dayKey(new Date(d.getFullYear(), m, 1)), t]; }
  if (k === 'year') return [d.getFullYear() + '-01-01', t];
  return ['0000-00-00', '9999-12-31'];
}
function makeBackup(k) {
  const [a, b] = backupRange(k), inR = x => x >= a && x <= b, X = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cell = v => typeof v === 'number' ? `<Cell><Data ss:Type="Number">${v}</Data></Cell>` : `<Cell><Data ss:Type="String">${X(v)}</Data></Cell>`;
  const sheet = (name, head, rows) => `<Worksheet ss:Name="${X(name)}"><Table><Row ss:StyleID="h">${head.map(h => cell(T(h))).join('')}</Row>${rows.map(r => `<Row>${r.map(cell).join('')}</Row>`).join('')}</Table></Worksheet>`;
  const os = orders().filter(o => inR(o.date)).sort((x, y) => num(x.no) - num(y.no)), wk = id => (db.worker[id] || {}).name || '';
  const cs = list('customer').sort((x, y) => num(x.cno) - num(y.cno)).map(c => [num(c.cno) || String(c.cno || ''), c.name || '', c.phone || '', c.address || '', custOrders(c.id).length, custBal(c.id),
    Object.keys(c.meas || {}).filter(g => MEAS[g]).map(g => T(MEAS[g][0]) + ': ' + measLines(g, c.meas[g]).join(', ')).join(' | ')]);
  const orw = os.map(o => [num(o.no), o.date, o.due, o.name || '', custNo(o), o.phone || '', itemTxt(o), T(ST_NAME[o.status] || o.status), num(o.total), paidOf(o.id), balOf(o),
    o.split ? partsOf(o).map(p => T(partName(p.g)) + ': ' + wk(p.workerId)).join(', ') : wk(o.workerId)]);
  const pay = list('payment').filter(p => inR(p.date)).sort((x, y) => String(x.date).localeCompare(y.date)).map(p => { const o = db.order[p.orderId] || {}; return [p.date, num(o.no) || '', o.name || '', T(p.method || ''), num(p.amount)]; });
  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/></Style></Styles>` +
    sheet('Customers', ['Customer no', 'Name', 'Phone', 'Address', 'Orders', 'Balance', 'Measurements'], cs) +
    sheet('Orders', ['Order no', 'Order date', 'Delivery date', 'Customer', 'Customer no', 'Phone', 'Item', 'Status', 'Total', 'Paid', 'Balance', 'Worker'], orw) +
    sheet('Payments', ['Date', 'Order no', 'Customer', 'Method', 'Amount'], pay) + `</Workbook>`;
  const f = 'tailor-backup-' + k + '-' + dayKey() + '.xls', bl = new Blob([xml], { type: 'application/vnd.ms-excel' }), el = document.createElement('a');
  el.href = URL.createObjectURL(bl); el.download = f; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(el.href), 9000);
  S().lastBackup = Date.now(); putSetting();
  toast(T('Backup saved') + ': ' + cs.length + ' ' + T('Customers') + ', ' + orw.length + ' ' + T('Orders'));
}
function slipText(o) { return QshBill(LG(), slipTextEn(o)); }
function slipTextEn(o) {
  const st = S();
  return `*${st.name || 'Tailor & Boutique'}*\nOrder #${o.no} · ${niceDay(o.date)}\n${o.name || ''}\n\n` + (o.items || []).map(i => `${num(i.qty)} × ${ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type}`).join('\n') +
    `\n\n*Delivery: ${weekDay(o.due)} ${niceDay(o.due)}*\nTotal: ${money(o.total)}\nPaid: ${money(paidOf(o.id))}\n*Balance: ${money(balOf(o))}*\n\nTrack your order: ${trackUrl(o)}\n\n${st.footer || ''}`;
}
const custNo = o => (o.custId && db.customer[o.custId] && db.customer[o.custId].cno) || '';
const remindText = o => QshSay(LG(), `Assalam o Alaikum ${o.name || ''},\nReminder: your order #${o.no} (${itemTxt(o)}) will be ready for you tomorrow, ${weekDay(o.due)} ${niceDay(o.due)}.${balOf(o) > 0 ? '\nBalance: ' + money(balOf(o)) : ''}\nCheck your order: ${trackUrl(o)}\n\n${S().name || ''}${S().phone ? ' · ' + S().phone : ''}`,
  `Assalam o Alaikum ${o.name || ''},\nYaad-dihani: aap ka order #${o.no} (${itemTxt(o)}) kal ${weekDay(o.due)} ${niceDay(o.due)} ko milega.${balOf(o) > 0 ? '\nBaqaya: ' + money(balOf(o)) : ''}\nHaalat dekhein: ${trackUrl(o)}\n\n${S().name || ''}${S().phone ? ' · ' + S().phone : ''}`);
const readyText = o => QshSay(LG(), `Assalam o Alaikum ${o.name || ''},\nYour order #${o.no} (${itemTxt(o)}) is ready. Please come and collect it.\n${balOf(o) > 0 ? 'Balance: ' + money(balOf(o)) + '\n' : ''}\n${S().name || ''}${S().phone ? ' · ' + S().phone : ''}\n\nCheck your order: ${trackUrl(o)}`,
  `Assalam o Alaikum ${o.name || ''},\nAap ka order #${o.no} (${itemTxt(o)}) tayyar hai. Meherbani kar ke le jayein.\n${balOf(o) > 0 ? 'Baqaya: ' + money(balOf(o)) + '\n' : ''}\n${S().name || ''}${S().phone ? ' · ' + S().phone : ''}\n\nOrder dekhein: ${trackUrl(o)}`);
/* Customer ka Order track link (23 Dec, Irum): har order ka khufia code (tk). Demo mein data link ke andar (Supabase nahi). */
function newTk() { const a = new Uint8Array(9); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_'); }
function trackUrl(o) {
  const u = new URL('track.html', location.href); u.search = ''; u.hash = '';
  if (DEMO) {
    const d = { shop: S().name, shopPhone: S().phone, shopAddress: S().address, no: o.no, name: o.name, status: o.status, date: o.date, due: o.due, deliveredAt: o.deliveredAt || '', items: (o.items || []).map(i => ({ type: i.type, qty: i.qty })), total: o.total, paid: paidOf(o.id) };
    u.searchParams.set('d', btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
    return u.href;
  }
  if (!o.tk) { o.tk = newTk(); put('order', o); }
  u.searchParams.set('b', HUB.bid); u.searchParams.set('o', o.id); u.searchParams.set('k', o.tk);
  return u.href;
}
const trackText = o => QshSay(LG(), `Assalam o Alaikum ${o.name || ''},\nSee the progress of your order #${o.no} (Cutting, Stitching, Ready) on this link:\n${trackUrl(o)}\n\n${S().name || ''}`,
  `Assalam o Alaikum ${o.name || ''},\nAap ke order #${o.no} ki haalat (Cutting, Silai, Tayyar) is link par dekhein:\n${trackUrl(o)}\n\n${S().name || ''}`);
function printNow(html) {
  const mm = S().paper === '58' ? '58mm' : S().paper === '104' ? '104mm' : '80mm';
  // Android print "auto" lambai nahi maanta aur poora lamba page deta hai (neeche khali kaghaz, Irum 23 Dec): parchi ki asli lambai naap kar page utna hi
  const t = document.createElement('div'); t.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden'; t.innerHTML = html; document.body.appendChild(t);
  const rc = t.querySelector('.rc'); if (rc) { rc.style.boxShadow = 'none'; rc.style.margin = '0'; rc.style.padding = '2mm 2mm 6mm'; }
  const hmm = Math.ceil((rc ? rc.getBoundingClientRect().height : 600) * 25.4 / 96) + 2; t.remove();
  $('printArea').innerHTML = `<style>@page{size:${mm} ${hmm}mm;margin:0}html,body{height:auto!important;min-height:0!important}</style>` + html;
  setTimeout(() => { try { window.print(); } catch (e) { } }, 60);
}
let SLIP = null;
function showSlip(o, fresh) {
  SLIP = o;
  $('billPage').innerHTML = `<div class="paperPick">🧾 ${T('Printer paper')}: ${['58', '80', '104'].map(p => `<button data-paper="${p}" class="${(S().paper || '80') === p ? 'on' : ''}">${p} mm</button>`).join('')}</div>` + slipHtml(o) + (fresh ? `<div class="btns" style="max-width:80mm;margin:0 auto 30px"><button class="btn gold" id="slNew">＋ ${T('New Order')}</button></div>` : '');
  $('billWrap').classList.add('show');
  if (fresh) $('slNew').onclick = () => { $('billWrap').classList.remove('show'); DRAFT = null; PAGE = 'x'; go('newOrder'); };
}
$('billBack').onclick = () => { $('billWrap').classList.remove('show'); render(); };
$('billPrint').onclick = () => SLIP && printNow(slipHtml(SLIP));
$('billBt').onclick = () => SLIP && btPrint(SLIP);
$('billPage').addEventListener('click', e => { const b = e.target.closest('[data-paper]'); if (!b) return; S().paper = b.dataset.paper; putSetting(); const fr = !!$('slNew'); showSlip(SLIP, fr); });
$('billPic').onclick = () => SLIP && shareSlip(SLIP);
$('billWa').onclick = () => SLIP && QshWa(SLIP.phone, slipText(SLIP), LG());

/* ---------- Parchi ki tasveer (WhatsApp) aur Bluetooth thermal print (23 Dec, Irum) ----------
   Dono ek hi canvas se: Bluetooth par poori parchi tasveer ban kar jati hai, is liye Urdu naam bhi sahi chhapte hain. */
function slipRows(o) {
  const st = S(), R = [], L = (l, r = '', k = '') => R.push({ l: QshBill(LG(), String(l)), r: QshBill(LG(), String(r)), k });
  L('ORDER # ' + o.no, '', 'ch'); if (o.status === 'cancelled') L('CANCELLED', '', 'ch');
  L((o.name || T('Walk-in')) + (custNo(o) ? ' (#' + custNo(o) + ')' : ''), o.phone || '', 'b'); L('Order: ' + niceDay(o.date));
  L('Delivery: ' + weekDay(o.due) + ' ' + niceDay(o.due), '', 'ch'); L('-');
  (o.items || []).forEach(i => {
    L(num(i.qty) + ' × ' + (ITEMS[i.type] ? T(ITEMS[i.type][0]) : i.type), money(num(i.qty) * num(i.rate)), 'b');
    if (i.cloth === 'shop') L('+ Cloth', money(i.clothPrice));
    if (i.notes) L(i.notes, '', 's');
  });
  L('-'); if (num(o.disc)) L('Discount', '-' + money(o.disc));
  L('TOTAL', money(o.total), 'h'); L('Paid', money(paidOf(o.id))); L('BALANCE', money(balOf(o)), 'h');
  const gs = Object.keys(o.meas || {}).filter(g => MEAS[g] && (o.meas[g]._note || measOpts(g, o.meas[g]).length || MEAS[g][1].some(k => o.meas[g][k])));
  if (gs.length) L('-');
  gs.forEach(g => { const v = o.meas[g]; L(T(MEAS[g][0]), '', 'b'); measLines(g, v).forEach(t => L(t)); if (v._note) L(v._note, '', 's'); });
  L('-'); if (st.footer) L(st.footer, '', 'c');
  return R;
}
function wrapText(x, t, w) {
  const out = []; let c = '';
  String(t).split(/[ \n]+/).forEach(p => {
    while (p && x.measureText(p).width > w) { if (c) { out.push(c); c = ''; } let n = p.length; while (n > 1 && x.measureText(p.slice(0, n)).width > w) n--; out.push(p.slice(0, n)); p = p.slice(n); }
    if (!p) return; const q = c ? c + ' ' + p : p; if (x.measureText(q).width > w) { out.push(c); c = p; } else c = q;
  });
  if (c) out.push(c); return out.length ? out : [''];
}
/* pic = true: rangeen tasveer WhatsApp ke liye; warna kaali-safed, printer ki chaurai (58 mm = 384, 80 mm = 576, 104 mm = 832 dot) */
function slipCanvas(o, pic) {
  const st = S(), W0 = pic ? 720 : st.paper === '58' ? 384 : st.paper === '104' ? 832 : 576, P = pic ? 36 : 8, fs = pic ? 25 : st.paper === '58' ? 21 : st.paper === '104' ? 32 : 25, F = (n, b) => (b ? 'bold ' : '') + Math.round(n) + 'px Inter, system-ui, sans-serif';
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), rows = slipRows(o), name = st.name || 'Tailor & Boutique', sub = [st.address, st.phone].filter(Boolean);
  const paint = draw => {
    const ink = c => x.fillStyle = pic ? c : '#000';
    x.textBaseline = 'alphabetic'; x.textAlign = 'center'; let y = pic ? 34 : 6;
    x.font = F(fs * 1.5, 1); const nm = wrapText(x, name, W0 - P * 2), hh = y + nm.length * fs * 1.8 + sub.length * fs * 1.35 + (pic ? 26 : 4);
    if (draw && pic) { const g = x.createLinearGradient(0, 0, W0, hh); g.addColorStop(0, '#6A2C70'); g.addColorStop(1, '#3E1846'); x.fillStyle = g; x.fillRect(0, 0, W0, hh); }
    ink('#F6C177'); nm.forEach(l => { y += fs * 1.8; if (draw) x.fillText(l, W0 / 2, y - fs * .5); });
    ink('#fff'); x.font = F(fs * .9); sub.forEach(l => { y += fs * 1.35; if (draw) x.fillText(l, W0 / 2, y - fs * .35, W0 - P * 2); });
    y = hh + (pic ? 14 : 0);
    rows.forEach(r => {
      if (r.l === '-') { y += fs * .5; if (draw) { x.strokeStyle = pic ? '#F6C177' : '#000'; x.lineWidth = 2; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(P, y); x.lineTo(W0 - P, y); x.stroke(); x.setLineDash([]); } y += fs * .5; return; }
      const big = r.k === 'h' || r.k === 'ch', size = big ? fs * 1.25 : r.k === 's' ? fs * .92 : fs, mid = r.k === 'c' || r.k === 'ch';
      x.font = F(size, big || r.k === 'b'); ink(big ? '#6A2C70' : r.k === 's' || r.k === 'c' ? '#7a6680' : '#2a1630');
      const rw = r.r ? x.measureText(r.r).width + 16 : 0, ls = wrapText(x, r.l, W0 - P * 2 - rw);
      ls.forEach((l, i) => {
        y += size * 1.45; if (!draw) return; const b = y - size * .4;
        x.textAlign = mid ? 'center' : 'left'; x.fillText(l, mid ? W0 / 2 : P, b);
        if (!i && r.r) { x.textAlign = 'right'; x.fillText(r.r, W0 - P, b); }
      });
    });
    return Math.ceil(y + (pic ? 24 : 6));
  };
  cv.width = W0; const H = paint(false); cv.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W0, H); paint(true);
  return cv;
}
async function shareSlip(o) {
  const b = await new Promise(r => slipCanvas(o, true).toBlob(r, 'image/png')), f = new File([b], 'order-' + o.no + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], text: 'Track your order: ' + trackUrl(o) }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  toast('Picture saved. Attach it in WhatsApp');
}
const BT_SVC = ['000018f0-0000-1000-8000-00805f9b34fb', '0000ff00-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ffe0-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb'];
let btDev = null, btChar = null, btBusy = false;
async function btConnect() {
  if (btChar && btDev && btDev.gatt.connected) return;
  btChar = null;
  if (!btDev) btDev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BT_SVC });
  const s = await btDev.gatt.connect();
  for (const v of await s.getPrimaryServices()) for (const c of await v.getCharacteristics()) if (c.properties.write || c.properties.writeWithoutResponse) { btChar = c; return; }
  btDev = null; throw new Error(T('This is not a printer'));
}
async function btSend(d) {
  for (let i = 0; i < d.length; i += 100) { const c = d.slice(i, i + 100); if (btChar.properties.writeWithoutResponse) await btChar.writeValueWithoutResponse(c); else await btChar.writeValue(c); await new Promise(r => setTimeout(r, 25)); }
}
/* ESC/POS raster (GS v 0), 100 line ke tukron mein */
function toRaster(cv) {
  const W0 = cv.width, H = cv.height, n = W0 / 8, px = cv.getContext('2d').getImageData(0, 0, W0, H).data, out = [];
  for (let y0 = 0; y0 < H; y0 += 100) {
    const h = Math.min(100, H - y0), buf = new Uint8Array(8 + n * h); buf.set([0x1d, 0x76, 0x30, 0, n & 255, n >> 8, h & 255, h >> 8]);
    for (let y = 0; y < h; y++) for (let x = 0; x < W0; x++) { const i = ((y0 + y) * W0 + x) * 4; if (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11 < 140) buf[8 + y * n + (x >> 3)] |= 0x80 >> (x & 7); }
    out.push(buf);
  }
  return out;
}
async function btPrint(o) {
  if (btBusy) return;
  if (!navigator.bluetooth) { toast('No Bluetooth print here. Use the Print button'); return; }
  btBusy = true; const b = $('billBt'), old = b.innerHTML; b.disabled = true; b.textContent = '⏳ ' + T('Printing...');
  try {
    await btConnect(); await btSend(new Uint8Array([0x1b, 0x40]));
    for (const r of toRaster(slipCanvas(o, false))) await btSend(r);
    await btSend(new Uint8Array([0x1b, 0x64, 4])); toast('Printed');
  } catch (e) { btChar = null; toast(e && e.name === 'NotFoundError' ? 'Printer not selected' : T('Print failed') + ': ' + ((e && e.message) || e)); }
  finally { btBusy = false; b.disabled = false; b.innerHTML = old; }
}

/* ---------- Menu / drawer / zaban ---------- */
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/parchi/menu band, phir app ka Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
const PARENT = { order: 'orders', customer: 'customers', worker: 'workers' };
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PARENT[PAGE]) { go(PARENT[PAGE]); return armBack(); }
  if (PAGE !== 'home') { go('home'); return armBack(); }
  armBack();
});

/* ---------- Demo: Al-Madina Tailors & Boutique (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 11; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Al-Madina Tailors & Boutique', phone: '0300-1234567', address: 'Kapra Market, Faisalabad', footer: 'Please bring this slip at delivery. Shukriya!', days: 7, workers: true });
  const wk = [['w1', 'Ustad Rafiq', 450], ['w2', 'Saleem Akhtar', 400], ['w3', 'Shabbir Ahmed', 400], ['w4', 'Nazia (Ladies)', 500]];
  wk.forEach(([id, name, rate]) => put('worker', { id, name, rate, ...(id === 'w1' ? { uid: 'demo_w1', username: 'rafiq' } : {}), phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)) }));
  const men = ['Ahmed Raza', 'Bilal Hussain', 'Usman Tariq', 'Hamza Ali', 'Saad Qureshi', 'Fahad Iqbal', 'Ali Haider', 'Zain Abbas', 'Kashif Mehmood', 'Imran Shah', 'Waqas Ahmed', 'Naveed Akhtar', 'Asif Javed', 'Shahid Mehmood', 'Tariq Aziz', 'Junaid Khan', 'Haris Butt', 'Adnan Sial', 'Rizwan Ali', 'Faisal Nawaz', 'Umar Farooq', 'Danish Ali', 'Arslan Malik', 'Shoaib Akram'];
  const women = ['Ayesha Bibi', 'Fatima Noor', 'Sana Khalid', 'Hina Tariq', 'Rabia Aslam', 'Maryam Ali', 'Nimra Shah', 'Iqra Javed', 'Saima Riaz', 'Kiran Iqbal'];
  const r1 = (a, b) => a + rnd((b - a) * 2 + 1) / 2;
  const mMeas = () => ({ kameez: { Length: String(r1(38, 44)), Shoulder: String(r1(17, 20)), Chest: String(r1(38, 46)), Waist: String(r1(34, 42)), Daman: String(r1(22, 26)), Sleeve: String(r1(22, 25)), Collar: String(r1(14.5, 17)), Cuff: String(r1(9, 10.5)), _note: ['Ban collar', 'Shirt collar', 'Ban collar, 2 side pockets', 'Front pocket', ''][rnd(5)] }, shalwar: { Length: String(r1(38, 42)), Paincha: String(r1(8, 10)), 'Hip (Asan)': String(r1(42, 50)) } });
  const lMeas = () => ({ ladies: { 'Shirt Length': String(r1(36, 42)), Shoulder: String(r1(13.5, 15.5)), Bust: String(r1(34, 42)), Waist: String(r1(30, 38)), Hip: String(r1(38, 46)), Sleeve: String(r1(18, 22)), Armhole: String(r1(8, 9.5)), 'Neck Front': String(r1(6, 8)), 'Neck Back': String(r1(4, 6)), 'Trouser Length': String(r1(37, 40)), Bottom: String(r1(6, 8)), _note: ['Round neck, lace on sleeves', 'V neck', 'Boat neck, side cut', ''][rnd(4)] } });
  const cs = men.map((n, i) => put('customer', { id: 'c' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad', meas: mMeas() }))
    .concat(women.map((n, i) => put('customer', { id: 'cl' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad', meas: lMeas() })));
  cs.slice(0, 5).forEach(c => { if (c.meas.kameez) { c.meas.waistcoat = { Length: String(r1(26, 29)), Shoulder: c.meas.kameez.Shoulder, Chest: c.meas.kameez.Chest, Waist: c.meas.kameez.Waist, Hip: String(r1(40, 46)), Collar: c.meas.kameez.Collar }; } });
  const notes = ['', '', 'Ban collar', 'Double stitching', 'Embroidery on collar', 'Wedding suit, urgent', 'Kurta style', 'Front pleats'];
  const t = dayKey(), staff = ['Owner', 'Salesman Adeel'];
  let no = 100;
  for (let back = 45; back >= 0; back--) {
    const dk = addDays(t, -back), cnt = 2 + rnd(4);
    for (let k = 0; k < cnt; k++) {
      const c = cs[rnd(cs.length)], lady = !!c.meas.ladies, items = [];
      if (lady) items.push({ id: uid(), type: 'ladies', qty: 1 + rnd(3), rate: [1800, 2200, 2500][rnd(3)], cloth: 'own', clothPrice: 0, notes: notes[rnd(notes.length)] });
      else {
        items.push({ id: uid(), type: 'suit', qty: 1 + rnd(3), rate: [1400, 1500, 1800][rnd(3)], cloth: rnd(6) ? 'own' : 'shop', clothPrice: 3500 + rnd(5) * 500, notes: notes[rnd(notes.length)] });
        if (c.meas.waistcoat && !rnd(3)) items.push({ id: uid(), type: 'waistcoat', qty: 1, rate: 2500, cloth: 'own', clothPrice: 0, notes: '' });
      }
      const sub = items.reduce((a, i) => a + i.qty * i.rate + (i.cloth === 'shop' ? i.clothPrice : 0), 0), disc = rnd(6) ? 0 : 200;
      const due = addDays(dk, 5 + rnd(6)), w = lady ? 'w4' : ['w1', 'w2', 'w3'][rnd(3)], wr = db.worker[w].rate;
      const left = diffDays(due, t);
      let status = left < -2 ? 'delivered' : left < 0 ? (rnd(3) ? 'delivered' : 'stitching') : left === 0 ? ['ready', 'stitching', 'delivered'][rnd(3)] : left <= 2 ? ['stitching', 'cutting', 'ready'][rnd(3)] : left <= 5 ? ['cutting', 'booked'][rnd(2)] : 'booked';
      if (left < -2 && !rnd(30)) status = 'ready';
      const o = put('order', { id: 'o' + (no + 1), no: ++no, custId: c.id, name: c.name, phone: c.phone, date: dk, due, items, disc, total: sub - disc, meas: JSON.parse(JSON.stringify(c.meas)), workerId: w, wage: items.reduce((a, i) => a + i.qty * wr, 0), status, created: Date.now(), by: staff[rnd(2)] });
      if (!rnd(40)) Object.assign(o, { status: 'cancelled', cancelReason: 'Customer changed mind' });
      if (status === 'delivered') o.deliveredAt = due < t ? due : t;
      const adv = Math.round(o.total * [0, 0.3, 0.5, 0.5, 1][rnd(5)] / 100) * 100;
      if (adv) put('payment', { id: 'pa' + o.no, orderId: o.id, custId: c.id, amount: adv, method: ['Cash', 'Cash', 'JazzCash', 'EasyPaisa'][rnd(4)], date: dk, type: 'advance' });
      if (status === 'delivered' && rnd(6)) { const b = o.total - adv; if (b > 0) put('payment', { id: 'pd' + o.no, orderId: o.id, custId: c.id, amount: b, method: 'Cash', date: o.deliveredAt, type: 'payment' }); }
    }
  }
  wk.forEach(([id], i) => { const s = wkStats(id); if (s.earned) put('wpay', { id: 'wp' + i, workerId: id, amount: Math.round(s.earned * 0.7 / 500) * 500, date: addDays(t, -3), note: T('Weekly') }); });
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
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.username || ctx.full_name || '' }; HIDE = m.features || {};
  DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid;
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('tb',ctx,[])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar" data-t>DEMO: sample data, saved only on this phone</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
if (!window.TB_TEST) hubBoot();
