/* Sales & Stock (Qureshi Software Hub module, hub code sk, table sales_stock_records). 15 Dec 2026.
   Har qisam ki dukan ke liye POS: items (category, khareed/sale rate, barcode), bill (barcode/camera/search, discount, print, WhatsApp),
   stock (kam stock alert, supplier se khareed, supplier ka udhaar), customer udhaar + WhatsApp yaad-dihani, kharche, cash drawer (din ka hisaab), reports.
   ON/OFF features (dukan ki qisam se khud ON, Settings mein badlein; Super Admin chhupa sakta hai: hub_licenses.features.hide_<key>):
   size (size/rang), expiry, serial (Serial/IMEI/warranty), weight (kg/gram, Rs se), wholesale (do rate), branch (kai branches), udhaar, expenses.
   Stock kabhi seedha nahi likha jata: khareed + adjust - bikri (branch + item + variant ke hisaab se).
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'sk', TBL = 'sales_stock_records', LS = 'qsh_sales_stock_';
const KINDS = ['item', 'supplier', 'purchase', 'customer', 'sale', 'payment', 'adjust', 'expense', 'close'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(num(n) * 100) / 100;
const r3 = n => Math.round(num(n) * 1000) / 1000;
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
const addMonths = (dk, m) => { const d = new Date(dk + 'T00:00:00'); d.setMonth(d.getMonth() + num(m)); return dayKey(d); };
const UNITS = ['pcs', 'kg', 'gram', 'litre', 'meter', 'dozen', 'packet', 'box', 'pair', 'set'];
const LOOSE = ['kg', 'gram', 'litre', 'meter'];
const EXP_CATS = ['Rent', 'Electricity bill', 'Salary', 'Tea / food', 'Transport', 'Packing', 'Repair', 'Other'];
/* Dukan ki qisam: [emoji, naam, features jo khud ON hon, categories] */
const TYPES = {
  grocery: ['🛒', 'Grocery / Kiryana', ['expiry', 'weight', 'wholesale'], ['Rice & Flour', 'Pulses', 'Oil & Ghee', 'Spices', 'Tea & Sugar', 'Drinks', 'Snacks', 'Soap & Detergent', 'Other']],
  cosmetics: ['💄', 'Cosmetics', ['expiry'], ['Skin care', 'Hair care', 'Makeup', 'Perfume', 'Other']],
  clothes: ['👕', 'Clothes / Garments', ['size'], ['Gents', 'Ladies', 'Kids', 'Unstitched', 'Other']],
  shoes: ['👟', 'Shoes', ['size'], ['Gents', 'Ladies', 'Kids', 'Sports', 'Other']],
  hardware: ['🔧', 'Hardware / Sanitary', ['wholesale', 'weight'], ['Tools', 'Pipes & Fittings', 'Electric', 'Paint', 'Other']],
  electronics: ['📱', 'Electronics / Accessories', ['serial'], ['Mobiles', 'Chargers & Cables', 'Handsfree', 'Appliances', 'Other']],
  bakery: ['🍞', 'Bakery / Sweets', ['weight', 'expiry'], ['Bread', 'Cakes', 'Sweets', 'Biscuits', 'Other']],
  stationery: ['📚', 'Stationery / Books', ['wholesale'], ['Books', 'Copies', 'Pens', 'Office', 'Other']],
  other: ['🏪', 'Other shop', [], ['General', 'Other']]
};
const FEATS = [['size', 'Size & Colour'], ['expiry', 'Expiry date'], ['serial', 'Serial / IMEI / Warranty'], ['weight', 'Sale by weight (kg / gram)'], ['wholesale', 'Wholesale rate'], ['branch', 'Branches'], ['udhaar', 'Customer Udhaar'], ['expenses', 'Expenses'], ['loyalty', 'Loyalty points'], ['store', 'Online store']];

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  "Online store": "Online store",
  "Online orders": "Online order",
  "Online store is on": "Online store chalu",
  "Link name (small English letters)": "Link ka naam (chhote English harf)",
  "Message for customers": "Customers ke liye paigham",
  "Free delivery in the city": "Shehr mein muft delivery",
  "This link name is taken. Write another one.": "Ye link naam kisi aur ka hai. Doosra likhein.",
  "Use 3 or more small English letters, numbers or -": "3 ya zyada chhote English harf, hindse ya - likhein",
  "Your store link": "Aap ke store ka link",
  "Open store": "Store kholein",
  "Share link": "Link bhejein",
  "Copy link": "Link copy karein",
  "Link copied": "Link copy ho gaya",
  "Customers see item names, photos and retail rates. They never see cost, stock count or accounts.": "Customers ko cheezon ke naam, photo aur rate nazar aate hain. Laagat, stock ki ginti ya khata kabhi nahi.",
  "To hide an item from the store, open the item and Edit.": "Kisi cheez ko store se chhupana ho to item khol kar Edit karein.",
  "Items in store": "Store mein cheezein",
  "Show in online store": "Online store mein dikhayein",
  "Old orders": "Purane order",
  "No online order yet": "Abhi koi online order nahi",
  "Make the bill": "Bill banayein",
  "Say no": "Mana karein",
  "Order": "Order",
  "Bill made": "Bill ban gaya",
  "Refused": "Mana kiya",
  "new online orders": "naye online order",
  "We got your order and are getting it ready.": "Aap ka order mil gaya, hum tayyar kar rahe hain.",
  "Order from our shop online": "Hamari dukan se online order karein",
  "Set up online store": "Online store lagayein",
  "This order is refused. Continue?": "Ye order mana ho jayega. Theek hai?",
  "In the demo the store opens only on this phone.": "Demo mein store sirf is phone par khulta hai.",
  "The store could not be saved. Check your internet.": "Store save nahi hua. Internet dekhein.",
  "Some items of this order are not in your list now": "Is order ki kuch cheezein ab aap ki list mein nahi",
  "Internet is needed for this page": "Is safhe ke liye internet chahiye",
  "Loading...": "Load ho raha hai...",
  "WhatsApp number": "WhatsApp number",
  "Off": "Band",
  'Dashboard': 'Dashboard', 'Items': 'Items', 'New Sale': 'Naya Bill', 'Stock': 'Stock', 'Sales': 'Sales', 'Items & Stock': 'Items aur Stock', 'Stock Alerts': 'Stock Alerts',
  'Purchases': 'Khareed (Maal aaya)', 'Suppliers': 'Suppliers', 'Customers & Udhaar': 'Customers aur Udhaar', 'Expenses': 'Kharche', 'Cash Drawer': 'Galla (Cash)',
  'Sales History': 'Sales History', 'Deleted Bills': 'Mitaye gaye Bill', 'Reports': 'Reports', 'Settings': 'Settings', 'Language': 'Zaban', 'Logout': 'Logout',
  'Back': 'Wapas', 'Print': 'Print', "Today's Sale": 'Aaj ki Sale', 'Profit': 'Munafa', 'Bills': 'Bill', 'Low stock': 'Kam stock', 'Out of stock': 'Stock khatam',
  'Expired': 'Expire ho chuka', 'Expiring soon': 'Jaldi expire', 'Udhaar due': 'Udhaar baqi', 'Supplier due': 'Supplier ko dena', 'Top selling': 'Sab se zyada bika',
  "Today's expenses": 'Aaj ke kharche', 'Search item or barcode': 'Item ya barcode likhein', 'Search': 'Talash karein', 'Add': 'Add karein', 'Save': 'Save karein',
  'Delete': 'Mitayein', 'Pay': 'Payment', 'Total': 'Total', 'Subtotal': 'Kul', 'Discount': 'Discount', 'Payment method': 'Payment ka tareeqa', 'Cash received': 'Cash mila',
  'Change': 'Wapas dena', 'Customer phone': 'Customer ka phone', 'Customer name': 'Customer ka naam', 'Phone is needed for Udhaar': 'Udhaar ke liye customer ka phone zaroori',
  'Cart is empty': 'Bill khali hai', 'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya', 'Fill required fields': 'Zaroori khaane bharein', 'Name': 'Naam', 'Category': 'Category',
  'Unit': 'Unit', 'Sale price': 'Bechne ki qeemat', 'Cost price': 'Khareed qeemat', 'Wholesale price': 'Wholesale qeemat', 'Low stock alert': 'Kam stock alert', 'Barcode': 'Barcode',
  'Opening stock': 'Pehle se maujood stock', 'Expiry date': 'Expiry tareekh', 'Qty': 'Tadaad', 'Add stock': 'Stock add karein', 'Edit': 'Badlein', 'Left': 'Baqi',
  'Stock adjust': 'Stock theek karein', 'Reason': 'Wajah', 'New purchase': 'Nayi khareed', 'Supplier': 'Supplier', 'Invoice no': 'Invoice no', 'Date': 'Tareekh',
  'Add item': 'Item add karein', 'Paid now': 'Abhi diye', 'Balance': 'Baqaya', 'Pay supplier': 'Supplier ko payment', 'Receive udhaar': 'Udhaar wasool karein', 'Amount': 'Raqam',
  'Phone': 'Phone', 'Address': 'Pata', 'Company': 'Company', 'Add supplier': 'Supplier add karein', 'Add customer': 'Customer add karein', 'No sales on this day': 'Is din koi sale nahi',
  'Delete bill': 'Bill mitayein', 'Reason for delete': 'Mitane ki wajah', 'Are you sure?': 'Pakka?', 'Stock is short, bill saved anyway': 'Stock kam tha, bill phir bhi ban gaya',
  'From': 'Se', 'To': 'Tak', 'Sale': 'Sale', 'Cost': 'Khareed', 'Bills count': 'Bill ginti', 'By payment': 'Payment ke hisaab se', 'By staff': 'Staff ke hisaab se',
  'Stock value (cost)': 'Stock ki maaliyat (khareed)', 'Stock value (sale)': 'Stock ki maaliyat (sale)', 'Shop name': 'Dukan ka naam', 'Bill footer': 'Bill ke neeche likhai',
  'Printer paper': 'Printer ka kaghaz', 'Expiry alert (days before)': 'Expiry alert (kitne din pehle)', 'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi', 'All': 'Sab', 'New bill': 'Naya bill', 'Walk-in': 'Aam customer',
  'Rate': 'Rate', 'Purchases total': 'Kul khareed', 'Paid': 'Diye', 'Received': 'Wasool', 'Only owner': 'Sirf malik', 'Delete purchase': 'Khareed mitayein', 'No items yet': 'Abhi koi item nahi',
  'Nothing here': 'Yahan kuch nahi', 'Customers': 'Customers', 'Customer': 'Customer', 'Item': 'Item', 'Purchase': 'Khareed', 'days': 'din', 'Note': 'Note', 'New item': 'Naya item',
  'Clear': 'Saaf karein', 'Bill saved': 'Bill ban gaya', 'Purchase saved, stock added': 'Khareed save, stock barh gaya', 'Retail': 'Retail', 'Wholesale': 'Wholesale',
  'Size / colour': 'Size / rang', 'Sizes / colours': 'Size / rang', 'Choose size / colour': 'Size / rang chunein', 'Serial / IMEI': 'Serial / IMEI', 'Warranty (months)': 'Warranty (mahine)',
  'Track serial / IMEI': 'Serial / IMEI likhna hai', 'Branch': 'Branch', 'Branches': 'Branches', 'Transfer stock': 'Stock doosri branch bhejein', 'To branch': 'Kis branch ko',
  'Expense': 'Kharcha', 'Add expense': 'Kharcha add karein', 'Net profit': 'Asal munafa', 'Gross profit': 'Kul munafa', 'Opening cash': 'Shuru ka cash', 'Cash sales': 'Cash sale',
  'Udhaar received (cash)': 'Udhaar wasool (cash)', 'Cash expenses': 'Cash kharche', 'Paid to suppliers (cash)': 'Suppliers ko (cash)', 'Cash should be': 'Galle mein hona chahiye',
  'Cash counted': 'Gin kar cash', 'Difference': 'Farq', 'Close day': 'Din band karein', 'Day closed': 'Din band ho gaya', 'Past closings': 'Pichle hisaab',
  'What kind of shop is this?': 'Ye kis qisam ki dukan hai?', 'Features': 'Features', 'Shop type': 'Dukan ki qisam', 'Remind': 'Yaad dilayein', 'Remind all': 'Sab ko yaad dilayein',
  'Sell by Rs': 'Rs se', 'Scan barcode': 'Barcode scan', 'Camera did not open': 'Camera nahi khula', 'Search bills (no, name, serial)': 'Bill talash (no, naam, serial)',
  'Warranty': 'Warranty', 'Return': 'Wapasi', 'Return items': 'Maal wapas', 'Refund': 'Wapas raqam', 'Returns': 'Wapasi', 'Reduce udhaar': 'Udhaar mein kam', 'Points': 'Points', 'Use points': 'Points istemal karein',
  'Loyalty points': 'Loyalty points', 'Points per Rs 100': 'Har Rs 100 par points', 'Rs value of 1 point': '1 point kitne Rs ka', 'Staff permissions': 'Staff ki ijazatein', 'What staff (salesman) can do. Owner can do everything.': 'Staff (salesman) kya kar sakta hai. Malik sab kar sakta hai.',
  'Give discount': 'Discount de sake', 'Change rate in bill': 'Bill mein rate badal sake', 'Sale return': 'Maal wapas le sake', 'Delete bill': 'Bill mita sake', 'See profit & cost': 'Munafa aur khareed dekh sake', 'See reports': 'Reports dekh sake', 'Add expenses': 'Kharche likh sake',
  'Backup': 'Backup', 'Download backup': 'Backup download', 'Restore backup': 'Backup wapas laayein', 'All data to Excel': 'Saara data Excel mein', 'Data is saved online by itself. Keep an extra copy on your phone too.': 'Data khud online save hota hai. Ek copy phone mein bhi rakh lein.',
  'Only missing entries will be added. Nothing will be deleted. Continue?': 'Sirf jo entries nahi hain wo judengi. Kuch nahi mitega. Aage?', 'Wrong file': 'Ghalat file',
  'Purchase orders': 'Maal ke order', 'Order': 'Order', 'Save as order': 'Order save karein', 'Make purchase order': 'Maal ka order banayein', 'Margin': 'Munafa (fi item)',
  'Print barcode labels': 'Barcode label print', 'How many labels': 'Kitne label', 'Label size': 'Label ka size', 'Show price': 'Qeemat dikhayein', 'This item has no barcode. A new one will be made.': 'Is item ka barcode nahi, naya ban jayega.',
  'Photo': 'Photo', 'Choose photo': 'Photo chunein', 'Photo did not open': 'Photo nahi khuli', 'Add items from Excel': 'Excel se items daalein', 'Stock list to Excel': 'Stock list Excel mein', 'Sales to Excel': 'Sales Excel mein',
  'Daily sale': 'Roz ki sale', 'Sale by category': 'Category ke hisaab se sale', 'Most profit items': 'Sab se zyada munafe wale items', 'Not selling (30 days)': 'Na bikne wala maal (30 din)',
  'Search: bill no, customer, phone, item, serial, amount': 'Talash: bill no, customer, phone, item, serial, raqam', 'Turn on internet and try again': 'Internet chala kar dobara koshish karein',
  'This month': 'Is mahine', 'Stock in all branches': 'Saari branches ka stock', 'Sold (30 days)': 'Bika (30 din)'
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
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, HIDE = {}, KEY = '', VER = 0, BR = 'main';
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', footer: 'Thank you! Come again.', paper: '80', expDays: 30, shopType: '', feat: { udhaar: true, expenses: true }, branches: [{ id: 'main', name: 'Main' }], cats: [], perm: { disc: true, ret: true, exp: true }, lpRate: 1, lpVal: 1 }, sync: { dirty: {}, pullAt: null, first: false } };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
/* Staff ki ijazatein (malik Settings mein ON/OFF karta hai) */
const PERMS = [['disc', 'Give discount'], ['rate', 'Change rate in bill'], ['ret', 'Sale return'], ['void', 'Delete bill'], ['profit', 'See profit & cost'], ['reports', 'See reports'], ['exp', 'Add expenses']];
const can = k => isOwner() || !!((db.setting.perm || {})[k]);
const S = () => db.setting;
/* Feature ON = dukan ki setting ON aur Super Admin ne chhupaya nahi */
const F = k => !!(S().feat || {})[k] && !HIDE['hide_' + k];
const branches = () => (S().branches && S().branches.length ? S().branches : [{ id: 'main', name: 'Main' }]);
const brOf = o => F('branch') ? (o.br || 'main') : 'main';
const brName = id => (branches().find(b => b.id === id) || { name: id }).name;
const inBr = o => !F('branch') || BR === 'all' || brOf(o) === BR;
const curBr = () => F('branch') && BR !== 'all' ? BR : 'main';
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
      const ch = await pull(); S.first = true; lsS(KEY, db); if (ch && !document.querySelector('.ovl.show')) render(); if (typeof Online !== 'undefined') Online.later();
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

/* ---------- Items aur stock ---------- */
const vars = it => F('size') && it && Array.isArray(it.variants) ? it.variants : [];
const vName = (it, vid) => { const v = (it && it.variants || []).find(x => x.v === vid); return v ? v.n : ''; };
const isLoose = it => LOOSE.includes(it && it.unit);
const fmtQ = (q, it) => (isLoose(it) ? r3(q) : Math.round(num(q))) + ' ' + ((it && it.unit) || 'pcs');
const itemEmoji = it => it && it.photo ? `<img src="${esc(it.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : (TYPES[S().shopType] || TYPES.other)[0];
let MEMO = null;
function stock() {
  if (MEMO && MEMO.v === VER) return MEMO;
  const by = {};
  const add = (br, it, v, n) => { const k = br + '|' + (v || ''); const o = by[it] || (by[it] = {}); o[k] = (o[k] || 0) + num(n); };
  list('purchase').forEach(p => { if (p.status === 'order') return; (p.lines || []).forEach(l => add(brOf(p), l.itemId, l.vid, l.qty)); });
  list('adjust').forEach(a => add(brOf(a), a.itemId, a.vid, a.qty));
  list('sale').forEach(s => { if (s.status === 'void') return; (s.lines || []).forEach(l => add(brOf(s), l.itemId, l.vid, -num(l.qty))); });
  MEMO = { v: VER, by }; return MEMO;
}
/* vid undefined = saare size/rang; br undefined = chuni hui branch (All = sab) */
function qtyOf(itemId, vid, br) {
  const o = stock().by[itemId]; if (!o) return 0; const b = br || (F('branch') ? BR : 'all'); let t = 0;
  for (const k in o) { const i = k.indexOf('|'), kb = k.slice(0, i), kv = k.slice(i + 1); if (vid !== undefined && kv !== (vid || '')) continue; if (b !== 'all' && kb !== b) continue; t += o[k]; }
  return r3(t);
}
const isLow = it => { const q = qtyOf(it.id); return q > 0 && q <= num(it.min); };
const isOut = it => qtyOf(it.id) <= 0;
const expLeft = it => { if (!it.exp) return 9999; const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(it.exp + 'T00:00:00') - t) / 864e5); };
const items = () => list('item').sort((a, b) => String(a.name).localeCompare(b.name));
const rateOf = (it, w) => w && F('wholesale') && num(it.wprice) ? num(it.wprice) : num(it.price);
function findItems(q) {
  q = String(q || '').trim().toLowerCase(); if (!q) return [];
  const ex = [];
  const bq = QshScan.clean(q), same = b => b && (String(b).toLowerCase() === q || QshScan.clean(String(b).toLowerCase()) === bq);
  items().forEach(it => { if (same(it.barcode)) ex.push({ it }); vars(it).forEach(v => { if (same(v.bar)) ex.push({ it, vid: v.v }); }); });
  if (ex.length) return ex;
  return items().filter(it => [it.name, it.cat, it.company].some(x => String(x || '').toLowerCase().includes(q)))
    .sort((a, b) => (String(a.name).toLowerCase().startsWith(q) ? 0 : 1) - (String(b.name).toLowerCase().startsWith(q) ? 0 : 1) || String(a.name).localeCompare(b.name)).slice(0, 40).map(it => ({ it }));
}
function alertLists() {
  const all = items(), ed = num(S().expDays) || 30, ex = [], soon = [];
  if (F('expiry')) all.forEach(it => { if (!it.exp || qtyOf(it.id) <= 0) return; const d = expLeft(it); if (d < 0) ex.push(it); else if (d <= ed) soon.push(it); });
  const se = (a, b) => String(a.exp).localeCompare(b.exp);
  return { low: all.filter(isLow), out: all.filter(it => isOut(it) && (num(it.min) > 0 || stock().by[it.id])), ex: ex.sort(se), soon: soon.sort(se) };
}
function nextNo(kind) { let m = 1000; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^92/, '0');
const waNum = p => QshWaNum(p);
function custByPhone(ph) { const n = normPh(ph); if (n.length < 7) return null; return list('customer').find(c => normPh(c.phone) === n) || null; }
const saleDue = s => s.pay && s.pay.method === 'Udhaar' ? Math.max(0, num(s.total) - num(s.pay.paid)) : 0;
function custBal(id) {
  const due = list('sale').filter(s => s.status !== 'void' && s.custId === id).reduce((a, s) => a + saleDue(s), 0);
  const rec = list('payment').filter(p => p.party === 'cust' && p.pid === id).reduce((a, p) => a + num(p.amount), 0);
  return { due, rec, bal: due - rec };
}
const isPO = p => p.status === 'order';
const recvPur = () => list('purchase').filter(p => !isPO(p));
/* Loyalty points: bill par kamaye (pts.earn) - istemal (pts.use) */
function custPts(id) { let t = 0; list('sale').forEach(s => { if (s.status !== 'void' && s.custId === id && s.pts) t += num(s.pts.earn) - num(s.pts.use); }); return Math.max(0, Math.round(t)); }
const lpRate = () => num(S().lpRate) || 1, lpVal = () => num(S().lpVal) || 1;
function supBal(id) {
  const bought = recvPur().filter(p => p.supId === id).reduce((a, p) => a + num(p.total), 0);
  const paid = recvPur().filter(p => p.supId === id).reduce((a, p) => a + num(p.paid), 0) + list('payment').filter(p => p.party === 'sup' && p.pid === id).reduce((a, p) => a + num(p.amount), 0);
  return { bought, paid, bal: bought - paid };
}
const remindText = (c, bal) => `Assalam-o-Alaikum ${c.name || ''},\n${S().name || 'Shop'}: your udhaar balance is *${money(bal)}*. Please pay at your earliest. Shukriya!`;
const remindUrl = c => 'https://wa.me/' + waNum(c.phone) + '?text=' + encodeURIComponent(remindText(c, custBal(c.id).bal));
const pays = () => ['Cash', 'JazzCash', 'EasyPaisa', 'Bank', 'Card'].concat(F('udhaar') ? ['Udhaar'] : []);
const PAYS_ALL = ['Cash', 'JazzCash', 'EasyPaisa', 'Bank', 'Card', 'Udhaar'];

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2600); }
function opts(arr, sel) { return arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
function openSheet(title, html) { $('shTitle').textContent = T(title); $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; }
function closeSheet() { $('sheet').classList.remove('show'); stopScan(); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { b.closest('.ovl').classList.remove('show'); stopScan(); });
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) { o.classList.remove('show'); stopScan(); } }));
const fld = (id, label, val, type = 'text', ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(val ?? '')}" placeholder="${esc(ph)}"></div>`;
const sel = (id, label, arr, val) => `<div class="fld"><label for="${id}">${esc(T(label))}</label><select id="${id}">${opts(arr, val)}</select></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const seg = (name, arr, cur) => `<div class="seg" data-seg="${name}">${arr.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(T(l))}</button>`).join('')}</div>`;
function segVal(name) { const b = document.querySelector(`[data-seg="${name}"] .on`); return b ? b.dataset.v : ''; }
function wireSeg(root, cb) { root.querySelectorAll('[data-seg] button').forEach(b => b.onclick = () => { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb && cb(); }); }
function itemRow(it, extra = '', vid) {
  const q = qtyOf(it.id, vid), st = q <= 0 ? `<span class="tag red">${T('Out of stock')}</span>` : isLow(it) ? `<span class="tag or">${T('Low stock')}</span>` : '';
  const ex = F('expiry') && it.exp && expLeft(it) < 0 ? `<span class="tag red">${T('Expired')}</span>` : '';
  const vn = vid ? ' · ' + esc(vName(it, vid)) : vars(it).length ? ' · ' + vars(it).length + ' ' + T('Sizes / colours') : '';
  return `<div class="med ${q <= 0 ? 'out' : ''}" data-item="${it.id}"${vid ? ` data-vid="${esc(vid)}"` : ''}><div class="ic">${itemEmoji(it)}</div><div class="l"><b>${esc(it.name)}</b><small>${esc(it.cat || '')}${vn}${it.barcode ? ' · ' + esc(it.barcode) : ''}</small></div><div class="r"><b>${money(it.price)}</b><small>${esc(fmtQ(q, it))}</small>${st}${ex}${extra}</div></div>`;
}
const brSelect = (allowAll) => F('branch') && branches().length > 1 ? `<div class="brsel">🏬 <span>${T('Branch')}</span><select id="brSel">${allowAll ? `<option value="all"${BR === 'all' ? ' selected' : ''}>${T('All')}</option>` : ''}${opts(branches().map(b => [b.id, b.name]), BR)}</select></div>` : '';
function wireBr() { const s = $('brSel'); if (s) s.onchange = () => { BR = s.value; lsS(LS + 'br_' + HUB.bid, BR); render(); }; }

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, QRY = '', SDAY = dayKey(), SQ = '', MTAB = 'all', ATAB = 'low', RFROM = monKey() + '-01', RTO = dayKey(), EMON = monKey(), DDAY = dayKey(), CAT = '';
let REP = null, CART = [], CARTW = false, PUR = null, SFROM = dayKey(), STO = dayKey(), SMETH = '', PTAB = 'recv';
const TITLES = { home: 'Dashboard', setup: 'Shop type', sale: 'New Sale', items: 'Items', item: 'Item', alerts: 'Stock Alerts', purchases: 'Purchases', purchase: 'New purchase', purchaseView: 'Purchase', suppliers: 'Suppliers', supplier: 'Supplier', customers: 'Customers', customer: 'Customer', expenses: 'Expenses', drawer: 'Cash Drawer', sales: 'Sales History', deleted: 'Deleted Bills', reports: 'Reports', settings: 'Settings' };
const OWN_PAGES = ['purchases', 'purchase', 'purchaseView', 'suppliers', 'supplier', 'deleted', 'settings', 'setup'];
function go(p, arg) {
  if ((OWN_PAGES.includes(p) && !isOwner()) || (p === 'reports' && !can('reports'))) { toast('Only owner'); return; }
  if (['sale', 'purchase', 'drawer', 'item'].includes(p) && BR === 'all') BR = branches()[0].id;
  PAGE = p; ARG = arg ?? null; QRY = '';
  render(); scrollTo(0, 0);
}
const saveCart = () => { lsS(LS + 'cart_' + HUB.bid, CART); lsS(LS + 'cartw_' + HUB.bid, CARTW); };
function render() {
  if (!KEY) return;
  if (isOwner() && !S().shopType && PAGE !== 'setup' && !DEMO) PAGE = 'setup';
  const nb = { home: 'home', items: 'items', item: 'items', sale: 'sale', alerts: 'alerts', sales: 'sales', deleted: 'sales' }[PAGE];
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  $('pgTitle').textContent = T(TITLES[PAGE] || 'Dashboard');
  const nm = S().name || 'Sales & Stock'; $('bizName').textContent = nm + (F('branch') && BR !== 'all' && branches().length > 1 ? ' · ' + brName(BR) : ''); $('dName').textContent = nm;
  document.querySelectorAll('.drawer [data-f]').forEach(b => b.style.display = F(b.dataset.f) ? '' : 'none');
  document.querySelectorAll('.drawer [data-perm]').forEach(b => b.style.display = can(b.dataset.perm) ? '' : 'none');
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note(); obar(); wireBr();
  const w = WIRE[PAGE]; if (w) w(ARG);
}
function cartTotals() { const sub = CART.reduce((a, l) => a + num(l.qty) * num(l.rate), 0); return { sub: r2(sub), n: CART.length }; }
function obar() {
  const show = PAGE === 'sale' && CART.length;
  if (!CART.length && ORD) { ORD = null; lsS(LS + 'ord1_' + HUB.bid, null); }
  $('obar').style.display = show ? 'flex' : 'none'; document.body.classList.toggle('ordering', !!show);
  if (!show) return; const c = cartTotals();
  $('obInfo').textContent = c.n + ' ' + T('Items'); $('obTotal').textContent = money(c.sub);
}
$('obGo').onclick = () => checkout();
const okSale = s => s.status !== 'void' && inBr(s);
const daySales = d => list('sale').filter(s => okSale(s) && s.date === d);
const saleCost = s => (s.lines || []).reduce((a, l) => a + num(l.qty) * num(l.cost), 0);
const lineName = l => l.name + (l.vn ? ' (' + l.vn + ')' : '');
function saleRow(s) {
  const names = (s.lines || []).map(lineName).join(', ');
  const st = s.status === 'void' ? `<span class="tag red">${T('Deleted')}</span>` : s.type === 'return' ? `<span class="tag or">↩️ ${T('Return')}</span>` : `<span class="tag ${s.pay && s.pay.method === 'Udhaar' ? 'red' : 'grn'}">${esc(s.pay ? T(s.pay.method) : '')}</span>`;
  return `<div class="row click" data-sale="${s.id}"><div class="l"><b>#${esc(s.no)} · ${esc(s.name || T('Walk-in'))}${s.w ? ' · ' + T('Wholesale') : ''}</b><small>${esc(names).slice(0, 70)}</small><small>${niceDay(s.date)} ${niceTime(s.created)}${s.by ? ' · ' + esc(s.by) : ''}${F('branch') ? ' · ' + esc(brName(brOf(s))) : ''}</small></div><div class="r"><b>${money(s.total)}</b>${st}</div></div>`;
}
const PAGES = {
  setup() {
    return `<div class="card"><h2>${T('What kind of shop is this?')}</h2><div class="types">${Object.entries(TYPES).map(([k, t]) => `<button data-act="setType" data-id="${k}" class="${S().shopType === k ? 'on' : ''}"><i>${t[0]}</i>${esc(t[1])}</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">${T('Features')}: ${T('Settings')} ›</p></div>`;
  },
  home() {
    const d = dayKey(), ss = daySales(d), tot = ss.reduce((a, s) => a + num(s.total), 0), prof = tot - ss.reduce((a, s) => a + saleCost(s), 0);
    const A = alertLists(); let udh = 0; list('customer').forEach(c => udh += Math.max(0, custBal(c.id).bal));
    let sup = 0; list('supplier').forEach(s => sup += Math.max(0, supBal(s.id).bal));
    const exT = list('expense').filter(e => e.date === d && inBr(e)).reduce((a, e) => a + num(e.amount), 0);
    const wk = dayKey(new Date(Date.now() - 7 * 864e5)), top = {};
    list('sale').filter(s => okSale(s) && s.date >= wk).forEach(s => s.lines.forEach(l => { top[l.itemId] = (top[l.itemId] || 0) + num(l.qty) * num(l.rate); }));
    const topA = Object.entries(top).filter(([id]) => db.item[id]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `<div id="syncNote" class="sync" style="display:none"></div>${ordersNote()}${brSelect(true)}
    <div class="hcard"><span>${T("Today's Sale")}</span><b>${money(tot)}</b>${can('profit') ? `<span class="pr">${T('Profit')}: ${money(prof)}</span>` : ''}<small>${niceDay(d)} · ${ss.length} ${T('Bills')}</small></div>
    <div class="btns" style="margin:0 0 12px"><button class="btn full" data-go="sale">＋ ${T('New Sale')}</button>${isOwner() ? `<button class="btn ghost" data-go="purchase">🚚 ${T('New purchase')}</button>` : ''}</div>
    <div class="tiles">
      <div class="tile warn click" data-alert="low"><span>${T('Low stock')}</span><b>${A.low.length}</b></div>
      <div class="tile bad click" data-alert="out"><span>${T('Out of stock')}</span><b>${A.out.length}</b></div>
      ${F('expiry') ? `<div class="tile bad click" data-alert="ex"><span>${T('Expired')}</span><b>${A.ex.length}</b></div><div class="tile warn click" data-alert="soon"><span>${T('Expiring soon')}</span><b>${A.soon.length}</b></div>` : ''}
      ${F('udhaar') ? `<div class="tile click" data-go="customers"><span>${T('Udhaar due')}</span><b>${money(udh)}</b></div>` : ''}
      ${isOwner() ? `<div class="tile click" data-go="suppliers"><span>${T('Supplier due')}</span><b>${money(sup)}</b></div>` : ''}
      ${F('expenses') ? `<div class="tile click" data-go="expenses"><span>${T("Today's expenses")}</span><b>${money(exT)}</b></div>` : ''}
      <div class="tile click" data-go="drawer"><span>${T('Cash Drawer')}</span><b>💰</b></div>
    </div>
    ${topA.length ? `<div class="h2">${T('Top selling')} (7 ${T('days')})</div><div class="card">${topA.map(([id, v]) => { const it = db.item[id]; return `<div class="med" data-item="${id}"><div class="ic">${itemEmoji(it)}</div><div class="l"><b>${esc(it.name)}</b><small>${esc(fmtQ(qtyOf(id), it))}</small></div><div class="r"><b>${money(v)}</b></div></div>`; }).join('')}</div>` : ''}`;
  },
  sale() {
    const rows = CART.map((l, i) => {
      const it = db.item[l.itemId] || {}, loose = isLoose(it);
      return `<div class="cl ln"><div class="l"><b>${esc(lineName(l))}</b><small>${T('Rate')}: ${can('rate') ? `<input class="rsin" data-ri="${i}" type="number" inputmode="decimal" value="${r2(l.rate)}">` : `<b>${money(l.rate)}</b>`} / ${esc(l.unit)} · ${T('Stock')}: ${esc(fmtQ(qtyOf(l.itemId, l.vid || ''), it))}</small>
        ${loose && F('weight') ? `<small>${T('Sell by Rs')}: <input class="rsin" data-rs="${i}" type="number" inputmode="decimal" placeholder="Rs"></small>` : ''}
        ${l.serial !== undefined ? `<input class="ser" data-si="${i}" placeholder="${esc(T('Serial / IMEI'))}" value="${esc(l.serial)}">` : ''}</div>
        <div class="qty"><button data-q="${i}" data-d="-1">−</button><input data-qi="${i}" type="number" inputmode="decimal" step="any" min="0" value="${loose ? r3(l.qty) : num(l.qty)}"><button data-q="${i}" data-d="1">＋</button></div>
        <div class="r">${money(num(l.qty) * num(l.rate))}</div></div>`;
    }).join('');
    return `${brSelect(false)}${F('wholesale') ? `<div class="grp" id="wgrp"><button data-w="0" class="${CARTW ? '' : 'on'}">${T('Retail')}</button><button data-w="1" class="${CARTW ? 'on' : ''}">${T('Wholesale')}</button></div>` : ''}
    <div class="sbar"><input class="search" id="sq" placeholder="🔍 ${esc(T('Search item or barcode'))}" autocomplete="off" autocapitalize="off" spellcheck="false">${true ? `<button class="cam" data-act="scan" title="${esc(T('Scan barcode'))}">📷</button>` : ''}</div>
    <div id="sres"></div>
    <div class="card cart"><h2>${T('New bill')} ${CART.length ? `<button class="btn sm red" data-act="clearCart">${T('Clear')}</button>` : ''}</h2>
    ${rows || `<div class="empty">🛒 ${T('Search item or barcode')}</div>`}
    ${CART.length ? `<div class="tot"><div class="gt"><span>${T('Subtotal')}</span><span>${money(cartTotals().sub)}</span></div></div><div class="btns"><button class="btn full" data-act="checkout">💵 ${T('Pay')} ›</button></div>` : ''}</div>`;
  },
  items() {
    const q = QRY.trim().toLowerCase(), all = items();
    let ms = all; if (q) ms = ms.filter(it => [it.name, it.cat, it.barcode, it.company].some(x => String(x || '').toLowerCase().includes(q)));
    if (CAT) ms = ms.filter(it => (it.cat || '') === CAT);
    if (MTAB === 'low') ms = ms.filter(isLow); else if (MTAB === 'out') ms = ms.filter(isOut);
    const cats = [...new Set(all.map(it => it.cat || '').filter(Boolean))].sort();
    return `${brSelect(true)}<input class="search" id="mq" placeholder="🔍 ${esc(T('Search'))}" value="${esc(QRY)}" autocomplete="off">
    <div class="tabs" data-mtab>${[['all', 'All', all.length], ['low', 'Low stock', all.filter(isLow).length], ['out', 'Out of stock', all.filter(isOut).length]].map(([v, l, n]) => `<button data-v="${v}" class="${MTAB === v ? 'on' : ''}">${T(l)}<i>${n}</i></button>`).join('')}</div>
    ${cats.length > 1 ? `<div class="tabs" data-cat><button data-v="" class="${CAT ? '' : 'on'}">${T('All')}</button>${cats.map(c => `<button data-v="${esc(c)}" class="${CAT === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>` : ''}
    <div class="card">${ms.slice(0, 300).map(it => itemRow(it)).join('') || `<div class="empty">${T(all.length ? 'Nothing here' : 'No items yet')}</div>`}</div>
    ${isOwner() ? `<div class="btns"><button class="btn ghost" data-act="xlIn">📥 ${T('Add items from Excel')}</button><button class="btn ghost" data-act="xlItems">📤 ${T('Stock list to Excel')}</button></div><button class="fab" data-act="newItem">＋ ${T('Item')}</button>` : ''}`;
  },
  item(id) {
    const it = db.item[id]; if (!it) return `<div class="empty">${T('Nothing here')}</div>`;
    const d30 = dayKey(new Date(Date.now() - 30 * 864e5)); let s30 = 0;
    list('sale').filter(s => okSale(s) && s.date >= d30).forEach(s => s.lines.forEach(l => { if (l.itemId === id) s30 += num(l.qty); }));
    const vs = vars(it), brs = F('branch') && branches().length > 1 ? branches() : null;
    return `${brSelect(false)}<div class="card"><div class="med" style="border:0;cursor:default"><div class="ic">${itemEmoji(it)}</div><div class="l"><b style="font-size:17px">${esc(it.name)}</b><small>${esc([it.cat, it.company, it.barcode].filter(Boolean).join(' · '))}</small></div></div>
      <div class="lrow"><span>${T('Stock')}</span><b>${esc(fmtQ(qtyOf(id), it))}</b></div>
      <div class="lrow"><span>${T('Sale price')}</span><b>${money(it.price)} / ${esc(it.unit || 'pcs')}</b></div>
      ${F('wholesale') && num(it.wprice) ? `<div class="lrow"><span>${T('Wholesale price')}</span><b>${money(it.wprice)}</b></div>` : ''}
      ${can('profit') ? `<div class="lrow"><span>${T('Cost price')}</span><b>${money(it.cost)}</b></div>${num(it.cost) && num(it.price) ? `<div class="lrow"><span>${T('Margin')}</span><b class="${it.price - it.cost < 0 ? 'rd' : 'g'}">${money(it.price - it.cost)} · ${Math.round((it.price - it.cost) / it.price * 100)}%</b></div>` : ''}` : ''}
      ${F('expiry') && it.exp ? `<div class="lrow"><span>${T('Expiry date')}</span><b class="${expLeft(it) < 0 ? 'rd' : ''}">${niceDay(it.exp)}</b></div>` : ''}
      ${F('serial') && it.serial ? `<div class="lrow"><span>${T('Warranty')}</span><b>${num(it.wty)} ${LX('months', 'mahine')}</b></div>` : ''}
      <div class="lrow"><span>${T('Sold (30 days)')}</span><b>${esc(fmtQ(s30, it))}</b></div>
      ${vs.length ? `<div class="h2">${T('Sizes / colours')}</div>${vs.map(v => `<div class="lrow"><span>${esc(v.n)}${v.bar ? ' <small class="mu">' + esc(v.bar) + '</small>' : ''}</span><b>${esc(fmtQ(qtyOf(id, v.v), it))}</b></div>`).join('')}` : ''}
      ${brs ? `<div class="h2">${T('Stock in all branches')}</div>${brs.map(b => `<div class="lrow"><span>🏬 ${esc(b.name)}</span><b>${esc(fmtQ(qtyOf(id, undefined, b.id), it))}</b></div>`).join('')}` : ''}
      <div class="btns"><button class="btn" data-act="sellItem" data-id="${id}">＋ ${T('New Sale')}</button>${isOwner() ? `<button class="btn ghost" data-act="editItem" data-id="${id}">✏️ ${T('Edit')}</button><button class="btn gold" data-act="addStock" data-id="${id}">📦 ${T('Add stock')}</button><button class="btn ghost" data-act="adjust" data-id="${id}">⚖️ ${T('Stock adjust')}</button><button class="btn ghost" data-act="labels" data-id="${id}">🏷️ ${T('Print barcode labels')}</button>${brs ? `<button class="btn ghost" data-act="transfer" data-id="${id}">🔁 ${T('Transfer stock')}</button>` : ''}` : ''}</div></div>`;
  },
  alerts() {
    const A = alertLists(), tabs = [['low', 'Low stock', A.low], ['out', 'Out of stock', A.out]].concat(F('expiry') ? [['ex', 'Expired', A.ex], ['soon', 'Expiring soon', A.soon]] : []);
    if (!tabs.some(t => t[0] === ATAB)) ATAB = 'low';
    const cur = tabs.find(t => t[0] === ATAB)[2];
    return `${brSelect(true)}<div class="tabs" data-atab>${tabs.map(([v, l, a]) => `<button data-v="${v}" class="${ATAB === v ? 'on' : ''}">${T(l)}<i>${a.length}</i></button>`).join('')}</div>
    ${isOwner() && (ATAB === 'low' || ATAB === 'out') && cur.length ? `<button class="btn ghost full" data-act="autoPO" style="margin-bottom:12px">📝 ${T('Make purchase order')} (${cur.length})</button>` : ''}
    <div class="card">${cur.map(it => itemRow(it, ATAB === 'ex' || ATAB === 'soon' ? `<br><small>${niceDay(it.exp)}</small>` : ` <small>min ${num(it.min)}</small>`)).join('') || `<div class="empty">✅ ${T('Nothing here')}</div>`}</div>`;
  },
  purchases() {
    const all = list('purchase').filter(inBr), po = all.filter(isPO).length;
    const ps = all.filter(p => PTAB === 'order' ? isPO(p) : !isPO(p)).sort((a, b) => String(b.date).localeCompare(a.date) || num(b.no) - num(a.no));
    return `${brSelect(true)}<div class="tabs" data-ptab><button data-v="recv" class="${PTAB === 'recv' ? 'on' : ''}">${T('Received')}<i>${all.length - po}</i></button><button data-v="order" class="${PTAB === 'order' ? 'on' : ''}">📝 ${T('Purchase orders')}<i>${po}</i></button></div><div class="card">${ps.slice(0, 300).map(p => `<div class="row click" data-pur="${p.id}"><div class="l"><b>#${esc(p.no)} · ${esc((db.supplier[p.supId] || {}).name || '-')}</b><small>${niceDay(p.date)}${p.inv ? ' · ' + LX('Inv', 'Bill') + ' ' + esc(p.inv) : ''} · ${(p.lines || []).length} ${T('Items')}${F('branch') ? ' · ' + esc(brName(brOf(p))) : ''}</small></div><div class="r"><b>${money(p.total)}</b>${isPO(p) ? `<small class="tag or">${T('Order')}</small>` : num(p.total) - num(p.paid) > 0 ? `<small class="rd">${T('Balance')} ${money(num(p.total) - num(p.paid))}</small>` : ''}</div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-go="purchase">＋ ${T('New purchase')}</button>`;
  },
  purchase() {
    if (!PUR) PUR = lsJ(LS + 'pur_' + HUB.bid, null) || { id: uid(), supId: '', inv: '', date: dayKey(), lines: [], disc: 0, paid: 0, method: 'Cash' };
    const sups = [['', '-']].concat(list('supplier').sort((a, b) => String(a.name).localeCompare(b.name)).map(s => [s.id, s.name]));
    const lines = PUR.lines.map((l, i) => { const it = db.item[l.itemId] || {}; return `<div class="bline"><div class="hd"><b>${itemEmoji(it)} ${esc(it.name || '?')}${l.vid ? ' (' + esc(vName(it, l.vid)) + ')' : ''}</b><button class="btn sm red" data-act="purDel" data-i="${i}">✕</button></div>
      <div class="three"><div class="fld"><label>${T('Qty')} (${esc(it.unit || 'pcs')})</label><input data-pl="${i}" data-f="qty" type="number" inputmode="decimal" value="${esc(l.qty)}"></div><div class="fld"><label>${T('Cost price')}</label><input data-pl="${i}" data-f="cost" type="number" inputmode="decimal" value="${esc(l.cost)}"></div><div class="fld"><label>${T('Sale price')}</label><input data-pl="${i}" data-f="price" type="number" inputmode="decimal" value="${esc(l.price)}"></div></div>
      <div class="two">${F('expiry') ? `<div class="fld"><label>${T('Expiry date')}</label><input data-pl="${i}" data-f="exp" type="date" value="${esc(l.exp || '')}"></div>` : '<div></div>'}<div class="fld"><label>${T('Total')}</label><input disabled data-lt="${i}" value="${money(num(l.qty) * num(l.cost))}"></div></div></div>`; }).join('');
    return `${brSelect(false)}<div class="card">${sel('pSup', 'Supplier', sups, PUR.supId)}<button class="btn sm ghost" data-act="newSup" style="margin:-4px 0 10px">＋ ${T('Add supplier')}</button>
      <div class="two">${fld('pInv', 'Invoice no', PUR.inv)}${fld('pDate', 'Date', PUR.date, 'date')}</div></div>
      <div class="h2">${T('Items')} <button class="btn sm" data-act="purAdd">＋ ${T('Add item')}</button></div>
      ${lines || `<div class="card empty">📦 ${T('Add item')}</div>`}
      <div class="card"><div class="two">${fld('pDisc', 'Discount', PUR.disc || '', 'number')}${fld('pPaid', 'Paid now', PUR.paid || '', 'number')}</div>
      ${seg('pMeth', PAYS_ALL.filter(p => p !== 'Udhaar').map(p => [p, p]), PUR.method)}
      <div class="tot" id="pTot"></div>
      <div class="btns"><button class="btn full" data-act="purSave">✅ ${T('Save')}${PUR.status === 'order' ? ' (' + T('Received') + ')' : ''}</button><button class="btn ghost" data-act="purOrder">📝 ${T('Save as order')}</button><button class="btn red" data-act="purClear">${T('Clear')}</button></div></div>`;
  },
  purchaseView(id) {
    const p = db.purchase[id]; if (!p) return `<div class="empty">${T('Nothing here')}</div>`;
    return `<div class="card"><h2>#${esc(p.no)} · ${esc((db.supplier[p.supId] || {}).name || '-')}</h2><small class="mu">${niceDay(p.date)}${p.inv ? ' · ' + LX('Inv', 'Bill') + ' ' + esc(p.inv) : ''} · ${esc(p.by || '')}${F('branch') ? ' · ' + esc(brName(brOf(p))) : ''}</small>
      ${(p.lines || []).map(l => { const it = db.item[l.itemId] || {}; return `<div class="row"><div class="l"><b>${esc(it.name || l.name || '')}${l.vid ? ' (' + esc(vName(it, l.vid)) + ')' : ''}</b><small>${r3(l.qty)} ${esc(it.unit || '')} × ${money(l.cost)}${l.exp ? ' · ' + LX('Exp', 'Miyaad') + ' ' + niceDay(l.exp) : ''}</small></div><div class="r"><b>${money(num(l.qty) * num(l.cost))}</b></div></div>`; }).join('')}
      <div class="tot">${num(p.disc) ? `<div><span>${T('Discount')}</span><span>-${money(p.disc)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(p.total)}</span></div><div><span>${T('Paid now')}</span><span>${money(p.paid)}</span></div></div>
      <div class="btns">${isPO(p) ? `<button class="btn full" data-act="poRecv" data-id="${p.id}">✅ ${T('Received')} (${T('Add stock')})</button><button class="btn wa" data-act="poWa" data-id="${p.id}">WhatsApp</button>` : ''}<button class="btn red" data-act="purRemove" data-id="${p.id}">🗑️ ${T('Delete purchase')}</button></div></div>`;
  },
  suppliers() {
    const ss = list('supplier').sort((a, b) => supBal(b.id).bal - supBal(a.id).bal);
    return `<div class="card">${ss.map(s => { const b = supBal(s.id); return `<div class="row click" data-sup="${s.id}"><div class="l"><b>🏭 ${esc(s.name)}</b><small>${esc([s.company, s.phone].filter(Boolean).join(' · '))}</small></div><div class="r"><b class="${b.bal > 0 ? 'rd' : ''}">${money(b.bal)}</b><small>${T('Balance')}</small></div></div>`; }).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-act="newSup">＋ ${T('Supplier')}</button>`;
  },
  supplier(id) {
    const s = db.supplier[id]; if (!s) return `<div class="empty">${T('Nothing here')}</div>`; const b = supBal(id);
    const ev = list('purchase').filter(p => p.supId === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row click" data-pur="${p.id}"><div class="l"><b>📦 #${esc(p.no)}${p.inv ? ' · ' + LX('Inv', 'Bill') + ' ' + esc(p.inv) : ''}</b><small>${niceDay(p.date)}${num(p.paid) ? ' · ' + T('Paid now') + ' ' + money(p.paid) : ''}</small></div><div class="r"><b>${money(p.total)}</b></div></div>` }))
      .concat(list('payment').filter(p => p.party === 'sup' && p.pid === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row"><div class="l"><b>💵 ${T('Paid')} · ${esc(p.method)}</b><small>${niceDay(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div class="r"><b class="g">${money(p.amount)}</b></div></div>` })))
      .sort((a, b) => String(b.d).localeCompare(a.d) || num(b.t) - num(a.t));
    return `<div class="card"><h2>🏭 ${esc(s.name)}</h2><small class="mu">${esc([s.company, s.phone, s.address].filter(Boolean).join(' · '))}</small>
      <div class="tot"><div><span>${T('Purchases total')}</span><span>${money(b.bought)}</span></div><div><span>${T('Paid')}</span><span>${money(b.paid)}</span></div><div class="gt"><span>${T('Balance')}</span><span>${money(b.bal)}</span></div></div>
      <div class="btns"><button class="btn gold" data-act="paySup" data-id="${id}">💵 ${T('Pay supplier')}</button><button class="btn ghost" data-act="editSup" data-id="${id}">✏️ ${T('Edit')}</button>${s.phone ? `<a class="btn wa" href="https://wa.me/${waNum(s.phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>
      <div class="card">${ev.map(e => e.h).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  customers() {
    const q = QRY.trim().toLowerCase();
    let cs = list('customer').map(c => Object.assign({ b: custBal(c.id).bal }, c)); if (q) cs = cs.filter(c => (c.name + ' ' + c.phone).toLowerCase().includes(q));
    cs.sort((a, b) => b.b - a.b || String(a.name).localeCompare(b.name));
    const due = cs.filter(c => c.b > 0 && c.phone);
    return `<input class="search" id="cq" placeholder="🔍 ${esc(T('Search'))}" value="${esc(QRY)}" autocomplete="off">
    ${due.length ? `<button class="btn wa full" data-act="remindAll" style="margin-bottom:12px">📲 ${T('Remind all')} (${due.length})</button>` : ''}
    <div class="card" id="clist">${cs.slice(0, 300).map(c => `<div class="row click" data-cust="${c.id}"><div class="l"><b>👤 ${esc(c.name || c.phone)}</b><small>${esc(c.phone)}${F('loyalty') && custPts(c.id) ? ' · ⭐ ' + custPts(c.id) : ''}</small></div><div class="r"><b class="${c.b > 0 ? 'rd' : ''}">${money(c.b)}</b>${c.b > 0 && c.phone ? `<a class="btn sm wa" href="${remindUrl(c)}" target="_blank" rel="noopener" data-stop>${T('Remind')}</a>` : `<small>${T('Udhaar due')}</small>`}</div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    <button class="fab" data-act="newCust">＋ ${T('Customer')}</button>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) return `<div class="empty">${T('Nothing here')}</div>`; const b = custBal(id);
    const ev = list('sale').filter(s => s.custId === id && s.status !== 'void').map(s => ({ d: s.date, t: s.created, h: saleRow(s) }))
      .concat(list('payment').filter(p => p.party === 'cust' && p.pid === id).map(p => ({ d: p.date, t: p.at, h: `<div class="row"><div class="l"><b>💵 ${T('Received')} · ${esc(p.method)}</b><small>${niceDay(p.date)}${p.by ? ' · ' + esc(p.by) : ''}</small></div><div class="r"><b class="g">${money(p.amount)}</b></div></div>` })))
      .sort((a, b) => String(b.d).localeCompare(a.d) || num(b.t) - num(a.t));
    return `<div class="card"><h2>👤 ${esc(c.name || c.phone)}</h2><small class="mu">${esc([c.phone, c.address].filter(Boolean).join(' · '))}</small>${F('loyalty') ? `<div class="lrow" style="margin-top:8px"><span>⭐ ${T('Points')}</span><b>${custPts(id)} (= ${money(custPts(id) * lpVal())})</b></div>` : ''}
      <div class="tot"><div><span>Udhaar</span><span>${money(b.due)}</span></div><div><span>${T('Received')}</span><span>${money(b.rec)}</span></div><div class="gt"><span>${T('Balance')}</span><span>${money(b.bal)}</span></div></div>
      <div class="btns">${F('udhaar') ? `<button class="btn gold" data-act="recvCust" data-id="${id}">💵 ${T('Receive udhaar')}</button>` : ''}<button class="btn ghost" data-act="editCust" data-id="${id}">✏️ ${T('Edit')}</button>${c.phone && b.bal > 0 ? `<a class="btn wa" href="${remindUrl(c)}" target="_blank" rel="noopener">📲 ${T('Remind')}</a>` : ''}</div></div>
      <div class="card">${ev.map(e => e.h).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  expenses() {
    const es = list('expense').filter(e => String(e.date).startsWith(EMON) && inBr(e)).sort((a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at));
    const tot = es.reduce((a, e) => a + num(e.amount), 0);
    return `${brSelect(true)}<div class="card"><div class="two"><div class="fld"><label for="eMon">${T('This month')}</label><input id="eMon" type="month" value="${EMON}"></div><div class="fld"><label>${T('Total')} (${es.length})</label><input disabled value="${money(tot)}"></div></div></div>
    <div class="card">${es.map(e => `<div class="row"><div class="l"><b>💸 ${esc(e.cat)}</b><small>${niceDay(e.date)} · ${esc(e.method || 'Cash')}${e.note ? ' · ' + esc(e.note) : ''}${e.by ? ' · ' + esc(e.by) : ''}</small></div><div class="r"><b class="rd">${money(e.amount)}</b>${isOwner() ? `<button class="btn sm red" data-act="delExp" data-id="${e.id}">✕</button>` : ''}</div></div>`).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>
    ${can('exp') ? `<button class="fab" data-act="newExp">＋ ${T('Expense')}</button>` : ''}`;
  },
  drawer() {
    const d = DDAY, br = curBr(), cash = drawerCalc(d, br), cl = db.close[d + '_' + br];
    const past = list('close').filter(c => !F('branch') || brOf(c) === br).sort((a, b) => String(b.date).localeCompare(a.date)).slice(0, 15);
    return `${brSelect(false)}<div class="card"><div class="fld"><label for="dDay">${T('Date')}</label><input id="dDay" type="date" value="${d}"></div>
      ${fld('dOpen', 'Opening cash', cl ? cl.opening : cash.opening, 'number')}
      <div class="tot" id="dTot"></div>
      ${fld('dCount', 'Cash counted', cl ? cl.counted : '', 'number')}<div class="tot" id="dDiff"></div>${fld('dNote', 'Note', cl ? cl.note : '')}
      <div class="btns"><button class="btn full" data-act="closeDay">✅ ${T('Close day')}</button></div>${cl ? `<p class="hint" style="margin-top:8px">✔ ${T('Day closed')} · ${esc(cl.by || '')} ${niceTime(cl.at)}</p>` : ''}</div>
      ${past.length ? `<div class="h2">${T('Past closings')}</div><div class="card">${past.map(c => `<div class="row"><div class="l"><b>${niceDay(c.date)}</b><small>${T('Cash should be')} ${money(c.expected)} · ${esc(c.by || '')}</small></div><div class="r"><b>${money(c.counted)}</b><small class="${num(c.diff) < 0 ? 'rd' : 'g'}">${num(c.diff) > 0 ? '+' : ''}${money(c.diff)}</small></div></div>`).join('')}</div>` : ''}`;
  },
  sales() {
    const q = SQ.trim().toLowerCase(), qn = q.replace(/[,\s]/g, '');
    let ss = list('sale').filter(s => s.status !== 'void' && inBr(s) && (q || (s.date >= SFROM && s.date <= STO)) && (!SMETH || (SMETH === 'Return' ? s.type === 'return' : s.pay && s.pay.method === SMETH && s.type !== 'return')));
    if (q) ss = ss.filter(s => String(s.no) === q || (/^\d+$/.test(qn) && Math.round(Math.abs(num(s.total))) === +qn) || [s.name, s.phone].some(x => String(x || '').toLowerCase().includes(q)) || (s.lines || []).some(l => String(l.serial || '').toLowerCase().includes(q) || String(l.name || '').toLowerCase().includes(q)));
    ss = ss.sort((a, b) => num(b.created) - num(a.created));
    const tot = ss.reduce((a, s) => a + num(s.total), 0);
    return `${brSelect(true)}<div class="card"><div class="two"><div class="fld"><label for="sFrom">${T('From')}</label><input id="sFrom" type="date" value="${SFROM}"></div><div class="fld"><label for="sTo">${T('To')}</label><input id="sTo" type="date" value="${STO}"></div></div>
      <div class="two">${sel('sMeth', 'Payment method', [['', T('All')]].concat(PAYS_ALL.map(m => [m, T(m)]), [['Return', T('Return')]]), SMETH)}<div class="fld"><label>${T('Total')} (${ss.length})</label><input disabled value="${money(tot)}"></div></div>
      <input class="search" id="sSearch" placeholder="🔍 ${esc(T('Search: bill no, customer, phone, item, serial, amount'))}" value="${esc(SQ)}" autocomplete="off" style="margin:4px 0 6px">
      ${isOwner() ? `<button class="btn sm ghost" data-go="deleted">🗑️ ${T('Deleted Bills')}</button>` : ''}</div>
    <div class="card">${ss.slice(0, 300).map(saleRow).join('') || `<div class="empty">${T('No sales on this day')}</div>`}</div>`;
  },
  deleted() {
    const ss = list('sale').filter(s => s.status === 'void').sort((a, b) => num(b.voidAt) - num(a.voidAt));
    return `<div class="card">${ss.map(s => saleRow(s).replace('</small></div><div class="r">', `</small><small class="rd">🗑️ ${esc(s.voidBy || '')} · ${esc(s.voidReason || '')}</small></div><div class="r">`)).join('') || `<div class="empty">${T('Nothing here')}</div>`}</div>`;
  },
  reports() {
    const inR = o => o.date >= RFROM && o.date <= RTO && inBr(o);
    const ss = list('sale').filter(s => s.status !== 'void' && inR(s));
    const sale = ss.reduce((a, s) => a + num(s.total), 0), cost = ss.reduce((a, s) => a + saleCost(s), 0), disc = ss.reduce((a, s) => a + num(s.discAmt), 0);
    const exps = list('expense').filter(inR), exT = exps.reduce((a, e) => a + num(e.amount), 0), byCat = {}; exps.forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + num(e.amount));
    const byPay = {}, byStaff = {}; ss.forEach(s => { const m = s.pay ? s.pay.method : 'Cash'; byPay[m] = (byPay[m] || 0) + num(s.total); const u = s.by || '-'; byStaff[u] = (byStaff[u] || 0) + num(s.total); });
    const top = {}; ss.forEach(s => s.lines.forEach(l => { top[l.itemId] = (top[l.itemId] || 0) + num(l.qty) * num(l.rate); }));
    const topA = Object.entries(top).filter(([id]) => db.item[id]).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const purT = list('purchase').filter(inR).reduce((a, p) => a + num(p.total), 0);
    let sv = 0, rv = 0; items().forEach(it => { const q = qtyOf(it.id); if (q > 0) { sv += q * num(it.cost); rv += q * num(it.price); } });
    const gp = sale - cost, ret = ss.filter(s => s.type === 'return'), retT = -ret.reduce((a, s) => a + num(s.total), 0), P = can('profit');
    const days = {}; ss.forEach(s => days[s.date] = (days[s.date] || 0) + num(s.total)); const dk = Object.keys(days).sort(), dmax = Math.max(1, ...dk.map(d => days[d]));
    const cat = {}; ss.forEach(s => s.lines.forEach(l => { const c = (db.item[l.itemId] || {}).cat || '-'; cat[c] = (cat[c] || 0) + num(l.qty) * num(l.rate); }));
    const ip = {}; ss.forEach(s => s.lines.forEach(l => { ip[l.itemId] = (ip[l.itemId] || 0) + num(l.qty) * (num(l.rate) - num(l.cost)); }));
    const ipA = Object.entries(ip).filter(([id]) => db.item[id]).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const d30 = dayKey(new Date(new Date(RTO + 'T00:00:00') - 30 * 864e5)), sold = {}; list('sale').forEach(s => { if (s.status !== 'void' && s.date > d30 && s.date <= RTO) s.lines.forEach(l => sold[l.itemId] = 1); });
    const dead = items().filter(it => !sold[it.id] && qtyOf(it.id) > 0).map(it => [it, qtyOf(it.id)]).sort((a, b) => b[1] * num(b[0].cost) - a[1] * num(a[0].cost));
    REP = { ss, dead };
    return `${brSelect(true)}<div class="card"><div class="two"><div class="fld"><label for="rFrom">${T('From')}</label><input id="rFrom" type="date" value="${RFROM}"></div><div class="fld"><label for="rTo">${T('To')}</label><input id="rTo" type="date" value="${RTO}"></div></div></div>
    <div class="tiles"><div class="tile"><span>${T('Sale')}</span><b>${money(sale)}</b></div>${P ? `<div class="tile"><span>${T('Gross profit')}</span><b class="${gp < 0 ? 'rd' : 'g'}">${money(gp)}</b></div>` : ''}
    ${retT ? `<div class="tile"><span>↩️ ${T('Returns')} (${ret.length})</span><b class="rd">${money(retT)}</b></div>` : ''}
    ${F('expenses') && P ? `<div class="tile"><span>${T('Expenses')}</span><b class="rd">${money(exT)}</b></div><div class="tile"><span>${T('Net profit')}</span><b class="${gp - exT < 0 ? 'rd' : 'g'}">${money(gp - exT)}</b></div>` : ''}
    <div class="tile"><span>${T('Bills count')}</span><b>${ss.length}</b></div><div class="tile"><span>${T('Discount')}</span><b>${money(disc)}</b></div>
    ${P ? `<div class="tile"><span>${T('Cost')}</span><b>${money(cost)}</b></div><div class="tile"><span>${T('Purchases total')}</span><b>${money(purT)}</b></div>` : ''}</div>
    <div class="btns" style="margin:-4px 0 8px"><button class="btn sm ghost" data-act="xlSales">📤 ${T('Sales to Excel')}</button></div>
    ${dk.length > 1 && dk.length <= 62 ? `<div class="h2">${T('Daily sale')}</div><div class="card bars">${dk.map(d => `<div class="bar"><span>${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}</span><i style="width:${Math.max(2, Math.round(days[d] / dmax * 100))}%"></i><b>${money(days[d])}</b></div>`).join('')}</div>` : ''}
    ${Object.keys(cat).length > 1 ? `<div class="h2">${T('Sale by category')}</div>${Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="lrow"><span>${esc(c)}</span><b>${money(v)}</b></div>`).join('')}` : ''}
    ${P && ipA.length ? `<div class="h2">${T('Most profit items')}</div><div class="card">${ipA.map(([id, v], i) => `<div class="row"><div class="l"><b>${i + 1}. ${esc(db.item[id].name)}</b></div><div class="r"><b class="g">${money(v)}</b></div></div>`).join('')}</div>` : ''}
    ${dead.length ? `<div class="h2">${T('Not selling (30 days)')} (${dead.length}) <button class="btn sm ghost" data-act="xlDead">📤 Excel</button></div><div class="card">${dead.slice(0, 15).map(([it, q]) => `<div class="row click" data-item="${it.id}"><div class="l"><b>${esc(it.name)}</b><small>${esc(it.cat || '')}</small></div><div class="r"><b>${esc(fmtQ(q, it))}</b>${P ? `<small>${money(q * num(it.cost))}</small>` : ''}</div></div>`).join('')}</div>` : ''}
    ${Object.keys(byPay).length ? `<div class="h2">${T('By payment')}</div>${PAYS_ALL.filter(m => byPay[m]).map(m => `<div class="lrow"><span>${esc(T(m))}</span><b>${money(byPay[m])}</b></div>`).join('')}` : ''}
    ${Object.keys(byStaff).length > 1 ? `<div class="h2">${T('By staff')}</div>${Object.entries(byStaff).sort((a, b) => b[1] - a[1]).map(([u, v]) => `<div class="lrow"><span>👤 ${esc(u)}</span><b>${money(v)}</b></div>`).join('')}` : ''}
    ${topA.length ? `<div class="h2">${T('Top selling')}</div><div class="card">${topA.map(([id, v], i) => `<div class="row"><div class="l"><b>${i + 1}. ${esc(db.item[id].name)}</b></div><div class="r"><b>${money(v)}</b></div></div>`).join('')}</div>` : ''}
    ${Object.keys(byCat).length ? `<div class="h2">${T('Expenses')}</div>${Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="lrow"><span>💸 ${esc(c)}</span><b class="rd">${money(v)}</b></div>`).join('')}` : ''}
    <div class="h2">${T('Stock')}</div>${P ? `<div class="lrow"><span>${T('Stock value (cost)')}</span><b>${money(sv)}</b></div>` : ''}<div class="lrow"><span>${T('Stock value (sale)')}</span><b>${money(rv)}</b></div>`;
  },
  settings() {
    const s = S(), t = TYPES[s.shopType] || TYPES.other;
    return `<div class="card">${fld('stName', 'Shop name', s.name)}${fld('stPhone', 'Phone', s.phone)}${fld('stAddr', 'Address', s.address)}${fld('stFoot', 'Bill footer', s.footer)}
      <div class="two">${sel('stPaper', 'Printer paper', [['80', '80 mm'], ['58', '58 mm']], s.paper)}${F('expiry') ? fld('stExp', 'Expiry alert (days before)', s.expDays, 'number') : '<div></div>'}</div>
      <div class="btns"><button class="btn full" data-act="saveSet">✅ ${T('Save')}</button></div></div>
    <div class="card"><h2>${T('Shop type')}</h2><div class="lrow" style="box-shadow:none;padding:4px 0"><span>${t[0]} ${esc(t[1])}</span><button class="btn sm ghost" data-go="setup">${T('Edit')}</button></div></div>
    <div class="card"><h2>${T('Features')}</h2>${FEATS.filter(([k]) => !HIDE['hide_' + k]).map(([k, n]) => `<label class="sw"><span>${esc(n)}</span><input type="checkbox" data-feat="${k}" ${(s.feat || {})[k] ? 'checked' : ''}></label>`).join('')}</div>
    ${F('loyalty') ? `<div class="card"><h2>⭐ ${T('Loyalty points')}</h2><div class="two">${fld('stLpR', 'Points per Rs 100', S().lpRate ?? 1, 'number')}${fld('stLpV', 'Rs value of 1 point', S().lpVal ?? 1, 'number')}</div><div class="btns"><button class="btn sm" data-act="saveLp">✅ ${T('Save')}</button></div></div>` : ''}
    <div class="card"><h2>👥 ${T('Staff permissions')}</h2><p class="hint">${T('What staff (salesman) can do. Owner can do everything.')}</p>${PERMS.map(([k, n]) => `<label class="sw"><span>${esc(T(n))}</span><input type="checkbox" data-perm="${k}" ${(s.perm || {})[k] ? 'checked' : ''}></label>`).join('')}</div>
    <div class="card"><h2>💾 ${T('Backup')}</h2><p class="hint">${T('Data is saved online by itself. Keep an extra copy on your phone too.')}</p><div class="btns"><button class="btn ghost" data-act="backup">⬇️ ${T('Download backup')}</button><label class="btn ghost">⬆️ ${T('Restore backup')}<input type="file" id="stRestore" accept=".json,application/json" style="display:none"></label></div><div class="btns"><button class="btn sm ghost" data-act="xlAll">📤 ${T('All data to Excel')}</button></div></div>
    ${F('branch') ? `<div class="card"><h2>${T('Branches')}</h2>${branches().map((b, i) => `<div class="fld"><input data-brn="${i}" value="${esc(b.name)}"></div>`).join('')}<div class="btns"><button class="btn sm ghost" data-act="addBr">＋ ${T('Branch')}</button><button class="btn sm" data-act="saveBr">✅ ${T('Save')}</button></div></div>` : ''}`;
  }
};
function drawerCalc(d, br) {
  const okB = o => !F('branch') || brOf(o) === br;
  const prev = list('close').filter(c => c.date < d && okB(c)).sort((a, b) => String(b.date).localeCompare(a.date))[0];
  const opening = prev ? num(prev.counted) : 0;
  let cs = 0; list('sale').filter(s => s.status !== 'void' && s.date === d && okB(s)).forEach(s => { if (!s.pay) return; if (s.pay.method === 'Cash') cs += num(s.total); else if (s.pay.method === 'Udhaar') cs += num(s.pay.paid); });
  const ur = list('payment').filter(p => p.party === 'cust' && p.date === d && p.method === 'Cash' && okB(p)).reduce((a, p) => a + num(p.amount), 0);
  const ex = list('expense').filter(e => e.date === d && (e.method || 'Cash') === 'Cash' && okB(e)).reduce((a, e) => a + num(e.amount), 0);
  const sp = list('payment').filter(p => p.party === 'sup' && p.date === d && p.method === 'Cash' && okB(p)).reduce((a, p) => a + num(p.amount), 0)
    + recvPur().filter(p => p.date === d && p.method === 'Cash' && okB(p)).reduce((a, p) => a + num(p.paid), 0);
  return { opening, cs, ur, ex, sp };
}

/* ---------- Page wiring ---------- */
const keepFocus = (id, set) => { const q = $(id); q.oninput = () => { set(q.value); const c = q.selectionStart; render(); const n = $(id); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } }; };
const WIRE = {
  sale() {
    const q = $('sq'), res = $('sres');
    const show = () => {
      const ms = findItems(q.value);
      res.innerHTML = q.value.trim() ? `<div class="sres">${ms.map(x => itemRow(x.it, '', x.vid)).join('') || `<div class="empty">${T('Nothing here')}${isOwner() ? `<br><button class="btn sm" data-act="newItem" style="margin-top:8px">＋ ${T('New item')}</button>` : ''}</div>`}</div>` : '';
    };
    q.oninput = show;
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); scanned(q.value); } };
    document.querySelectorAll('[data-qi]').forEach(inp => inp.onchange = () => { const l = CART[+inp.dataset.qi]; l.qty = Math.max(0, r3(inp.value)); if (!l.qty) CART.splice(+inp.dataset.qi, 1); saveCart(); render(); });
    document.querySelectorAll('[data-ri]').forEach(inp => inp.onchange = () => { CART[+inp.dataset.ri].rate = Math.max(0, num(inp.value)); saveCart(); render(); });
    document.querySelectorAll('[data-rs]').forEach(inp => inp.onchange = () => { const l = CART[+inp.dataset.rs]; if (num(inp.value) > 0 && num(l.rate) > 0) { l.qty = r3(num(inp.value) / num(l.rate)); saveCart(); render(); } });
    document.querySelectorAll('[data-si]').forEach(inp => inp.oninput = () => { CART[+inp.dataset.si].serial = inp.value.trim(); saveCart(); });
    document.querySelectorAll('#wgrp button').forEach(b => b.onclick = () => { CARTW = b.dataset.w === '1'; CART.forEach(l => { const it = db.item[l.itemId]; if (it) l.rate = rateOf(it, CARTW); }); saveCart(); render(); });
    if (!CART.length) setTimeout(() => q.focus(), 50);
  },
  items() {
    keepFocus('mq', v => QRY = v);
    document.querySelectorAll('[data-mtab] button').forEach(b => b.onclick = () => { MTAB = b.dataset.v; render(); });
    document.querySelectorAll('[data-cat] button').forEach(b => b.onclick = () => { CAT = b.dataset.v; render(); });
  },
  alerts() { document.querySelectorAll('[data-atab] button').forEach(b => b.onclick = () => { ATAB = b.dataset.v; render(); }); },
  customers() { keepFocus('cq', v => QRY = v); },
  sales() { $('sFrom').onchange = () => { SFROM = $('sFrom').value || dayKey(); render(); }; $('sTo').onchange = () => { STO = $('sTo').value || dayKey(); render(); }; $('sMeth').onchange = () => { SMETH = $('sMeth').value; render(); }; keepFocus('sSearch', v => SQ = v); },
  purchases() { document.querySelectorAll('[data-ptab] button').forEach(b => b.onclick = () => { PTAB = b.dataset.v; render(); }); },
  expenses() { $('eMon').onchange = () => { EMON = $('eMon').value || monKey(); render(); }; },
  reports() { $('rFrom').onchange = () => { RFROM = $('rFrom').value || RFROM; render(); }; $('rTo').onchange = () => { RTO = $('rTo').value || RTO; render(); }; },
  drawer() {
    $('dDay').onchange = () => { DDAY = $('dDay').value || dayKey(); render(); };
    const upd = () => {
      const c = drawerCalc(DDAY, curBr()), op = num(gv('dOpen')), exp = op + c.cs + c.ur - c.ex - c.sp, cnt = gv('dCount');
      $('dTot').innerHTML = `<div><span>${T('Cash sales')}</span><span>+${money(c.cs)}</span></div>${F('udhaar') ? `<div><span>${T('Udhaar received (cash)')}</span><span>+${money(c.ur)}</span></div>` : ''}${F('expenses') ? `<div><span>${T('Cash expenses')}</span><span>-${money(c.ex)}</span></div>` : ''}<div><span>${T('Paid to suppliers (cash)')}</span><span>-${money(c.sp)}</span></div><div class="gt"><span>${T('Cash should be')}</span><span>${money(exp)}</span></div>`;
      $('dDiff').innerHTML = cnt !== '' ? `<div><span>${T('Difference')}</span><b class="${num(cnt) - exp < 0 ? 'rd' : 'g'}">${num(cnt) - exp > 0 ? '+' : ''}${money(num(cnt) - exp)}</b></div>` : '';
      return exp;
    };
    $('dOpen').oninput = upd; $('dCount').oninput = upd; upd(); WIRE._drawerExp = upd;
  },
  purchase() {
    const keep = () => { PUR.supId = gv('pSup'); PUR.inv = gv('pInv'); PUR.date = gv('pDate') || dayKey(); PUR.disc = num(gv('pDisc')); PUR.paid = num(gv('pPaid')); PUR.method = segVal('pMeth') || 'Cash'; lsS(LS + 'pur_' + HUB.bid, PUR); purTot(); };
    ['pSup', 'pInv', 'pDate', 'pDisc', 'pPaid'].forEach(id => { $(id).oninput = keep; $(id).onchange = keep; });
    wireSeg($('main'), keep);
    document.querySelectorAll('[data-pl]').forEach(inp => inp.oninput = () => {
      const l = PUR.lines[+inp.dataset.pl], f = inp.dataset.f; l[f] = ['qty', 'cost', 'price'].includes(f) ? num(inp.value) : inp.value.trim();
      const t = document.querySelector(`[data-lt="${inp.dataset.pl}"]`); if (t) t.value = money(num(l.qty) * num(l.cost)); keep();
    });
    purTot();
  },
  settings() {
    document.querySelectorAll('input[data-perm]').forEach(cb => cb.onchange = () => { S().perm = Object.assign({}, S().perm, { [cb.dataset.perm]: cb.checked }); putSetting(); });
    const rs = $('stRestore'); if (rs) rs.onchange = e => restoreBackup(e.target.files[0]);
    document.querySelectorAll('[data-feat]').forEach(cb => cb.onchange = () => { S().feat = Object.assign({}, S().feat, { [cb.dataset.feat]: cb.checked }); putSetting(); render(); });
  }
};
function purTot() {
  const el = $('pTot'); if (!el || !PUR) return; const sub = PUR.lines.reduce((a, l) => a + num(l.qty) * num(l.cost), 0), tot = sub - num(PUR.disc);
  el.innerHTML = `<div><span>${T('Subtotal')}</span><span>${money(sub)}</span></div><div class="gt"><span>${T('Total')}</span><span>${money(tot)}</span></div><div><span>${T('Balance')}</span><span>${money(tot - num(PUR.paid))}</span></div>`;
}

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  if (e.target.closest('[data-stop]')) { e.stopPropagation(); return; }
  const t = e.target.closest('[data-act],[data-go],[data-item],[data-sale],[data-cust],[data-sup],[data-pur],[data-alert],[data-q]'); if (!t) return;
  const d = t.dataset;
  if (d.q !== undefined) { const l = CART[+d.q]; l.qty = Math.max(0, r3(num(l.qty) + num(d.d))); if (!l.qty) CART.splice(+d.q, 1); saveCart(); render(); return; }
  if (d.go) return go(d.go);
  if (d.alert) { ATAB = d.alert; return go('alerts'); }
  if (d.act) return ACT[d.act] && ACT[d.act](d.id, t);
  if (d.item) { if (PAGE === 'sale') { addToCart(d.item, d.vid); return; } return go('item', d.item); }
  if (d.sale) return showBill(db.sale[d.sale]);
  if (d.cust) return go('customer', d.cust);
  if (d.sup) return go('supplier', d.sup);
  if (d.pur) return go('purchaseView', d.pur);
});
function scanned(code) {
  const ms = findItems(code);
  const c = QshScan.clean(code);
  if (ms.length === 1 || (ms.length && c && (QshScan.clean(ms[0].it.barcode) === c || ms[0].vid))) { addToCart(ms[0].it.id, ms[0].vid); return ms[0].it.name; }
  if (!ms.length) { toast('Nothing here'); return '❌ ' + code; }
}
function pickVariant(it, cb) {
  openSheet('Choose size / colour', `<p class="hint">${esc(it.name)}</p><div class="vchips">${vars(it).map(v => { const q = qtyOf(it.id, v.v); return `<button data-pv="${esc(v.v)}" class="${q <= 0 ? 'out' : ''}">${esc(v.n)}<small>${esc(fmtQ(q, it))}</small></button>`; }).join('')}</div>`);
  $('shBody').querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { closeSheet(); cb(b.dataset.pv); });
}
function addToCart(itemId, vid) {
  const it = db.item[itemId]; if (!it) return;
  if (vars(it).length && !vid) return pickVariant(it, v => addToCart(itemId, v));
  if (qtyOf(itemId, vid || undefined) <= 0) toast('Out of stock');
  const ser = F('serial') && it.serial;
  const ex = !ser && CART.find(l => l.itemId === itemId && (l.vid || '') === (vid || ''));
  if (ex) ex.qty = r3(num(ex.qty) + 1);
  else CART.push({ id: uid(), itemId, vid: vid || '', vn: vid ? vName(it, vid) : '', name: it.name, qty: 1, rate: rateOf(it, CARTW), unit: it.unit || 'pcs', ...(ser ? { serial: '', wty: num(it.wty) } : {}) });
  saveCart(); QRY = ''; if (PAGE !== 'sale') { PAGE = 'sale'; } render(); const q = $('sq'); if (q) q.focus();
}
const ACT = {
  autoPO() { const A = alertLists(), its = (ATAB === 'out' ? A.out : A.low); PUR = { id: uid(), supId: '', inv: '', date: dayKey(), disc: 0, paid: 0, method: 'Cash', lines: its.map(it => ({ itemId: it.id, vid: '', qty: Math.max(1, Math.ceil(num(it.min) * 2 - Math.max(0, qtyOf(it.id)))), cost: num(it.cost), price: num(it.price), exp: '' })) }; lsS(LS + 'pur_' + HUB.bid, PUR); go('purchase'); },
  purOrder() { savePurchase(true); },
  poRecv(id) { const p = db.purchase[id]; if (!p) return; PUR = JSON.parse(JSON.stringify(p)); PUR.date = dayKey(); lsS(LS + 'pur_' + HUB.bid, PUR); go('purchase'); },
  poWa(id) { const p = db.purchase[id], su = db.supplier[p.supId] || {}; QshWa(su.phone, `*${S().name || ''}*\n${LX('Purchase order', 'Maal ka order')} #${p.no} · ${niceDay(p.date)}\n\n` + (p.lines || []).map((l, i) => `${i + 1}. ${l.name || (db.item[l.itemId] || {}).name}${l.vid ? ' (' + vName(db.item[l.itemId], l.vid) + ')' : ''}: ${r3(l.qty)} ${(db.item[l.itemId] || {}).unit || ''}`).join('\n'), LG()); },
  labels(id) { labelForm(id); },
  saveLp() { S().lpRate = Math.max(0, num(gv('stLpR'))); S().lpVal = Math.max(0.01, num(gv('stLpV')) || 1); putSetting(); toast('Saved'); },
  backup() { const d = { app: 'sales-stock', at: new Date().toISOString(), shop: S().name, setting: db.setting }; KINDS.forEach(k => d[k] = db[k]); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' })); a.download = 'sales-stock-backup-' + dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Saved'); },
  xlIn() { xlImport(); },
  xlItems() { xlSave('stock-list', [itemSheet()]); },
  xlDead() { xlSave('not-selling', [{ name: 'Not selling', rows: [['Item', 'Category', 'Stock', 'Unit', 'Cost value']].concat(((REP || {}).dead || []).map(([it, q]) => [it.name, it.cat || '', q, it.unit || '', can('profit') ? Math.round(q * num(it.cost)) : ''])) }]); },
  xlSales() { xlSave('sales-' + RFROM + '-' + RTO, [saleSheet((REP || {}).ss || [])]); },
  xlAll() { xlSave('sales-stock-data-' + dayKey(), [itemSheet(), saleSheet(list('sale').filter(s => s.status !== 'void')), { name: 'Customers', rows: [['Name', 'Phone', 'Address', 'Udhaar balance']].concat(list('customer').map(c => [c.name || '', c.phone || '', c.address || '', Math.round(custBal(c.id).bal)])) }, { name: 'Suppliers', rows: [['Name', 'Company', 'Phone', 'Balance']].concat(list('supplier').map(x => [x.name, x.company || '', x.phone || '', Math.round(supBal(x.id).bal)])) }, { name: 'Expenses', rows: [['Date', 'Category', 'Amount', 'Method', 'Note']].concat(list('expense').map(e => [e.date, e.cat, num(e.amount), e.method || '', e.note || ''])) }]); },
  setType(k) {
    const t = TYPES[k]; if (!t) return; const s = S(), first = !s.shopType; s.shopType = k;
    if (first) { s.feat = { udhaar: true, expenses: true }; t[2].forEach(f => s.feat[f] = true); }
    putSetting(); toast('Saved'); go(first ? 'home' : 'settings');
  },
  scan() { QshScan.open({ lang: LG(), many: true, on: code => scanned(code) }); },
  clearCart() { if (!confirm(T('Are you sure?'))) return; CART = []; saveCart(); render(); },
  checkout() { checkout(); },
  newItem() { itemForm(null); }, editItem(id) { itemForm(db.item[id]); },
  addStock(id) { stockForm(id); }, adjust(id) { adjustForm(id); }, transfer(id) { transferForm(id); },
  sellItem(id) { PAGE = 'sale'; addToCart(id); },
  newSup() { supForm(null); }, editSup(id) { supForm(db.supplier[id]); },
  newCust() { custForm(null); }, editCust(id) { custForm(db.customer[id]); },
  paySup(id) { payForm('sup', id); }, recvCust(id) { payForm('cust', id); },
  remindAll() {
    const due = list('customer').map(c => Object.assign({ b: custBal(c.id).bal }, c)).filter(c => c.b > 0 && c.phone).sort((a, b) => b.b - a.b);
    openSheet('Remind all', `<p class="hint">WhatsApp</p>${due.map(c => `<div class="row"><div class="l"><b>${esc(c.name || c.phone)}</b><small>${esc(c.phone)}</small></div><div class="r"><b class="rd">${money(c.b)}</b><a class="btn sm wa" href="${remindUrl(c)}" target="_blank" rel="noopener">📲 ${T('Remind')}</a></div></div>`).join('')}`);
  },
  newExp() { expForm(); },
  delExp(id) { if (!confirm(T('Are you sure?'))) return; del('expense', id); toast('Deleted'); render(); },
  closeDay() {
    const cnt = gv('dCount'); if (cnt === '') return toast('Fill required fields');
    const br = curBr(), exp = WIRE._drawerExp(), c = num(cnt);
    put('close', { id: DDAY + '_' + br, date: DDAY, br, opening: num(gv('dOpen')), expected: Math.round(exp), counted: c, diff: Math.round(c - exp), note: gv('dNote'), by: HUB.user });
    toast('Day closed'); render();
  },
  purAdd() { pickItem((id, vid) => { const it = db.item[id]; PUR.lines.push({ itemId: id, vid: vid || '', qty: 1, cost: num(it.cost), price: num(it.price), exp: '' }); lsS(LS + 'pur_' + HUB.bid, PUR); render(); }); },
  purDel(_, t) { PUR.lines.splice(+t.dataset.i, 1); lsS(LS + 'pur_' + HUB.bid, PUR); render(); },
  purClear() { if (!confirm(T('Are you sure?'))) return; PUR = null; localStorage.removeItem(LS + 'pur_' + HUB.bid); render(); },
  purSave() { savePurchase(); },
  purRemove(id) { if (!db.purchase[id] || !confirm(T('Are you sure?'))) return; del('purchase', id); toast('Deleted'); go('purchases'); },
  saveSet() {
    const s = S(); s.name = gv('stName'); s.phone = gv('stPhone'); s.address = gv('stAddr'); s.footer = gv('stFoot'); s.paper = gv('stPaper') || '80'; if ($('stExp')) s.expDays = Math.max(1, num(gv('stExp')) || 30);
    putSetting(); toast('Saved'); render();
  },
  addBr() { const s = S(); s.branches = branches().concat([{ id: 'b' + uid(), name: 'Branch ' + (branches().length + 1) }]); putSetting(); render(); },
  saveBr() { const s = S(), bs = branches().map(b => Object.assign({}, b)); document.querySelectorAll('[data-brn]').forEach(i => { const v = i.value.trim(); if (v) bs[+i.dataset.brn].name = v; }); s.branches = bs; putSetting(); toast('Saved'); render(); }
};

/* ---------- Forms ---------- */
function itemForm(it) {
  const isNew = !it; it = it || { unit: 'pcs', min: 5 };
  const cats = [...new Set(items().map(x => x.cat).filter(Boolean).concat(S().cats || [], (TYPES[S().shopType] || TYPES.other)[3]))];
  openSheet(isNew ? 'New item' : 'Edit', `${fld('fName', 'Name', it.name)}
    <div class="two"><div class="fld"><label for="fCat">${T('Category')}</label><input id="fCat" list="fCats" value="${esc(it.cat || '')}"><datalist id="fCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>${sel('fUnit', 'Unit', UNITS.map(u => [u, u]), it.unit || 'pcs')}</div>
    <div class="two">${fld('fPrice', 'Sale price', it.price, 'number')}${fld('fCost', 'Cost price', it.cost, 'number')}</div>
    ${F('wholesale') ? fld('fW', 'Wholesale price', it.wprice, 'number') : ''}
    <div class="two">${fld('fMin', 'Low stock alert', it.min ?? 5, 'number')}${fld('fBar', 'Barcode', it.barcode)}</div>
    ${F('expiry') ? fld('fExp', 'Expiry date', it.exp, 'date') : ''}
    ${F('store') ? `<label class="sw"><span>🛍️ ${T('Show in online store')}</span><input type="checkbox" id="fWeb" ${it.web === 'no' ? '' : 'checked'}></label>` : ''}
    ${F('serial') ? `<label class="sw"><span>${T('Track serial / IMEI')}</span><input type="checkbox" id="fSer" ${it.serial ? 'checked' : ''}></label>${fld('fWty', 'Warranty (months)', it.wty || '', 'number')}` : ''}
    ${F('size') ? fld('fVar', 'Sizes / colours', (it.variants || []).map(v => v.n).join(', '), 'text', 'S, M, L, XL  /  Red 38, Red 40') : ''}
    <div class="fld"><label>${T('Photo')}</label><div class="phbox"><div class="ic" id="fPhV">${itemEmoji(it)}</div><label class="btn sm ghost">📷 ${T('Choose photo')}<input type="file" id="fPh" accept="image/*" style="display:none"></label>${it.photo ? `<button type="button" class="btn sm red" id="fPhX">✕</button>` : ''}</div></div>
    ${isNew ? fld('fQty', 'Opening stock', '', 'number') : ''}
    <div class="btns"><button class="btn full" id="fSave">✅ ${T('Save')}</button>${!isNew && !stock().by[it.id] ? `<button class="btn red" id="fDel">🗑️</button>` : ''}</div>`);
  let photo = it.photo || '';
  $('fPh').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { photo = await QshPhoto.small(f, { side: 260, max: 12000 }); $('fPhV').innerHTML = `<img src="${photo}" alt="" style="width:100%;height:100%;object-fit:cover">`; } catch (x) { toast('Photo did not open'); } };
  if ($('fPhX')) $('fPhX').onclick = () => { photo = ''; $('fPhV').textContent = itemEmoji({}); };
  $('fSave').onclick = () => {
    const name = gv('fName'), price = num(gv('fPrice')); if (!name || !price) return toast('Fill required fields');
    const o = Object.assign({}, isNew ? {} : it, { name, cat: gv('fCat'), unit: gv('fUnit') || 'pcs', price, cost: num(gv('fCost')), min: num(gv('fMin')), barcode: gv('fBar'), photo });
    if ($('fW')) o.wprice = num(gv('fW')); if ($('fExp')) o.exp = gv('fExp');
    if ($('fWeb')) o.web = $('fWeb').checked ? '' : 'no';
    if ($('fSer')) { o.serial = $('fSer').checked; o.wty = num(gv('fWty')); }
    if ($('fVar')) { const old = it.variants || []; o.variants = gv('fVar').split(',').map(x => x.trim()).filter(Boolean).map(n => { const f = old.find(v => v.n.toLowerCase() === n.toLowerCase()); return f ? Object.assign({}, f, { n }) : { v: uid().slice(-6), n }; }); }
    put('item', o);
    if (isNew && num(gv('fQty')) > 0 && !vars(o).length) put('adjust', { itemId: o.id, vid: '', qty: r3(gv('fQty')), reason: 'Opening stock', date: dayKey(), br: curBr() });
    closeSheet(); toast('Saved');
    if (isNew && vars(o).length && PAGE !== 'sale' && PAGE !== 'purchase') { go('item', o.id); return stockForm(o.id); }
    if (PAGE === 'sale') addToCart(o.id); else if (PAGE === 'purchase') render(); else go('item', o.id);
  };
  const dl = $('fDel'); if (dl) dl.onclick = () => { if (!confirm(T('Are you sure?'))) return; del('item', it.id); closeSheet(); go('items'); };
}
function stockForm(id) {
  const it = db.item[id], vs = vars(it);
  openSheet('Add stock', `<p class="hint">${esc(it.name)}${F('branch') && branches().length > 1 ? ' · 🏬 ' + esc(brName(curBr())) : ''}</p>
    ${vs.length ? vs.map(v => fld('aq_' + v.v, v.n, '', 'number')).join('') : fld('aQty', 'Qty', '', 'number')}
    <div class="two">${fld('aCost', 'Cost price', it.cost, 'number')}${fld('aPrice', 'Sale price', it.price, 'number')}</div>${F('expiry') ? fld('aExp', 'Expiry date', it.exp, 'date') : ''}
    <p class="hint">🚚 ${T('New purchase')} (supplier) → ${T('Purchases')}</p>
    <div class="btns"><button class="btn full" id="aSave">✅ ${T('Save')}</button></div>`);
  $('aSave').onclick = () => {
    const rows = vs.length ? vs.map(v => [v.v, r3(gv('aq_' + v.v))]) : [['', r3(gv('aQty'))]];
    if (!rows.some(r => r[1] > 0)) return toast('Fill required fields');
    rows.forEach(([vid, q]) => { if (q > 0) put('adjust', { itemId: id, vid, qty: q, reason: 'Stock added', date: dayKey(), br: curBr() }); });
    if (num(gv('aCost'))) it.cost = num(gv('aCost')); if (num(gv('aPrice'))) it.price = num(gv('aPrice')); if ($('aExp') && gv('aExp')) it.exp = gv('aExp'); put('item', it);
    closeSheet(); toast('Saved'); render();
  };
}
const vSel = (id, it) => vars(it).length ? sel(id, 'Size / colour', vars(it).map(v => [v.v, v.n + ' (' + fmtQ(qtyOf(it.id, v.v), it) + ')']), '') : '';
function adjustForm(id) {
  const it = db.item[id];
  openSheet('Stock adjust', `<p class="hint">${esc(it.name)} · ${T('Left')}: <b>${esc(fmtQ(qtyOf(id), it))}</b></p>${vSel('jV', it)}
    ${fld('jQ', 'Qty', '', 'number', '-2  /  +5')}${sel('jR', 'Reason', [['Count correction', 'Count correction'], ['Damaged', 'Damaged'], ['Returned to supplier', 'Returned to supplier'], ['Expired', 'Expired'], ['Customer return', 'Customer return'], ['Own use', 'Own use']], 'Count correction')}
    <p class="hint">− = ${T('Stock')} ↓ · + = ${T('Stock')} ↑</p>
    <div class="btns"><button class="btn full" id="jSave">✅ ${T('Save')}</button></div>`);
  $('jSave').onclick = () => {
    const q = r3(gv('jQ')); if (!q) return toast('Fill required fields');
    put('adjust', { itemId: id, vid: gv('jV'), qty: q, reason: gv('jR'), date: dayKey(), br: curBr() }); closeSheet(); toast('Saved'); render();
  };
}
function transferForm(id) {
  const it = db.item[id], from = curBr();
  openSheet('Transfer stock', `<p class="hint">${esc(it.name)} · 🏬 ${esc(brName(from))}: <b>${esc(fmtQ(qtyOf(id, undefined, from), it))}</b></p>${vSel('tV', it)}
    ${sel('tTo', 'To branch', branches().filter(b => b.id !== from).map(b => [b.id, b.name]), '')}${fld('tQ', 'Qty', '', 'number')}
    <div class="btns"><button class="btn full" id="tSave">✅ ${T('Save')}</button></div>`);
  $('tSave').onclick = () => {
    const q = r3(gv('tQ')), to = gv('tTo'), vid = gv('tV'); if (q <= 0 || !to) return toast('Fill required fields');
    const ref = uid();
    put('adjust', { itemId: id, vid, qty: -q, reason: 'Transfer to ' + brName(to), date: dayKey(), br: from, ref });
    put('adjust', { itemId: id, vid, qty: q, reason: 'Transfer from ' + brName(from), date: dayKey(), br: to, ref });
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
    ${fld('yAmt', 'Amount', bal > 0 ? Math.round(bal) : '', 'number')}${seg('yM', PAYS_ALL.filter(p => p !== 'Udhaar').map(p => [p, p]), 'Cash')}${fld('yNote', 'Note', '')}
    <div class="btns"><button class="btn full" id="ySave">✅ ${T('Save')}</button></div>`);
  wireSeg($('shBody'));
  $('ySave').onclick = () => {
    const a = num(gv('yAmt')); if (a <= 0) return toast('Fill required fields');
    put('payment', { party, pid: id, amount: a, method: segVal('yM') || 'Cash', note: gv('yNote'), date: dayKey(), br: curBr() }); closeSheet(); toast('Saved'); render();
  };
}
function expForm() {
  openSheet('Add expense', `<div class="two">${sel('xCat', 'Category', EXP_CATS.map(c => [c, c]), 'Other')}${fld('xAmt', 'Amount', '', 'number')}</div>${fld('xDate', 'Date', dayKey(), 'date')}
    ${seg('xM', PAYS_ALL.filter(p => p !== 'Udhaar').map(p => [p, p]), 'Cash')}${fld('xNote', 'Note', '')}
    <div class="btns"><button class="btn full" id="xSave">✅ ${T('Save')}</button></div>`);
  wireSeg($('shBody'));
  $('xSave').onclick = () => {
    const a = num(gv('xAmt')); if (a <= 0) return toast('Fill required fields');
    put('expense', { cat: gv('xCat'), amount: a, date: gv('xDate') || dayKey(), method: segVal('xM') || 'Cash', note: gv('xNote'), br: curBr() }); closeSheet(); toast('Saved'); render();
  };
}
function pickItem(cb) {
  openSheet('Add item', `<input class="search" id="pkq" placeholder="🔍 ${esc(T('Search item or barcode'))}" autocomplete="off"><div id="pkr"></div><button class="btn sm" id="pkNew">＋ ${T('New item')}</button>`);
  const q = $('pkq'), r = $('pkr');
  const show = () => { const ms = q.value.trim() ? findItems(q.value) : items().slice(0, 40).map(it => ({ it })); r.innerHTML = ms.map(x => `<div class="med" data-pk="${x.it.id}" data-pv="${esc(x.vid || '')}"><div class="ic">${itemEmoji(x.it)}</div><div class="l"><b>${esc(x.it.name)}${x.vid ? ' (' + esc(vName(x.it, x.vid)) + ')' : ''}</b><small>${esc(x.it.cat || '')}</small></div><div class="r"><small>${esc(fmtQ(qtyOf(x.it.id, x.vid), x.it))}</small></div></div>`).join(''); };
  q.oninput = show; show(); setTimeout(() => q.focus(), 50);
  r.onclick = e => { const t = e.target.closest('[data-pk]'); if (!t) return; const it = db.item[t.dataset.pk]; closeSheet(); if (vars(it).length && !t.dataset.pv) pickVariant(it, v => cb(it.id, v)); else cb(it.id, t.dataset.pv); };
  $('pkNew').onclick = () => itemForm(null);
}
function savePurchase(asOrder) {
  if (!PUR.lines.length) return toast('Fill required fields');
  if (!PUR.supId) return toast(T('Supplier') + '?');
  if (asOrder) { const p = PUR; p.lines = p.lines.filter(l => db.item[l.itemId] && num(l.qty) > 0); p.lines.forEach(l => l.name = db.item[l.itemId].name);
    put('purchase', { id: p.id, no: p.no || nextNo('purchase'), supId: p.supId, inv: p.inv, date: p.date, lines: p.lines, disc: num(p.disc), total: Math.round(p.lines.reduce((a, l) => a + num(l.qty) * num(l.cost), 0) - num(p.disc)), paid: 0, method: p.method, br: curBr(), status: 'order' });
    PUR = null; localStorage.removeItem(LS + 'pur_' + HUB.bid); PTAB = 'order'; toast('Saved'); return go('purchases'); }
  const p = PUR, sub = p.lines.reduce((a, l) => a + num(l.qty) * num(l.cost), 0);
  p.lines = p.lines.filter(l => db.item[l.itemId] && num(l.qty) > 0);
  p.lines.forEach(l => { const it = db.item[l.itemId]; l.name = it.name; if (num(l.cost)) it.cost = num(l.cost); if (num(l.price)) it.price = num(l.price); if (l.exp) it.exp = l.exp; put('item', it); });
  put('purchase', { id: p.id, no: p.no || nextNo('purchase'), supId: p.supId, inv: p.inv, date: p.date, lines: p.lines, disc: num(p.disc), total: Math.round(sub - num(p.disc)), paid: num(p.paid), method: p.method, br: curBr() });
  PUR = null; localStorage.removeItem(LS + 'pur_' + HUB.bid); toast('Purchase saved, stock added'); go('purchases');
}

/* ---------- Camera barcode (BarcodeDetector wale phone par) ---------- */
let SCAN = null;
function stopScan() { if (!SCAN) return; clearInterval(SCAN.t); try { SCAN.s.getTracks().forEach(t => t.stop()); } catch (e) { } SCAN = null; }
async function scanCam(cb) {
  openSheet('Scan barcode', `<video class="scan" id="scV" playsinline muted></video>`);
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }), v = $('scV');
    const det = new BarcodeDetector(); SCAN = { s, t: 0 }; v.srcObject = s; await v.play();
    SCAN.t = setInterval(async () => { try { const r = await det.detect(v); if (r && r.length) { const c = r[0].rawValue; closeSheet(); cb(c); } } catch (e) { } }, 300);
  } catch (e) { closeSheet(); toast('Camera did not open'); }
}

/* ---------- Sale return (wapasi): nayi "sale" jis ki lines minus mein; stock wapas, raqam wapas ya udhaar kam ---------- */
function returnedQty(s, i) { let t = 0; list('sale').forEach(r => { if (r.type === 'return' && r.ref === s.id && r.status !== 'void') (r.lines || []).forEach(l => { if (l.li === i) t -= num(l.qty); }); }); return r3(t); }
function returnForm(s) {
  const f = num(s.sub) ? num(s.total) / num(s.sub) : 1, rows = (s.lines || []).map((l, i) => ({ l, i, left: r3(num(l.qty) - returnedQty(s, i)) })).filter(x => x.left > 0);
  if (!rows.length) return toast('Nothing here');
  $('billWrap').classList.remove('show');
  openSheet('Return items', `<p class="hint">Bill #${esc(s.no)} · ${niceDay(s.date)}${s.name ? ' · ' + esc(s.name) : ''}</p>
    ${rows.map(x => `<div class="lrow"><span>${esc(lineName(x.l))}<br><small class="mu">${T('Left')}: ${x.left} × ${money(x.l.rate)}</small></span><input class="rsin" data-rq="${x.i}" data-max="${x.left}" type="number" inputmode="decimal" min="0" max="${x.left}" value="0" style="width:74px"></div>`).join('')}
    ${s.custId && F('udhaar') ? seg('rM', [['Cash', 'Cash'], ['Udhaar', 'Reduce udhaar']], saleDue(s) > 0 ? 'Udhaar' : 'Cash') : ''}${fld('rWhy', 'Reason', '')}
    <div class="tot" id="rTot"></div><div class="btns"><button class="btn full" id="rGo">↩️ ${T('Return')}</button></div>`);
  const calc = () => { let x = 0; document.querySelectorAll('[data-rq]').forEach(i => { const q = Math.min(num(i.dataset.max), Math.max(0, num(i.value))); x += q * num(s.lines[+i.dataset.rq].rate); }); const amt = Math.round(x * f); $('rTot').innerHTML = `<div class="gt"><span>${T('Refund')}</span><span>${money(amt)}</span></div>`; return amt; };
  wireSeg($('shBody')); document.querySelectorAll('[data-rq]').forEach(i => i.oninput = calc); calc();
  $('rGo').onclick = () => {
    const amt = calc(), lines = []; document.querySelectorAll('[data-rq]').forEach(i => { const q = r3(Math.min(num(i.dataset.max), Math.max(0, num(i.value)))); if (q > 0) { const l = s.lines[+i.dataset.rq]; lines.push(Object.assign({}, l, { qty: -q, li: +i.dataset.rq })); } });
    if (!lines.length) return toast('Fill required fields');
    const m = segVal('rM') || 'Cash', sub = r2(lines.reduce((a, l) => a + num(l.qty) * num(l.rate), 0)), d = dayKey();
    const r = put('sale', { type: 'return', ref: s.id, refNo: s.no, no: nextNo('sale'), date: d, created: Date.now(), lines, sub, discAmt: 0, total: -amt, pay: { method: m === 'Udhaar' ? 'Udhaar adjust' : 'Cash', recv: 0, paid: -amt }, custId: s.custId || '', name: s.name || '', phone: s.phone || '', br: brOf(s), status: 'paid', why: gv('rWhy'),
      ...(s.pts && s.custId ? { pts: { earn: -Math.floor(amt / 100 * lpRate()), use: 0 } } : {}) });
    if (m === 'Udhaar' && s.custId) put('payment', { party: 'cust', pid: s.custId, amount: amt, method: 'Return', note: 'Bill #' + s.no, date: d, br: brOf(s) });
    closeSheet(); toast('Saved'); showBill(r);
  };
}

/* ---------- Barcode label (QshScan.svg, ../barcode-scan.js) ---------- */
function labelForm(id) {
  const it = db.item[id]; const vs = vars(it);
  openSheet('Print barcode labels', `<p class="hint">${esc(it.name)}</p>${vs.length ? sel('lbV', 'Size / colour', [['', '-']].concat(vs.map(v => [v.v, v.n])), '') : ''}
    <div class="two">${fld('lbN', 'How many labels', 10, 'number')}${sel('lbS', 'Label size', [['38x25', '38 × 25 mm'], ['50x25', '50 × 25 mm'], ['a4', 'A4 sheet (3 × 8)']], '38x25')}</div>
    <label class="sw"><span>${T('Show price')}</span><input type="checkbox" id="lbP" checked></label>
    ${it.barcode ? '' : `<p class="hint">${T('This item has no barcode. A new one will be made.')}</p>`}
    <div class="btns"><button class="btn full" id="lbGo">🖨️ ${T('Print')}</button></div>`);
  $('lbGo').onclick = () => {
    if (!it.barcode) { it.barcode = '2' + String(Date.now()).slice(-9) + String(Math.floor(Math.random() * 90) + 10); put('item', it); }
    const vid = gv('lbV'), v = vs.find(x => x.v === vid), code = (v && v.bar) || it.barcode, n = Math.min(300, Math.max(1, Math.round(num(gv('lbN'))))), sz = gv('lbS'), P = $('lbP').checked;
    const one = `<div class="lb"><b>${esc(it.name)}${v ? ' ' + esc(v.n) : ''}</b>${QshScan.svg(code, { h: 34 })}<small>${esc(code)}</small>${P ? `<em>${money(it.price)}</em>` : ''}</div>`;
    const css = sz === 'a4' ? '@page{size:A4;margin:8mm}.lbs{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}.lb{height:33mm}' : `@page{size:${sz.replace('x', 'mm ')}mm;margin:0}.lb{width:${sz.split('x')[0]}mm;height:${sz.split('x')[1]}mm;page-break-after:always}`;
    $('printArea').innerHTML = `<style>${css}.lb{box-sizing:border-box;padding:1mm 2mm;text-align:center;font-family:Arial,sans-serif;overflow:hidden;display:flex;flex-direction:column;justify-content:center;color:#000}.lb b{font-size:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lb svg{width:100%;height:12mm}.lb small{font-size:8px}.lb em{font-style:normal;font-weight:800;font-size:11px}</style><div class="lbs">${one.repeat(n)}</div>`;
    closeSheet(); setTimeout(() => { try { window.print(); } catch (e) { } }, 80);
  };
}

/* ---------- Excel (../excel-items.js) aur backup ---------- */
const xlSave = (name, sheets) => QshExcel.save(name, sheets).catch(() => toast('Turn on internet and try again'));
const itemSheet = () => ({ name: 'Stock', rows: [['Name', 'Category', 'Unit', 'Sale price', 'Cost price', 'Wholesale price', 'Stock', 'Low stock alert', 'Barcode'].concat(F('expiry') ? ['Expiry'] : [])].concat(items().map(it => [it.name, it.cat || '', it.unit || 'pcs', num(it.price), can('profit') ? num(it.cost) : '', num(it.wprice) || '', qtyOf(it.id), num(it.min), it.barcode || ''].concat(F('expiry') ? [it.exp || ''] : [])))});
const saleSheet = ss => ({ name: 'Sales', rows: [['Bill no', 'Date', 'Time', 'Customer', 'Phone', 'Items', 'Discount', 'Total', 'Payment', 'Staff', 'Type']].concat(ss.slice().sort((a, b) => num(a.created) - num(b.created)).map(s => [s.no, s.date, niceTime(s.created), s.name || '', s.phone || '', (s.lines || []).map(l => lineName(l) + ' x' + r3(l.qty)).join(', '), num(s.discAmt), num(s.total), s.pay ? s.pay.method : '', s.by || '', s.type === 'return' ? 'Return' : 'Sale'])) });
function xlImport() {
  QshExcel.open({ lang: LG(), name: 'sales-stock-items', fields: [
    { k: 'name', en: 'Name', ro: 'Naam', req: true, names: ['name', 'item', 'item name', 'product', 'product name', 'naam', 'cheez'], ex: ['Surf Excel 1kg', 'Cotton T-Shirt'] },
    { k: 'cat', en: 'Category', ro: 'Category', names: ['category', 'cat', 'group', 'type', 'qisam'], ex: ['Soap & Detergent', 'Gents'] },
    { k: 'unit', en: 'Unit', ro: 'Unit', names: ['unit', 'uom'], ex: ['packet', 'pcs'] },
    { k: 'price', en: 'Sale price', ro: 'Bechne ki qeemat', num: true, req: true, names: ['sale price', 'price', 'rate', 'mrp', 'retail price', 'selling price', 'qeemat'], ex: [650, 1200] },
    { k: 'cost', en: 'Cost price', ro: 'Khareed qeemat', num: true, names: ['cost', 'cost price', 'purchase price', 'buying price', 'khareed'], ex: [590, 750] },
    { k: 'wprice', en: 'Wholesale price', ro: 'Wholesale qeemat', num: true, names: ['wholesale', 'wholesale price', 'trade price'], ex: [620, 950] },
    { k: 'qty', en: 'Stock', ro: 'Stock', num: true, names: ['stock', 'qty', 'quantity', 'opening stock', 'tadaad'], ex: [24, 10] },
    { k: 'min', en: 'Low stock alert', ro: 'Kam stock alert', num: true, names: ['min', 'minimum', 'reorder', 'low stock', 'alert'], ex: [5, 3] },
    { k: 'barcode', en: 'Barcode', ro: 'Barcode', names: ['barcode', 'code', 'sku', 'ean', 'upc'], ex: ['8964000123456', ''] }],
    save(rows) {
      let add = 0, upd = 0;
      rows.forEach(r => {
        const name = String(r.name || '').trim(); if (!name) return; const bc = String(r.barcode || '').trim();
        let it = items().find(x => (bc && QshScan.clean(x.barcode) === QshScan.clean(bc)) || String(x.name).toLowerCase() === name.toLowerCase());
        const isNew = !it; it = Object.assign({}, it || { unit: 'pcs', min: 5 });
        Object.assign(it, { name, cat: r.cat || it.cat || '', unit: UNITS.includes(String(r.unit || '').toLowerCase()) ? String(r.unit).toLowerCase() : it.unit || 'pcs' });
        ['price', 'cost', 'wprice', 'min'].forEach(k => { if (r[k] !== '' && r[k] != null) it[k] = num(r[k]); }); if (bc) it.barcode = bc;
        put('item', it); isNew ? add++ : upd++;
        if (r.qty !== '' && r.qty != null && num(r.qty) !== 0 && isNew) put('adjust', { itemId: it.id, vid: '', qty: r3(r.qty), reason: 'Opening stock', date: dayKey(), br: curBr() });
      });
      setTimeout(render, 50);
      return LX(`Done: ${add} new, ${upd} updated.`, `Ho gaya: ${add} naye, ${upd} badle.`);
    } });
}
function restoreBackup(file) {
  if (!file) return; const rd = new FileReader();
  rd.onload = () => { let d; try { d = JSON.parse(rd.result); } catch (e) { return toast('Wrong file'); } if (!d || d.app !== 'sales-stock') return toast('Wrong file');
    if (!confirm(T('Only missing entries will be added. Nothing will be deleted. Continue?'))) return; let n = 0;
    KINDS.forEach(k => Object.values(d[k] || {}).forEach(o => { if (o && o.id && !db[k][o.id]) { db[k][o.id] = o; db.sync.dirty[k + '|' + o.id] = Date.now(); n++; } }));
    save(); toast(n + ' ✓'); render(); };
  rd.readAsText(file);
}

/* ---------- Checkout + bill ---------- */
function checkout() {
  if (!CART.length) return toast('Cart is empty');
  const miss = CART.find(l => l.serial !== undefined && !l.serial); if (miss) return toast(T('Serial / IMEI') + '? ' + miss.name);
  const sub = cartTotals().sub;
  openSheet('Pay', `<div class="tot"><div class="gt"><span>${T('Subtotal')}</span><span>${money(sub)}</span></div></div>
    ${ORD ? `<p class="hint">🛍️ ${T('Online orders')} #${esc(ORD.no)}${ORD.note ? ' · ' + esc(ORD.note) : ''}</p>` : ''}<div class="two">${fld('cPh', 'Customer phone', ORD ? ORD.phone : '', 'tel')}${fld('cName', 'Customer name', ORD ? ORD.name : '', 'text')}</div>
    ${can('disc') ? `<div class="sub">${T('Discount')}</div><div class="two"><div>${seg('cDT', [['rs', 'Rs'], ['%', '%']], 'rs')}</div>${fld('cDV', 'Discount', '', 'number')}</div>` : ''}
    ${F('loyalty') ? `<div id="cPtsW" style="display:none"><p class="hint" id="cPtsI"></p>${fld('cPts', 'Use points', '', 'number')}</div>` : ''}
    <div class="sub">${T('Payment method')}</div>${seg('cPay', pays().map(p => [p, p]), 'Cash')}
    <div id="cRecvW">${fld('cRecv', 'Cash received', '', 'number')}</div><div id="cPaidW" style="display:none">${fld('cPaid', 'Paid now', '', 'number')}</div>
    <div class="tot" id="cTot"></div>
    <div class="btns"><button class="btn full" id="cGo">✅ ${T('Save')} & ${T('Print')}</button></div>`);
  const upd = () => {
    const dt = segVal('cDT'), dv = num(gv('cDV')), disc = dt === '%' ? Math.round(sub * Math.min(100, dv) / 100) : Math.min(sub, dv), rc = num(gv('cRecv')), ud = segVal('cPay') === 'Udhaar';
    const cu = F('loyalty') ? custByPhone(gv('cPh')) : null, pb = cu ? custPts(cu.id) : 0;
    if ($('cPtsW')) { $('cPtsW').style.display = pb > 0 ? '' : 'none'; $('cPtsI').textContent = pb > 0 ? '⭐ ' + T('Points') + ': ' + pb + ' (= ' + money(pb * lpVal()) + ')' : ''; }
    const use = Math.max(0, Math.min(pb, Math.floor(num(gv('cPts'))), Math.floor((sub - disc) / lpVal()))), pAmt = Math.round(use * lpVal()), tot = Math.round(sub - disc - pAmt);
    $('cRecvW').style.display = ud ? 'none' : ''; $('cPaidW').style.display = ud ? '' : 'none';
    $('cTot').innerHTML = `${disc ? `<div><span>${T('Discount')}</span><span>-${money(disc)}</span></div>` : ''}${pAmt ? `<div><span>⭐ ${T('Points')} (${use})</span><span>-${money(pAmt)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(tot)}</span></div>${!ud && rc > tot ? `<div><span>${T('Change')}</span><span>${money(rc - tot)}</span></div>` : ''}${ud ? `<div><span>${T('Balance')}</span><span>${money(tot - num(gv('cPaid')))}</span></div>` : ''}`;
    return { disc, tot, use, pAmt };
  };
  wireSeg($('shBody'), upd); ['cDV', 'cRecv', 'cPaid', 'cPts'].forEach(id => { if ($(id)) $(id).oninput = upd; }); upd();
  $('cPh').oninput = () => { const c = custByPhone(gv('cPh')); if (c && !gv('cName')) $('cName').value = c.name || ''; upd(); };
  $('cGo').onclick = () => {
    const { disc, tot, use, pAmt } = upd(), method = segVal('cPay') || 'Cash', phone = gv('cPh'), name = gv('cName');
    if (method === 'Udhaar' && normPh(phone).length < 7) return toast('Phone is needed for Udhaar');
    let custId = '';
    if (normPh(phone).length >= 7) { let c = custByPhone(phone); if (!c) c = put('customer', { name, phone, address: '' }); else if (name && c.name !== name) { c.name = name; put('customer', c); } custId = c.id; }
    const d = dayKey(), br = curBr();
    let short = false;
    const lines = CART.map(l => {
      const it = db.item[l.itemId] || {}; if (qtyOf(l.itemId, l.vid || (vars(it).length ? '' : undefined), br) < num(l.qty)) short = true;
      const o = { itemId: l.itemId, vid: l.vid || '', vn: l.vn || '', name: l.name, qty: r3(l.qty), rate: num(l.rate), unit: l.unit, cost: num(it.cost) };
      if (l.serial !== undefined) { o.serial = l.serial; o.wty = num(l.wty); if (o.wty) o.wtyTill = addMonths(d, o.wty); }
      return o;
    });
    const s = put('sale', { no: nextNo('sale'), date: d, created: Date.now(), lines, sub, discType: segVal('cDT'), discVal: num(gv('cDV')), discAmt: disc, total: tot, pay: { method, recv: method === 'Udhaar' ? 0 : num(gv('cRecv')), paid: method === 'Udhaar' ? Math.min(tot, num(gv('cPaid'))) : tot }, custId, name, phone, w: CARTW && F('wholesale'), br, status: 'paid', ...(F('loyalty') && custId ? { pts: { earn: Math.floor(tot / 100 * lpRate()), use }, ptsAmt: pAmt } : {}) });
    if (ORD) { s.ord = ORD.id; s.note = T('Online orders') + ' #' + ORD.no + (ORD.note ? ' · ' + ORD.note : ''); put('sale', s); Online.set(ORD.id, 'done'); ORD = null; lsS(LS + 'ord1_' + HUB.bid, null); }
    CART = []; saveCart(); closeSheet();
    toast(short ? 'Stock is short, bill saved anyway' : 'Bill saved');
    showBill(s, true); setTimeout(() => printNow(billHtml(s)), 300);
  };
}
const W = () => S().paper === '58' ? 'w58' : 'w80';
function billHtml(s) { return QshBill(LG(), billHtmlEn(s)); }
function billHtmlEn(s) {
  const st = S();
  return `<div class="rc ${W()}"><div class="c"><h3>${esc(st.name || 'Sales & Stock')}</h3>${F('branch') && branches().length > 1 ? esc(brName(brOf(s))) + '<br>' : ''}${st.address ? esc(st.address) + '<br>' : ''}${st.phone ? '📞 ' + esc(st.phone) : ''}</div><hr>
  ${s.type === 'return' ? `<div class="void">RETURN · Bill #${esc(s.refNo || '')}</div>` : ''}<table><tr><td>Bill #${esc(s.no)}${s.w ? ' (Wholesale)' : ''}</td><td class="n">${niceDay(s.date)} ${niceTime(s.created)}</td></tr>${s.name || s.phone ? `<tr><td colspan="2">${esc(s.name || '')} ${esc(s.phone || '')}</td></tr>` : ''}</table>${s.status === 'void' ? '<div class="void">DELETED</div>' : ''}<hr>
  <table>${(s.lines || []).map(l => `<tr><td>${esc(lineName(l))}<br>&nbsp;${r3(l.qty)} ${esc(l.unit || '')} × ${r2(l.rate)}${l.serial ? `<br>&nbsp;<small>SN: ${esc(l.serial)}</small>` : ''}${l.wty ? `<br>&nbsp;<small>Warranty ${num(l.wty)} months (till ${niceDay(l.wtyTill)})</small>` : ''}</td><td class="n">${money(num(l.qty) * num(l.rate))}</td></tr>`).join('')}</table><hr>
  <table><tr><td>Subtotal</td><td class="n">${money(s.sub)}</td></tr>${num(s.discAmt) ? `<tr><td>Discount</td><td class="n">-${money(s.discAmt)}</td></tr>` : ''}${num(s.ptsAmt) ? `<tr><td>Points (${num(s.pts && s.pts.use)})</td><td class="n">-${money(s.ptsAmt)}</td></tr>` : ''}
  <tr class="big"><td>${s.type === 'return' ? 'REFUND' : 'TOTAL'}</td><td class="n">${money(s.total)}</td></tr>
  ${s.pay ? `<tr><td>Paid by</td><td class="n">${esc(s.pay.method)}</td></tr>${s.pay.method === 'Udhaar' ? `<tr><td>Paid now</td><td class="n">${money(s.pay.paid)}</td></tr><tr><td>Balance</td><td class="n">${money(saleDue(s))}</td></tr>` : s.type !== 'return' && s.pay.recv > s.total ? `<tr><td>Cash</td><td class="n">${money(s.pay.recv)}</td></tr><tr><td>Change</td><td class="n">${money(s.pay.recv - s.total)}</td></tr>` : ''}` : ''}</table><hr>
  ${s.pts && s.custId && s.type !== 'return' ? `<div class="c">⭐ Points earned: ${num(s.pts.earn)} · Balance: ${custPts(s.custId)}</div><hr>` : ''}<div class="c">${esc(st.footer || '')}<br><small>Qureshi Software Hub · 0315-1088246</small></div></div>`;
}
function billText(s) { return QshBill(LG(), billTextEn(s)); }
function billTextEn(s) {
  const st = S();
  return `*${st.name || 'Sales & Stock'}*\nBill #${s.no} · ${niceDay(s.date)}\n\n` + (s.lines || []).map(l => `${lineName(l)}: ${r3(l.qty)} ${l.unit || ''} × ${r2(l.rate)} = ${money(num(l.qty) * num(l.rate))}${l.serial ? '\n  SN: ' + l.serial : ''}${l.wty ? '\n  Warranty till ' + niceDay(l.wtyTill) : ''}`).join('\n') +
    `\n\n${num(s.discAmt) ? 'Discount: -' + money(s.discAmt) + '\n' : ''}${num(s.ptsAmt) ? 'Points: -' + money(s.ptsAmt) + '\n' : ''}*${s.type === 'return' ? 'Refund' : 'Total'}: ${money(s.total)}*\nPaid by: ${s.pay ? s.pay.method : ''}${saleDue(s) ? '\nBalance: ' + money(saleDue(s)) : ''}${s.pts && s.custId && s.type !== 'return' ? '\nPoints earned: ' + num(s.pts.earn) + ' · Balance: ' + custPts(s.custId) : ''}\n\n${st.footer || ''}`;
}
function printNow(html) {
  const mm = S().paper === '58' ? '58mm' : '80mm';
  $('printArea').innerHTML = `<style>@page{size:${mm} auto;margin:0}</style>` + html;
  setTimeout(() => { try { window.print(); } catch (e) { } }, 60);
}
let BILL = null;
function showBill(s, fresh) {
  if (!s) return; BILL = s; const acts = [];
  if (s.status !== 'void' && s.type !== 'return' && can('ret')) acts.push(`<button class="btn ghost" data-bact="ret">↩️ ${T('Return items')}</button>`);
  if (s.status !== 'void' && can('void')) acts.push(`<button class="btn red" data-bact="void">🗑️ ${T('Delete bill')}</button>`);
  if (fresh) acts.push(`<button class="btn gold" data-bact="new">＋ ${T('New bill')}</button>`);
  if (s.status === 'void') acts.unshift(`<div class="card" style="width:100%">🗑️ <b>${esc(s.voidBy || '')}</b> · ${niceDay(dayKey(new Date(s.voidAt)))} ${niceTime(s.voidAt)}<br>${T('Reason for delete')}: ${esc(s.voidReason || '')}</div>`);
  $('billPage').innerHTML = billHtml(s) + (acts.length ? `<div class="btns" style="max-width:80mm;margin:0 auto 30px">${acts.join('')}</div>` : '');
  $('billWrap').classList.add('show');
  $('billPage').querySelectorAll('[data-bact]').forEach(b => b.onclick = () => { if (b.dataset.bact === 'void') voidSale(s); else if (b.dataset.bact === 'ret') returnForm(s); else { $('billWrap').classList.remove('show'); go('sale'); } });
}
function voidSale(s) {
  const r = prompt(T('Reason for delete')); if (r === null) return; if (!r.trim()) return toast('Fill required fields');
  s.status = 'void'; s.voidReason = r.trim(); s.voidBy = HUB.user || 'Owner'; s.voidAt = Date.now(); put('sale', s); toast('Deleted'); showBill(s);
}
$('billBack').onclick = () => { $('billWrap').classList.remove('show'); render(); };
$('billPrint').onclick = () => BILL && printNow(billHtml(BILL));
$('billWa').onclick = () => BILL && QshWa(BILL.phone, billText(BILL), LG());

QshScan.keys(code => { if (PAGE !== 'sale' || $('sheet').classList.contains('show')) return false; scanned(code); return true; });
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
const PARENT = { item: 'items', purchase: 'purchases', purchaseView: 'purchases', supplier: 'suppliers', customer: 'customers', deleted: 'sales', setup: 'settings' };
addEventListener('popstate', () => {
  if (QshScan.close() || QshExcel.close()) return armBack();
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PARENT[PAGE] && !(PAGE === 'setup' && !S().shopType)) { go(PARENT[PAGE]); return armBack(); }
  if (PAGE !== 'home') { go('home'); return armBack(); }
  armBack();
});

/* ---------- Demo: Al-Noor Super Store (farzi data, sirf phone par) ---------- */
/* ---------- Online store (saanjha online-store/, SQL 040, module_code 'sk') ---------- */
let ORD = null;
const storeOn = () => F('store') && S().store !== 'no';
const Online = (() => {
  let st = null, tm = null, ord = [], shop, got = false;
  const key = () => LS + 'ord_' + HUB.bid;
  const need = () => st || (st = QshStore({ sb, bid: HUB.bid, code: CODE }));
  const goods = () => { const out = []; items().filter(it => num(it.price) > 0 && it.web !== 'no').forEach(it => { const b = { r: num(it.price), c: it.cat || '', u: it.unit && it.unit !== 'pcs' ? it.unit : '', ph: it.photo || null }; const vs = vars(it); if (vs.length) vs.forEach(v => out.push(Object.assign({ id: it.id + '|' + v.v, n: it.name + ' (' + v.n + ')', s: qtyOf(it.id, v.v) > 0 ? 1 : 0, g: it.name, v: v.n }, b))); else out.push(Object.assign({ id: it.id, n: it.name, s: qtyOf(it.id) > 0 ? 1 : 0 }, b)); }); return out; };
  function demo() { const t = new Date(), D = h => new Date(t - h * 36e5).toISOString(), g = goods().filter(x => x.s), i = (n, q) => g[n] ? [{ id: g[n].id, n: g[n].n, q, r: g[n].r }] : [], mk = (id, no, status, name, phone, its, h, address) => ({ id, no, status, created_at: D(h), data: { name, phone, address, note: '', items: its, total: its.reduce((a, x) => a + x.q * x.r, 0) } }); return [mk('d1', 12, 'new', 'Kamran Ali', '03100000021', [...i(0, 2), ...i(3, 1)], 1, 'Model Town, Faisalabad'), mk('d2', 11, 'new', 'Sana Bibi', '03100000008', i(5, 3), 5, 'Gulberg'), mk('d3', 10, 'done', 'Ahmed Raza', '03100000000', i(2, 1), 30, '')]; }
  const billed = () => new Set(list('sale').filter(o => o.ord && o.status !== 'void').map(o => o.ord));
  async function run() {
    if (DEMO) { if (!got) { got = true; ord = lsJ(key(), null) || demo(); } return; }
    if (!sb || !storeOn() || !navigator.onLine || !db.sync.first || Object.keys(db.sync.dirty).length) return;
    try { const o = await need().orders(), b = billed(); for (const x of o) if (x.status === 'new' && b.has(x.id)) { await need().setOrder(x.id, 'done'); x.status = 'done'; } const ch = JSON.stringify(o) !== JSON.stringify(ord); ord = o; lsS(key(), o); if (ch && (PAGE === 'orders' || PAGE === 'home') && !document.querySelector('.ovl.show')) render(); if (isOwner()) await need().publish(goods()); } catch (e) { console.log('store', e); }
  }
  return {
    later() { clearTimeout(tm); if (storeOn()) tm = setTimeout(run, 2500); }, run, goods, need,
    orders() { if (!got) { got = true; ord = lsJ(key(), null) || (DEMO ? demo() : []); } const b = billed(); return ord.map(o => o.status === 'new' && b.has(o.id) ? Object.assign({}, o, { status: 'done' }) : o); },
    async set(id, s) { this.orders(); const o = ord.find(x => x.id === id); if (!o) return; const was = o.status; o.status = s; lsS(key(), ord); if (!DEMO) try { await need().setOrder(id, s); } catch (e) { o.status = was; lsS(key(), ord); if (s === 'no') { toast('Internet is needed for this page'); render(); } } },
    shop: () => shop, async loadShop() { if (DEMO) shop = S().demoStore || null; else try { shop = await need().shop(); } catch (e) { shop = { err: 1 }; } if (PAGE === 'store') render(); }, clear() { shop = undefined; }
  };
})();
const ordersNote = () => { if (!storeOn()) return ''; const n = Online.orders().filter(o => o.status === 'new').length; return n ? `<div class="row click" data-go="orders" style="margin-bottom:12px"><div class="l"><b>🛍️ ${n} ${T('new online orders')}</b></div><div class="r"><b>›</b></div></div>` : ''; };
const ordOf = id => Online.orders().find(o => o.id === id);
const ordWhen = o => { const d = new Date(o.created_at); return niceDay(dayKey(d)) + ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
const ordLines = o => o.data.items.map(i => `<div class="lrow" style="box-shadow:none;padding:2px 0"><span>${esc(i.n)} × ${esc(i.q)}</span><span>${money(i.q * i.r)}</span></div>`).join('');
Object.assign(TITLES, { orders: 'Online orders', store: 'Online store' });
OWN_PAGES.push('store');
Object.assign(PAGES, {
  orders() {
    const a = Online.orders(), nw = a.filter(o => o.status === 'new'), old = a.filter(o => o.status !== 'new');
    return `${nw.length ? nw.map(o => `<div class="card"><h2>${T('Order')} #${esc(o.no)}</h2><p class="hint" style="margin:0 0 6px"><b>${esc(o.data.name)}</b> · ${esc(o.data.phone)}${o.data.address ? '<br>' + esc(o.data.address) : ''}${o.data.note ? '<br>' + esc(o.data.note) : ''}<br>${ordWhen(o)}</p>${ordLines(o)}<div class="lrow" style="box-shadow:none;padding:6px 0 0"><b>${T('Total')}</b><b>${money(o.data.total)}</b></div><div class="btns"><button class="btn" data-act="ordBill" data-id="${esc(o.id)}">🧾 ${T('Make the bill')}</button><button class="btn ghost" data-act="ordWa" data-id="${esc(o.id)}">💬 WhatsApp</button><button class="btn sm ghost" data-act="ordNo" data-id="${esc(o.id)}">${T('Say no')}</button></div></div>`).join('') : `<div class="card"><p class="hint" style="text-align:center;margin:18px 0">${T('No online order yet')}</p></div>`}
    ${old.length ? `<div class="card"><h2>${T('Old orders')}</h2>${old.slice(0, 60).map(o => `<div class="row"><div class="l"><b>#${esc(o.no)} · ${esc(o.data.name)}</b><small>${esc(o.data.items.map(i => i.n + ' × ' + i.q).join(', ')).slice(0, 80)}</small><small>${ordWhen(o)}</small></div><div class="r"><b>${money(o.data.total)}</b><span class="tag ${o.status === 'done' ? 'grn' : 'red'}">${T(o.status === 'done' ? 'Bill made' : 'Refused')}</span></div></div>`).join('')}</div>` : ''}
    ${isOwner() ? `<div class="btns"><button class="btn ghost full" data-go="store">🛍️ ${T('Online store')} ›</button></div>` : ''}`;
  },
  store() {
    const x = Online.shop(); if (x === undefined) { setTimeout(() => Online.loadShop(), 0); return `<div class="card"><p class="hint">${T('Loading...')}</p></div>`; }
    if (x && x.err) { Online.clear(); return `<div class="card"><p class="hint">${T('Internet is needed for this page')}</p></div>`; }
    const on = x && x.is_on && storeOn(), link = x ? QshStore.link(x.slug) : '';
    return `${x ? `<div class="card"><h2>${T('Your store link')} <span class="tag ${on ? 'grn' : 'red'}">${T(on ? 'Online store is on' : 'Off')}</span></h2><p dir="ltr" style="word-break:break-all;font-weight:700">${esc(link)}</p><p class="hint">${T('Items in store')}: ${Online.goods().length}</p><div class="btns"><button class="btn" data-act="stOpen">🛍️ ${T('Open store')}</button><button class="btn ghost" data-act="stShare">💬 ${T('Share link')}</button><button class="btn ghost" data-act="stCopy">📋 ${T('Copy link')}</button></div>${DEMO ? `<p class="hint">${T('In the demo the store opens only on this phone.')}</p>` : ''}</div>` : ''}
    <div class="card"><p class="hint" style="margin:0 0 12px">${T('Customers see item names, photos and retail rates. They never see cost, stock count or accounts.')}</p><p class="hint">${T('To hide an item from the store, open the item and Edit.')}</p><div class="btns"><button class="btn full" data-act="stSet">${x ? '✏️ ' + T('Edit') : '🛍️ ' + T('Set up online store')}</button></div></div>`;
  }
});
function storeForm() {
  const x = Online.shop() || null, s = S(), d = (x && x.data) || {};
  openSheet('Online store', `${sel('oOn', 'Online store is on', [['yes', T('Yes')], ['no', T('No')]], !x || (x.is_on && storeOn()) ? 'yes' : 'no')}${fld('oSlug', 'Link name (small English letters)', x ? x.slug : QshStore.slug(s.name))}${fld('oName', 'Shop name', d.name || s.name)}${fld('oPh', 'WhatsApp number', d.phone || s.phone, 'tel')}${fld('oAddr', 'Address', d.address ?? s.address)}${fld('oNote', 'Message for customers', d.note || '', 'text', T('Free delivery in the city'))}<div class="btns"><button class="btn full" id="oGo">✅ ${T('Save')}</button></div>`);
  $('oSlug').setAttribute('autocapitalize', 'none');
  $('oGo').onclick = () => {
    const v = { on: gv('oOn'), slug: gv('oSlug').trim().toLowerCase(), name: gv('oName').trim(), phone: gv('oPh').trim(), address: gv('oAddr').trim(), note: gv('oNote').trim() };
    if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(v.slug)) return toast('Use 3 or more small English letters, numbers or -');
    if (!v.name || !v.phone) return toast('Shop name') ;
    const b = $('oGo'), row = { slug: v.slug, is_on: v.on === 'yes', data: { name: v.name, phone: v.phone, address: v.address, note: v.note } }, ok = () => { S().store = v.on; if (DEMO) S().demoStore = row; putSetting(); closeSheet(); toast('Saved'); Online.clear(); render(); Online.later(); };
    if (DEMO) return ok(); b.disabled = true; Online.need().saveShop(row).then(ok).catch(e => { b.disabled = false; toast(e.message === 'taken' ? 'This link name is taken. Write another one.' : 'The store could not be saved. Check your internet.'); });
  };
}
function ordBill(id) {
  const o = ordOf(id); if (!o) return; let miss = 0; CART = [];
  o.data.items.forEach(i => { const [iid, vid] = String(i.id).split('|'), it = db.item[iid]; if (!it) { miss++; return; } CART.push({ id: uid(), itemId: iid, vid: vid || '', vn: vid ? vName(it, vid) : '', name: it.name, qty: num(i.q), rate: num(i.r), unit: it.unit || 'pcs', ...(F('serial') && it.serial ? { serial: '', wty: num(it.wty) } : {}) }); });
  if (miss) toast('Some items of this order are not in your list now');
  CARTW = false; saveCart(); ORD = { id: o.id, no: o.no, name: o.data.name, phone: o.data.phone, note: [o.data.address, o.data.note].filter(Boolean).join(' · ') }; lsS(LS + 'ord1_' + HUB.bid, ORD); go('sale');
}
function demoStore() { try { localStorage.setItem('qsh_store_demo', JSON.stringify({ shop: Online.shop().data, items: Online.goods() })); } catch (e) { } window.open('../online-store/?s=demo'); }
Object.assign(ACT, {
  ordBill, ordNo(id) { if (confirm(T('This order is refused. Continue?'))) { Online.set(id, 'no'); render(); } },
  ordWa(id) { const o = ordOf(id); if (!o) return; window.open('https://wa.me/' + QshWaNum(o.data.phone) + '?text=' + encodeURIComponent(`${T('Order')} #${o.no}\n` + o.data.items.map(i => i.n + ' × ' + i.q).join('\n') + `\n${T('Total')}: *${money(o.data.total)}*\n\n` + T('We got your order and are getting it ready.'))); },
  stSet: storeForm, stOpen() { DEMO ? demoStore() : window.open(QshStore.link(Online.shop().slug)); },
  stShare() { const u = QshStore.link(Online.shop().slug); window.open('https://wa.me/?text=' + encodeURIComponent(`*${S().name}*\n${T('Order from our shop online')}:\n${u}`)); },
  stCopy() { const u = QshStore.link(Online.shop().slug); navigator.clipboard.writeText(u).then(() => toast('Link copied')).catch(() => prompt('', u)); }
});

function seedDemo() {
  SEEDING = true; let r = 11; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Al-Noor Super Store', phone: '0300-1234567', address: 'Main Bazar, Faisalabad', footer: 'Thank you! Come again.', expDays: 30, shopType: 'grocery',
    feat: { size: true, expiry: true, serial: true, weight: true, wholesale: true, branch: true, udhaar: true, expenses: true, loyalty: true, store: true }, demoStore: { slug: 'al-noor-super-store', is_on: true, data: { name: 'Al-Noor Super Store', phone: '0300-1234567', address: 'Main Bazar, Faisalabad', note: 'Free delivery in the city' } }, branches: [{ id: 'main', name: 'Main Bazar' }, { id: 'b2', name: 'Gulberg Branch' }] });
  const sup = [['s1', 'Punjab Grocery Wholesale', 'Grocery'], ['s2', 'Star Cosmetics Traders', 'Cosmetics'], ['s3', 'Lahore Garments House', 'Clothes & Shoes'], ['s4', 'Hall Road Electronics', 'Electronics']];
  sup.forEach(([id, name, company]) => put('supplier', { id, name, company, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Lahore' }));
  // [naam, category, unit, sale, khareed, wholesale, min, supplier, expiry (din), variants, serial warranty]
  const M = [
    ['Basmati Rice (loose)', 'Rice & Flour', 'kg', 380, 330, 350, 20, 's1'], ['Chakki Atta 10kg', 'Rice & Flour', 'packet', 1350, 1240, 1300, 8, 's1'], ['Sugar (loose)', 'Tea & Sugar', 'kg', 160, 148, 152, 25, 's1'],
    ['Daal Chana (loose)', 'Pulses', 'kg', 320, 280, 300, 10, 's1'], ['Daal Masoor (loose)', 'Pulses', 'kg', 340, 300, 320, 10, 's1'], ['Tapal Danedar 950g', 'Tea & Sugar', 'packet', 1650, 1520, 1590, 6, 's1', 300],
    ['Dalda Cooking Oil 5L', 'Oil & Ghee', 'pcs', 2850, 2650, 2750, 5, 's1', 240], ['Shan Biryani Masala', 'Spices', 'packet', 140, 115, 128, 15, 's1', 200], ['National Salt 800g', 'Spices', 'packet', 70, 55, 62, 15, 's1', 500],
    ['Coca Cola 1.5L', 'Drinks', 'pcs', 180, 155, 165, 24, 's1', 90], ['Nestle Water 1.5L', 'Drinks', 'pcs', 90, 70, 78, 24, 's1', 180], ['Lays Masala Large', 'Snacks', 'packet', 100, 82, 90, 20, 's1', 45],
    ['Surf Excel 1kg', 'Soap & Detergent', 'packet', 650, 590, 620, 8, 's1'], ['Lifebuoy Soap', 'Soap & Detergent', 'pcs', 120, 98, 108, 20, 's1', 600], ['Olpers Milk 1L', 'Drinks', 'pcs', 290, 268, 278, 12, 's1', 20],
    ['Fair & Lovely 50g', 'Skin care', 'pcs', 380, 310, 345, 6, 's2', 400], ['Sunsilk Shampoo 380ml', 'Hair care', 'pcs', 750, 640, 700, 6, 's2', 500], ['Ponds Cold Cream', 'Skin care', 'pcs', 520, 440, 480, 4, 's2', 25],
    ['Lipstick Matte', 'Makeup', 'pcs', 450, 300, 380, 5, 's2', 600], ['J. Perfume Body Spray', 'Perfume', 'pcs', 1200, 950, 1100, 4, 's2'],
    ['Cotton T-Shirt', 'Gents', 'pcs', 1200, 750, 950, 6, 's3', 0, ['S', 'M', 'L', 'XL']], ['Kids Shalwar Kameez', 'Kids', 'pcs', 1800, 1250, 1550, 4, 's3', 0, ['2-3Y', '4-5Y', '6-7Y']],
    ['Ladies Lawn 3pc', 'Ladies', 'pcs', 3500, 2600, 3100, 4, 's3', 0, ['Pink', 'Blue', 'Green']], ['Joggers Shoes', 'Shoes', 'pair', 2900, 2100, 2500, 4, 's3', 0, ['40', '41', '42', '43']],
    ['Rubber Chappal', 'Shoes', 'pair', 650, 420, 550, 6, 's3', 0, ['8', '9', '10']],
    ['Power Bank 10000mAh', 'Electronics', 'pcs', 3800, 3100, 3500, 3, 's4', 0, null, 6], ['Wireless Earbuds', 'Electronics', 'pcs', 2900, 2200, 2600, 3, 's4', 0, null, 3],
    ['Fast Charger 25W', 'Electronics', 'pcs', 1500, 1050, 1300, 5, 's4', 0, null, 3], ['USB Cable Type-C', 'Electronics', 'pcs', 350, 180, 280, 10, 's4'], ['LED Bulb 18W', 'Electronics', 'pcs', 420, 330, 380, 10, 's4', 0, null, 12]
  ];
  const now = new Date();
  M.forEach((a, i) => put('item', { id: 'i' + i, name: a[0], cat: a[1], unit: a[2], price: a[3], cost: a[4], wprice: a[5], min: a[6], barcode: a[2] === 'kg' ? '' : String(8964100000000 + i * 1373),
    exp: a[8] ? dayKey(new Date(Date.now() + (i % 9 === 4 ? -6 : i % 7 === 3 ? 12 : a[8]) * 864e5)) : '', variants: a[9] ? a[9].map((n, k) => ({ v: 'v' + k, n })) : [], serial: !!a[10], wty: a[10] || 0 }));
  // Khareed (Main) 40 aur 15 din pehle; Gulberg ka pehla stock
  let pno = 1000;
  [[40, 's1'], [39, 's2'], [38, 's3'], [37, 's4'], [15, 's1'], [14, 's3'], [13, 's4'], [12, 's2']].forEach(([back, supId], k) => {
    const d = dayKey(new Date(Date.now() - back * 864e5)), pid = 'pu' + k, lines = [];
    M.forEach((a, i) => {
      if (a[7] !== supId || (k >= 4 && rnd(3) === 0)) return; const it = db.item['i' + i];
      const base = a[2] === 'kg' ? 120 + rnd(80) : 30 + rnd(30);
      if (it.variants.length) it.variants.forEach(v => lines.push({ itemId: it.id, vid: v.v, name: it.name, qty: 4 + rnd(6), cost: a[4], price: a[3], exp: '' }));
      else lines.push({ itemId: it.id, vid: '', name: it.name, qty: k >= 4 ? Math.round(base / 2) : base, cost: a[4], price: a[3], exp: it.exp });
    });
    const tot = lines.reduce((x, l) => x + l.qty * l.cost, 0), paid = Math.round(tot * (k < 4 ? 0.85 : 0.4) / 1000) * 1000;
    put('purchase', { id: pid, no: ++pno, supId, inv: 'INV-' + (5000 + rnd(4000)), date: d, lines, disc: 0, total: tot, paid, method: 'Cash', br: 'main' });
  });
  M.forEach((a, i) => { if (rnd(3) === 0) return; const it = db.item['i' + i]; (it.variants.length ? it.variants.map(v => v.v) : ['']).forEach(vid => put('adjust', { id: 'o' + i + vid, itemId: it.id, vid, qty: a[2] === 'kg' ? 80 : it.variants.length ? 6 : 20 + rnd(15), reason: 'Opening stock', date: dayKey(new Date(Date.now() - 35 * 864e5)), br: 'b2' })); });
  put('payment', { id: 'sp1', party: 'sup', pid: 's1', amount: 25000, method: 'Cash', date: dayKey(new Date(Date.now() - 10 * 864e5)), note: '', br: 'main' });
  const cn = ['Ahmed Raza', 'Bilal Hussain', 'Usman Tariq', 'Hamza Ali', 'Saad Qureshi', 'Fahad Iqbal', 'Ali Haider', 'Zain Abbas', 'Kashif Mehmood', 'Imran Shah'];
  const cs = cn.map((n, i) => put('customer', { id: 'c' + i, name: n, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad' }));
  const staff = ['Owner', 'Salesman Adeel', 'Salesman Nadeem'];
  let no = 1000;
  for (let back = 30; back >= 0; back--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back), dk = dayKey(day), cnt = back ? 12 + rnd(12) : 9;
    for (let k = 0; k < cnt; k++) {
      let t = new Date(day.getTime() + (9 + rnd(13)) * 36e5 + rnd(60) * 6e4); if (!back) t = new Date(Math.max(day.getTime() + 6e4, now.getTime() - (10 + rnd(480)) * 6e4));
      const br = rnd(3) ? 'main' : 'b2', w = !rnd(8), lines = [], n = 1 + rnd(4);
      for (let j = 0; j < n; j++) {
        const i = rnd(M.length), it = db.item['i' + i]; if (lines.some(l => l.itemId === it.id)) continue;
        const vid = it.variants.length ? it.variants[rnd(it.variants.length)].v : '';
        const qty = it.unit === 'kg' ? [0.5, 1, 1, 2, 2.5, 5][rnd(6)] : 1 + (rnd(4) ? 0 : 1);
        VER++; if (qtyOf(it.id, vid || undefined, br) < qty + num(it.min) / 2) continue; // demo mein stock minus na ho
        const l = { itemId: it.id, vid, vn: vid ? vName(it, vid) : '', name: it.name, qty, rate: rateOf(it, w), unit: it.unit, cost: it.cost };
        if (it.serial) { l.serial = (it.name.includes('Bulb') ? 'LB' : 'SN') + (100000 + rnd(899999)); l.wty = it.wty; l.wtyTill = addMonths(dk, it.wty); }
        lines.push(l);
      }
      const sub = r2(lines.reduce((a, l) => a + l.qty * l.rate, 0)), disc = rnd(8) ? 0 : Math.round(sub * 0.05 / 10) * 10, c = !rnd(4) ? cs[rnd(cs.length)] : null, tot = Math.round(sub - disc);
      const method = c && !rnd(3) ? 'Udhaar' : ['Cash', 'Cash', 'Cash', 'Cash', 'JazzCash', 'EasyPaisa', 'Card'][rnd(7)];
      if (!lines.length) continue;
      const s = { id: 'x' + (no + 1), no: ++no, date: dk, created: t.getTime(), lines, sub, discType: 'rs', discVal: disc, discAmt: disc, total: tot, pay: { method, recv: 0, paid: method === 'Udhaar' ? Math.round(tot * [0, 0, 0.5][rnd(3)] / 10) * 10 : tot }, custId: c ? c.id : '', name: c ? c.name : '', phone: c ? c.phone : '', w, br, status: 'paid', by: staff[rnd(3)], ...(c ? { pts: { earn: Math.floor(tot / 100), use: 0 } } : {}) };
      if (!rnd(70)) Object.assign(s, { status: 'void', voidReason: 'Wrong entry', voidBy: 'Owner', voidAt: t.getTime() + 3e5 });
      put('sale', s);
    }
    if (back % 3 === 0) put('expense', { id: 'e' + back, cat: ['Tea / food', 'Transport', 'Packing', 'Electricity bill'][rnd(4)], amount: [300, 500, 800, 1200][rnd(4)], date: dk, method: 'Cash', note: '', br: rnd(3) ? 'main' : 'b2', by: 'Owner' });
  }
  put('expense', { id: 'erent', cat: 'Rent', amount: 25000, date: monKey() + '-01', method: 'Bank', note: 'Shop rent', br: 'main', by: 'Owner' });
  put('expense', { id: 'esal', cat: 'Salary', amount: 35000, date: monKey() + '-01', method: 'Cash', note: '2 salesmen', br: 'main', by: 'Owner' });
  cs.slice(0, 4).forEach((c, i) => { const b = custBal(c.id).due; if (b) put('payment', { id: 'cp' + i, party: 'cust', pid: c.id, amount: Math.round(b * 0.5 / 50) * 50, method: 'Cash', date: dayKey(new Date(Date.now() - (2 + i) * 864e5)), br: 'main' }); });
  // namoona: do wapasi aur ek maal ka order
  [list('sale').filter(x => x.date === dayKey(new Date(Date.now() - 3 * 864e5)))[0]].filter(Boolean).forEach((o, k) => { const l = o.lines[0], amt = Math.round(num(l.rate) * Math.min(1, num(l.qty))); put('sale', { id: 'rt' + k, type: 'return', ref: o.id, refNo: o.no, no: ++no, date: dayKey(new Date(Date.now() - 2 * 864e5)), created: Date.now() - 2 * 864e5, lines: [Object.assign({}, l, { qty: -Math.min(1, num(l.qty)), li: 0 })], sub: -amt, discAmt: 0, total: -amt, pay: { method: 'Cash', recv: 0, paid: -amt }, custId: o.custId, name: o.name, phone: o.phone, br: o.br, status: 'paid', why: 'Size change', by: 'Owner' }); });
  put('purchase', { id: 'po1', no: ++pno, supId: 's1', inv: '', date: dayKey(), lines: ['i2', 'i6', 'i9'].map(i => ({ itemId: i, vid: '', name: db.item[i].name, qty: 20, cost: db.item[i].cost, price: db.item[i].price, exp: '' })), disc: 0, total: ['i2', 'i6', 'i9'].reduce((a, i) => a + 20 * db.item[i].cost, 0), paid: 0, method: 'Cash', br: 'main', status: 'order' });
  // namoona: kuch kam stock, ek khatam
  VER++; [2, 9, 16, 27].forEach(i => { const it = db.item['i' + i], q = qtyOf(it.id, undefined, 'main'); if (q > 0) it.min = Math.ceil(q) + 3; });
  { const q = qtyOf('i19', undefined, 'main'); if (q > 0) put('adjust', { id: 'ajz', itemId: 'i19', vid: '', qty: -q, reason: 'Count correction', date: dayKey(), br: 'main' }); }
  [3, 2, 1].forEach(b => { const d = dayKey(new Date(Date.now() - b * 864e5)), c = drawerCalc(d, 'main'), prev = db.close[dayKey(new Date(Date.now() - (b + 1) * 864e5)) + '_main'], op = prev ? prev.counted : 5000, ex = op + c.cs + c.ur - c.ex - c.sp, cnt = Math.round(ex / 10) * 10 - (b === 2 ? 200 : 0);
    put('close', { id: d + '_main', date: d, br: 'main', opening: op, expected: Math.round(ex), counted: cnt, diff: Math.round(cnt - ex), note: '', by: 'Owner' }); });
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
  HIDE = m.features || {};
  DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid;
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('sk',ctx,[LS+'cart_'+HUB.bid,LS+'cartw_'+HUB.bid,LS+'pur_'+HUB.bid,LS+'br_'+HUB.bid,LS+'ord_'+HUB.bid,LS+'ord1_'+HUB.bid])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar" data-t>DEMO: sample data, saved only on this phone</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  CART = lsJ(LS + 'cart_' + HUB.bid, []) || []; CARTW = !!lsJ(LS + 'cartw_' + HUB.bid, false); ORD = lsJ(LS + 'ord1_' + HUB.bid, null);
  BR = lsJ(LS + 'br_' + HUB.bid, 'main') || 'main'; if (BR !== 'all' && !branches().some(b => b.id === BR)) BR = branches()[0].id;
  $('dUser').textContent = ctx.business.name || '';
  if (!isOwner()) document.querySelectorAll('.drawer .own').forEach(b => b.style.display = 'none');
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
if (!window.SK_TEST) hubBoot();
