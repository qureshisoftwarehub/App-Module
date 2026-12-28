/* Restaurant Management System (Qureshi Software Hub module, hub code rs, table restaurant_records). 13 Dec 2026.
   Part 1: menu (categories, photo, sizes, add-ons, deals), order (Dine-In / Take Away / Delivery), tables (free/busy,
   transfer, merge, split bill), bill (discount, service charge, GST ON/OFF, payment Cash/JazzCash/EasyPaisa/Card/Udhaar),
   KOT + bill print (thermal 58/80mm), WhatsApp (bill picture with logo), sales history + deleted sales, customers + udhaar.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par.
   Part 2 (20 Dec): logins Malik / Cashier / Waiter / Kitchen (staff ka role setting 'roles' mein, malik chunta hai),
   Kitchen screen (kind 'kot': har KOT ek ticket, New > Cooking > Ready > Served; har 5 sec sync, nayi KOT/Ready par awaaz). */
'use strict';
const CODE = 'rs', TBL = 'restaurant_records', LS = 'qsh_restaurant_';
const KINDS = ['category', 'item', 'deal', 'rtable', 'customer', 'order', 'payment', 'kot', 'ingredient', 'purchase', 'adjust', 'expense', 'staff', 'spay', 'close', 'rsub'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const money = n => QshRs(LG(), 'Rs ' + Math.round(num(n)).toLocaleString('en-PK'));
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const MONTHS = new Proxy([], { get: (a, i) => QshMonths(LG())[i] }); // mahinon ke naam chuni hui zubaan mein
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
  'Rs': 'Rs', '%': '%', 'Fast Food': 'Fast Food', 'Restaurant': 'Restaurant', 'Menu type': 'Menu ki qism', 'Both': 'Dono', 'Amount Rs': 'Raqam Rs', 'Only owner can delete': 'Sirf malik mita sakta hai', 'Menu item': 'Menu item',
  'Kitchen Screen': 'Kitchen Screen', 'Kitchen': 'Kitchen', 'Owner': 'Malik', 'Cashier': 'Cashier', 'Waiter': 'Waiter', 'New': 'Naye', 'Cooking': 'Pak raha',
  'Ready': 'Tayyar', 'Start cooking': 'Pakana shuru', 'Undo': 'Wapas', 'Served': 'Serve ho gaya', 'Ready to serve': 'Tayyar hai, serve karein',
  'No new orders': 'Koi naya order nahi', 'Food ready': 'Khana tayyar', 'New KOT': 'Naya KOT', 'Staff & Roles': 'Staff aur un ka kaam',
  'Role': 'Kaam', 'Add login': 'Login banayein', 'Username': 'Username', 'Password': 'Password', 'View as': 'Is tarah dekhein',
  'Print KOT on paper': 'KOT kaghaz par print', 'Login created': 'Login ban gaya', 'Send to kitchen': 'Kitchen ko bhejein',
  'Waiter takes orders and sends KOT. No bill or payment.': 'Waiter sirf order le kar KOT bhejta hai. Bill aur payment nahi.',
  'Cashier: orders, bill, payment, sales. Not menu, settings or delete.': 'Cashier: order, bill, payment, sales. Menu, settings aur mitana nahi.',
  'Kitchen: only the Kitchen Screen.': 'Kitchen: sirf Kitchen Screen.',
  'Demo: logins cannot be made. Use "View as" to see each login.': 'Demo: login nahi bante. "Is tarah dekhein" se har login dekh lein.',
  'Password, on/off: platform Home > Staff.': 'Password aur on/off: platform Home > Staff.',
  'In kitchen': 'Kitchen mein', 'Low stock': 'Kam stock', 'Expenses': 'Kharche', 'Today': 'Aaj', 'Stock value': 'Stock ki maaliyat', 'Purchase': 'Khareed', 'Ingredient': 'Saman (ingredient)', 'Finished': 'Khatam', 'Low': 'Kam', 'Min': 'Kam az kam', 'Purchases': 'Khareed', 'This month': 'Is mahine', 'Credit': 'Udhaar (supplier)', 'No recipe': 'Recipe nahi bani', 'cost': 'lagat', 'Recipe: what goes in ONE plate. When it sells, stock goes down by itself.': 'Recipe: EK plate mein kya lagta hai. Bikne par stock khud kam ho jata hai.', 'Used in food (recipe)': 'Khane mein laga (recipe se)', 'Waste / Adjust': 'Zaya / Kami beshi', 'Month': 'Mahina', 'Expense': 'Kharcha', 'Day by day': 'Din ba din', 'From': 'Se', 'To': 'Tak', 'Loss': 'Nuqsan', 'Net profit': 'Saaf munafa', 'Sale': 'Sale', 'tax, not income': 'tax, aamdani nahi', 'stock bought': 'khareeda gaya saman', 'Staff salary & advance': 'Staff tankhwah aur advance', 'Food cost (from recipes)': 'Khane ki lagat (recipe se)', 'Profit by food cost': 'Lagat ke hisaab se munafa', 'Food cost = recipe × ingredient rate. Purchases = what you paid for stock.': 'Khane ki lagat = recipe × saman ka rate. Khareed = jo stock ke paise diye.', 'orders are still running. Finish them before closing.': 'orders abhi chal rahe hain. Band karne se pehle mukammal karein.', 'Cash in drawer': 'Galle mein cash', 'Opening cash': 'Shuru ka cash', 'Cash sale': 'Cash sale', 'Cash still with riders': 'Rider ke paas cash', 'Udhaar received (cash)': 'Udhaar wasooli (cash)', 'Cash should be': 'Cash hona chahiye', 'Day closed': 'Din band ho gaya', 'Cash counted': 'Gina hua cash', 'Difference': 'Farq', 'Cash taken out (owner / bank)': 'Nikala gaya cash (malik / bank)', 'Left in drawer for tomorrow': 'Kal ke liye galle mein', 'Reopen day': 'Din dobara kholein', 'Close day': 'Din band karein', 'Closed days': 'Band din', 'Salaries': 'Tankhwahen', 'Still to pay': 'Baqi dena', 'Add staff': 'Staff add karein', 'month': 'mahina', 'Advance': 'Advance', 'Joined': 'Shamil hua', 'Salary': 'Tankhwah', 'Pay salary': 'Tankhwah dein', 'Give advance': 'Advance dein', 'Rider account': 'Rider ka hisaab', 'Payments': 'Payments', 'No riders. Add staff with post "Rider" in Staff & Salary.': 'Koi rider nahi. Staff & Salary mein "Rider" post wala staff add karein.', 'Staff & Salary': 'Staff aur Tankhwah', 'delivery orders have no rider': 'delivery orders ka rider nahi', 'Deliveries': 'Deliveries', 'Cash collected': 'Cash liya', 'Cash submitted': 'Cash jama karaya', 'Cash with rider': 'Rider ke paas cash', 'Rider fee': 'Rider fee', 'On the way': 'Raaste mein', 'Delivered': 'Pohanch gaya', 'Cash received from rider': 'Rider se cash liya', 'Table QR Menu': 'Table QR Menu', 'Customer scans the QR on the table and sees your menu with photos and prices on his phone. Orders are given to the waiter.': 'Customer table par laga QR scan kar ke apne phone par tasveeron aur qeematon ke saath menu dekhta hai. Order waiter ko deta hai.', 'Print all QR': 'Saare QR print', 'Open menu': 'Menu kholein', 'Demo: the menu opens only on this phone.': 'Demo: menu sirf isi phone par khulega.', 'New QR codes (old ones stop)': 'Naye QR (purane band)', 'Scan for menu': 'Menu ke liye scan karein', 'Unit': 'Unit', 'Stock now': 'Abhi stock', 'Rate': 'Rate', 'Used today': 'Aaj laga', 'Waste / Use': 'Zaya / istemal', 'Stock count': 'Stock ginti', 'Edit': 'Badlein', 'History': 'Tareekhcha', 'Reason': 'Wajah', 'app': 'app', 'Add ingredient': 'Saman add karein', 'first': 'pehle', 'Supplier': 'Supplier', 'Qty': 'Miqdar', 'Line': 'Line', 'Recipe': 'Recipe', 'One plate': 'Ek plate', 'Post': 'Kaam', 'Left job (off)': 'Naukri chhor di (off)', 'Cash is exact': 'Cash poora hai', 'Extra': 'Zyada', 'Short': 'Kam', 'Rider': 'Rider', 'Bank': 'Bank', 'Rent': 'Kiraya', 'Electricity': 'Bijli', 'Gas': 'Gas', 'Water': 'Pani', 'Kitchen items': 'Kitchen saman', 'Packing': 'Packing', 'Transport': 'Kiraya-bhara', 'Repair': 'Marammat', 'Cleaning': 'Safai', 'Marketing': 'Ishtehar', 'Other': 'Doosra', 'Cook': 'Cook', 'Helper': 'Helper', 'Cleaner': 'Safai wala', 'Manager': 'Manager', 'Waste': 'Zaya', 'Spoiled': 'Kharab', 'Staff meal': 'Staff ka khana', 'Opening stock': 'Shuru ka stock', 'Adjust': 'Kami beshi', 'Stock': 'Stock', 'Recipes': 'Recipes', 'Usage': 'Istemal', 'Yesterday': 'Kal', '7 days': '7 din', 'Last month': 'Pichla mahina', 'Dates': 'Tareekhen', 'Rate per unit (Rs)': 'Rate fi unit (Rs)', 'Low stock alert at': 'Kam stock alert kab', 'Note': 'Note', 'Monthly salary': 'Mahana tankhwah', 'Rider fee per delivery': 'Rider fee fi delivery', 'Stock & Recipes': 'Stock aur Recipes', 'Profit & Loss': 'Munafa / Nuqsan', 'Day Close': 'Din band', 'Riders': 'Riders', "Today's profit": 'Aaj ka munafa'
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
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '';
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', logo: '', footer: 'Thank you! Come again.', riderFee: 0, gstOn: false, gstRate: 16, svcOn: false, svcRate: 5, delCharge: 150, paper: '80', ffOn: true, rsOn: true }, sync: { dirty: {}, pullAt: null, first: false }, roles: {} };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); db.roles = db.roles || {}; } }
function save() { if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
function putRoles() { db.sync.dirty['setting|roles'] = Date.now(); save(); }
/* Login ka kaam: malik (owner) / cashier / waiter / kitchen. Staff ka kaam malik Settings > Staff & Roles se chunta hai (na chuna ho to cashier). */
const ROLE_N = { owner: 'Owner', cashier: 'Cashier', waiter: 'Waiter', kitchen: 'Kitchen' };
let VIEWAS = '';
function role() { if (DEMO && VIEWAS) return VIEWAS; if (HUB.role === 'owner') return 'owner'; const r = (db.roles || {})[HUB.uid]; return ROLE_N[r] && r !== 'owner' ? r : 'cashier'; }
const isOwner = () => role() === 'owner';
const canPay = () => ['owner', 'cashier'].includes(role());
/* Hisse 3-5 (stock, kharche, munafa, day close, staff, rider, QR) Irum ki haan tak band (20 Dec) */
const MORE = true, MORE_P = ['stock', 'expenses', 'pl', 'dayclose', 'staff', 'staffone', 'riders', 'qr'];
function allowed(p) { if (!MORE && MORE_P.includes(p)) return false; const r = role(); if (r === 'owner') return true; if (r === 'cashier') return !['settings', 'deleted', 'pl', 'staff', 'staffone', 'qr'].includes(p); if (r === 'waiter') return ['tables', 'order', 'running', 'menu'].includes(p); return p === 'kitchen' || p === 'stock'; }
const homePage = () => ({ waiter: 'tables', kitchen: 'kitchen' }[role()] || 'home');
const S = () => db.setting;
/* ---------- Cloud sync ---------- */
const Cloud = (() => {
  let ready = false, busy = false, tm = null, last = 0;
  async function pull() {
    const S = db.sync; let q = sb.from(TBL).select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(1000);
    if (S.pullAt) q = q.gt('updated_at', S.pullAt);
    let ch = 0, more = true;
    while (more) {
      const { data, error } = await q; if (error) throw error;
      (data || []).forEach(r => {
        S.pullAt = r.updated_at; const k = r.kind + '|' + r.id;
        if (S.dirty[k]) return; // phone ki tabdeeli pehle jayegi
        if (r.kind === 'setting') { if (r.id === 'main') { db.setting = Object.assign(blank().setting, r.data || {}); ch++; } else if (r.id === 'roles') { db.roles = (r.data && r.data.map) || {}; ch++; applyRole(); } return; }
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
    busy = true; last = Date.now(); const S = db.sync;
    try {
      const snap = Object.assign({}, S.dirty), rows = [];
      Object.keys(snap).forEach(k => {
        const i = k.indexOf('|'), kind = k.slice(0, i), id = k.slice(i + 1);
        if (kind === 'setting') { if (HUB.role === 'owner') rows.push({ business_id: HUB.bid, kind, id, data: id === 'roles' ? { map: db.roles } : db.setting, deleted: false }); return; }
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
  function start() { ready = true; addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); setInterval(() => { if (document.hidden) return; if (role() === 'kitchen' || PAGE === 'kitchen' || Date.now() - last > 15000) sync(); }, 5000); sync(); }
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
let GRP = lsJ(LS + 'grp', 'rs'), PAGE = 'home', ARG = null, CUR = null, CAT = '', QRY = '', SDAY = dayKey(), STYPE = 'all', MTAB = 'item', KTAB = 'new';
const TITLES = { kitchen: 'Kitchen Screen', home: 'Dashboard', order: 'New Order', tables: 'Tables', sales: 'Sales History', deleted: 'Deleted Sales', running: 'Running Orders', menu: 'Menu', customers: 'Customers', customer: 'Customer', settings: 'Settings' };
function go(p, arg) {
  if (!allowed(p === 'customer' ? 'customers' : p)) p = homePage();
  PAGE = p; ARG = arg ?? null; QRY = '';
  if (p === 'order' && (!CUR || (CUR.status !== 'new' && !isOpen(CUR)))) CUR = newOrder('dine', '');
  render(); scrollTo(0, 0);
}
function render() {
  if (!KEY) return;
  MEMO = {};
  if (!allowed(PAGE === 'customer' ? 'customers' : PAGE)) PAGE = homePage();
  if (PAGE === 'order' && (!CUR || (CUR.status !== 'new' && !isOpen(CUR)))) CUR = newOrder('dine', '');
  const nb = { order: 'order', tables: 'tables', running: 'tables', sales: 'sales', deleted: 'sales', menu: 'menu', home: 'home' }[PAGE];
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  $('pgTitle').textContent = T(PAGE === 'order' && CUR && CUR.status !== 'new' ? 'Order' : TITLES[PAGE] || 'Dashboard');
  $('bizName').textContent = S().name || 'Restaurant'; $('dName').textContent = S().name || 'Restaurant';
  const fn = PAGES[PAGE] || PAGES.home; $('main').innerHTML = fn(ARG); applyStatic(); Cloud.note(); obar(); kotWatch(); navBadge(); if (PAGE === 'qr') fillQr();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } };
}
function obar() {
  const show = PAGE === 'order' && CUR && (CUR.lines.length || CUR.status !== 'new');
  $('obar').style.display = show ? 'flex' : 'none'; document.body.classList.toggle('ordering', !!show);
  if (!show) return; const c = calc(CUR);
  $('obInfo').textContent = (CUR.type === 'dine' ? (CUR.tableId ? TB(CUR.tableId).name : T('Choose table')) : oLabel(CUR)) + ' · ' + c.qty + ' ' + T('items');
  $('obTotal').textContent = money(c.sub);
  $('obGo').textContent = canPay() ? T('Send KOT') + ' / ' + T('Bill') + ' ›' : T('Send KOT') + ' ›';
}
const dayPaid = d => list('order').filter(o => o.status === 'paid' && o.date === d);
function orderRow(o, extra = '') {
  const c = o.t || calc(o), names = (o.lines || []).map(l => l.qty + ' ' + l.name).join(', ');
  const st = o.status === 'billed' ? `<span class="tag">${T('Bill due')}</span>` : o.status === 'open' ? `<span class="tag m">${T('Running')}</span>` : o.status === 'void' ? `<span class="tag red">${T('Deleted')}</span>` : `<span class="tag ${o.pay && o.pay.method === 'Udhaar' ? 'red' : 'grn'}">${esc(o.pay ? T(o.pay.method) : '')}</span>`;
  return `<div class="row click" data-ord="${o.id}"><div class="l"><b>#${esc(o.no)} · ${esc(oLabel(o))}</b><small>${esc(names).slice(0, 70)}</small><small>${niceTime(o.paidAt || o.created)}${o.by ? ' · ' + esc(o.by) : ''}${o.riderId && db.staff[o.riderId] ? ' · 🛵 ' + esc(db.staff[o.riderId].name) : ''}${extra}</small></div><div class="r"><b>${money(c.total)}</b>${st}</div></div>`;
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
    ${isOwner() ? (() => { const p = plCalc(d, d), low = lowIngs(), rk = readyKots().length, kn = list('kot').filter(k => k.status === 'new' || k.status === 'cooking').length;
      if (!MORE) return `<div class="tiles"><div class="tile click" data-go="kitchen"><span>👨‍🍳 ${T('In kitchen')}</span><b>${kn}</b></div><div class="tile click" data-go="tables"><span>🔔 ${T('Ready to serve')}</span><b>${rk}</b></div></div>`;
      return `<div class="tiles"><div class="tile click" data-go="pl"><span>${T("Today's profit")}</span><b class="${p.net < 0 ? 'rd' : ''}">${money(p.net)}</b></div><div class="tile click" data-go="stock"><span>${T('Low stock')}</span><b class="${low.length ? 'rd' : ''}">${low.length}</b></div>
      <div class="tile click" data-go="kitchen"><span>👨‍🍳 ${T('In kitchen')}</span><b>${kn}</b></div><div class="tile click" data-go="expenses"><span>${T('Expenses')} (${T('Today').toLowerCase()})</span><b>${money(p.exp + p.pur + p.sal)}</b></div></div>
      ${low.length ? `<div class="warnBox click" data-go="stock">📦 ${T('Low stock')}: ${low.slice(0, 6).map(i => esc(i.name)).join(', ')}${low.length > 6 ? '…' : ''}</div>` : ''}`; })() : ''}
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
    const ts = tables(), others = openOrders().filter(o => o.type !== 'dine'), rk = readyKots(), rt = new Set(rk.map(k => (db.order[k.orderId] || {}).tableId).filter(Boolean));
    return `${rk.length ? `<div class="rdyBox"><div class="h2" style="margin-top:0">🔔 ${T('Ready to serve')} (${rk.length})</div>${rk.map(k => `<div class="lrow"><span><b>${esc(kLabel(k))}</b><small class="mu"> · KOT ${k.n} · ${k.items.filter(l => l.qty > 0).map(l => l.qty + ' ' + esc(l.name)).join(', ').slice(0, 60)}</small></span><button class="btn sm gold" data-kst="${k.id}|served">✓ ${T('Served')}</button></div>`).join('')}</div>` : ''}
    <div class="legend"><span><i></i>${T('Free')}</span><span class="lb"><i></i>${T('Busy')}</span><span class="lp"><i></i>${T('Bill due')}</span></div>
    ${ts.length ? `<div class="tgrid">${ts.map(t => { const os = tableOrders(t.id), tot = os.reduce((a, o) => a + calc(o).total, 0), billed = os.length && os.every(o => o.status === 'billed');
      return `<button class="tb ${os.length ? (billed ? 'bill' : 'busy') : ''}" data-table="${t.id}">${rt.has(t.id) ? '<span class="bell">🔔</span>' : ''}<b>${esc(t.name)}</b><small>${os.length ? (billed ? T('Bill') + ' · ' : '') + money(tot) : T('Free')}</small></button>`; }).join('')}</div>` : `<div class="empty">${isOwner() ? '⚙️ ' + T('Settings') + ' → ' + T('Tables list (one per line)') : '—'}</div>`}
    <div class="h2">${T('Take Away')} / ${T('Delivery')}<button class="btn sm gold" data-newtype="take">＋ ${T('Take Away')}</button></div>
    <div class="card">${others.length ? others.map(o => orderRow(o)).join('') : `<div class="empty">${T('No running orders')}</div>`}</div>`;
  },
  kitchen() {
    const now = Date.now(), ks = list('kot');
    const act = ks.filter(k => k.status === 'new' || k.status === 'cooking').sort((a, b) => num(a.sent) - num(b.sent));
    const rdy = ks.filter(k => (k.status === 'ready' || k.status === 'served') && now - num(k.readyAt || k.sent) < 3 * 36e5).sort((a, b) => num(b.readyAt) - num(a.readyAt));
    const L = KTAB === 'ready' ? rdy : act;
    return `<div class="seg ktabs"><button data-ktab="new" class="${KTAB !== 'ready' ? 'on' : ''}">🔥 ${T('New')} / ${T('Cooking')} (${act.length})</button><button data-ktab="ready" class="${KTAB === 'ready' ? 'on' : ''}">✓ ${T('Ready')} (${rdy.length})</button></div>
    <div id="syncNote" class="sync" style="display:none"></div>
    ${L.length ? `<div class="kgrid">${L.map(kCard).join('')}</div>` : `<div class="empty big">👨‍🍳<br>${T('No new orders')}</div>`}`;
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
    <div class="two">${fld('stDel', 'Default delivery charges', s.delCharge, 'number')}${MORE ? fld('stRf', 'Rider fee per delivery', s.riderFee, 'number') : ''}</div>
    <label class="sw">🖨️ ${T('Print KOT on paper')}<input type="checkbox" id="stKotP" ${s.kotPrint !== false ? 'checked' : ''}></label>
    <div class="fld"><label>${T('Printer paper')}</label><select id="stPaper">${opts([['80', '80 mm'], ['58', '58 mm']], s.paper)}</select></div>
    ${area('stTables', 'Tables list (one per line)', tables().map(t => t.name).join('\n'), 'T-1')}
    <button class="btn full" id="stSave">${T('Save')}</button></div>
    <div class="card"><h2>👥 ${T('Staff & Roles')}</h2><button class="btn ghost full" id="stStaff">${T('Owner')} / ${T('Cashier')} / ${T('Waiter')} / ${T('Kitchen')} ›</button></div>`;
  }
};
const curGrp = () => { const s = S(); if (s.ffOn === false && s.rsOn !== false) return 'rs'; if (s.rsOn === false && s.ffOn !== false) return 'ff'; if (s.ffOn === false && s.rsOn === false) return ''; return GRP === 'ff' ? 'ff' : 'rs'; };
const inGrp = x => { const g = curGrp(); return !g || !x.group || x.group === 'all' || x.group === g; };
const itemGrp = i => { const c = db.category[i.catId]; return c ? c : {}; };
const GROUPS = [['rs', 'Restaurant'], ['ff', 'Fast Food'], ['all', 'Both']];
const waNum = p => { let n = String(p || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '92' + n.slice(1); return n; };

/* ---------- Hissa 3: Stock, ingredients, recipe se auto minus, kharche ---------- */
const UNITS = ['kg', 'g', 'litre', 'ml', 'pcs', 'dozen', 'packet'];
const EXP_CATS = ['Rent', 'Electricity', 'Gas', 'Water', 'Kitchen items', 'Packing', 'Transport', 'Repair', 'Cleaning', 'Marketing', 'Other'];
const MPAYS = ['Cash', 'JazzCash', 'EasyPaisa', 'Bank', 'Card'];
const POSTS = ['Cook', 'Waiter', 'Cashier', 'Rider', 'Helper', 'Cleaner', 'Manager', 'Other'];
let MEMO = {}, STAB = 'st', UDAY = dayKey(), EMON = dayKey().slice(0, 7), PLR = 'today', PLF = dayKey(), PLT = dayKey(), DCDAY = dayKey(), RDAY = dayKey();
const fq = q => (Math.round(num(q) * 100) / 100).toLocaleString('en-PK');
const ING = id => db.ingredient[id] || {};
function recipeOf(l) {
  if (l.dealId) { const d = db.deal[l.dealId]; return (d && d.recipe && d.recipe['']) || []; }
  const it = db.item[l.itemId]; if (!it || !it.recipe) return [];
  return it.recipe[l.size || ''] || it.recipe[''] || [];
}
const recCost = r => (r || []).reduce((a, x) => a + num(x.qty) * num(ING(x.ingId).cost), 0);
const lineCost = l => recCost(recipeOf(l)) * num(l.qty);
/* Recipe se kharch: har chalta/bika order (void nahi), ingredient add hone ke baad wale */
function usage(from, to) {
  const k = 'u' + (from || '') + (to || ''); if (MEMO[k]) return MEMO[k];
  const u = {};
  list('order').forEach(o => {
    if (!['paid', 'open', 'billed'].includes(o.status)) return;
    if (from && (o.date < from || o.date > to)) return;
    (o.lines || []).forEach(l => recipeOf(l).forEach(x => { const g = db.ingredient[x.ingId]; if (!g || num(o.created) < num(g.from)) return; u[x.ingId] = (u[x.ingId] || 0) + num(x.qty) * num(l.qty); }));
  });
  return MEMO[k] = u;
}
function stockMap() {
  if (MEMO.st) return MEMO.st;
  const m = {}; list('ingredient').forEach(i => m[i.id] = 0);
  list('purchase').forEach(p => (p.lines || []).forEach(l => { if (m[l.ingId] !== undefined) m[l.ingId] += num(l.qty); }));
  list('adjust').forEach(a => { if (m[a.ingId] !== undefined) m[a.ingId] += num(a.qty); });
  const u = usage(); Object.keys(u).forEach(k => { if (m[k] !== undefined) m[k] -= u[k]; });
  return MEMO.st = m;
}
const lowIngs = () => { const m = stockMap(); return list('ingredient').filter(i => m[i.id] <= num(i.min)); };
const inRange = (d, f, t) => d >= f && d <= t;

/* ---------- Hissa 4: munafa/nuqsan ---------- */
function plCalc(f, t) {
  const os = list('order').filter(o => o.status === 'paid' && inRange(o.date, f, t));
  const r = { n: os.length, sale: 0, gst: 0, disc: 0, svc: 0, del: 0, food: 0, pur: 0, exp: 0, sal: 0, expBy: {} };
  os.forEach(o => { const c = o.t || calc(o); r.sale += num(c.total); r.gst += num(c.gst); r.disc += num(c.disc); r.svc += num(c.svc); r.del += num(c.del); (o.lines || []).forEach(l => r.food += lineCost(l)); });
  list('purchase').filter(p => inRange(p.date, f, t)).forEach(p => r.pur += num(p.total));
  list('expense').filter(e => inRange(e.date, f, t)).forEach(e => { r.exp += num(e.amount); r.expBy[e.cat] = (r.expBy[e.cat] || 0) + num(e.amount); });
  list('spay').filter(p => inRange(p.date, f, t)).forEach(p => r.sal += num(p.amount));
  r.net = r.sale - r.gst - r.pur - r.exp - r.sal;
  r.netFood = r.sale - r.gst - r.food - r.exp - r.sal;
  return r;
}
function plRange() {
  const now = new Date(), d = dayKey();
  if (PLR === 'today') return [d, d];
  if (PLR === 'yday') { const y = dayKey(new Date(Date.now() - 864e5)); return [y, y]; }
  if (PLR === 'week') return [dayKey(new Date(Date.now() - 6 * 864e5)), d];
  if (PLR === 'month') return [d.slice(0, 8) + '01', d];
  if (PLR === 'lmonth') { const a = new Date(now.getFullYear(), now.getMonth() - 1, 1), b = new Date(now.getFullYear(), now.getMonth(), 0); return [dayKey(a), dayKey(b)]; }
  return [PLF <= PLT ? PLF : PLT, PLF <= PLT ? PLT : PLF];
}
/* Staff ka mahina: tankhwah - advance - diya */
function monthSum(st, mon) {
  const ps = list('spay').filter(p => p.staffId === st.id && p.month === mon);
  const adv = ps.filter(p => p.type === 'advance').reduce((a, p) => a + num(p.amount), 0), paid = ps.filter(p => p.type === 'salary').reduce((a, p) => a + num(p.amount), 0);
  return { adv, paid, bal: num(st.salary) - adv - paid };
}
const staffList = () => list('staff').sort((a, b) => (a.off ? 1 : 0) - (b.off ? 1 : 0) || String(a.name).localeCompare(b.name));

/* ---------- Hissa 5: rider hisaab ---------- */
const riders = () => staffList().filter(s => s.post === 'Rider' && !s.off);
function riderDay(rid, d) {
  const os = list('order').filter(o => o.type === 'del' && o.riderId === rid && o.status === 'paid' && o.date === d);
  const cash = os.filter(o => o.pay && o.pay.method === 'Cash').reduce((a, o) => a + oTotal(o), 0);
  const sub = list('rsub').filter(x => x.riderId === rid && x.date === d).reduce((a, x) => a + num(x.amount), 0);
  const run = openOrders().filter(o => o.type === 'del' && o.riderId === rid);
  return { os, n: os.length, cash, sub, bal: cash - sub, fee: os.length * num(S().riderFee), dc: os.reduce((a, o) => a + num((o.t || calc(o)).del), 0), run };
}
function dayCash(d) {
  const ps = dayPaid(d), by = {}; ps.forEach(o => { const m = o.pay ? o.pay.method : 'Cash'; by[m] = (by[m] || 0) + oTotal(o); });
  const cashSale = by.Cash || 0;
  const udh = list('payment').filter(p => p.date === d && (p.method || 'Cash') === 'Cash').reduce((a, p) => a + num(p.amount), 0);
  const exp = list('expense').filter(e => e.date === d && e.method === 'Cash').reduce((a, e) => a + num(e.amount), 0);
  const pur = list('purchase').filter(p => p.date === d && p.method === 'Cash').reduce((a, p) => a + num(p.total), 0);
  const sal = list('spay').filter(p => p.date === d && p.method === 'Cash').reduce((a, p) => a + num(p.amount), 0);
  const rider = riders().reduce((a, r) => a + Math.max(0, riderDay(r.id, d).bal), 0);
  return { by, total: ps.reduce((a, o) => a + oTotal(o), 0), n: ps.length, cashSale, udh, exp, pur, sal, rider };
}

Object.assign(PAGES, {
  stock() {
    const own = isOwner(), m = stockMap();
    const tabs = [['st', 'Stock'], ['pur', 'Purchases'], ['rec', 'Recipes'], ['use', 'Usage']].filter(([k]) => role() !== 'kitchen' || k === 'st' || k === 'use');
    if (!tabs.some(t => t[0] === STAB)) STAB = 'st';
    let body = '';
    if (STAB === 'st') {
      const ings = list('ingredient').sort((a, b) => ((m[a.id] <= num(a.min)) ? 0 : 1) - ((m[b.id] <= num(b.min)) ? 0 : 1) || String(a.name).localeCompare(b.name));
      const val = ings.reduce((a, i) => a + Math.max(0, m[i.id]) * num(i.cost), 0), low = ings.filter(i => m[i.id] <= num(i.min)).length;
      body = `<div class="tiles"><div class="tile"><span>${T('Stock value')}</span><b>${money(val)}</b></div><div class="tile"><span>${T('Low stock')}</span><b class="${low ? 'rd' : ''}">${low}</b></div></div>
      ${own ? `<div class="btns" style="margin:0 0 12px"><button class="btn gold" data-act="newPur">＋ ${T('Purchase')}</button><button class="btn ghost" data-act="newIng">＋ ${T('Ingredient')}</button></div>` : ''}
      <div class="card">${ings.length ? ings.map(i => { const q = m[i.id], lw = q <= num(i.min); return `<div class="row click" data-ing="${i.id}"><div class="l"><b>${esc(i.name)} ${lw ? `<span class="tag red">${q <= 0 ? T('Finished') : T('Low')}</span>` : ''}</b><small>${T('Min')} ${fq(i.min)} ${esc(i.unit)} · ${money(i.cost)}/${esc(i.unit)}</small></div><div class="r"><b class="${lw ? 'rd' : ''}">${fq(q)}</b><small>${esc(i.unit)}</small></div></div>`; }).join('') : `<div class="empty">—</div>`}</div>`;
    } else if (STAB === 'pur') {
      const ps = list('purchase').sort((a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at)).slice(0, 150);
      const mon = dayKey().slice(0, 7), mt = list('purchase').filter(p => String(p.date).startsWith(mon)).reduce((a, p) => a + num(p.total), 0);
      body = `<div class="hcard"><span>${T('Purchases')} · ${T('This month')}</span><b>${money(mt)}</b></div>${own ? `<button class="btn gold full" data-act="newPur" style="margin-bottom:12px">＋ ${T('Purchase')}</button>` : ''}
      <div class="card">${ps.length ? ps.map(p => `<div class="row${own ? ' click' : ''}" data-pur="${p.id}"><div class="l"><b>${esc(p.supplier || T('Purchase'))}</b><small>${(p.lines || []).map(l => esc(ING(l.ingId).name || '?') + ' ' + fq(l.qty) + ' ' + esc(ING(l.ingId).unit || '')).join(', ').slice(0, 90)}</small><small>${niceDay(p.date)} · ${esc(T(p.method || 'Cash'))}${p.by ? ' · ' + esc(p.by) : ''}</small></div><div class="r"><b>${money(p.total)}</b>${p.method === 'Credit' ? `<span class="tag red">${T('Credit')}</span>` : ''}</div></div>`).join('') : `<div class="empty">—</div>`}</div>`;
    } else if (STAB === 'rec') {
      const cats = list('category').sort((a, b) => num(a.sort) - num(b.sort));
      const row = (x, isDeal) => { const r = x.recipe || {}, keys = !isDeal && x.sizes && x.sizes.length ? x.sizes.map(s => s.n) : [''], has = keys.some(k => (r[k] || r[''] || []).length);
        const k0 = keys[keys.length - 1], c = recCost(r[k0] || r['']), pr = !isDeal && x.sizes && x.sizes.length ? num(x.sizes[x.sizes.length - 1].p) : num(x.price);
        return `<div class="mitem${own ? ' click' : ''}" data-rec="${isDeal ? 'd:' : ''}${x.id}"><div class="ic">${icon(x)}</div><div class="l"><b>${esc(x.name)}${k0 ? ' <small>(' + esc(k0) + ')</small>' : ''}</b><small>${has ? (r[k0] || r[''] || []).map(y => esc(ING(y.ingId).name || '?') + ' ' + fq(y.qty) + ' ' + esc(ING(y.ingId).unit || '')).join(', ').slice(0, 80) : '⚠️ ' + T('No recipe')}</small></div><div class="r">${has ? `<b>${money(c)}</b><small>${pr ? Math.round(c / pr * 100) + '% ' + T('cost') : ''}</small>` : ''}</div></div>`; };
      body = `<div class="hint">${T('Recipe: what goes in ONE plate. When it sells, stock goes down by itself.')}</div>` + cats.map(c => { const its = list('item').filter(i => i.catId === c.id).sort((a, b) => String(a.name).localeCompare(b.name)); return its.length ? `<div class="sub">${esc(c.name)}</div><div class="card">${its.map(i => row(i)).join('')}</div>` : ''; }).join('')
        + (list('deal').length ? `<div class="sub">${T('Deals')}</div><div class="card">${list('deal').map(d => row(d, 1)).join('')}</div>` : '');
    } else {
      const u = usage(UDAY, UDAY), ad = list('adjust').filter(a => a.date === UDAY && num(a.qty) < 0);
      const ks = Object.keys(u).filter(k => db.ingredient[k]).sort((a, b) => u[b] * num(ING(b).cost) - u[a] * num(ING(a).cost));
      body = `<div class="fld"><label>${T('Date')}</label><input type="date" id="uDay" value="${UDAY}" max="${dayKey()}"></div>
      <div class="h2" style="margin-top:4px">${T('Used in food (recipe)')}</div><div class="card">${ks.length ? ks.map(k => `<div class="row"><div class="l"><b>${esc(ING(k).name)}</b></div><div class="r"><b>${fq(u[k])} ${esc(ING(k).unit)}</b><small>${money(u[k] * num(ING(k).cost))}</small></div></div>`).join('') : `<div class="empty">—</div>`}</div>
      <div class="h2">${T('Waste / Adjust')}</div><div class="card">${ad.length ? ad.map(a => `<div class="row"><div class="l"><b>${esc(ING(a.ingId).name)}</b><small>${esc(T(a.reason || ''))}${a.by ? ' · ' + esc(a.by) : ''}</small></div><div class="r"><b class="rd">${fq(a.qty)} ${esc(ING(a.ingId).unit)}</b></div></div>`).join('') : `<div class="empty">—</div>`}</div>`;
    }
    return `<div class="seg">${tabs.map(([k, l]) => `<button data-stab="${k}" class="${STAB === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>${body}`;
  },
  expenses() {
    const own = isOwner(), es = list('expense').filter(e => String(e.date).startsWith(EMON)).sort((a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at));
    const tot = es.reduce((a, e) => a + num(e.amount), 0), by = {}; es.forEach(e => by[e.cat] = (by[e.cat] || 0) + num(e.amount));
    return `<div class="fld"><label>${T('Month')}</label><input type="month" id="eMon" value="${EMON}" max="${dayKey().slice(0, 7)}"></div>
    <div class="hcard"><span>${T('Expenses')} · ${es.length}</span><b>${money(tot)}</b><small>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, v]) => esc(T(c)) + ' ' + money(v)).join(' · ')}</small></div>
    <button class="btn gold full" data-act="newExp" style="margin-bottom:12px">＋ ${T('Expense')}</button>
    <div class="card">${es.length ? es.map(e => `<div class="row${own || e.by === HUB.user ? ' click' : ''}" data-exp="${e.id}"><div class="l"><b>${esc(T(e.cat))}</b><small>${niceDay(e.date)} · ${esc(T(e.method || 'Cash'))}${e.note ? ' · ' + esc(e.note) : ''}${e.by ? ' · ' + esc(e.by) : ''}</small></div><div class="r"><b>${money(e.amount)}</b></div></div>`).join('') : `<div class="empty">—</div>`}</div>`;
  },
  pl() {
    const [f, t] = plRange(), r = plCalc(f, t), pct = v => r.sale ? ' <small>(' + Math.round(v / r.sale * 100) + '%)</small>' : '';
    let daily = '';
    if (f !== t) {
      const ds = []; for (let d = new Date(t + 'T12:00'); dayKey(d) >= f && ds.length < 62; d = new Date(d.getTime() - 864e5)) ds.push(dayKey(d));
      const rows = ds.map(d => [d, plCalc(d, d)]).filter(([, x]) => x.sale || x.pur || x.exp || x.sal), mx = Math.max(1, ...rows.map(([, x]) => x.sale));
      daily = rows.length ? `<div class="h2">${T('Day by day')}</div><div class="card">${rows.map(([d, x]) => `<div class="drow"><span>${niceDay(d).replace(/ \d{4}$/, '')}</span><div class="bar"><i style="width:${Math.round(x.sale / mx * 100)}%"></i></div><b class="${x.net < 0 ? 'rd' : 'g'}">${money(x.net)}</b><small>${money(x.sale)}</small></div>`).join('')}</div>` : '';
    }
    return `<div class="seg">${[['today', 'Today'], ['yday', 'Yesterday'], ['week', '7 days'], ['month', 'This month'], ['lmonth', 'Last month'], ['custom', 'Dates']].map(([k, l]) => `<button data-plr="${k}" class="${PLR === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>
    ${PLR === 'custom' ? `<div class="two">${`<div class="fld"><label>${T('From')}</label><input type="date" id="plF" value="${PLF}" max="${dayKey()}"></div><div class="fld"><label>${T('To')}</label><input type="date" id="plT" value="${PLT}" max="${dayKey()}"></div>`}</div>` : ''}
    <div class="hcard ${r.net < 0 ? 'loss' : ''}"><span>${r.net < 0 ? T('Loss') : T('Net profit')} · ${niceDay(f)}${f !== t ? ' – ' + niceDay(t) : ''}</span><b>${money(r.net)}</b><small>${r.n} ${T('Orders').toLowerCase()} · ${T('Sale')} ${money(r.sale)}</small></div>
    <div class="card pl">
      <div class="lr"><span>${T('Total sale')}</span><b>${money(r.sale)}</b></div>
      ${r.gst ? `<div class="lr m"><span>− GST (${T('tax, not income')})</span><b>${money(r.gst)}</b></div>` : ''}
      <div class="lr m"><span>− ${T('Purchases')} (${T('stock bought')})</span><b>${money(r.pur)}${pct(r.pur)}</b></div>
      <div class="lr m"><span>− ${T('Expenses')}</span><b>${money(r.exp)}${pct(r.exp)}</b></div>
      ${Object.entries(r.expBy).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="lr s"><span>${esc(T(c))}</span><span>${money(v)}</span></div>`).join('')}
      <div class="lr m"><span>− ${T('Staff salary & advance')}</span><b>${money(r.sal)}${pct(r.sal)}</b></div>
      <div class="lr gt"><span>${r.net < 0 ? T('Loss') : T('Net profit')}</span><b class="${r.net < 0 ? 'rd' : 'g'}">${money(r.net)}</b></div>
    </div>
    <div class="card pl"><div class="lr"><span>🍳 ${T('Food cost (from recipes)')}</span><b>${money(r.food)}${pct(r.food)}</b></div>
      <div class="lr"><span>${T('Profit by food cost')}</span><b class="${r.netFood < 0 ? 'rd' : 'g'}">${money(r.netFood)}</b></div>
      <div class="hint" style="margin:6px 0 0">${T('Food cost = recipe × ingredient rate. Purchases = what you paid for stock.')}</div>
      ${r.disc || r.svc || r.del ? `<div class="lr s"><span>${T('Discount')} ${money(r.disc)} · ${T('Service charge')} ${money(r.svc)} · ${T('Delivery charges')} ${money(r.del)}</span></div>` : ''}</div>
    ${daily}`;
  },
  dayclose() {
    const d = DCDAY, c = db.close[d], x = dayCash(d), own = isOwner();
    const prev = list('close').filter(y => y.date < d).sort((a, b) => String(b.date).localeCompare(a.date))[0];
    const opening = c ? num(c.opening) : prev ? num(prev.counted) - num(prev.takeOut) : num(DCOPEN[d]);
    const expct = opening + x.cashSale - x.rider + x.udh - x.exp - x.pur - x.sal;
    const run = d === dayKey() ? openOrders().length : 0;
    const hist = list('close').sort((a, b) => String(b.date).localeCompare(a.date)).slice(0, 20);
    return `<div class="fld"><label>${T('Date')}</label><input type="date" id="dcDay" value="${d}" max="${dayKey()}"></div>
    ${run ? `<div class="warnBox">⏳ ${run} ${T('orders are still running. Finish them before closing.')}</div>` : ''}
    <div class="hcard"><span>${T('Total sale')} · ${x.n} ${T('Orders').toLowerCase()}</span><b>${money(x.total)}</b><small>${PAYS.filter(m => x.by[m]).map(m => T(m) + ' ' + money(x.by[m])).join(' · ')}</small></div>
    <div class="card pl"><h2>💵 ${T('Cash in drawer')}</h2>
      <div class="lr"><span>${T('Opening cash')}</span>${!c && !prev ? `<input id="dcOpen" class="mini" type="number" inputmode="decimal" value="${opening || ''}" placeholder="0">` : `<b>${money(opening)}</b>`}</div>
      <div class="lr"><span>+ ${T('Cash sale')}</span><b>${money(x.cashSale)}</b></div>
      ${x.rider ? `<div class="lr m"><span>− ${T('Cash still with riders')}</span><b>${money(x.rider)}</b></div>` : ''}
      <div class="lr"><span>+ ${T('Udhaar received (cash)')}</span><b>${money(x.udh)}</b></div>
      <div class="lr m"><span>− ${T('Expenses')} (cash)</span><b>${money(x.exp)}</b></div>
      <div class="lr m"><span>− ${T('Purchases')} (cash)</span><b>${money(x.pur)}</b></div>
      <div class="lr m"><span>− ${T('Staff salary & advance')} (cash)</span><b>${money(x.sal)}</b></div>
      <div class="lr gt"><span>${T('Cash should be')}</span><b>${money(expct)}</b></div></div>
    ${c ? `<div class="card closed"><h2>🔒 ${T('Day closed')}</h2><div class="lr"><span>${T('Cash counted')}</span><b>${money(c.counted)}</b></div><div class="lr"><span>${T('Difference')}</span><b class="${num(c.diff) < 0 ? 'rd' : 'g'}">${num(c.diff) > 0 ? '+' : ''}${money(c.diff)}</b></div>${num(c.takeOut) ? `<div class="lr"><span>${T('Cash taken out (owner / bank)')}</span><b>${money(c.takeOut)}</b></div><div class="lr"><span>${T('Left in drawer for tomorrow')}</span><b>${money(num(c.counted) - num(c.takeOut))}</b></div>` : ''}<small>${esc(c.by || '')} · ${niceTime(c.at)}${c.note ? ' · ' + esc(c.note) : ''}</small>${own ? `<div class="btns"><button class="btn ghost" data-act="dcReopen">↩ ${T('Reopen day')}</button></div>` : ''}</div>`
      : `<div class="card"><h2>🔒 ${T('Close day')}</h2>${fld('dcCount', 'Cash counted', '', 'number')}<div class="hint" id="dcDiff" style="font-size:15px;font-weight:700"></div>${fld('dcOut', 'Cash taken out (owner / bank)', '', 'number')}${fld('dcNote', 'Note', '')}<button class="btn full" data-act="dcClose" data-exp="${expct}" data-open="${opening}">🔒 ${T('Close day')}</button></div>`}
    ${hist.length ? `<div class="h2">${T('Closed days')}</div><div class="card">${hist.map(h => `<div class="row click" data-dc="${h.date}"><div class="l"><b>${niceDay(h.date)}</b><small>${T('Sale')} ${money(h.sale)} · ${esc(h.by || '')}</small></div><div class="r"><b>${money(h.counted)}</b><small class="${num(h.diff) < 0 ? 'rd' : ''}">${num(h.diff) ? (num(h.diff) > 0 ? '+' : '') + money(h.diff) : '✓'}</small></div></div>`).join('')}</div>` : ''}`;
  },
  staff() {
    const mon = dayKey().slice(0, 7), ss = staffList();
    let tot = 0, bal = 0; ss.filter(s => !s.off).forEach(s => { tot += num(s.salary); bal += monthSum(s, mon).bal; });
    return `<div class="hcard"><span>${T('Salaries')} · ${MONTHS[+mon.slice(5) - 1]} ${mon.slice(0, 4)}</span><b>${money(tot)}</b><small>${T('Still to pay')}: ${money(bal)}</small></div>
    <button class="btn gold full" data-act="newStaff" style="margin-bottom:12px">＋ ${T('Add staff')}</button>
    <div class="card">${ss.length ? ss.map(s => { const m = monthSum(s, mon); return `<div class="row click" data-staff="${s.id}"><div class="l"><b>${esc(s.name)}${s.off ? ' <span class="tag red">OFF</span>' : ''}</b><small>${esc(T(s.post))} · ${money(s.salary)}/${T('month')}${s.phone ? ' · ' + esc(s.phone) : ''}</small></div><div class="r">${m.adv ? `<small>${T('Advance')} ${money(m.adv)}</small>` : ''}<b class="${m.bal > 0 ? 'rd' : 'g'}">${m.bal > 0 ? money(m.bal) : '✓'}</b></div></div>`; }).join('') : `<div class="empty">—</div>`}</div>`;
  },
  staffone(id) {
    const s = db.staff[id]; if (!s) return PAGES.staff();
    const mon = dayKey().slice(0, 7), m = monthSum(s, mon), ps = list('spay').filter(p => p.staffId === id).sort((a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at));
    return `<div class="card"><h2>${esc(s.name)}<button class="btn sm ghost" data-act="editStaff" data-id="${id}">✏️</button></h2><div class="mu">${esc(T(s.post))}${s.phone ? ' · 📞 ' + esc(s.phone) : ''}${s.joined ? ' · ' + T('Joined') + ' ' + niceDay(s.joined) : ''}</div>
    <div class="tot"><div><span>${T('Salary')} (${MONTHS[+mon.slice(5) - 1]})</span><b>${money(s.salary)}</b></div><div><span>${T('Advance')}</span><b>${money(m.adv)}</b></div><div><span>${T('Paid')}</span><b class="g">${money(m.paid)}</b></div><div class="gt"><span>${T('Still to pay')}</span><span>${money(m.bal)}</span></div></div>
    <div class="btns"><button class="btn gold" data-act="paySal" data-id="${id}">💵 ${T('Pay salary')}</button><button class="btn ghost" data-act="payAdv" data-id="${id}">${T('Give advance')}</button></div></div>
    ${s.post === 'Rider' ? `<button class="btn ghost full" data-go="riders" style="margin-bottom:12px">🛵 ${T('Rider account')}</button>` : ''}
    <div class="h2">${T('Payments')}</div><div class="card">${ps.length ? ps.map(p => `<div class="row"><div class="l"><b>${T(p.type === 'advance' ? 'Advance' : 'Salary')} · ${money(p.amount)}</b><small>${niceDay(p.date)} · ${esc(T(p.method || 'Cash'))} · ${MONTHS[+String(p.month).slice(5) - 1] || ''}${p.note ? ' · ' + esc(p.note) : ''}</small></div><div class="r"><button class="btn sm red" data-act="delSpay" data-id="${p.id}">✕</button></div></div>`).join('') : `<div class="empty">—</div>`}</div>`;
  },
  riders() {
    const d = RDAY, rs = riders(), unas = openOrders().filter(o => o.type === 'del' && !o.riderId);
    return `<div class="fld"><label>${T('Date')}</label><input type="date" id="rDay" value="${d}" max="${dayKey()}"></div>
    ${!rs.length ? `<div class="card"><div class="empty">🛵 ${T('No riders. Add staff with post "Rider" in Staff & Salary.')}</div>${isOwner() ? `<button class="btn gold full" data-go="staff">${T('Staff & Salary')}</button>` : ''}</div>` : ''}
    ${unas.length ? `<div class="warnBox">🛵 ${unas.length} ${T('delivery orders have no rider')}: ${unas.map(o => `<button class="btn sm ghost" data-ord="${o.id}">${esc(oLabel(o))}</button>`).join(' ')}</div>` : ''}
    ${rs.map(r => { const x = riderDay(r.id, d); return `<div class="card"><h2>🛵 ${esc(r.name)}${r.phone ? `<a class="btn sm wa" href="https://wa.me/${waNum(r.phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</h2>
      <div class="tot"><div><span>${T('Deliveries')}</span><b>${x.n}</b></div><div><span>${T('Cash collected')}</span><b>${money(x.cash)}</b></div><div><span>${T('Cash submitted')}</span><b class="g">${money(x.sub)}</b></div><div class="gt"><span>${T('Cash with rider')}</span><span class="${x.bal > 0 ? 'rd' : ''}">${money(x.bal)}</span></div>
      ${num(S().riderFee) ? `<div><span>${T('Rider fee')} (${x.n} × ${money(S().riderFee)})</span><b>${money(x.fee)}</b></div>` : ''}</div>
      ${x.run.length ? `<div class="sub">${T('On the way')}</div>${x.run.map(o => orderRow(o)).join('')}` : ''}
      ${x.os.length ? `<div class="sub">${T('Delivered')}</div>${x.os.slice(0, 30).map(o => orderRow(o)).join('')}` : ''}
      <div class="btns"><button class="btn gold" data-act="rsub" data-id="${r.id}" data-bal="${x.bal}">💵 ${T('Cash received from rider')}</button></div></div>`; }).join('')}`;
  },
  qr() {
    const s = S(); if (!s.qrToken && !DEMO) { s.qrToken = rndTok(); putSetting(); }
    const ts = tables();
    return `<div class="card"><h2>🔳 ${T('Table QR Menu')}</h2><div class="hint" style="margin:0 0 10px">${T('Customer scans the QR on the table and sees your menu with photos and prices on his phone. Orders are given to the waiter.')}</div>
    <div class="btns"><button class="btn gold" data-act="qrPrint">🖨️ ${T('Print all QR')}</button><a class="btn ghost" href="${esc(qrLink(ts[0] ? ts[0].name : ''))}" target="_blank" rel="noopener">👁 ${T('Open menu')}</a></div>
    ${DEMO ? `<div class="hint" style="margin-top:8px">${T('Demo: the menu opens only on this phone.')}</div>` : `<div class="btns"><button class="btn ghost sm" data-act="qrNew">↻ ${T('New QR codes (old ones stop)')}</button></div>`}</div>
    <div class="qgrid">${ts.map(t => `<div class="qcard"><div class="qrc" data-qr="${esc(qrLink(t.name))}"></div><b>${esc(t.name)}</b><small>${T('Scan for menu')}</small></div>`).join('') || `<div class="empty">—</div>`}</div>`;
  }
});
Object.assign(TITLES, { stock: 'Stock & Recipes', expenses: 'Expenses', pl: 'Profit & Loss', dayclose: 'Day Close', staff: 'Staff & Salary', staffone: 'Staff', riders: 'Riders', qr: 'Table QR Menu' });
const rndTok = () => { const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
function qrLink(tname) { const base = new URL('menu.html', location.href).href.split('?')[0]; return DEMO ? base + '?demo=1&t=' + encodeURIComponent(tname) : base + '?r=' + (S().qrToken || '') + '&t=' + encodeURIComponent(tname); }
let QRLIB = null;
function loadQr() { return QRLIB || (QRLIB = new Promise((ok, no) => { if (window.qrcode) return ok(); const t = document.createElement('script'); t.src = 'qrcode.js'; t.onload = ok; t.onerror = no; document.head.appendChild(t); })); }
function qrSvg(txt) { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
function fillQr() { const els = document.querySelectorAll('[data-qr]'); if (!els.length) return; loadQr().then(() => els.forEach(el => { el.innerHTML = qrSvg(el.dataset.qr); })).catch(() => { }); }
function printQr() {
  loadQr().then(() => {
    const s = S();
    $('printArea').innerHTML = `<style>@page{size:A4;margin:10mm}</style><div class="qprint">${tables().map(t => `<div class="qp"><div class="qn">${esc(s.name || 'Restaurant')}</div>${qrSvg(qrLink(t.name))}<div class="qt">${esc(t.name)}</div><div class="qs">Scan for Menu · Menu dekhne ke liye scan karein</div></div>`).join('')}</div>`;
    setTimeout(() => { try { window.print(); } catch (e) { } }, 80);
  });
}

/* ---------- Forms (hissa 3-5) ---------- */
function ingForm(id) {
  const o = id ? Object.assign({}, db.ingredient[id]) : { unit: 'kg', min: 0, cost: 0 };
  openSheet(T(id ? 'Ingredient' : 'Add ingredient'), `${fld('gN', 'Name', o.name, 'text', 'Chicken')}<div class="two"><div class="fld"><label>${T('Unit')}</label><select id="gU">${opts(UNITS.map(u => [u, u]), o.unit)}</select></div>${fld('gC', 'Rate per unit (Rs)', o.cost, 'number')}</div>
    <div class="two">${fld('gM', 'Low stock alert at', o.min, 'number')}${id ? '' : fld('gO', 'Stock now', '', 'number')}</div>
    <div class="btns"><button class="btn" id="gSave">${T('Save')}</button>${id ? `<button class="btn red" id="gDel">${T('Delete')}</button>` : ''}</div>`);
  $('gSave').onclick = () => {
    const n = gv('gN'); if (!n) return toast('Fill required fields');
    Object.assign(o, { name: n, unit: gv('gU'), cost: num(gv('gC')), min: num(gv('gM')) }); if (!id) o.from = Date.now();
    put('ingredient', o); if (!id && num(gv('gO'))) put('adjust', { ingId: o.id, qty: num(gv('gO')), reason: 'Opening stock', date: dayKey() });
    closeSheet(); toast('Saved'); render();
  };
  if (id) $('gDel').onclick = () => { if (confirm(T('Are you sure?'))) { del('ingredient', id); closeSheet(); render(); } };
}
function ingSheet(id) {
  const g = db.ingredient[id]; if (!g) return; const q = stockMap()[id];
  const hist = [...list('purchase').filter(p => (p.lines || []).some(l => l.ingId === id)).map(p => ({ d: p.date, at: p.at, q: (p.lines.find(l => l.ingId === id) || {}).qty, t: (p.supplier || T('Purchase')) })), ...list('adjust').filter(a => a.ingId === id).map(a => ({ d: a.date, at: a.at, q: a.qty, t: T(a.reason || 'Adjust') + (a.by ? ' · ' + a.by : '') }))].sort((a, b) => String(b.d).localeCompare(a.d) || num(b.at) - num(a.at)).slice(0, 25);
  openSheet(g.name, `<div class="tot"><div class="gt"><span>${T('Stock now')}</span><span class="${q <= num(g.min) ? 'rd' : ''}">${fq(q)} ${esc(g.unit)}</span></div><div><span>${T('Rate')}</span><b>${money(g.cost)}/${esc(g.unit)}</b></div><div><span>${T('Used today')}</span><b>${fq(usage(dayKey(), dayKey())[id] || 0)} ${esc(g.unit)}</b></div></div>
    <div class="btns"><button class="btn ghost" id="iWaste">🗑️ ${T('Waste / Use')}</button>${role() !== 'kitchen' ? `<button class="btn ghost" id="iCount">🔢 ${T('Stock count')}</button>` : ''}</div>
    ${isOwner() ? `<div class="btns"><button class="btn gold" id="iPur">＋ ${T('Purchase')}</button><button class="btn ghost" id="iEdit">✏️ ${T('Edit')}</button></div>` : ''}
    <div class="sub">${T('History')}</div>${hist.map(h => `<div class="row"><div class="l"><b>${esc(h.t)}</b><small>${niceDay(h.d)}</small></div><div class="r"><b class="${num(h.q) < 0 ? 'rd' : 'g'}">${num(h.q) > 0 ? '+' : ''}${fq(h.q)}</b></div></div>`).join('') || '<div class="empty">—</div>'}`);
  $('iWaste').onclick = () => adjForm(id, 'waste');
  if ($('iCount')) $('iCount').onclick = () => adjForm(id, 'count');
  if ($('iPur')) $('iPur').onclick = () => purForm(id);
  if ($('iEdit')) $('iEdit').onclick = () => ingForm(id);
}
function adjForm(id, mode) {
  const g = db.ingredient[id], q = stockMap()[id];
  openSheet(g.name + ' · ' + T(mode === 'waste' ? 'Waste / Use' : 'Stock count'), mode === 'waste'
    ? `${fld('aQ', 'Quantity' + ' (' + g.unit + ')', '', 'number')}<div class="fld"><label>${T('Reason')}</label><select id="aR">${opts(['Waste', 'Spoiled', 'Staff meal', 'Other'].map(r => [r, T(r)]), 'Waste')}</select></div><button class="btn full" id="aOk">${T('Save')}</button>`
    : `<div class="hint">${T('Stock now')} (${T('app')}): <b>${fq(q)} ${esc(g.unit)}</b></div>${fld('aQ', 'Actual stock' + ' (' + g.unit + ')', '', 'number')}<button class="btn full" id="aOk">${T('Save')}</button>`);
  $('aOk').onclick = () => {
    const v = num(gv('aQ')); if (!gv('aQ') || (mode === 'waste' && v <= 0)) return toast('Fill required fields');
    if (mode === 'waste') put('adjust', { ingId: id, qty: -v, reason: gv('aR'), date: dayKey() });
    else if (v - q) put('adjust', { ingId: id, qty: Math.round((v - q) * 1000) / 1000, reason: 'Stock count', date: dayKey() });
    closeSheet(); toast('Saved'); render();
  };
}
function purForm(firstIng, editId) {
  const ings = list('ingredient').sort((a, b) => String(a.name).localeCompare(b.name));
  if (!ings.length) return toast(T('Add ingredient') + ' ' + T('first'));
  const old = editId ? db.purchase[editId] : null;
  const lines = old ? old.lines.map(l => Object.assign({}, l)) : [{ ingId: firstIng || ings[0].id, qty: '', amt: '' }];
  const sups = [...new Set(list('purchase').map(p => p.supplier).filter(Boolean))];
  const draw = () => {
    const keep = { d: $('pD') ? gv('pD') : old ? old.date : dayKey(), s: $('pS') ? gv('pS') : old ? old.supplier : '', m: $('pM') ? gv('pM') : old ? old.method : 'Cash' };
    const tot = lines.reduce((a, l) => a + num(l.amt), 0);
    openSheet(T('Purchase'), `<div class="two">${fld('pD', 'Date', keep.d, 'date')}<div class="fld"><label>${T('Supplier')}</label><input id="pS" list="pSl" value="${esc(keep.s)}"><datalist id="pSl">${sups.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div></div>
      ${lines.map((l, i) => `<div class="pl3"><select data-pi="${i}" data-k="ingId">${opts(ings.map(g => [g.id, g.name + ' (' + g.unit + ')']), l.ingId)}</select><input data-pi="${i}" data-k="qty" type="number" inputmode="decimal" placeholder="${T('Qty')}" value="${esc(l.qty)}"><input data-pi="${i}" data-k="amt" type="number" inputmode="decimal" placeholder="Rs" value="${esc(l.amt)}"><button class="x" data-prm="${i}">✕</button></div>`).join('')}
      <button class="btn ghost sm" id="pAdd">＋ ${T('Line')}</button>
      <div class="tot"><div class="gt"><span>${T('Total')}</span><span>${money(tot)}</span></div></div>
      <div class="fld"><label>${T('Payment method')}</label><select id="pM">${opts([...MPAYS, 'Credit'].map(m => [m, T(m)]), keep.m)}</select></div>
      <div class="btns"><button class="btn" id="pOk">${T('Save')}</button>${old ? `<button class="btn red" id="pDel">${T('Delete')}</button>` : ''}</div>`);
    $('shBody').querySelectorAll('[data-pi]').forEach(e => e.oninput = e.onchange = () => { lines[+e.dataset.pi][e.dataset.k] = e.value; if (e.dataset.k !== 'ingId') { const t = lines.reduce((a, l) => a + num(l.amt), 0); $('shBody').querySelector('.tot .gt span:last-child').textContent = money(t); } });
    $('shBody').querySelectorAll('[data-prm]').forEach(b => b.onclick = () => { if (lines.length > 1) { lines.splice(+b.dataset.prm, 1); draw(); } });
    $('pAdd').onclick = () => { lines.push({ ingId: ings[0].id, qty: '', amt: '' }); draw(); };
    $('pOk').onclick = () => {
      const ls = lines.filter(l => num(l.qty) > 0).map(l => ({ ingId: l.ingId, qty: num(l.qty), amt: num(l.amt) })); if (!ls.length) return toast('Fill required fields');
      const p = old ? old : {}; Object.assign(p, { date: gv('pD') || dayKey(), supplier: gv('pS'), lines: ls, total: ls.reduce((a, l) => a + l.amt, 0), method: gv('pM') });
      put('purchase', p);
      ls.forEach(l => { const g = db.ingredient[l.ingId]; if (g && l.amt) { g.cost = Math.round(l.amt / l.qty * 100) / 100; put('ingredient', g); } });
      closeSheet(); toast('Saved'); render();
    };
    if ($('pDel')) $('pDel').onclick = () => { if (confirm(T('Are you sure?'))) { del('purchase', old.id); closeSheet(); render(); } };
  };
  draw();
}
function recipeForm(key) {
  const isDeal = key.startsWith('d:'), id = isDeal ? key.slice(2) : key, x = isDeal ? db.deal[id] : db.item[id]; if (!x) return;
  const ings = list('ingredient').sort((a, b) => String(a.name).localeCompare(b.name));
  if (!ings.length) return toast(T('Add ingredient') + ' ' + T('first'));
  const keys = !isDeal && x.sizes && x.sizes.length ? x.sizes.map(s => s.n) : [''];
  const rec = {}; keys.forEach(k => rec[k] = ((x.recipe || {})[k] || (x.recipe || {})[''] || []).map(r => Object.assign({}, r)));
  const draw = () => {
    openSheet(T('Recipe') + ' · ' + x.name, `<div class="hint">${T('Recipe: what goes in ONE plate. When it sells, stock goes down by itself.')}</div>` + keys.map(k => `<div class="sub">${k ? esc(k) : T('One plate')} · ${money(recCost(rec[k]))}</div>
      ${rec[k].map((r, i) => `<div class="pl3 r2"><select data-rk="${esc(k)}" data-ri="${i}" data-f="ingId">${opts(ings.map(g => [g.id, g.name]), r.ingId)}</select><input data-rk="${esc(k)}" data-ri="${i}" data-f="qty" type="number" inputmode="decimal" step="any" value="${esc(r.qty)}" placeholder="${T('Qty')}"><span class="un">${esc(ING(r.ingId).unit || '')}</span><button class="x" data-rrm="${esc(k)}|${i}">✕</button></div>`).join('')}
      <button class="btn ghost sm" data-radd="${esc(k)}">＋ ${T('Ingredient')}</button>`).join('') + `<button class="btn full" id="rOk" style="margin-top:14px">${T('Save')}</button>`);
    $('shBody').querySelectorAll('[data-ri]').forEach(e => e.onchange = () => { const r = rec[e.dataset.rk][+e.dataset.ri]; r[e.dataset.f] = e.dataset.f === 'qty' ? e.value : e.value; if (e.dataset.f === 'ingId') draw(); });
    $('shBody').querySelectorAll('[data-ri][data-f="qty"]').forEach(e => e.oninput = () => { rec[e.dataset.rk][+e.dataset.ri].qty = e.value; });
    $('shBody').querySelectorAll('[data-rrm]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.rrm.split('|'); rec[k].splice(+i, 1); draw(); });
    $('shBody').querySelectorAll('[data-radd]').forEach(b => b.onclick = () => { rec[b.dataset.radd].push({ ingId: ings[0].id, qty: '' }); draw(); });
    $('rOk').onclick = () => { const out = {}; keys.forEach(k => out[k] = rec[k].filter(r => num(r.qty) > 0).map(r => ({ ingId: r.ingId, qty: num(r.qty) }))); x.recipe = out; put(isDeal ? 'deal' : 'item', x); closeSheet(); toast('Saved'); render(); };
  };
  draw();
}
function expForm(id) {
  const o = id ? Object.assign({}, db.expense[id]) : { date: dayKey(), cat: 'Kitchen items', method: 'Cash' };
  openSheet(T(id ? 'Expense' : 'Add expense'), `<div class="two">${fld('xD', 'Date', o.date, 'date')}${fld('xA', 'Amount', o.amount, 'number')}</div>
    <div class="two"><div class="fld"><label>${T('Category')}</label><select id="xC">${opts(EXP_CATS.map(c => [c, T(c)]), o.cat)}</select></div><div class="fld"><label>${T('Paid by')}</label><select id="xM">${opts(MPAYS.map(m => [m, T(m)]), o.method)}</select></div></div>
    ${fld('xN', 'Note', o.note)}<div class="btns"><button class="btn" id="xOk">${T('Save')}</button>${id ? `<button class="btn red" id="xDel">${T('Delete')}</button>` : ''}</div>`);
  $('xOk').onclick = () => { const a = num(gv('xA')); if (a <= 0) return toast('Fill required fields'); Object.assign(o, { date: gv('xD') || dayKey(), amount: a, cat: gv('xC'), method: gv('xM'), note: gv('xN') }); put('expense', o); closeSheet(); toast('Saved'); render(); };
  if (id) $('xDel').onclick = () => { if (!isOwner()) return toast('Only owner can delete'); if (confirm(T('Are you sure?'))) { del('expense', id); closeSheet(); render(); } };
}
function staffForm(id) {
  const o = id ? Object.assign({}, db.staff[id]) : { post: 'Waiter', joined: dayKey() };
  openSheet(T(id ? 'Staff' : 'Add staff'), `${fld('fN', 'Name', o.name)}<div class="two"><div class="fld"><label>${T('Post')}</label><select id="fPo">${opts(POSTS.map(p => [p, T(p)]), o.post)}</select></div>${fld('fSa', 'Monthly salary', o.salary, 'number')}</div>
    <div class="two">${fld('fPh', 'Phone', o.phone, 'tel')}${fld('fJ', 'Joined', o.joined, 'date')}</div>
    ${id ? `<label class="sw">${T('Left job (off)')}<input type="checkbox" id="fOf" ${o.off ? 'checked' : ''}></label>` : ''}<button class="btn full" id="fOk">${T('Save')}</button>`);
  $('fOk').onclick = () => { const n = gv('fN'); if (!n) return toast('Fill required fields'); Object.assign(o, { name: n, post: gv('fPo'), salary: num(gv('fSa')), phone: gv('fPh'), joined: gv('fJ'), off: $('fOf') ? $('fOf').checked : false }); put('staff', o); closeSheet(); toast('Saved'); render(); };
}
function spayForm(id, type) {
  const s = db.staff[id], mon = dayKey().slice(0, 7), m = monthSum(s, mon);
  openSheet(T(type === 'advance' ? 'Give advance' : 'Pay salary') + ' · ' + s.name, `<div class="hint">${T('Still to pay')}: <b>${money(m.bal)}</b></div>
    <div class="two">${fld('yA', 'Amount', type === 'salary' && m.bal > 0 ? m.bal : '', 'number')}${fld('yMo', 'Month', mon, 'month')}</div>
    <div class="two">${fld('yD', 'Date', dayKey(), 'date')}<div class="fld"><label>${T('Paid by')}</label><select id="yM">${opts(MPAYS.map(p => [p, T(p)]), 'Cash')}</select></div></div>${fld('yN', 'Note', '')}
    <button class="btn full" id="yOk">${T('Save')}</button>`);
  $('yOk').onclick = () => { const a = num(gv('yA')); if (a <= 0) return toast('Fill required fields'); put('spay', { staffId: id, type, amount: a, month: gv('yMo') || mon, date: gv('yD') || dayKey(), method: gv('yM'), note: gv('yN') }); closeSheet(); toast('Saved'); render(); };
}
function rsubForm(rid, bal) {
  openSheet(T('Cash received from rider') + ' · ' + (db.staff[rid] || {}).name, `${fld('zA', 'Amount', num(bal) > 0 ? bal : '', 'number')}<button class="btn full" id="zOk">${T('Save')}</button>`);
  $('zOk').onclick = () => { const a = num(gv('zA')); if (a <= 0) return toast('Fill required fields'); put('rsub', { riderId: rid, amount: a, date: RDAY }); closeSheet(); toast('Saved'); render(); };
}
let DCOPEN = {};
function closeDay(btn) {
  const cnt = gv('dcCount'); if (cnt === '') { $('dcCount').focus(); return toast('Fill required fields'); }
  const op = $('dcOpen') ? num(gv('dcOpen')) : num(btn.dataset.open), x = dayCash(DCDAY);
  const exp = op + x.cashSale - x.rider + x.udh - x.exp - x.pur - x.sal;
  put('close', { id: DCDAY, date: DCDAY, opening: op, expected: exp, counted: num(cnt), diff: num(cnt) - exp, takeOut: Math.min(num(cnt), num(gv('dcOut'))), note: gv('dcNote'), at: Date.now(), sale: x.total, orders: x.n, byPay: x.by });
  toast(T('Day closed')); render();
}
function extraClick(t, d) {
  if (d.stab) { STAB = d.stab; return render(), true; }
  if (d.ing) return ingSheet(d.ing), true;
  if (d.pur) return isOwner() && purForm('', d.pur), true;
  if (d.rec) return isOwner() && recipeForm(d.rec), true;
  if (d.exp && !d.act) { const e = db.expense[d.exp]; if (e && (isOwner() || e.by === HUB.user)) expForm(d.exp); return true; }
  if (d.plr) { PLR = d.plr; return render(), true; }
  if (d.staff) return go('staffone', d.staff), true;
  if (d.dc) { DCDAY = d.dc; return render(), true; }
  const a = d.act; if (!a) return false;
  if (a === 'newIng') return ingForm(), true;
  if (a === 'newPur') return purForm(), true;
  if (a === 'newExp') return expForm(), true;
  if (a === 'newStaff') return staffForm(), true;
  if (a === 'editStaff') return staffForm(d.id), true;
  if (a === 'paySal') return spayForm(d.id, 'salary'), true;
  if (a === 'payAdv') return spayForm(d.id, 'advance'), true;
  if (a === 'delSpay') { if (confirm(T('Are you sure?'))) { del('spay', d.id); render(); } return true; }
  if (a === 'rsub') return rsubForm(d.id, d.bal), true;
  if (a === 'dcClose') return closeDay(t), true;
  if (a === 'dcReopen') { if (confirm(T('Are you sure?'))) { del('close', DCDAY); render(); } return true; }
  if (a === 'qrPrint') return printQr(), true;
  if (a === 'qrNew') { if (confirm(T('Are you sure?'))) { S().qrToken = rndTok(); putSetting(); render(); } return true; }
  return false;
}

/* ---------- Kitchen (KOT tickets) ---------- */
function kLabel(k) { const o = db.order[k.orderId]; return o && isOpen(o) ? oLabel(o) : (k.label || ''); }
const readyKots = () => list('kot').filter(k => k.status === 'ready' && Date.now() - num(k.readyAt) < 3 * 36e5).sort((a, b) => num(a.readyAt) - num(b.readyAt));
function kCard(k) {
  const mins = Math.max(0, Math.floor((Date.now() - num(k.sent)) / 6e4)), done = k.done || [];
  const cls = k.status === 'ready' || k.status === 'served' ? 'rdy' : mins >= 20 ? 'late' : mins >= 10 ? 'warn' : '';
  const tp = { dine: '🍽️', take: '🛍️', del: '🛵' }[k.type] || '🍽️';
  return `<div class="kc ${cls} st-${k.status}"><div class="kh"><b>${tp} ${esc(kLabel(k))}</b><span class="km">${k.status === 'ready' || k.status === 'served' ? '✓ ' + niceTime(k.readyAt) : mins + ' min'}</span></div>
  <small class="ks">#${esc(k.no)} · KOT ${k.n} · ${niceTime(k.sent)}${k.by ? ' · ' + esc(k.by) : ''}${k.status === 'cooking' ? ' · <b>🔥 ' + T('Cooking') + '</b>' : ''}${k.status === 'served' ? ' · ' + T('Served') : ''}</small>
  <div class="kits">${(k.items || []).map((l, i) => `<div class="ki${l.qty < 0 ? ' cx' : ''}${done.includes(i) ? ' dn' : ''}" data-kdone="${k.id}|${i}"><b>${l.qty < 0 ? '✕ ' + (-l.qty) : l.qty}×</b><span>${esc(l.name)}${l.qty < 0 ? ' (CANCEL)' : ''}${l.addons && l.addons.length ? '<small>+ ' + esc(l.addons.join(', ')) + '</small>' : ''}${l.desc ? '<small>(' + esc(l.desc) + ')</small>' : ''}${l.note ? '<small class="nt">📝 ' + esc(l.note) + '</small>' : ''}</span></div>`).join('')}</div>
  ${k.note ? `<div class="knote">📝 ${esc(k.note)}</div>` : ''}
  <div class="kb">${k.status === 'new' ? `<button class="btn ghost" data-kst="${k.id}|cooking">🔥 ${T('Start cooking')}</button>` : ''}${k.status === 'new' || k.status === 'cooking' ? `<button class="btn gold" data-kst="${k.id}|ready">✓ ${T('Ready')}</button>` : k.status === 'ready' ? `<button class="btn ghost" data-kst="${k.id}|cooking">↩ ${T('Undo')}</button>` : ''}</div></div>`;
}
function kotStatus(id, st) {
  const k = db.kot[id]; if (!k) return;
  k.status = st; if (st === 'ready') { k.readyAt = Date.now(); k.readyBy = HUB.user; } if (st === 'cooking') { k.readyAt = 0; k.cookAt = k.cookAt || Date.now(); } if (st === 'served') { k.servedAt = Date.now(); k.servedBy = HUB.user; }
  KSEEN && (KSEEN[id] = st); put('kot', k); if (st === 'ready') toast(T('Ready') + ' ✓ ' + kLabel(k)); render();
}
/* Awaaz + toast: kitchen ko naya KOT, waiter/cashier ko "khana tayyar" */
let KSEEN = null, ACTX = null;
function beep(n = 1) {
  try { ACTX = ACTX || new (window.AudioContext || window.webkitAudioContext)(); if (ACTX.state === 'suspended') ACTX.resume();
    for (let i = 0; i < n; i++) { const o = ACTX.createOscillator(), g = ACTX.createGain(), t = ACTX.currentTime + i * 0.28; o.frequency.value = 880; o.connect(g); g.connect(ACTX.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.start(t); o.stop(t + 0.24); } } catch (e) { }
  try { navigator.vibrate && navigator.vibrate(n > 1 ? [150, 80, 150] : 150); } catch (e) { }
}
document.addEventListener('click', () => { try { ACTX = ACTX || new (window.AudioContext || window.webkitAudioContext)(); if (ACTX.state === 'suspended') ACTX.resume(); } catch (e) { } }, { once: true });
function kotWatch() {
  const ks = list('kot'), first = !KSEEN; KSEEN = KSEEN || {};
  let nw = 0; const rd = [];
  ks.forEach(k => { const p = KSEEN[k.id]; if (!first) { if (p === undefined && k.status === 'new' && k.by !== HUB.user) nw++; if (k.status === 'ready' && p !== 'ready' && p !== 'served' && k.readyBy !== HUB.user && Date.now() - num(k.readyAt) < 10 * 6e4) rd.push(k); } KSEEN[k.id] = k.status; });
  if (first || DEMO && !VIEWAS) return;
  const r = role();
  if (nw && (r === 'kitchen' || PAGE === 'kitchen')) { beep(2); toast('🔔 ' + T('New KOT') + (nw > 1 ? ' (' + nw + ')' : '')); }
  else if (rd.length && r !== 'kitchen' && PAGE !== 'kitchen') { beep(3); toast('🔔 ' + T('Food ready') + ': ' + rd.map(kLabel).join(', ')); }
}
function navBadge() { const b = document.querySelector('.bnav [data-p="tables"]'); if (!b) return; const n = readyKots().length; let s = b.querySelector('.bdg'); if (!n) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'bdg'; b.appendChild(s); } s.textContent = n; }
setInterval(() => { if ((PAGE === 'kitchen' || PAGE === 'tables') && !$('sheet').classList.contains('show') && KEY) render(); }, 30000);
function applyRole() {
  const r = role();
  document.querySelectorAll('.drawer [data-m]').forEach(b => { const m = b.dataset.m; if (['lang', 'logout', 'viewas'].includes(m)) return; b.style.display = allowed(m) ? '' : 'none'; });
  document.querySelectorAll('.bnav button').forEach(b => b.style.display = allowed(b.dataset.p) ? '' : 'none');
  document.body.classList.toggle('role-kitchen', r === 'kitchen');
  const va = document.querySelector('.drawer [data-m="viewas"]'); if (va) { va.style.display = DEMO ? '' : 'none'; va.querySelector('b').textContent = T(ROLE_N[r]); }
  $('dUser').textContent = (HUB.user ? HUB.user + ' · ' : '') + T(ROLE_N[r]);
}
function viewAsSheet() {
  openSheet(T('View as'), ['owner', 'cashier', 'waiter', 'kitchen'].map(r => `<button class="lopt${role() === r ? ' on' : ''}" data-va="${r}">${{ owner: '👑', cashier: '💵', waiter: '🧑‍🍳', kitchen: '👨‍🍳' }[r]} ${T(ROLE_N[r])}</button>`).join('') +
    `<div class="hint" style="margin-top:10px">${T('Waiter takes orders and sends KOT. No bill or payment.')}<br>${T('Cashier: orders, bill, payment, sales. Not menu, settings or delete.')}<br>${T('Kitchen: only the Kitchen Screen.')}</div>`);
  $('shBody').querySelectorAll('[data-va]').forEach(b => b.onclick = () => { VIEWAS = b.dataset.va === 'owner' ? '' : b.dataset.va; HUB.user = { owner: 'Owner', cashier: 'Cashier Asif', waiter: 'Waiter Nadeem', kitchen: 'Chef Rafiq' }[b.dataset.va]; closeSheet(); applyRole(); CUR = null; go(homePage()); });
}
async function hubFn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } throw new Error(m); }
  if (data && data.error) throw new Error(data.error); return data;
}
async function staffSheet() {
  openSheet(T('Staff & Roles'), `<div class="empty">Loading...</div>`);
  let mem = [];
  if (DEMO) { mem = [{ user_id: 'dm1', username: 'asif', full_name: 'Cashier Asif', is_active: true }, { user_id: 'dm2', username: 'nadeem', full_name: 'Waiter Nadeem', is_active: true }, { user_id: 'dm3', username: 'rafiq', full_name: 'Chef Rafiq', is_active: true }]; db.roles = Object.assign({ dm1: 'cashier', dm2: 'waiter', dm3: 'kitchen' }, db.roles); }
  else { try { mem = ((await hubFn({ action: 'list_staff' })).members || []).filter(m => m.role === 'staff'); } catch (e) { $('shBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; } }
  const draw = () => {
    $('shBody').innerHTML = `<div class="hint">${T('Waiter takes orders and sends KOT. No bill or payment.')}<br>${T('Cashier: orders, bill, payment, sales. Not menu, settings or delete.')}<br>${T('Kitchen: only the Kitchen Screen.')}</div>
    <div class="card" style="box-shadow:none;padding:4px 0">${mem.length ? mem.map(m => `<div class="row"><div class="l"><b>${esc(m.full_name || m.username)}</b><small>👤 ${esc(m.username)}${m.is_active ? '' : ' · OFF'}</small></div><div class="r"><select data-sr="${esc(m.user_id)}">${opts(['cashier', 'waiter', 'kitchen'].map(r => [r, T(ROLE_N[r])]), db.roles[m.user_id] || 'cashier')}</select></div></div>`).join('') : '<div class="empty">—</div>'}</div>
    <div class="sub">${T('Add login')}</div>
    ${DEMO ? `<div class="hint">${T('Demo: logins cannot be made. Use "View as" to see each login.')}</div>` : `${fld('nsN', 'Name', '')}<div class="two">${fld('nsU', 'Username', '', 'text', 'nadeem')}${fld('nsP', 'Password', '', 'text', '6+')}</div>
    <div class="fld"><label>${T('Role')}</label><select id="nsR">${opts(['waiter', 'cashier', 'kitchen'].map(r => [r, T(ROLE_N[r])]), 'waiter')}</select></div><button class="btn full" id="nsOk">＋ ${T('Add login')}</button>`}
    <div class="hint" style="margin-top:8px">${T('Password, on/off: platform Home > Staff.')}</div>`;
    $('shBody').querySelectorAll('[data-sr]').forEach(sel => sel.onchange = () => { db.roles[sel.dataset.sr] = sel.value; putRoles(); toast('Saved'); });
    if ($('nsOk')) $('nsOk').onclick = async () => {
      const u = gv('nsU').toLowerCase(), pw = gv('nsP'), n = gv('nsN'), r = gv('nsR'); if (!u || pw.length < 6) return toast('Fill required fields');
      $('nsOk').disabled = true;
      try { const d = await hubFn({ action: 'create_user', username: u, password: pw, full_name: n }); db.roles[d.user_id] = r; putRoles(); mem.push({ user_id: d.user_id, username: u, full_name: n, is_active: true }); toast('Login created'); draw(); }
      catch (e) { $('nsOk').disabled = false; toast(e.message); }
    };
  };
  draw();
}

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-grp],[data-mode],[data-cat],[data-item],[data-deal],[data-table],[data-ord],[data-act],[data-stype],[data-mtab],[data-add],[data-edit-item],[data-edit-cat],[data-edit-deal],[data-cust],[data-newtype],[data-kst],[data-kdone],[data-ktab],[data-stab],[data-ing],[data-pur],[data-rec],[data-exp],[data-plr],[data-staff],[data-dc]');
  if (!t) return; const d = t.dataset;
  if (d.go) return go(d.go);
  if (extraClick(t, d)) return;
  if (d.kst) { const [id, st] = d.kst.split('|'); return kotStatus(id, st); }
  if (d.kdone) { const [id, i] = d.kdone.split('|'), k = db.kot[id]; if (!k || k.status === 'served') return; k.done = k.done || []; const n = +i, j = k.done.indexOf(n); if (j < 0) k.done.push(n); else k.done.splice(j, 1); put('kot', k); return render(); }
  if (d.ktab) { KTAB = d.ktab; return render(); }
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
  const dv = { uDay: v => UDAY = v || dayKey(), eMon: v => EMON = v || dayKey().slice(0, 7), plF: v => PLF = v || dayKey(), plT: v => PLT = v || dayKey(), dcDay: v => DCDAY = v || dayKey(), rDay: v => RDAY = v || dayKey() }[e.target.id];
  if (dv) { dv(e.target.value); render(); }
  if (e.target.id === 'oRider' && CUR) { CUR.riderId = e.target.value; CUR.outAt = CUR.riderId ? Date.now() : 0; if (CUR.status !== 'new') put('order', CUR); toast('Saved'); }
  if (e.target.id === 'stLogo' && e.target.files[0]) resizePhoto(e.target.files[0], 240).then(u => { $('stLogo')._u = u; $('stLogoPrev').innerHTML = `<img src="${u}" alt="">`; });
});
$('main').addEventListener('input', e => {
  if (e.target.id === 'dcOpen') DCOPEN[DCDAY] = num(e.target.value);
  if (e.target.id === 'dcCount' || e.target.id === 'dcOpen') { const b = document.querySelector('[data-act="dcClose"]'), op = $('dcOpen') ? num(gv('dcOpen')) : num(b.dataset.open), x = dayCash(DCDAY), ex = op + x.cashSale - x.rider + x.udh - x.exp - x.pur - x.sal, df = num(gv('dcCount')) - ex; $('dcDiff').textContent = gv('dcCount') === '' ? '' : (df === 0 ? '✓ ' + T('Cash is exact') : (df > 0 ? T('Extra') + ': +' : T('Short') + ': ') + money(df)); $('dcDiff').style.color = df < 0 ? 'var(--rd)' : 'var(--gr)'; }
});
$('main').addEventListener('click', e => { if (e.target.id === 'stSave') saveSettings(); if (e.target.closest('#stStaff')) staffSheet(); });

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
    ${o.type === 'del' && riders().length ? `<div class="fld"><label>🛵 ${T('Rider')}</label><select id="cRider">${opts(riders().map(r => [r.id, r.name]), o.riderId, '—')}</select></div>` : ''}
    ${fld('oNote', 'Waiter / note', o.note)}
    <div class="tot"><div class="gt"><span>${T('Subtotal')} (${c.qty})</span><span>${money(c.sub)}</span></div></div>
    <div class="btns"><button class="btn gold" id="kKot">🧾 ${T('Send KOT')}</button>${canPay() ? `<button class="btn" id="kPay">💵 ${T('Bill & Pay')}</button>` : ''}</div>
    <div class="btns"><button class="btn ghost" id="kSave">💾 ${T('Save order')}</button>${o.type === 'dine' && saved ? `<button class="btn ghost" id="kTr">↔ ${T('Transfer table')}</button>` : ''}</div>
    ${o.type === 'dine' && saved ? `<div class="btns"><button class="btn ghost" id="kMg">⧉ ${T('Merge table')}</button>${canPay() ? `<button class="btn ghost" id="kSp">✂ ${T('Split bill')}</button>` : ''}</div>` : ''}
    ${saved && isOwner() ? `<div class="btns"><button class="btn red" id="kCancel">✕ ${T('Cancel order')}</button></div>` : ''}`);
  const keepNote = () => { o.note = gv('oNote'); };
  if ($('cRider')) $('cRider').onchange = () => { o.riderId = $('cRider').value; o.outAt = o.riderId ? Date.now() : 0; if (o.status !== 'new') put('order', o); toast('Saved'); render(); };
  $('shBody').querySelectorAll('[data-ln]').forEach(b => b.onclick = () => {
    keepNote(); const l = o.lines[+b.dataset.ln]; l.qty += +b.dataset.d;
    if (l.qty <= 0) { if (l.kot && !confirm(T('Remove') + ' ' + l.name + '? (KOT)')) { l.qty = 1; } else { if (l.kot) (o.removed = o.removed || []).push({ name: l.name, qty: -l.kot }); o.lines.splice(+b.dataset.ln, 1); } }
    if (saved) put('order', o); cartSheet(); render();
  });
  const ready = () => { keepNote(); if (!o.lines.length) { toast('Order is empty'); return false; } if (o.type === 'dine' && !o.tableId) { pickTableSheet(id => { o.tableId = id; render(); cartSheet(); }, true); return false; } if (o.type === 'del' && !o.phone) { custSheet(o, () => { render(); cartSheet(); }); return false; } return true; };
  $('kKot').onclick = () => { if (!ready()) return; sendKot(o); };
  $('kSave').onclick = () => { if (!ready()) return; if (o.phone) ensureCustomer(o); saveOrder(o); closeSheet(); toast('Saved'); render(); };
  if ($('kPay')) $('kPay').onclick = () => { if (!ready()) return; checkout(o); };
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
  const k = put('kot', { orderId: o.id, no: o.no, n: o.kots, label: oLabel(o), type: o.type, items: delta.map(l => ({ name: l.name, qty: l.qty, note: l.note || '', addons: l.addons || [], desc: l.desc || '' })), note: o.note || '', sent: Date.now(), by: HUB.user, status: 'new' });
  if (KSEEN) KSEEN[k.id] = 'new';
  closeSheet(); render(); toast('KOT sent to kitchen'); Cloud.sync();
  if (S().kotPrint !== false) printNow(kotHtml(o, delta));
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
    list('kot').filter(k => k.orderId === o.id && (k.status === 'new' || k.status === 'cooking')).forEach(k => { k.status = 'void'; put('kot', k); });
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
function billHtml(o) { return QshBill(LG(), billHtmlEn(o)); }
function billHtmlEn(o) {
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
function kotHtml(o, delta) { return QshBill(LG(), kotHtmlEn(o, delta)); }
function kotHtmlEn(o, delta) {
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
  const L = (l, r = '', st = '') => lines.push({ l: QshBill(LG(), l), r: QshBill(LG(), r), st });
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
function billText(o) { return QshBill(LG(), billTextEn(o)); }
function billTextEn(o) {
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
  Object.assign(s, { name: gv('stName'), phone: gv('stPhone'), address: gv('stAddr'), footer: gv('stFooter'), gstOn: $('stGst').checked, gstRate: num(gv('stGstR')), svcOn: $('stSvc').checked, svcRate: num(gv('stSvcR')), delCharge: num(gv('stDel')), riderFee: MORE ? num(gv('stRf')) : num(s.riderFee), paper: gv('stPaper'), kotPrint: $('stKotP').checked, ffOn: $('stFf').checked, rsOn: $('stRs').checked });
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
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else if (m === 'viewas') viewAsSheet(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); applyRole(); render(); });

/* Back: pehle popup/bill/menu band, phir app ka Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) { $('langPop').classList.remove('show'); return armBack(); }
  if ($('sheet').classList.contains('show')) { closeSheet(); return armBack(); }
  if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); return armBack(); }
  if ($('drawer').classList.contains('show')) { menu(false); return armBack(); }
  if (PAGE === 'customer') { go('customers'); return armBack(); }
  if (PAGE === 'deleted') { go('sales'); return armBack(); }
  if (PAGE === 'staffone') { go('staff'); return armBack(); }
  if (PAGE !== homePage()) { go(homePage()); return armBack(); }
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
  const dv = newOrder('del', ''); Object.assign(dv, { id: 'rdel', no: ++no, tok: 98, status: 'open', created: Date.now() - 14 * 6e4, by: 'Cashier Asif', name: 'Bilal Hussain', phone: '0321-4455667', address: 'House 45, Model Town', custId: '', riderId: 's6', outAt: Date.now() - 4 * 6e4, kots: 1 }); dv.lines.push({ id: uid(), itemId: 'i18', name: 'Chicken Tikka Pizza (Large)', emoji: '🍕', price: 1750, size: 'Large', qty: 1, kot: 1 }, { id: uid(), itemId: 'i29', name: 'Cold Drink (1.5 Litre)', emoji: '🥤', price: 250, size: '1.5 Litre', qty: 1, kot: 1 }); put('order', dv);
  const ta = newOrder('take', ''); Object.assign(ta, { id: 'rtake', no: ++no, tok: 99, status: 'open', created: Date.now() - 8 * 6e4, by: 'Cashier Asif', name: 'Walk-in', kots: 1 }); ta.lines.push({ id: uid(), itemId: 'i12', name: 'Zinger Burger', emoji: '🍔', price: 550, qty: 1, kot: 1 }); put('order', ta);
  // Kitchen screen ke namoona tickets (chalte tables ke KOT)
  const kt = (oid, st, ago, extra) => { const o = db.order[oid]; if (!o) return; put('kot', Object.assign({ id: 'k' + oid, orderId: oid, no: o.no, n: 1, label: oLabel(o), type: o.type, items: o.lines.map(l => ({ name: l.name, qty: l.qty, note: l.note || '', addons: l.addons || [], desc: l.desc || '' })), note: '', sent: Date.now() - ago * 6e4, by: o.by, status: st }, extra || {})); };
  db.order.rt1.lines[0].note = 'Less spicy'; kt('rt1', 'cooking', 14, { cookAt: Date.now() - 12 * 6e4, done: [1] }); kt('rt4', 'new', 6); kt('rt7', 'new', 23); kt('rt11', 'cooking', 9, { note: 'Jaldi chahiye' });
  kt('rtake', 'new', 3); kt('rt3', 'served', 48, { readyAt: Date.now() - 30 * 6e4, servedAt: Date.now() - 28 * 6e4 }); kt('rt8', 'ready', 35, { readyAt: Date.now() - 2 * 6e4, readyBy: 'Chef Rafiq' });
  /* ---- Hisse 3-5 ka namoona: ingredients + recipe, khareed, kharche, staff + tankhwah, rider, Day Close ---- */
  const D0 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 31).getTime(), dAgo = b => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - b));
  const G = (id, name, unit, cost, min) => put('ingredient', { id, name, unit, cost, min, from: D0 });
  G('g1', 'Chicken', 'kg', 640, 15); G('g2', 'Mutton', 'kg', 2200, 5); G('g3', 'Beef Qeema', 'kg', 950, 4); G('g4', 'Rice (Basmati)', 'kg', 380, 15); G('g5', 'Atta (Flour)', 'kg', 140, 25);
  G('g6', 'Maida', 'kg', 160, 10); G('g7', 'Cooking Oil', 'litre', 520, 10); G('g8', 'Ghee (Banaspati)', 'kg', 600, 4); G('g9', 'Tomato', 'kg', 120, 8); G('g10', 'Onion', 'kg', 90, 8);
  G('g11', 'Yogurt', 'kg', 220, 5); G('g12', 'Cheese (Mozzarella)', 'kg', 1500, 5); G('g13', 'Burger Bun', 'pcs', 35, 30); G('g14', 'Potato', 'kg', 70, 10); G('g15', 'Daal Mash', 'kg', 420, 3);
  G('g16', 'Milk', 'litre', 200, 10); G('g17', 'Tea Leaves', 'kg', 1400, 1); G('g18', 'Sugar', 'kg', 150, 5); G('g19', 'Cold Drink 345ml', 'pcs', 70, 48); G('g20', 'Cold Drink 1.5L', 'pcs', 190, 12);
  G('g21', 'Mineral Water Small', 'pcs', 35, 24); G('g22', 'Mineral Water Large', 'pcs', 60, 12); G('g23', 'Ice Cream', 'litre', 600, 3); G('g24', 'Masala (Spices)', 'kg', 1200, 2); G('g25', 'Eggs', 'dozen', 380, 3);
  G('g26', 'Noodles / Pasta', 'kg', 400, 3); G('g27', 'Paneer', 'kg', 1400, 2); G('g28', 'Palak', 'kg', 100, 2); G('g29', 'Oreo Biscuit', 'packet', 60, 10); G('g30', 'Lemon & Mint', 'kg', 300, 1);
  const RC = { i1: 'g1 .25,g24 .02,g11 .03,g7 .02', i2: 'g3 .25,g24 .02,g10 .05', i3: 'g1 .25,g11 .05,g12 .02', i4: 'g1 .25,g11 .04', i6: 'g1 .45,g24 .03,g7 .03',
    i7: 'g1 1,g9 .5,g8 .15,g24 .05,g10 .1', i8: 'g2 1,g9 .5,g8 .2,g24 .05', i9: 'g1 .8,g11 .25,g8 .15,g24 .04', i11: 'g1 .8,g9 .3,g12 .05,g8 .15', i10: 'g15 .2,g8 .04,g10 .05', i37: 'g27 .2,g28 .3,g8 .05',
    i21: 'g4 .2,g1 .15,g7 .03,g24 .02,g11 .02', i22: 'g4 .2,g1 .15,g7 .03', i38: 'g4 .2,g2 .15,g8 .03', i39: 'g4 .15,g15 .1,g7 .03',
    i24: 'g5 .12', i25: 'g5 .12,g8 .01', i26: 'g5 .12,g8 .015', i27: 'g5 .08', i28: 'g5 .12,g8 .03',
    i12: 'g1 .15,g13 1,g6 .03,g7 .05,g12 .01', i13: 'g3 .15,g13 1,g12 .02', i40: 'g1 .15,g13 1,g12 .03', i41: 'g3 .3,g13 1,g12 .03',
    i18: 'g6 .25,g12 .15,g1 .12,g9 .05', i19: 'g6 .25,g12 .15,g1 .12,g10 .05', i20: 'g6 .25,g12 .25,g9 .05', i42: 'g6 .25,g12 .18,g3 .1',
    i15: 'g14 .25,g7 .05', i5: 'g1 .35,g7 .05', i17: 'g1 .25,g6 .05,g7 .05', i14: 'g1 .12,g6 .08,g11 .02', i16: 'g1 .1,g25 .1,g12 .02,g6 .1', i43: 'g6 .05,g14 .08,g7 .04',
    i23: 'g4 .2,g25 .15,g7 .03', i44: 'g26 .2,g1 .1,g7 .03', i45: 'g26 .2,g1 .1,g12 .03',
    i31: 'g16 .25,g18 .03,g23 .05', i32: 'g16 .2,g17 .01,g18 .02', i33: 'g18 .03,g30 .03', i46: 'g18 .03,g30 .04', i47: 'g16 .25,g29 1,g23 .05',
    i36: 'g23 .15', i34: 'g4 .12,g18 .06,g8 .02', i35: 'g16 .1,g12 .05,g18 .03', i48: 'g6 .06,g18 .05,g8 .03' };
  const pr = s => s.split(',').map(x => { const [g, q] = x.trim().split(' '); return { ingId: g, qty: num(q) }; });
  const FAC = { Half: .5, Full: 1, Small: .5, Medium: 1, Large: 1.5, Single: 1, Double: 1.8, Regular: 1 };
  Object.entries(RC).forEach(([id, r]) => { const it = db.item[id]; if (!it) return; const base = pr(r), rec = {};
    if (it.sizes && it.sizes.length) it.sizes.forEach(s => rec[s.n] = base.map(x => ({ ingId: x.ingId, qty: Math.round(x.qty * (id === 'i15' && s.n === 'Large' ? 1.6 : FAC[s.n] || 1) * 1000) / 1000 })));
    else rec[''] = base; it.recipe = rec; put('item', it); });
  db.item.i29.recipe = { Regular: pr('g19 1'), '1.5 Litre': pr('g20 1') }; put('item', db.item.i29);
  db.item.i30.recipe = { Small: pr('g21 1'), Large: pr('g22 1') }; put('item', db.item.i30);
  const DR = { d1: 'g1 1,g9 .5,g8 .15,g24 .05,g5 .72,g11 .2,g20 1', d2: 'g1 .15,g13 1,g7 .1,g14 .25,g19 1', d3: 'g6 .5,g12 .3,g1 .24,g20 1', d4: 'g1 .5,g3 .25,g5 .48,g24 .04' };
  Object.entries(DR).forEach(([id, r]) => { db.deal[id].recipe = { '': pr(r) }; put('deal', db.deal[id]); });
  // Khareed: har 3 din, agle 3 din ke kharch se thoda zyada (Cheese aur Burger Bun jaan bujh kar kam: low stock alert)
  const sups = { g1: 'Al-Madina Poultry', g2: 'Butt Meat Shop', g3: 'Butt Meat Shop', g16: 'Gujjar Dairy', g11: 'Gujjar Dairy', g12: 'Metro Cash & Carry', g13: 'Fresh Bakers', g19: 'Pepsi Distributor', g20: 'Pepsi Distributor', g21: 'Pepsi Distributor', g22: 'Pepsi Distributor', g9: 'Sabzi Mandi', g10: 'Sabzi Mandi', g14: 'Sabzi Mandi', g28: 'Sabzi Mandi', g30: 'Sabzi Mandi' };
  const ingIds = list('ingredient').map(g => g.id);
  ingIds.forEach(g => put('adjust', { id: 'ao' + g, ingId: g, qty: Math.round(num(db.ingredient[g].min) * 1.2 * 100) / 100, reason: 'Opening stock', date: dAgo(31), by: 'Owner' }));
  let pn = 0;
  for (let back = 31; back >= 1; back -= 3) {
    const u = usage(dAgo(back), dAgo(back - 2)); MEMO = {};
    const bySup = {};
    ingIds.forEach(g => { if (!u[g]) return; const low = 1.06; let q = u[g] * low; const un = db.ingredient[g].unit; q = ['pcs', 'packet', 'dozen'].includes(un) ? Math.ceil(q) : Math.ceil(q * 2) / 2; if (q <= 0) return; const s = sups[g] || 'Metro Cash & Carry'; (bySup[s] = bySup[s] || []).push({ ingId: g, qty: q, amt: Math.round(q * num(db.ingredient[g].cost)) }); });
    Object.entries(bySup).forEach(([s, ls]) => put('purchase', { id: 'pu' + (++pn), date: dAgo(back), supplier: s, lines: ls, total: ls.reduce((a, l) => a + l.amt, 0), method: s === 'Pepsi Distributor' ? 'Credit' : ['Sabzi Mandi', 'Gujjar Dairy', 'Fresh Bakers'].includes(s) ? 'Cash' : 'Bank', by: 'Owner' }));
  }
  MEMO = {}; [['g12', .6], ['g13', .5], ['g20', 0]].forEach(([g, f], i) => { const q = stockMap()[g]; MEMO = {}; put('adjust', { id: 'ac' + i, ingId: g, qty: Math.round((num(db.ingredient[g].min) * f - q) * 100) / 100, reason: 'Stock count', date: dAgo(0), by: 'Owner' }); });
  [['g1', 1.5, 'Spoiled', 12], ['g9', 2, 'Waste', 9], ['g16', 3, 'Spoiled', 5], ['g14', 2.5, 'Waste', 2], ['g1', .8, 'Staff meal', 0], ['g4', 1, 'Staff meal', 0]].forEach(([g, q, r, b], i) => put('adjust', { id: 'aw' + i, ingId: g, qty: -q, reason: r, date: dAgo(b), by: 'Chef Rafiq' }));
  // Staff + tankhwah
  const SF = (id, name, post, salary, phone) => put('staff', { id, name, post, salary, phone, joined: dAgo(200 + rnd(400)) });
  SF('s1', 'Chef Rafiq', 'Cook', 45000, '0301-5550101'); SF('s2', 'Waiter Nadeem', 'Waiter', 25000, '0302-5550102'); SF('s3', 'Waiter Shahid', 'Waiter', 23000, '0303-5550103'); SF('s4', 'Cashier Asif', 'Cashier', 30000, '0304-5550104');
  SF('s5', 'Rider Imran', 'Rider', 22000, '0305-5550105'); SF('s6', 'Rider Bilal', 'Rider', 22000, '0306-5550106'); SF('s7', 'Helper Jamil', 'Helper', 18000, '0307-5550107');
  const cm = dayKey().slice(0, 7), lmD = new Date(now.getFullYear(), now.getMonth() - 1, 1), lm = dayKey(lmD).slice(0, 7), d2 = dayKey(new Date(now.getFullYear(), now.getMonth(), Math.min(2, now.getDate())));
  list('staff').forEach((s, i) => put('spay', { id: 'sp' + i, staffId: s.id, type: 'salary', amount: s.salary, month: lm, date: d2, method: ['Bank', 'JazzCash', 'Cash'][i % 3] }));
  [['s2', 5000, 6], ['s5', 3000, 9], ['s7', 4000, 3], ['s1', 10000, 11]].forEach(([s, a, b], i) => { if (b < now.getDate()) put('spay', { id: 'sa' + i, staffId: s, type: 'advance', amount: a, month: cm, date: dAgo(b), method: 'Cash', note: i === 3 ? 'Ghar ka kaam' : '' }); });
  db.setting.riderFee = 50;
  // Rider: delivery orders ko rider, rider se cash wasooli
  list('order').filter(o => o.type === 'del').forEach(o => { o.riderId = rnd(2) ? 's5' : 's6'; o.outAt = o.created + 5 * 6e4; put('order', o); });
  for (let back = 30; back >= 1; back--) ['s5', 's6'].forEach(r => { const x = riderDay(r, dAgo(back)); if (x.cash) put('rsub', { id: 'rs' + back + r, riderId: r, amount: back === 1 && r === 's6' ? x.cash - 500 : x.cash, date: dAgo(back), by: 'Cashier Asif' }); });
  ['s5', 's6'].forEach(r => { const x = riderDay(r, dayKey()); if (x.cash > 1500) put('rsub', { id: 'rs0' + r, riderId: r, amount: Math.round(x.cash * 0.6 / 100) * 100, date: dayKey(), by: 'Cashier Asif' }); });
  // Kharche
  let en = 0; const EX = (b, cat, amount, method, note) => put('expense', { id: 'ex' + (++en), date: dAgo(b), cat, amount, method: method || 'Cash', note: note || '', by: rnd(2) ? 'Owner' : 'Cashier Asif' });
  for (let back = 30; back >= 0; back--) {
    const dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    if (dd.getDate() === 1) EX(back, 'Rent', 80000, 'Bank', 'Shop rent');
    if (dd.getDate() === 10) { EX(back, 'Electricity', 38500, 'Bank', 'LESCO bill'); EX(back, 'Gas', 14200, 'Cash', 'Gas bill'); }
    if (dd.getDate() === 15) EX(back, 'Water', 2500);
    EX(back, 'Kitchen items', 600 + rnd(18) * 100, 'Cash', ['Dhaniya, mirch', 'Sabzi', 'Masala', 'Nimbu, adrak'][rnd(4)]);
    if (back % 3 === 0) EX(back, 'Packing', 1500 + rnd(10) * 100, 'Cash', 'Boxes, shoppers');
    if (back % 5 === 2) EX(back, 'Transport', 500 + rnd(6) * 100, 'Cash', 'Mandi rickshaw');
    if (back === 17) EX(back, 'Repair', 6500, 'Cash', 'Tandoor repair');
    if (back === 8) EX(back, 'Marketing', 5000, 'JazzCash', 'Facebook ad');
    if (back % 7 === 4) EX(back, 'Cleaning', 1200);
  }
  // Day Close: pichle din band (kabhi thora farq), aaj khula
  let op = 25000;
  for (let back = 30; back >= 1; back--) { const d = dAgo(back), x = dayCash(d), exp = op + x.cashSale - x.rider + x.udh - x.exp - x.pur - x.sal, f = [0, 0, 0, 0, -200, 0, 0, 100, 0, -500][rnd(10)];
    put('close', { id: d, date: d, opening: op, expected: exp, counted: exp + f, diff: f, takeOut: Math.max(0, Math.round((exp + f - 25000) / 1000) * 1000), note: f < 0 ? 'Kam nikla' : '', at: new Date(d + 'T23:40').getTime(), sale: x.total, orders: x.n, byPay: x.by, by: 'Cashier Asif' }); op = exp + f - Math.max(0, Math.round((exp + f - 25000) / 1000) * 1000); }
  db.roles = { dm1: 'cashier', dm2: 'waiter', dm3: 'kitchen' };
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
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('rs',ctx,[])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = ctx.business.name || '';
  applyRole(); PAGE = homePage();
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
hubBoot();
