/* Milk Shop (Qureshi Software Hub module, hub code mk, table milk_shop_records). 24 Dec 2026.
   Doodh dahi ki dukan ke liye: gawale / farm se subah shaam doodh ki aamad, mahine wale customers ka rozana doodh (naagha samet),
   counter par bikri (Rs ya litre / kg se), doodh se dahi lassi ghee banana, kharab doodh, stock, customer aur gawale ka khata, mahine ka bill, munafa.
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'mk', TBL = 'milk_shop_records', LS = 'qsh_milk_shop_';
const KINDS = ['customer', 'product', 'cost', 'sale', 'daily', 'payment', 'supplier', 'receive', 'make', 'waste', 'adjust', 'spay', 'expense'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(num(n) * 100) / 100;
const fmtQ = n => (Math.round(num(n) * 1000) / 1000).toLocaleString('en-PK', { maximumFractionDigits: 3 });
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
/* ---------- Zaban: English default, Roman Urdu. Chuni hui zaban mein har cheez (Irum 23 Dec) ---------- */
const UR = {
  'A4': 'A4', 'ACCOUNT': 'HISAAB', 'Account is off': 'Account band hai', 'Account paper': 'Hisaab ka kaghaz', 'Add': 'Add karein', 'Add customer': 'Customer add karein',
  'Add customers who take milk every day. Then every morning and evening you only press one button, and the monthly bill is ready by itself.': 'Wo customers add karein jo rozana doodh lete hain. Phir subah shaam sirf ek button dabana hai, mahine ka bill khud tayyar ho jayega.',
  'Add daily customer': 'Rozana wala customer add karein', 'Add expense': 'Kharcha likhein', 'Add item': 'Cheez add karein', 'Add milk supplier': 'Doodh wala (gawala) add karein',
  'Add milk, dahi, ghee with rates': 'Doodh, dahi, ghee rate ke saath add karein', 'Add one more thing': 'Ek aur cheez add karein', 'Address': 'Pata', 'Address / village': 'Pata / gaon',
  'Advance': 'Advance', 'Advance received': 'Advance mila', 'Advance with suppliers': 'Doodh walon par advance', 'Advance with us': 'Customers ka advance', 'All': 'Sab',
  'All areas': 'Saare ilaqe', 'All customers are marked': 'Sab customers ka doodh likh diya', 'Also made': 'Ye bhi bana', 'Also used': 'Ye bhi laga', 'Amount': 'Raqam',
  'Amount cannot be negative': 'Raqam minus mein nahi ho sakti', 'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?',
  'App settings did not load. Turn on internet and open again.': 'App ki settings nahi aayin. Internet chala kar dobara kholein.',
  'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Area': 'Ilaqa', 'Area / street': 'Ilaqa / gali',
  'Ask the owner to add milk and rates': 'Malik se kahein ke doodh aur rate add karein', 'Ask the owner to add the milk supplier': 'Malik se kahein ke doodh wala add karein',
  'Assalam o Alaikum': 'Assalam o Alaikum', 'Average cost': 'Ausat laagat', 'BILL': 'BILL', 'Back': 'Wapas', 'Bad / short': 'Kharab / kam', 'Balance': 'Baqaya',
  'Balance to pay': 'Dena baqi', 'Bank transfer': 'Bank transfer', 'Bill paper size': 'Bill ke kaghaz ka size', 'Bread': 'Bread',
  'Bread, sugar and other goods': 'Bread, cheeni aur doosra samaan', 'Buffalo milk': 'Bhains ka doodh', 'Buying cost': 'Khareed ka kharcha', 'Buying rate': 'Khareed rate',
  'Buying rate (if known)': 'Khareed rate (agar pata ho)', 'Buying rate is missing, so profit is not correct': 'Khareed rate nahi likha, is liye munafa sahi nahi', 'By kg': 'Kg se',
  'By litre': 'Litre se', 'By record it should be': 'Hisaab se itna hona chahiye', 'By rupees': 'Rupay se', 'Came': 'Aaya', 'Came this month': 'Is mahine aaya',
  'Cancel bill': 'Bill cancel karein', 'Cancelled': 'Cancel', 'Cash': 'Naqad', 'Cash customer': 'Naqad customer', 'Change Rates': 'Rate badlein',
  'Change payments from the bill page.': 'Payment bill wali screen se badlein.', 'Check your internet': 'Internet dekhein', 'Cheque': 'Cheque', 'Clear': 'Hisaab saaf', 'Closed': 'Band',
  'Contact Qureshi Software Hub to get this module.': 'Ye module lene ke liye Qureshi Software Hub se rabta karein.', 'Cost of things sold': 'Biki cheezon ki laagat',
  'Count what is left': 'Bacha hua ginein', 'Cow milk': 'Gaaye ka doodh', 'Credit': 'Udhaar', 'Customer': 'Customer', 'Customer (not needed for cash)': 'Customer (naqad mein zaroorat nahi)',
  'Customer account': 'Customer ka khata', 'Customers': 'Customers', 'DEMO: sample data, saved only on this phone': 'DEMO: namoona data, sirf isi phone par', 'Dahi': 'Dahi',
  'Dahi, ghee and other things': 'Dahi, ghee aur doosri cheezein', 'Daily': 'Rozana', 'Daily Milk': 'Rozana ka doodh', 'Daily customers': 'Rozana wale customers',
  'Daily customers today': 'Aaj rozana wale customers', 'Daily milk': 'Rozana ka doodh', 'Daily milk of this month': 'Is mahine ka rozana doodh',
  'Daily milk was not marked': 'Rozana ka doodh likhna reh gaya', 'Dashboard': 'Dashboard', 'Date': 'Tareekh', 'Dates are not correct': 'Tareekhein theek nahi', 'Delete': 'Mitayein',
  'Deleted': 'Mit gaya', 'Delivery petrol': 'Delivery ka petrol', 'Delivery turn number': 'Delivery mein number', 'Desi ghee': 'Desi ghee', 'Details': 'Tafseel', 'Discount': 'Riayat',
  'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'EasyPaisa': 'EasyPaisa', 'Edit': 'Badlein', 'Edit sale': 'Bikri badlein', 'Eggs (dozen)': 'Anday (darjan)',
  'Electricity': 'Bijli', 'Evening': 'Shaam', 'Expense type': 'Kharche ki qism', 'Expenses': 'Kharche', 'Fat': 'Fat', 'Fat (%)': 'Fat (%)', 'Fat and LR of milk': 'Doodh ka fat aur LR',
  'Fill required fields': 'Zaroori khaane bharein', 'First add a customer': 'Pehle customer add karein', 'First add a milk supplier': 'Pehle doodh wala add karein',
  'First add dahi or ghee in Stock': 'Pehle Stock mein dahi ya ghee add karein', 'First add who gives these goods': 'Pehle samaan dene wala add karein',
  'First add your milk and rates in Stock': 'Pehle Stock mein doodh aur rate add karein', 'Food & tea': 'Khana aur chai', 'Found extra in count': 'Ginti mein zyada nikla',
  'Found short in count': 'Ginti mein kam nikla', 'Freezer / machine repair': 'Freezer / machine ki marammat', 'From': 'Kis se', 'From date': 'Kis tareekh se',
  'Full account balance': 'Poore khate ka baqaya', 'Full month': 'Poora mahina', 'Give milk to all remaining': 'Baaqi sab ko doodh de diya', 'Give on': 'Dena kab hai', 'Given': 'De diya',
  'Gives': 'Kya deta hai', 'Gives goods': 'Samaan deta hai', 'Giving milk now': 'Abhi doodh de raha hai', 'Goods bought': 'Samaan khareeda', 'History': 'Record', 'Home': 'Ghar',
  'Hotel / tea shop': 'Hotel / chai wala', 'Ice': 'Baraf', 'In the shop now': 'Abhi dukan mein', 'Internet is needed the first time.': 'Pehli dafa internet zaroori hai.', 'Item': 'Cheez',
  'Items': 'Cheezein', 'Its payments will also be removed. Stock will go back.': 'Is ki raqam bhi hat jayegi. Stock wapas aa jayega.', 'JazzCash': 'JazzCash', 'Khoya': 'Khoya', 'LR': 'LR',
  'Language': 'Zaban', 'Lassi': 'Lassi', 'Last time': 'Pichli dafa',
  'Leave both empty to start the milk again. Leave the second empty if the day is not known.': 'Doodh dobara shuru karna ho to dono khali chhorein. Wapsi ka din pata na ho to doosra khali chhorein.',
  'Left': 'Baqi', 'Left now': 'Abhi bacha', 'Left on this bill': 'Is bill par baqi', 'Left to pay': 'Dena baqi', 'Logout': 'Logout', 'Loss': 'Nuqsan', 'MILK BILL': 'DOODH KA BILL',
  'Made': 'Bana', 'Made in the shop': 'Dukan mein bana', 'Make dahi, ghee...': 'Dahi, ghee banayein...', 'Making dahi, lassi, ghee from milk': 'Doodh se dahi, lassi, ghee banana',
  'Makkhan': 'Makkhan', 'Method': 'Tareeqa', 'Milk': 'Doodh', 'Milk In': 'Doodh ki aamad', 'Milk Shop': 'Milk Shop', 'Milk Supplier': 'Doodh wala', 'Milk Suppliers': 'Doodh wale (gawale)',
  'Milk account': 'Doodh ka hisaab', 'Milk came today': 'Aaj doodh aaya', 'Milk closed': 'Doodh band', 'Milk comes and goes': 'Doodh kab aata jata hai', 'Milk is going': 'Doodh ja raha hai',
  'Milk starts from': 'Doodh kab se shuru', 'Milk stopped': 'Doodh band hai', 'Milk stopped for some days': 'Kuch din doodh band', 'Milk that came': 'Jo doodh aaya',
  'Milk today': 'Aaj ka doodh', 'Milk went bad': 'Doodh kharab hua', 'Module is off': 'Module band hai', 'Module not available': 'Ye module nahi mila', 'Money Due': 'Paise lene hain',
  'Money in and out': 'Paisa aaya aur gaya', 'Monthly Bills': 'Mahine ke bill', 'Monthly bill': 'Mahine ka bill', 'Morning': 'Subah', 'Morning and evening': 'Subah aur shaam',
  'Name': 'Naam', 'Net loss': 'Asal nuqsan', 'Net profit': 'Asal munafa', 'New Sale': 'Nayi bikri', 'New rate starts from': 'Naya rate kab se', 'No': 'Nahi',
  'No customer at this time': 'Is waqt ka koi customer nahi', 'No milk': 'Naagha', 'No rate': 'Rate nahi', 'Not selling now': 'Abhi nahi bechte', 'Not written yet': 'Abhi likha nahi',
  'Note': 'Note', 'Note on bill': 'Bill ke neeche note', 'Nothing': 'Kuch nahi', 'Nothing here': 'Yahan kuch nahi', 'OFF': 'OFF', 'ON': 'ON', 'ORDER': 'ORDER',
  'Old advance': 'Purana advance', 'Old balance': 'Purana baqaya', 'Old balance to pay': 'Purana dena baqi', 'Once a day': 'Din mein ek dafa', 'One day': 'Ek din',
  'Or choose your own dates': 'Ya apni tareekhein chunein', 'Order': 'Order', 'Order for later': 'Baad ka order', 'Orders': 'Orders', 'Orders to give': 'Dene wale orders', 'Other': 'Doosra',
  'Other entry': 'Doosri entry', 'Other sales': 'Doosri bikri', 'Other thing': 'Doosri cheez', 'Paid': 'Diye', 'Paid now': 'Raqam mil gayi', 'Paid to suppliers': 'Suppliers ko diye',
  'Paneer': 'Paneer', 'Pay / give advance': 'Raqam / advance dein', 'Payment received': 'Raqam mili', 'Payment type': 'Payment ki qism', 'Payments': 'Payments', 'Phone': 'Phone',
  'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein',
  'Please contact Qureshi Software Hub.': 'Qureshi Software Hub se rabta karein.',
  'Press the name to see the full bill. Press 💬 to send it on WhatsApp.': 'Poora bill dekhne ke liye naam dabayein. WhatsApp par bhejne ke liye 💬 dabayein.',
  'Press what the customer is buying': 'Customer jo le raha hai wo dabayein', 'Print': 'Print', 'Profit': 'Munafa', 'Profit Report': 'Munafa Report',
  'Profit on this bill': 'Is bill ka munafa', 'Quantity': 'Miqdar', 'Rate': 'Rate', 'Rate changes with fat': 'Fat se rate badalta hai', 'Rate is for fat': 'Rate itne fat ka hai',
  'Rate is for fat (%)': 'Rate kitne fat ka hai (%)', 'Rate is missing': 'Rate nahi likha', 'Really left in the shop': 'Asal mein kitna bacha', 'Reason': 'Wajah',
  'Receive payment': 'Payment li', 'Received': 'Mile', 'Received amount is more than the bill. Save anyway?': 'Mili hui raqam bill se zyada hai. Phir bhi save karein?',
  'Received on this bill': 'Is bill par mile', 'Received today': 'Aaj ki wasooli', 'Returned to customer': 'Customer ko wapas diye', 'Running low': 'Kam reh gaya', 'Sale': 'Bikri',
  'Sale rate': 'Bechne ka rate', 'Sale today': 'Aaj ki bikri', 'Sales': 'Bikri', 'Save': 'Save karein', 'Saved': 'Save ho gaya', 'Search': 'Talash karein', 'Select': 'Chunein',
  'Selling now': 'Abhi bechte hain', 'Send reminder on WhatsApp': 'WhatsApp par yaad dilayein', 'Settings': 'Settings', 'Shop / bakery': 'Dukan / bakery', 'Shop name': 'Dukan ka naam',
  'Shop rate': 'Dukan ka rate', 'Shop rent': 'Dukan ka kiraya', 'Shop sale': 'Dukan ki bikri', 'Shop sale today': 'Aaj dukan ki bikri', 'Shopping bags & packing': 'Shopper aur packing',
  'Show': 'Dikhayein', 'Showing the latest': 'Sab se nayi entries', 'Sold': 'Bika', 'Sold by': 'Kis hisaab se bikta hai', 'Some amount received': 'Kuch raqam mili',
  'Something else too': 'Kuch aur bhi', 'Special rate': 'Khaas rate',
  'Special rates of customers go up or down by the same amount. Daily milk from this date will also get the new rate.': 'Customers ke khaas rate bhi utne hi barhenge ya ghatenge. Is tareekh se rozana ke doodh par bhi naya rate lagega.',
  'Staff salary': 'Staff ki tankhwah', 'Start here': 'Yahan se shuru karein', 'Still to give': 'Abhi dena hai', 'Stock': 'Stock', 'Stock at start': 'Shuru ka stock',
  'Stop milk for some days': 'Kuch din doodh band karein', 'Sugar & other material': 'Cheeni aur doosra samaan', 'Thank you': 'Shukriya',
  'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye nahi mit sakta.',
  'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'This month': 'Is mahine',
  'This number is already saved for': 'Ye number pehle se is naam par hai', 'Time': 'Waqt', 'To date': 'Kis tareekh tak', 'To give': 'Dena hai', 'To pay': 'Dena hai',
  'To pay suppliers': 'Suppliers ko dena', 'To receive': 'Lene hain', 'Today': 'Aaj', 'Total': 'Kul', 'Total came': 'Kul aaya',
  'Turn ON only if you check fat of milk. Then the rate of a supplier can go up or down with fat.': 'Sirf tab ON karein jab doodh ka fat dekhte hon. Phir doodh wale ka rate fat ke hisaab se kam zyada ho sakta hai.',
  'Type': 'Qism', 'Use that customer?': 'Wohi customer rakhein?', 'Used': 'Laga', 'Used and made cannot be the same thing': 'Lagne wali aur banne wali cheez ek nahi ho sakti',
  'Used in making': 'Banane mein laga', 'View bill': 'Bill dekhein', 'Warn when less than': 'Is se kam ho to batao', 'Went bad': 'Kharab hua', 'What': 'Kya', 'What was made': 'Kya bana',
  'What was sold': 'Kya bika', 'What was used': 'Kya laga', 'WhatsApp number': 'WhatsApp number', 'WhatsApp number is missing': 'WhatsApp number nahi likha',
  'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham', 'Write': 'Likhein', 'Write 0 if no milk was given.': 'Doodh na diya ho to 0 likhein.',
  'Write how much milk': 'Likhein kitna doodh', 'Write rupees or quantity': 'Rupay ya miqdar likhein', 'Write the customer name': 'Customer ka naam likhein',
  'Write today rate of the things you sell. Leave the others empty.': 'Jo cheezein bechte hain un ka aaj ka rate likhein. Baaqi khali chhor dein.', 'Written by': 'Kis ne likha',
  'Yes': 'Haan', 'You can also write the full day shop sale in one entry at night.': 'Raat ko poore din ki dukan ki bikri ek hi entry mein bhi likh sakte hain.',
  'Your account is off. Please contact Qureshi Software Hub.': 'Aap ka account band hai. Qureshi Software Hub se rabta karein.', 'Your balance is': 'Aap ka baqaya hai',
  'customers': 'customers', 'customers are still left': 'customers abhi baaqi hain', 'every day': 'rozana', 'kg': 'kg', 'litre': 'litre', 'pcs': 'adad', 'rate of 1': 'rate fi',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi', '🥛 Daily milk': '🥛 Rozana wale'
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
const MISSING = new Set();
const T = s => { if (!(s in UR)) MISSING.add(s); return LANG !== 'en' && s in UR ? LX(s, UR[s]) : s; };
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'printArea', 'pageForm', 'rc', 'toast']);
}
const METHODS = ['Cash', 'Bank transfer', 'EasyPaisa', 'JazzCash', 'Cheque'];
const EXP = ['Shop rent', 'Electricity', 'Staff salary', 'Delivery petrol', 'Ice', 'Shopping bags & packing', 'Sugar & other material', 'Freezer / machine repair', 'Food & tea', 'Other'];
const CTYPES = { home: 'Home', hotel: 'Hotel / tea shop', shop: 'Shop / bakery', other: 'Other' };
const UNITS = { litre: 'litre', kg: 'kg', pcs: 'pcs' };
const SHIFT = { m: 'Morning', e: 'Evening' };
const tOpts = a => a.map(x => [x, T(x)]), mOpts = o => Object.entries(o).map(([k, l]) => [k, T(l)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', billNote: '', paper: 'A4', shifts: 'two', make: 'yes', fat: 'no' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Roz ki bohat entries hoti hain, is liye localStorage (5 MB) ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_milk_shop', 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = (mode, f) => open().then(d => new Promise((ok, no) => { const t = d.transaction('data', mode), q = f(t.objectStore('data')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }));
  async function read(key) { try { const v = await run('readonly', s => s.get(key)); if (v) return v; } catch (e) { console.log('store', e); } return lsJ(key, null); }
  async function write() {
    if (busy) { again = true; return; } busy = true;
    do { again = false; const key = KEY; try { await run('readwrite', s => s.put(db, key)); } catch (e) { console.log('store', e); if (!lsS(key, db)) toast('Phone memory is full. Data was not saved.'); } } while (again);
    busy = false;
  }
  return { read, write };
})();
async function loadDb() { const s = await Store.read(KEY); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(defSetting(), db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; Store.write(); Cloud.later(); }
const list = kind => Object.values(db[kind]);
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const canMake = () => !HIDE.hide_make, canFat = () => !HIDE.hide_fat; // Super Admin
const makeOn = () => canMake() && db.setting.make !== 'no', fatOn = () => canFat() && db.setting.fat === 'yes', twoShifts = () => db.setting.shifts !== 'one';
const shifts = () => twoShifts() ? ['m', 'e'] : ['m'];
const shiftName = s => twoShifts() || s === 'e' ? T(SHIFT[s] || 'Morning') : T('Daily');
const nowShift = () => twoShifts() && new Date().getHours() >= 14 ? 'e' : 'm';
const C = id => db.customer[id] || {}, P = id => db.product[id] || {}, S = id => db.sale[id] || {}, SP = id => db.supplier[id] || {}, K = id => db.cost[id] || {};

/* ---------- Hisaab ----------
   Stock = shuru + aaya (receive) - bikri (sale) - rozana ka doodh (daily) - banane mein laga + bana (make) - kharab (waste) + ginti theek (adjust).
   Rozana ki entry ki id = tareekh_waqt_customer, is liye do phone se ek hi customer do dafa nahi lagta. */
const r3 = n => Math.round(num(n) * 1000) / 1000;
const byName = (a, b) => String(a.name).localeCompare(b.name);
const pName = p => p.std ? T(p.name) : p.name || '-';
const live = p => p.active !== 'no';
const prods = all => list('product').filter(p => all || live(p)).sort((a, b) => (b.type === 'milk') - (a.type === 'milk') || num(a.sort) - num(b.sort) || byName(a, b));
const milks = () => prods().filter(p => p.type === 'milk');
const unitOf = p => T(UNITS[p.unit] || 'litre');
const amtOf = i => i.amt !== undefined && i.amt !== '' ? num(i.amt) : Math.round(num(i.qty) * num(i.rate));
const subOf = o => sum(o.items || [], amtOf);
const totalOf = o => subOf(o) - num(o.disc);
const done = o => o.status === 'done';
const byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at);
const dayId = (date, s, cid) => date + '_' + s + '_' + cid;
let IX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, st: {}, csale: {}, cpay: {}, spaid: {}, sup: {}, supPaid: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); };
  list('product').forEach(p => add(x.st, p.id, p.openQty));
  list('receive').forEach(o => { add(x.st, o.prodId, o.qty); if (isOwner()) add(x.sup, o.suppId, recAmt(o)); });
  list('sale').forEach(o => { if (!done(o)) return; add(x.csale, o.custId, o.total); (o.items || []).forEach(i => add(x.st, i.prodId, -i.qty)); });
  list('daily').forEach(o => { add(x.csale, o.custId, o.total); (o.items || []).forEach(i => add(x.st, i.prodId, -i.qty)); });
  list('make').forEach(o => { (o.used || []).forEach(i => add(x.st, i.prodId, -i.qty)); (o.made || []).forEach(i => add(x.st, i.prodId, i.qty)); });
  list('waste').forEach(o => add(x.st, o.prodId, -o.qty));
  list('adjust').forEach(o => add(x.st, o.prodId, o.qty));
  list('payment').forEach(p => { add(x.cpay, p.custId, p.amount); add(x.spaid, p.saleId, p.amount); });
  list('spay').forEach(p => add(x.supPaid, p.suppId, p.amount));
  return IX = x;
}
const stockOf = id => r3(ix().st[id]);
const custBal = id => num(C(id).open) + (ix().csale[id] || 0) - (ix().cpay[id] || 0);
const paidOf = o => ix().spaid[o.id] || 0;
const suppBal = id => num(K('s_' + id).open) + (ix().sup[id] || 0) - (ix().supPaid[id] || 0);
/* Bechne ka rate: product.hist = purane rate [{to, rate}] (to = us din se pehle tak). Purani tareekh ka doodh us waqt ke rate par. */
function shopRate(p, date) { const z = P(p); if (!date) return num(z.rate); const h = (z.hist || []).filter(h => date < h.to).sort((a, b) => a.to.localeCompare(b.to))[0]; return h ? num(h.rate) : num(z.rate); }
function rateFor(p, c, date) { const s = c && C(c).rates && num(C(c).rates[p]); return s ? Math.max(0, r2(s - num(P(p).rate) + shopRate(p, date))) : shopRate(p, date); }
/* Khareed ka rate sirf malik ke phone par: cost 's_<supplier>'.rates = [{p, from, rate}], ek entry ka alag rate cost 'in_<entry>'. */
function suppRate(sid, pid, date) { const a = (K('s_' + sid).rates || []).filter(r => r.p === pid).sort((a, b) => a.from.localeCompare(b.from)); if (!a.length) return 0; const h = a.filter(r => r.from <= (date || dayKey())); return num((h.length ? h[h.length - 1] : a[0]).rate); }
const recRate = o => num(K('in_' + o.id).rate) || suppRate(o.suppId, o.prodId, o.date);
const fatK = o => { const s = SP(o.suppId); return fatOn() && s.byFat === 'yes' && num(s.stdFat) && num(o.fat) && !num(K('in_' + o.id).rate) && P(o.prodId).type === 'milk' ? num(o.fat) / num(s.stdFat) : 1; };
const recAmt = o => Math.round(num(o.qty) * recRate(o) * fatK(o));
function nextNo() { let m = 1000; list('sale').forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
/* Rozana ka doodh: plan = { product: { m, e } } */
const planOf = (c, s) => Object.entries(c.plan || {}).map(([p, q]) => ({ prodId: p, qty: num(twoShifts() ? q[s] : num(q.m) + num(q.e)) })).filter(i => i.qty > 0 && db.product[i.prodId]);
const stopped = (c, d) => !!c.offFrom && d >= c.offFrom && (!c.offTo || d <= c.offTo);
const isDue = (c, d, s) => c.regular === 'yes' && c.active !== 'no' && (!c.start || d >= c.start) && planOf(c, s).length > 0;
const dailyList = (d, s) => list('customer').filter(c => db.daily[dayId(d, s, c.id)] || isDue(c, d, s)).sort((a, b) => String(a.area || '').localeCompare(b.area || '') || num(a.seq) - num(b.seq) || byName(a, b));
const waiting = (d, s) => list('customer').filter(c => isDue(c, d, s) && !stopped(c, d) && !db.daily[dayId(d, s, c.id)]);
function giveDaily(c, d, s, items) {
  const its = items.filter(i => num(i.qty) > 0).map(i => { const o = { prodId: i.prodId, qty: num(i.qty), rate: i.rate !== undefined ? num(i.rate) : rateFor(i.prodId, c.id, d) }; o.amt = Math.round(o.qty * o.rate); return o; });
  const id = dayId(d, s, c.id); return put('daily', Object.assign({}, db.daily[id] || {}, { id, date: d, shift: s, custId: c.id, items: its, total: sum(its, i => i.amt), off: !its.length }));
}
/* Laagat (sirf malik): har product ka chalta ausat, tareekh ke hisaab se. Dahi / ghee ki laagat us mein lage doodh se. */
let CX = null;
function cx() {
  if (CX && CX.v === VER) return CX;
  const x = { v: VER, avg: {}, sale: {}, daily: {}, loss: [], miss: {} }, st = {}, ev = [], first = {};
  list('receive').sort((a, b) => byDate(b, a)).forEach(o => { if (!first[o.prodId] && num(o.qty) && recRate(o)) first[o.prodId] = recAmt(o) / num(o.qty); });
  const s = id => st[id] = st[id] || { q: num(P(id).openQty), a: num(K(id).openRate) || first[id] || 0 };
  const inn = (id, q, amt) => { const z = s(id), q0 = Math.max(0, z.q); if (q > 0) z.a = (q0 * z.a + amt) / (q0 + q); z.q += q; };
  const out = items => { let c = 0; (items || []).forEach(i => { const z = s(i.prodId); z.q -= num(i.qty); if (!z.a && num(i.qty)) x.miss[i.prodId] = 1; c += num(i.qty) * z.a; }); return c; };
  list('receive').forEach(o => ev.push([o.date, 1, o.at, () => inn(o.prodId, num(o.qty), recAmt(o))]));
  list('make').forEach(o => ev.push([o.date, 2, o.at, () => { const v = out(o.used), w = i => num(i.qty) * (num(P(i.prodId).rate) || 1), t = sum(o.made, w); (o.made || []).forEach(i => inn(i.prodId, num(i.qty), t ? v * w(i) / t : 0)); }]));
  list('sale').forEach(o => { if (done(o)) ev.push([o.date, 3, o.at, () => { x.sale[o.id] = out(o.items); }]); });
  list('daily').forEach(o => ev.push([o.date, 3, o.at, () => { x.daily[o.id] = out(o.items); }]));
  list('waste').forEach(o => ev.push([o.date, 4, o.at, () => { const z = s(o.prodId); z.q -= num(o.qty); x.loss.push({ date: o.date, amount: num(o.qty) * z.a, k: 'waste' }); }]));
  list('adjust').forEach(o => ev.push([o.date, 5, o.at, () => { const z = s(o.prodId); z.q += num(o.qty); x.loss.push({ date: o.date, amount: -num(o.qty) * z.a, k: 'count' }); }]));
  ev.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1] || num(a[2]) - num(b[2])).forEach(e => e[3]());
  list('product').forEach(p => x.avg[p.id] = s(p.id).a);
  return CX = x;
}
/* Ek din / mahine mein har product: aaya, bana, bika, laga, kharab */
function flow(inR) {
  const f = {}, g = id => f[id] = f[id] || { in: 0, made: 0, sold: 0, amt: 0, used: 0, waste: 0, adj: 0 };
  list('receive').forEach(o => { if (inR(o.date)) g(o.prodId).in += num(o.qty); });
  list('sale').forEach(o => { if (done(o) && inR(o.date)) o.items.forEach(i => { const k = g(i.prodId); k.sold += num(i.qty); k.amt += amtOf(i); }); });
  list('daily').forEach(o => { if (inR(o.date)) o.items.forEach(i => { const k = g(i.prodId); k.sold += num(i.qty); k.amt += amtOf(i); }); });
  list('make').forEach(o => { if (inR(o.date)) { (o.used || []).forEach(i => g(i.prodId).used += num(i.qty)); (o.made || []).forEach(i => g(i.prodId).made += num(i.qty)); } });
  list('waste').forEach(o => { if (inR(o.date)) g(o.prodId).waste += num(o.qty); });
  list('adjust').forEach(o => { if (inR(o.date)) g(o.prodId).adj += num(o.qty); });
  return f;
}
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
      const ch = await pull(); S.first = true; VER++; Store.write(); if (ch && !document.querySelector('.ovl.show') && PAGE !== 'sell') render();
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
  all.forEach(x => { if (x.onchange) $('f_' + x.k)[x.type === 'number' ? 'oninput' : 'onchange'] = () => x.onchange($('f_' + x.k).value); });
}
function fieldHtml(x, val) {
  const v = val[x.k] ?? x.def ?? '', lbl = (x.l ? T(x.l) : '') + (x.sfx || '') + (x.req ? ' *' : '');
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
let SBY = 'rs'; // aakhri tareeqa yaad (Rs ya litre)
let PAGE = 'home', ARG = null, FILTER = 'all', QRY = '', MON = dayKey().slice(0, 7), DAY = dayKey(), SH = 'm', AREA = '', RMODE = 'day', SL = newSale();
const TITLES = { home: 'Dashboard', daily: 'Daily Milk', sell: 'New Sale', milkin: 'Milk In', sales: 'Sales', sale: 'Sale', stock: 'Stock', product: 'Stock', rates: 'Change Rates', customers: 'Customers', customer: 'Customer', dues: 'Money Due', mbills: 'Monthly Bills', suppliers: 'Milk Suppliers', supplier: 'Milk Supplier', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings' };
const PARENT = { sale: 'sales', product: 'stock', rates: 'stock', customer: 'customers', dues: 'customers', mbills: 'customers', supplier: 'suppliers' };
const OWNER_PAGES = ['suppliers', 'supplier', 'rates', 'expenses', 'reports', 'settings'];
const leaveForm = () => true;
function go(p, arg) {
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home';
  if ((p === 'sell' || p === 'daily' || p === 'milkin') && !prods().length) { toast('First add your milk and rates in Stock'); p = 'stock'; }
  if (p === 'sell') { if (arg) SL = Object.assign(newSale(), { custId: arg, name: C(arg).name || '', phone: C(arg).phone || '', pay: C(arg).regular === 'yes' ? 'credit' : 'cash' }); } else if (PAGE === 'sell' && SL.id) SL = newSale();
  if (p !== PAGE) { QRY = ''; FILTER = 'all'; AREA = ''; if (['daily', 'milkin'].includes(p)) { DAY = dayKey(); SH = nowShift(); } if (['reports', 'expenses', 'mbills', 'supplier'].includes(p)) { DAY = dayKey(); MON = DAY.slice(0, 7); } }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  $('bizName').textContent = $('dName').textContent = shop();
  const html = PAGES[PAGE](ARG);
  $('pgTitle').textContent = PAGE === 'sell' ? T(SL.id ? 'Edit sale' : 'New Sale') : PAGE === 'sale' && S(ARG).no ? T(S(ARG).status === 'order' ? 'Order' : 'Sale') + ' #' + S(ARG).no : T(TITLES[PAGE]);
  $('main').innerHTML = html; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  if (PAGE === 'sell') wireSell();
}
const searchBox = () => `<input class="search" id="qry" placeholder="${T('Search')}..." aria-label="${T('Search')}" value="${esc(QRY)}">`;
const hit = a => !QRY.trim() || a.join(' ').toLowerCase().includes(QRY.trim().toLowerCase());
const chips = F => `<div class="chips">${F.map(([k, l]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>`;
const monthNav = () => `<div class="mn"><button data-mon="-1" aria-label="‹">‹</button><b>${niceMonth(MON)}</b><button data-mon="1" aria-label="›">›</button></div>`;
const dayNav = () => `<div class="mn"><button data-day="-1" aria-label="‹">‹</button><b>${DAY === dayKey() ? T('Today') + ' · ' : ''}${niceDay(DAY)}</b><button data-day="1" aria-label="›">›</button></div>`;
const shiftNav = () => twoShifts() ? `<div class="seg big2"><button class="P ${SH === 'm' ? 'on' : ''}" data-sh="m">🌅 ${T('Morning')}</button><button class="P ${SH === 'e' ? 'on' : ''}" data-sh="e">🌙 ${T('Evening')}</button></div>` : '';
const tot = (l, v, c = '', big) => `<div class="tot ${big ? 'gt' : ''}"><span>${T(l)}</span><b class="${c}">${v}</b></div>`;
const cname = o => o.custId ? C(o.custId).name || '-' : o.cname || T('Cash customer');
const qtyTxt = i => fmtQ(i.qty) + ' ' + unitOf(P(i.prodId));
const lineTxt = i => pName(P(i.prodId)) + ' ' + qtyTxt(i);
const listTxt = a => (a || []).map(lineTxt).join(', ');
const whenTxt = o => niceDay(o.date) + (o.shift && twoShifts() ? ' · ' + T(SHIFT[o.shift]) : '');
const seeAll = (n, k) => n > k ? `<p class="hint">${T('Showing the latest')} ${k} / ${n}</p>` : '';
const owes = o => done(o) && num(o.total) > paidOf(o) && custBal(o.custId) > 0; // mahine par ikatthi raqam di ho to bhi theek
const saleRow = o => row(`data-sale="${o.id}"`, esc(PAGE === 'customer' ? listTxt(o.items) : cname(o)), [PAGE === 'customer' ? '' : esc(listTxt(o.items)), `#${o.no} · ${niceDay(o.status === 'order' ? o.due : o.date)}`], `<b>${money(o.total)}</b>`,
  o.status === 'order' ? `<span class="tag t-booked">${T('To give')}</span>` : o.status === 'cancelled' ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : owes(o) ? `<span class="tag t-late">${T('Credit')}</span>` : '');
const payRow = p => row(`data-pay="${p.id}"`, PAGE === 'customer' || PAGE === 'sale' ? niceDay(p.date) : esc(cname(p)), [T(num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' · ' + T(p.method || 'Cash') + (p.saleId && PAGE !== 'sale' ? ' · #' + (S(p.saleId).no || '') : ''), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const planTxt = c => shifts().map(s => { const a = planOf(c, s); return a.length ? (twoShifts() ? T(SHIFT[s]) + ': ' : '') + listTxt(a) : ''; }).filter(Boolean).join(' · ');
const custRow = c => { const b = custBal(c.id); return row(`data-cust="${c.id}"`, esc(c.name) + (c.regular === 'yes' ? ' 🥛' : ''), [esc([T(CTYPES[c.type] || 'Home'), c.area, c.phone].filter(Boolean).join(' · ')), c.regular === 'yes' ? esc(c.active === 'no' ? T('Milk closed') : stopped(c, dayKey()) ? T('Milk stopped for some days') : planTxt(c)) : ''], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'Balance' : 'Advance')}</small>` : ''); };
const expRow = e => row(`data-exp="${e.id}"`, esc(T(e.type)), [niceDay(e.date), esc(e.note || '')], `<b>${money(e.amount)}</b>`);
const makeRow = o => row(`data-make="${o.id}"`, esc(listTxt(o.made)), [T('Used') + ': ' + esc(listTxt(o.used)), niceDay(o.date) + (o.note ? ' · ' + esc(o.note) : '')], '');
const recRow = o => row(`data-rec="${o.id}"`, esc(PAGE === 'supplier' ? whenTxt(o) : SP(o.suppId).name || '-'), [esc(pName(P(o.prodId))) + (num(o.fat) ? ' · ' + T('Fat') + ' ' + fmt(o.fat) + '%' : '') + (num(o.lr) ? ' · LR ' + fmt(o.lr) : ''), esc(o.note || '')], `<b class="g">${qtyTxt(o)}</b>`, isOwner() ? (recRate(o) ? `<small>${money(recAmt(o))}</small>` : `<small class="rd">${T('No rate')}</small>`) : '');
const lowP = p => num(p.low) > 0 && stockOf(p.id) <= num(p.low);
const STARTER = [['Buffalo milk', 'milk', 'litre', 220], ['Cow milk', 'milk', 'litre', 200], ['Dahi', 'item', 'kg', 260], ['Lassi', 'item', 'litre', 160], ['Desi ghee', 'item', 'kg', 2800], ['Makkhan', 'item', 'kg', 1800], ['Khoya', 'item', 'kg', 1200], ['Paneer', 'item', 'kg', 1300]];
const startCard = () => `<div class="card"><h2>🥛 ${T('Start here')}</h2><p>${T('Write today rate of the things you sell. Leave the others empty.')}</p>${isOwner() ? `<button class="btn full" id="starter">＋ ${T('Add milk, dahi, ghee with rates')}</button>` : `<div class="empty">${T('Ask the owner to add milk and rates')}</div>`}</div>`;

const PAGES = {
  home() {
    if (!prods().length) return `<div id="syncNote" class="sync" style="display:none"></div>${startCard()}`;
    const t = dayKey(), f = flow(d => d === t), ms = milks(), s = nowShift(), all = dailyList(t, s).filter(c => !stopped(c, t) || db.daily[dayId(t, s, c.id)]), left = waiting(t, s);
    const orders = list('sale').filter(o => o.status === 'order').sort((a, b) => String(a.due).localeCompare(b.due) || byNo(b, a)), low = prods().filter(lowP), old = missed();
    const cash = sum(list('payment').filter(p => p.date === t), p => p.amount), sale = sum(Object.values(f), k => k.amt);
    const ul = ms.length && ms.every(p => p.unit === ms[0].unit) ? ' ' + unitOf(ms[0]) : '';
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="quick"><button data-go="sell"><i>🧾</i>${T('New Sale')}</button><button data-go="daily"><i>🥛</i>${T('Daily Milk')}</button><button data-go="milkin"><i>🐃</i>${T('Milk In')}</button><button id="qPay"><i>💵</i>${T('Receive payment')}</button></div>
    <div class="stats">${stat(1, 'Milk came today', fmtQ(sum(ms, p => (f[p.id] || {}).in)) + ul, 'milkin')}${stat(4, 'Sale today', money(sale), 'sales')}${stat(3, 'Received today', money(cash))}${stat(2, 'To receive', money(sum(list('customer'), c => Math.max(0, custBal(c.id)))), 'dues')}</div>
    ${all.length ? `<div class="card click" data-go="daily"><h2>🥛 ${T('Daily Milk')} · ${shiftName(s)}<b class="${left.length ? 'rd' : 'g'}">${all.length - left.length} / ${all.length}</b></h2><div class="bar"><i style="width:${Math.round((all.length - left.length) / all.length * 100)}%"></i></div><p class="hint">${left.length ? left.length + ' ' + T('customers are still left') : T('All customers are marked')}</p></div>` : ''}
    ${old.length ? `<div class="card"><h2>⚠️ ${T('Daily milk was not marked')}</h2>${old.map(o => row(`data-old="${o.d}|${o.s}"`, niceDay(o.d) + (twoShifts() ? ' · ' + T(SHIFT[o.s]) : ''), [], `<b class="rd">${o.n}</b>`, `<small>${T('customers')}</small>`)).join('')}</div>` : ''}
    ${ms.length ? `<div class="card"><h2>🥛 ${T('Milk today')}<button class="btn sm ghost" data-go="stock">${T('Stock')}</button></h2><div class="scroll"><table class="tb"><tr><th></th><th class="n">${T('Came')}</th><th class="n">${T('Sold')}</th>${makeOn() ? `<th class="n">${T('Used')}</th>` : ''}<th class="n">${T('Left now')}</th></tr>${ms.map(p => { const k = f[p.id] || {}; return `<tr><td><b>${esc(pName(p))}</b></td><td class="n">${fmtQ(k.in)}</td><td class="n">${fmtQ(k.sold)}</td>${makeOn() ? `<td class="n">${fmtQ(k.used)}</td>` : ''}<td class="n ${stockOf(p.id) < 0 ? 'rd' : 'g'}"><b>${fmtQ(stockOf(p.id))}</b></td></tr>`; }).join('')}</table></div></div>` : ''}
    ${orders.length ? `<div class="card"><h2>📦 ${T('Orders to give')} (${orders.length})</h2>${orders.slice(0, 8).map(saleRow).join('')}</div>` : ''}
    ${low.length ? `<div class="card"><h2>⚠️ ${T('Running low')}</h2>${low.map(p => row(`data-prod="${p.id}"`, esc(pName(p)), [], `<b class="rd">${fmtQ(stockOf(p.id))} ${unitOf(p)}</b>`)).join('')}</div>` : ''}`;
  },
  daily() {
    const all = dailyList(DAY, SH), areas = [...new Set(all.map(c => c.area).filter(Boolean))].sort(), cs = all.filter(c => (!AREA || c.area === AREA) && hit([c.name, c.phone, c.address, c.area]));
    const need = {}, got = {}; let left = 0;
    cs.forEach(c => { const o = db.daily[dayId(DAY, SH, c.id)]; if (o) o.items.forEach(i => got[i.prodId] = (got[i.prodId] || 0) + num(i.qty)); else if (!stopped(c, DAY)) { left++; planOf(c, SH).forEach(i => need[i.prodId] = (need[i.prodId] || 0) + i.qty); } });
    const tx = o => Object.entries(o).map(([p, q]) => lineTxt({ prodId: p, qty: q })).join(', ');
    if (!list('customer').some(c => c.regular === 'yes')) return `<div class="card"><h2>🥛 ${T('Daily Milk')}</h2><p>${T('Add customers who take milk every day. Then every morning and evening you only press one button, and the monthly bill is ready by itself.')}</p><button class="btn full" id="addDaily">＋ ${T('Add daily customer')}</button></div>`;
    return `${dayNav()}${shiftNav()}${areas.length > 1 ? `<div class="chips"><button data-area="" class="${AREA ? '' : 'on'}">${T('All areas')}</button>${areas.map(a => `<button data-area="${esc(a)}" class="${AREA === a ? 'on' : ''}">${esc(a)}</button>`).join('')}</div>` : ''}${all.length > 8 ? searchBox() : ''}
    <div class="card"><div class="kv"><span>${T('Still to give')}</span><b class="${left ? 'rd' : 'g'}">${esc(tx(need)) || '✓'}</b><span>${T('Given')}</span><b class="g">${esc(tx(got)) || '-'}</b></div>
      ${left ? `<button class="btn green full" id="allGiven" style="margin-top:10px">✓ ${T('Give milk to all remaining')} (${left})</button>` : ''}</div>
    <div class="card">${cs.map(c => {
      const o = db.daily[dayId(DAY, SH, c.id)], st = !o && stopped(c, DAY), its = o ? o.items : planOf(c, SH);
      return `<div class="dr ${o ? 'ok' : ''}"><button class="dn" data-cust="${c.id}"><b>${esc(c.name)}</b><small>${esc([c.area, c.address].filter(Boolean).join(' · '))}</small><span class="${o && o.off ? 'rd' : ''}">${st ? T('Milk stopped for some days') : o && o.off ? T('No milk') : esc(listTxt(its))}</span></button>
      ${o ? `<span class="tag ${o.off ? 't-cancelled' : 't-ready'}">${o.off ? '✕' : '✓ ' + T('Given')}</span>` : `<button class="cb no" data-off="${c.id}" aria-label="${T('No milk')}">✕</button><button class="cb yes" data-give="${c.id}" aria-label="${T('Given')}">✓</button>`}<button class="cb ed" data-dedit="${c.id}" aria-label="${T('Edit')}">✎</button></div>`; }).join('') || empty('No customer at this time')}</div>
    <button class="btn ghost full" id="addDaily">＋ ${T('Add daily customer')}</button>`;
  },
  milkin() {
    const es = list('receive').filter(o => o.date === DAY && (!twoShifts() || (o.shift || 'm') === SH)), by = {}; es.forEach(o => by[o.prodId] = (by[o.prodId] || 0) + num(o.qty));
    const ss = list('supplier').filter(s => s.active !== 'no' && s.kind !== 'goods' && !es.some(o => o.suppId === s.id)).sort(byName);
    return `${dayNav()}${shiftNav()}<div class="card"><div class="tot gt nb"><span>${T('Total came')}</span><b class="g">${esc(Object.entries(by).map(([p, q]) => lineTxt({ prodId: p, qty: q })).join(', ')) || '0'}</b></div>${isOwner() ? tot('Buying cost', money(sum(es, recAmt))) : ''}</div>
    ${ss.length ? `<div class="card"><h2>🐃 ${T('Not written yet')}</h2>${ss.map(s => { const l = lastRec(s.id); return row(`data-recnew="${s.id}"`, esc(s.name), [l ? T('Last time') + ': ' + esc(lineTxt(l)) : esc(s.phone || '')], `<span class="btn sm">＋ ${T('Write')}</span>`); }).join('')}</div>` : ''}
    <div class="card"><h2>✓ ${T('Milk that came')}</h2>${es.sort(byDate).map(recRow).join('') || empty()}</div>
    <div class="btns tb0"><button class="btn ghost" id="recAny">＋ ${T('Other entry')}</button>${isOwner() ? `<button class="btn ghost" id="addSupp">＋ ${T('Add milk supplier')}</button>` : ''}</div>`;
  },
  sales() {
    const os = list('sale').filter(o => (FILTER === 'all' ? o.status !== 'cancelled' : FILTER === 'credit' ? owes(o) : o.status === FILTER) && hit([o.no, cname(o), C(o.custId).phone || '', niceDay(o.date), listTxt(o.items)])).sort(byNo), t = dayKey(), td = list('sale').filter(o => done(o) && o.date === t), dl = list('daily').filter(o => o.date === t);
    return `<div class="stats">${stat(4, 'Shop sale today', money(sum(td, o => o.total)))}${stat(1, 'Daily customers today', money(sum(dl, o => o.total)), 'daily')}</div>${searchBox()}${chips([['all', 'All'], ['order', 'Orders'], ['credit', 'Credit'], ['cancelled', 'Cancelled']])}<div class="card">${os.slice(0, 150).map(saleRow).join('') || empty()}${seeAll(os.length, 150)}</div>`;
  },
  sale(id) {
    const o = db.sale[id]; if (!o) { PAGE = 'sales'; return PAGES.sales(); }
    const c = C(o.custId), ord = o.status === 'order', dn = done(o), can = o.status === 'cancelled', pays = list('payment').filter(p => p.saleId === id).sort(byDate), paid = paidOf(o), cost = isOwner() && dn ? cx().sale[id] || 0 : 0;
    return `<div class="card"><h2><span>${esc(cname(o))}</span>${can ? '' : `<button class="btn sm ghost" id="sEdit">${T('Edit')}</button>`}</h2>${ord ? `<span class="tag t-booked">${T('To give')}</span>` : can ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : ''}
      ${kv([['Phone', c.phone], ['Date', niceDay(o.date)], ord && ['Give on', niceDay(o.due)], ['Note', o.note], ['Reason', o.reason], ['Written by', o.by]])}
      <div class="btns">${ord ? `<button class="btn green" id="sGive">✓ ${T('Given')}</button>` : ''}<button class="btn" id="sBill">🧾 ${T('View bill')}</button>${o.custId ? `<button class="btn ghost" data-cust="${o.custId}">👤 ${T('Customer account')}</button>` : ''}</div></div>
    <div class="card"><h2>${T('Items')}</h2>${o.items.map(i => row('', esc(pName(P(i.prodId))), [qtyTxt(i) + ' × ' + fmt(i.rate)], `<b>${money(amtOf(i))}</b>`)).join('')}${num(o.disc) ? tot('Discount', '-' + money(o.disc)) : ''}${tot('Total', money(o.total), '', 1)}</div>
    ${can ? '' : `<div class="card"><h2>${T('Payments')}${o.custId ? `<button class="btn sm" id="sPay">＋ ${T('Receive payment')}</button>` : ''}</h2>${pays.map(payRow).join('') || empty()}${tot(ord ? 'Advance received' : 'Received on this bill', money(paid), 'g')}${paid < num(o.total) ? tot('Left on this bill', money(o.total - paid), 'rd') : ''}</div>`}
    ${isOwner() && dn ? `<div class="card"><h2>📈 ${T('Profit on this bill')}</h2>${tot('Buying cost', '-' + money(cost))}${tot(o.total - cost < 0 ? 'Loss' : 'Profit', money(Math.abs(o.total - cost)), o.total - cost < 0 ? 'rd' : 'g', 1)}</div>` : ''}
    ${isOwner() && !can ? `<div class="btns"><button class="btn red" id="sCancel">${T('Cancel bill')}</button></div>` : ''}`;
  },
  stock() {
    if (!prods(1).length) return startCard();
    const own = isOwner(), ps = prods(), off = prods(1).filter(p => !live(p)), sec = (h, a) => a.length ? `<div class="card"><h2>${h}</h2>${a.map(p => row(`data-prod="${p.id}"`, esc(pName(p)), [money(p.rate) + ' / ' + unitOf(p)], `<b class="${lowP(p) || stockOf(p.id) < 0 ? 'rd' : 'g'}">${fmtQ(stockOf(p.id))} ${unitOf(p)}</b>`)).join('')}</div>` : '', mk = list('make').sort(byDate);
    return `<div class="btns tb0">${makeOn() ? `<button class="btn" id="addMake">🥣 ${T('Make dahi, ghee...')}</button>` : ''}<button class="btn ghost" id="addWaste">🗑️ ${T('Milk went bad')}</button>${own ? `<button class="btn ghost" id="buyGoods">📦 ${T('Goods bought')}</button><button class="btn ghost" data-go="rates">💲 ${T('Change Rates')}</button>` : ''}</div>
    ${sec('🥛 ' + T('Milk'), ps.filter(p => p.type === 'milk'))}${sec('🧈 ' + T('Dahi, ghee and other things'), ps.filter(p => p.type !== 'milk'))}
    ${own ? `<button class="btn ghost full" id="addProd" style="margin-bottom:12px">＋ ${T('Add item')}</button>` : ''}
    ${makeOn() && mk.length ? `<div class="card"><h2>🥣 ${T('Made in the shop')}</h2>${mk.slice(0, 15).map(makeRow).join('')}</div>` : ''}${sec(T('Not selling now'), off)}`;
  },
  product(id) {
    const p = db.product[id]; if (!p) { PAGE = 'stock'; return PAGES.stock(); }
    const own = isOwner(), u = unitOf(p), day = {}, ev = [], add = (o, t, q) => { const k = o.date + t, e = day[k] = day[k] || { date: o.date, at: 0, t, q: 0 }; e.q += q; e.at = Math.max(e.at, num(o.at)); }, from = addDays(dayKey(), -45), ok = o => o.date >= from;
    list('receive').forEach(o => { if (ok(o) && o.prodId === id) add(o, 'Came', num(o.qty)); });
    list('sale').forEach(o => { if (ok(o) && done(o)) o.items.forEach(i => { if (i.prodId === id) add(o, 'Shop sale', -num(i.qty)); }); });
    list('daily').forEach(o => { if (ok(o)) o.items.forEach(i => { if (i.prodId === id) add(o, 'Daily customers', -num(i.qty)); }); });
    list('make').forEach(o => { if (!ok(o)) return; o.used.forEach(i => { if (i.prodId === id) add(o, 'Used in making', -num(i.qty)); }); o.made.forEach(i => { if (i.prodId === id) add(o, 'Made', num(i.qty)); }); });
    list('waste').forEach(o => { if (ok(o) && o.prodId === id) ev.push({ date: o.date, at: o.at, t: 'Went bad', s: o.note, q: -num(o.qty), d: `data-waste="${o.id}"` }); });
    list('adjust').forEach(o => { if (ok(o) && o.prodId === id) ev.push({ date: o.date, at: o.at, t: 'Count corrected', s: o.note, q: num(o.qty), d: own ? `data-adjust="${o.id}"` : '' }); });
    ev.push(...Object.values(day)); ev.sort(byDate);
    return `<div class="card"><h2>${esc(pName(p))}${own ? `<button class="btn sm ghost" id="pEdit">${T('Edit')}</button>` : ''}</h2>${tot('In the shop now', fmtQ(stockOf(id)) + ' ' + u, lowP(p) || stockOf(id) < 0 ? 'rd' : 'g', 1)}
      ${kv([['Sale rate', money(p.rate) + ' / ' + u], own && cx().avg[id] && ['Average cost', money(cx().avg[id]) + ' / ' + u], num(p.low) && ['Warn when less than', fmtQ(p.low) + ' ' + u]])}
      <div class="btns">${own ? `<button class="btn" id="pFix">⚖️ ${T('Count what is left')}</button>` : ''}<button class="btn ghost" id="addWaste">🗑️ ${T('Went bad')}</button></div></div>
    <div class="card"><h2>${T('History')}</h2>${ev.slice(0, 80).map(e => row(e.d || '', T(e.t), [niceDay(e.date), esc(e.s || '')], `<b class="${e.q < 0 ? 'rd' : 'g'}">${e.q > 0 ? '+' : ''}${fmtQ(e.q)} ${u}</b>`)).join('') || empty()}</div>`;
  },
  rates() {
    return `<div class="card"><form id="rateFrm" novalidate>${fieldHtml({ k: 'from', l: 'New rate starts from', type: 'date' }, { from: dayKey() })}
      ${prods().map(p => `<div class="fld rr"><label for="r_${p.id}">${esc(pName(p))} <small>/ ${unitOf(p)}</small></label><input id="r_${p.id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(p.rate)}"></div>`).join('')}
      <p class="hint">${T('Special rates of customers go up or down by the same amount. Daily milk from this date will also get the new rate.')}</p><button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  },
  customers() {
    const cs = list('customer').filter(c => (FILTER === 'all' || (FILTER === 'regular' ? c.regular === 'yes' && c.active !== 'no' : FILTER === 'closed' ? c.active === 'no' : (c.type || 'home') === FILTER)) && hit([c.name, c.phone, c.address, c.area])).sort(byName);
    return `<div class="btns tb0"><button class="btn" data-go="mbills">🧾 ${T('Monthly Bills')}</button><button class="btn ghost" data-go="dues">💰 ${T('Money Due')}</button></div>${searchBox()}${chips([['all', 'All'], ['regular', '🥛 Daily milk'], ...Object.entries(CTYPES), ['closed', 'Milk closed']])}<div class="card"><h2>${T('Customers')} (${cs.length})<button class="btn sm" id="addCust">＋ ${T('Add customer')}</button></h2>${cs.slice(0, 300).map(custRow).join('') || empty()}${seeAll(cs.length, 300)}</div>`;
  },
  dues() {
    const cs = list('customer').filter(c => custBal(c.id) > 0 && hit([c.name, c.phone, c.area])).sort((a, b) => custBal(b.id) - custBal(a.id));
    return `<div class="stats">${stat(2, 'To receive', money(sum(list('customer'), c => Math.max(0, custBal(c.id)))))}${stat(3, 'Advance with us', money(sum(list('customer'), c => Math.max(0, -custBal(c.id)))))}</div>${searchBox()}<div class="card">${cs.map(custRow).join('') || empty()}</div>`;
  },
  mbills() {
    const g = {}; list('daily').forEach(o => { if (monthOf(o.date) === MON) { const k = g[o.custId] = g[o.custId] || { a: 0, q: {} }; k.a += num(o.total); o.items.forEach(i => k.q[i.prodId] = (k.q[i.prodId] || 0) + num(i.qty)); } });
    const cs = Object.keys(g).map(C).filter(c => c.id && hit([c.name, c.phone, c.area])).sort(byName);
    return `${monthNav()}<div class="stats">${stat(1, 'Daily milk of this month', money(sum(Object.values(g), k => k.a)))}${stat(2, 'Customers', cs.length)}</div>${searchBox()}<div class="card">${cs.map(c => { const k = g[c.id], b = custBal(c.id); return `<div class="row"><button class="dn" data-stat="${c.id}"><b>${esc(c.name)}</b><small>${esc(Object.entries(k.q).map(([p, q]) => lineTxt({ prodId: p, qty: q })).join(', '))}</small><small>${T('This month')} ${money(k.a)}</small></button><div class="r"><b class="${b > 0 ? 'rd' : 'g'}">${b ? money(Math.abs(b)) : T('Clear')}</b>${b ? `<small>${T(b > 0 ? 'Balance' : 'Advance')}</small>` : ''}</div><button class="cb wa" data-mwa="${c.id}" aria-label="WhatsApp">💬</button></div>`; }).join('') || empty()}</div><p class="hint">${T('Press the name to see the full bill. Press 💬 to send it on WhatsApp.')}</p>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) { PAGE = 'customers'; return PAGES.customers(); }
    const b = custBal(id), reg = c.regular === 'yes', m = dayKey().slice(0, 7), ss = list('sale').filter(o => o.custId === id).sort(byDate), ps = list('payment').filter(p => p.custId === id).sort(byDate), ds = list('daily').filter(o => o.custId === id).sort((a, b) => b.id.localeCompare(a.id)), dm = ds.filter(o => monthOf(o.date) === m);
    const sr = Object.entries(c.rates || {}).filter(([p, r]) => num(r) && db.product[p]).map(([p, r]) => pName(P(p)) + ' ' + money(r)).join(', '), q = {}; dm.forEach(o => o.items.forEach(i => q[i.prodId] = (q[i.prodId] || 0) + num(i.qty)));
    return `<div class="card"><h2>${esc(c.name)}<button class="btn sm ghost" id="cEdit">${T('Edit')}</button></h2>${kv([['Type', T(CTYPES[c.type] || 'Home')], ['Phone', c.phone], ['Area', c.area], ['Address', c.address], reg && ['Daily milk', c.active === 'no' ? T('Milk closed') : planTxt(c)], reg && c.offFrom && (!c.offTo || c.offTo >= dayKey()) && ['Milk stopped', niceDay(c.offFrom) + ' - ' + (c.offTo ? niceDay(c.offTo) : '...')], ['Special rate', sr], num(c.open) && ['Old balance', money(c.open)], ['Note', c.note]])}
      <div class="btns"><button class="btn green" id="cPay">💵 ${T('Receive payment')}</button><button class="btn" data-newfor="${id}">＋ ${T('New Sale')}</button><button class="btn ghost" id="cStat">📄 ${T('Monthly bill')}</button><button class="btn ghost" id="cPlan">🥛 ${T('Daily milk')}</button>${reg ? `<button class="btn ghost" id="cOff">⏸️ ${T('Stop milk for some days')}</button>` : ''}${isOwner() ? `<button class="btn ghost" id="cRates">💲 ${T('Special rate')}</button>` : ''}${b > 0 ? `<button class="btn wa" id="cWa">💬 ${T('Send reminder on WhatsApp')}</button>` : ''}</div></div>
    <div class="stats">${stat(2, b < 0 ? 'Advance' : 'Balance', money(Math.abs(b)))}${stat(1, 'Daily milk of this month', money(sum(dm, o => o.total)))}</div>
    ${ds.length ? `<div class="card"><h2>🥛 ${T('Daily milk')}<small class="mu">${esc(Object.entries(q).map(([p, n]) => lineTxt({ prodId: p, qty: n })).join(', '))}</small></h2>${ds.slice(0, 20).map(o => row(`data-day1="${o.id}"`, whenTxt(o), [o.off ? '' : esc(listTxt(o.items))], o.off ? `<b class="rd">${T('No milk')}</b>` : `<b>${money(o.total)}</b>`)).join('')}${seeAll(ds.length, 20)}</div>` : ''}
    <div class="card"><h2>${T('Payments')}</h2>${ps.slice(0, 40).map(payRow).join('') || empty()}</div>
    ${ss.length ? `<div class="card"><h2>${T('Other sales')} (${ss.length})</h2>${ss.slice(0, 40).map(saleRow).join('')}</div>` : ''}`;
  },
  suppliers() {
    const ss = list('supplier').filter(s => hit([s.name, s.phone])).sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b));
    return `<div class="stats">${stat(2, 'To pay suppliers', money(sum(ss, s => Math.max(0, suppBal(s.id)))))}${stat(3, 'Advance with suppliers', money(sum(ss, s => Math.max(0, -suppBal(s.id)))))}</div>${searchBox()}<div class="card"><h2>🐃 ${T('Milk Suppliers')} (${ss.length})<button class="btn sm" id="addSupp">＋ ${T('Add')}</button></h2>${ss.map(s => { const b = suppBal(s.id); return row(`data-supp="${s.id}"`, esc(s.name), [esc(s.phone || ''), s.active === 'no' ? T('Closed') : s.kind === 'goods' ? T('Gives goods') : ''], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : `<small class="g">${T('Clear')}</small>`, b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  supplier(id) {
    const s = db.supplier[id]; if (!s) { PAGE = 'suppliers'; return PAGES.suppliers(); }
    const b = suppBal(id), rs = list('receive').filter(o => o.suppId === id && monthOf(o.date) === MON).sort(byDate), pp = list('spay').filter(p => p.suppId === id).sort(byDate), q = {}; rs.forEach(o => q[o.prodId] = (q[o.prodId] || 0) + num(o.qty));
    const cur = [...new Set((K('s_' + id).rates || []).map(r => r.p))].filter(p => db.product[p]).map(p => pName(P(p)) + ' ' + money(suppRate(id, p))).join(', ');
    return `<div class="card"><h2>${esc(s.name)}<button class="btn sm ghost" id="fEdit">${T('Edit')}</button></h2>${kv([['Phone', s.phone], ['Address', s.address], ['Buying rate', cur || T('No rate')], fatOn() && s.byFat === 'yes' && ['Rate is for fat', fmt(s.stdFat) + '%'], num(K('s_' + id).open) && ['Old balance', money(K('s_' + id).open)], ['Note', s.note]])}${tot(b < 0 ? 'Advance' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}
      <div class="btns"><button class="btn green" id="fPay">💵 ${T('Pay / give advance')}</button><button class="btn" data-recnew="${id}">＋ ${T(s.kind === 'goods' ? 'Goods bought' : 'Milk In')}</button><button class="btn ghost" id="fRate">💲 ${T('Buying rate')}</button><button class="btn ghost" id="fStat">📄 ${T('Account paper')}</button></div></div>
    ${monthNav()}<div class="stats">${stat(1, 'Came this month', esc(Object.entries(q).map(([p, n]) => lineTxt({ prodId: p, qty: n })).join(', ')) || '0')}${stat(4, 'Amount', money(sum(rs, recAmt)))}</div>
    <div class="card"><h2>${T('Milk that came')}</h2>${rs.map(recRow).join('') || empty()}</div><div class="card"><h2>${T('Payments')}</h2>${pp.slice(0, 60).map(p => row(`data-spay="${p.id}"`, niceDay(p.date), [T(p.method || 'Cash') + (p.note ? ' · ' + esc(p.note) : '')], `<b>${money(p.amount)}</b>`)).join('') || empty()}</div>`;
  },
  expenses() {
    const es = list('expense').filter(e => monthOf(e.date) === MON).sort(byDate);
    return `${monthNav()}<div class="card"><h2>${T('Total')}: ${money(sum(es, e => e.amount))}<button class="btn sm" id="addExp">＋ ${T('Add expense')}</button></h2>${es.map(expRow).join('') || empty()}</div>`;
  },
  reports() {
    const dy = RMODE === 'day', inR = d => dy ? d === DAY : monthOf(d) === MON, L = k => list(k).filter(a => inR(a.date)), x = cx(), f = flow(inR);
    const ss = L('sale').filter(done), dl = L('daily'), rs = sum(ss, o => o.total), rd = sum(dl, o => o.total), cost = sum(ss, o => x.sale[o.id]) + sum(dl, o => x.daily[o.id]), ls = k => sum(x.loss.filter(l => l.k === k && inR(l.date)), l => l.amount), w = ls('waste'), cn = ls('count'), ex = L('expense'), exT = sum(ex, e => e.amount), net = rs + rd - cost - w - cn - exT;
    const byE = {}; ex.forEach(e => byE[e.type] = (byE[e.type] || 0) + num(e.amount));
    const pay = L('payment'), byM = {}; pay.forEach(p => byM[p.method || 'Cash'] = (byM[p.method || 'Cash'] || 0) + num(p.amount));
    const sp = sum(L('spay'), p => p.amount), rc = sum(pay, p => p.amount), miss = Object.keys(x.miss).map(p => pName(P(p))), neg = v => v ? '-' + money(v) : money(0), nr = L('receive').filter(o => !recRate(o)).length;
    const th = (l, a) => `<div class="scroll"><table class="tb"><tr><th></th>${l.map(h => `<th class="n">${T(h)}</th>`).join('')}</tr>${a}</table></div>`, ps = prods(1).filter(p => f[p.id]);
    return `<div class="seg big2"><button class="P ${dy ? 'on' : ''}" data-rm="day">${T('One day')}</button><button class="P ${dy ? '' : 'on'}" data-rm="month">${T('Full month')}</button></div>${dy ? dayNav() : monthNav()}
    ${miss.length || nr ? `<div class="sync warn">${T('Buying rate is missing, so profit is not correct')}${miss.length ? ': ' + esc(miss.join(', ')) : ''}</div>` : ''}
    <div class="card"><h2>📈 ${T('Profit')}</h2>${tot('Shop sale', money(rs))}${tot('Daily customers', money(rd))}${tot('Cost of things sold', neg(cost))}${w ? tot('Went bad', neg(w)) : ''}${cn ? tot(cn > 0 ? 'Found short in count' : 'Found extra in count', cn > 0 ? neg(cn) : money(-cn)) : ''}${tot('Expenses', neg(exT))}${tot(net < 0 ? 'Net loss' : 'Net profit', money(Math.abs(net)), net < 0 ? 'rd' : 'g', 1)}</div>
    <div class="card"><h2>🥛 ${T('Milk account')}</h2>${ps.some(p => p.type === 'milk') ? th(['Came', 'Sold', ...(makeOn() ? ['Used'] : []), 'Bad / short'], ps.filter(p => p.type === 'milk').map(p => { const k = f[p.id]; return `<tr><td><b>${esc(pName(p))}</b></td><td class="n">${fmtQ(k.in)}</td><td class="n">${fmtQ(k.sold)}</td>${makeOn() ? `<td class="n">${fmtQ(k.used)}</td>` : ''}<td class="n ${k.waste - k.adj > 0 ? 'rd' : ''}">${fmtQ(k.waste - k.adj)}</td></tr>`; }).join('')) : empty()}</div>
    <div class="card"><h2>${T('What was sold')}</h2>${ps.filter(p => f[p.id].sold).sort((a, b) => f[b.id].amt - f[a.id].amt).map(p => row('', esc(pName(p)), [], `<b>${fmtQ(f[p.id].sold)} ${unitOf(p)}</b>`, `<small>${money(f[p.id].amt)}</small>`)).join('') || empty()}</div>
    <div class="card"><h2>💵 ${T('Money in and out')}</h2>${METHODS.filter(k => byM[k]).map(k => `<div class="tot"><span>${T('Received')} · ${T(k)}</span><b class="g">${money(byM[k])}</b></div>`).join('')}${tot('Paid to suppliers', neg(sp))}${tot('Expenses', neg(exT))}${tot('Left', money(rc - sp - exT), rc - sp - exT < 0 ? 'rd' : 'g', 1)}</div>
    ${ex.length ? `<div class="card"><h2>💸 ${T('Expenses')}</h2>${Object.entries(byE).sort((a, b) => b[1] - a[1]).map(([k, v]) => tot(k, money(v))).join('')}</div>` : ''}`;
  },
  settings() {
    const s = db.setting, yn = [['yes', T('ON')], ['no', T('OFF')]];
    return `<div class="card"><form id="setFrm" novalidate>${fieldHtml({ k: 'name', l: 'Shop name' }, s)}${fieldHtml({ k: 'phone', l: 'Phone', type: 'tel' }, s)}${fieldHtml({ k: 'address', l: 'Address' }, s)}${fieldHtml({ k: 'billNote', l: 'Note on bill', type: 'textarea' }, s)}
      ${fieldHtml({ k: 'paper', l: 'Bill paper size', type: 'select', opts: [['A4', 'A4'], ['80', '80 mm']] }, s)}
      ${fieldHtml({ k: 'shifts', l: 'Milk comes and goes', type: 'select', opts: [['two', T('Morning and evening')], ['one', T('Once a day')]] }, s)}
      ${canMake() ? fieldHtml({ k: 'make', l: 'Making dahi, lassi, ghee from milk', type: 'select', opts: yn }, s) : ''}${canFat() ? fieldHtml({ k: 'fat', l: 'Fat and LR of milk', type: 'select', opts: yn }, s) + `<p class="hint">${T('Turn ON only if you check fat of milk. Then the rate of a supplier can go up or down with fat.')}</p>` : ''}
      <button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  }
};
const lastRec = sid => list('receive').filter(o => o.suppId === sid).sort(byDate)[0];
/* Pichle 3 din ki wo entries jo likhni reh gayin */
function missed() { const out = [], t = dayKey(); for (let i = 1; i <= 3; i++) { const d = addDays(t, -i); shifts().forEach(s => { const n = waiting(d, s).length; if (n) out.push({ d, s, n }); }); } if (twoShifts() && nowShift() === 'e') { const n = waiting(t, 'm').length; if (n) out.unshift({ d: t, s: 'm', n }); } return out; }

/* ---------- Bikri (counter): Rs ya litre / kg ---------- */
function newSale() { return { id: '', items: [], prod: '', by: SBY, val: '', custId: '', name: '', phone: '', disc: '', pay: 'cash', method: 'Cash', paid: '', date: dayKey(), due: dayKey(), note: '' }; }
const pcs = p => P(p).unit === 'pcs';
function sellCalc() { const rate = rateFor(SL.prod, SL.custId, SL.date), v = Math.max(0, num(SL.val)); return SL.by === 'rs' && !pcs(SL.prod) ? { rate, amt: Math.round(v), qty: rate ? r3(v / rate) : 0 } : { rate, amt: Math.round(v * rate), qty: r3(v) }; }
PAGES.sell = () => {
  const p = P(SL.prod), by = pcs(SL.prod) ? 'qty' : SL.by, u = unitOf(p), q = p.unit === 'pcs' ? [1, 2, 3, 4, 6, 12] : p.unit === 'kg' ? [0.25, 0.5, 1, 1.5, 2, 5] : [0.5, 1, 1.5, 2, 3, 5], ed = !!SL.id;
  return `<div class="card"><div class="pg">${prods().map(x => `<button data-pick="${x.id}" class="${SL.prod === x.id ? 'on' : ''}"><b>${esc(pName(x))}</b><small>${money(rateFor(x.id, SL.custId, SL.date))} / ${unitOf(x)}</small></button>`).join('')}</div>
    ${SL.prod ? `${p.unit === 'pcs' ? '' : `<div class="seg big2"><button data-by="rs" class="P ${by === 'rs' ? 'on' : ''}">${T('By rupees')}</button><button data-by="qty" class="P ${by === 'qty' ? 'on' : ''}">${T(p.unit === 'kg' ? 'By kg' : 'By litre')}</button></div>`}
    <input id="fVal" class="fVal" type="number" inputmode="decimal" min="0" step="any" value="${esc(SL.val)}" placeholder="0" aria-label="${T('Quantity')}">
    <div class="chips cc">${(by === 'rs' ? [50, 100, 200, 300, 500, 1000] : q).map(n => `<button data-amt="${n}">${by === 'rs' ? money(n) : n + ' ' + u}</button>`).join('')}</div><div class="fRes" id="fRes"></div>
    <button class="btn ghost full" id="slAdd">＋ ${T('Add one more thing')}</button>` : `<p class="hint">${T('Press what the customer is buying')}</p>`}</div>
  ${SL.items.length ? `<div class="card"><h2>${T('Items')}</h2>${SL.items.map((i, n) => `<div class="row"><div class="l"><b>${esc(pName(P(i.prodId)))}</b><small>${qtyTxt(i)} × ${fmt(i.rate)}</small></div><div class="r"><b>${money(amtOf(i))}</b></div><button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button></div>`).join('')}</div>` : ''}
  <div class="card">${tot('Total', '<span id="slTot"></span>', '', 1)}
    <div class="fld"><label for="fName">${T(SL.pay === 'cash' ? 'Customer (not needed for cash)' : 'Customer name')}</label><input id="fName" autocomplete="off" value="${esc(SL.name)}"></div><div class="sug" id="sug"></div>
    ${ed ? `<p class="hint">${T('Change payments from the bill page.')}</p>` : `<div class="seg s3b"><button data-pm="cash" class="P ${SL.pay === 'cash' ? 'on' : ''}">${T('Paid now')}</button><button data-pm="credit" class="P ${SL.pay === 'credit' ? 'on' : ''}">${T('Credit')}</button><button data-pm="order" class="P ${SL.pay === 'order' ? 'on' : ''}">${T('Order for later')}</button></div>`}
    ${SL.pay !== 'cash' && !SL.custId ? `<div class="fld"><label for="slPhone">${T('WhatsApp number')}</label><input id="slPhone" type="tel" value="${esc(SL.phone)}" placeholder="03XX XXXXXXX"></div>` : ''}
    <div class="two">${SL.pay === 'order' ? `<div class="fld"><label for="slDue">${T('Give on')}</label><input id="slDue" type="date" value="${SL.due}"></div>` : `<div class="fld"><label for="slDate">${T('Date')}</label><input id="slDate" type="date" value="${SL.date}"></div>`}<div class="fld"><label for="slDisc">${T('Discount')}</label><input id="slDisc" type="number" inputmode="decimal" min="0" value="${esc(SL.disc)}"></div></div>
    ${ed ? '' : `<div class="two">${SL.pay === 'cash' ? '' : `<div class="fld"><label for="slPaid">${T(SL.pay === 'order' ? 'Advance received' : 'Some amount received')}</label><input id="slPaid" type="number" inputmode="decimal" min="0" value="${esc(SL.paid)}"></div>`}<div class="fld"><label for="slMethod">${T('Method')}</label><select id="slMethod">${opts(tOpts(METHODS), SL.method)}</select></div></div>`}
    <div class="fld"><label for="slNote">${T('Note')}</label><input id="slNote" value="${esc(SL.note)}"></div>
    <button class="btn full" id="slSave">✓ ${T('Save')}</button>${ed ? '' : `<p class="hint">${T('You can also write the full day shop sale in one entry at night.')}</p>`}</div>`;
};
function cartItems() { const a = SL.items.slice(); if (SL.prod && num(SL.val) > 0) { const x = sellCalc(); if (x.qty > 0) a.push({ prodId: SL.prod, qty: x.qty, rate: x.rate, amt: x.amt }); } return a; }
function wireSell() {
  const box = $('main'), all = (q, f) => box.querySelectorAll(q).forEach(f);
  const draw = () => { const x = sellCalc(), p = P(SL.prod); if ($('fRes')) $('fRes').innerHTML = x.amt ? `<b>${fmtQ(x.qty)} ${unitOf(p)}</b><span>=</span><b>${money(x.amt)}</b>` : `<span>${T('Write rupees or quantity')}</span>`; $('slTot').textContent = money(sum(cartItems(), amtOf) - num(SL.disc)); };
  const push = () => { if (!SL.prod || !(num(SL.val) > 0)) return true; const x = sellCalc(); if (!x.rate) { toast('Rate is missing'); return false; } SL.items = cartItems(); SL.val = ''; return true; };
  const reprice = () => SL.items.forEach(i => { i.rate = rateFor(i.prodId, SL.custId, SL.date); i.amt = Math.round(num(i.qty) * i.rate); });
  all('[data-pick]', b => b.onclick = () => { if (!push()) return; SL.prod = b.dataset.pick; render(); });
  all('[data-by]', b => b.onclick = () => { if (SL.by === b.dataset.by) return; const x = sellCalc(); SL.by = SBY = b.dataset.by; SL.val = x.amt ? (SL.by === 'rs' ? x.amt : x.qty) : ''; render(); });
  all('[data-amt]', b => b.onclick = () => { SL.val = b.dataset.amt; $('fVal').value = SL.val; draw(); });
  all('[data-irem]', b => b.onclick = () => { SL.items.splice(+b.dataset.irem, 1); render(); });
  all('[data-pm]', b => b.onclick = () => { SL.pay = b.dataset.pm; render(); });
  if ($('fVal')) { $('fVal').oninput = () => { SL.val = $('fVal').value; draw(); }; $('slAdd').onclick = () => { if (!(num(SL.val) > 0)) { $('fVal').focus(); return toast('Write rupees or quantity'); } if (push()) { SL.prod = ''; render(); } }; }
  $('fName').oninput = () => { SL.name = $('fName').value; if (SL.custId) { SL.custId = ''; reprice(); draw(); } suggest(SL.name, SL.name, c => { SL.custId = c.id; SL.name = c.name; reprice(); if (c.regular === 'yes' && SL.pay === 'cash' && !SL.id) SL.pay = 'credit'; render(); }); };
  [['slPhone', 'phone'], ['slDisc', 'disc'], ['slPaid', 'paid'], ['slNote', 'note'], ['slDue', 'due'], ['slMethod', 'method']].forEach(([e, k]) => { const el = $(e); if (el) el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { SL[k] = el.value; draw(); }; });
  if ($('slDate')) $('slDate').onchange = () => { SL.date = $('slDate').value || dayKey(); if (!SL.id) reprice(); render(); };
  $('slSave').onclick = saveSale; draw();
}
/* Jis cheez ki aamad kabhi likhi hi nahi, us par 'stock se zyada' na poochhe */
const counted = p => num(P(p).openQty) > 0 || list('receive').some(o => o.prodId === p) || list('make').some(o => o.made.some(i => i.prodId === p));
function saveSale() {
  const its = cartItems(), name = SL.name.trim(), ord = SL.pay === 'order', disc = num(SL.disc), tt = sum(its, amtOf) - disc, had = SL.id ? db.sale[SL.id] : null;
  if (!its.length) { if ($('fVal')) $('fVal').focus(); return toast(SL.prod ? 'Write rupees or quantity' : 'Press what the customer is buying'); }
  if (its.some(i => !(i.rate > 0))) return toast('Rate is missing');
  if (disc < 0 || num(SL.paid) < 0) return toast('Amount cannot be negative'); if (tt < 0) return toast('Discount is more than the total');
  if (!name && (had ? ord || tt > paidOf(had) : SL.pay !== 'cash')) { $('fName').focus(); return toast('Write the customer name'); }
  const paid = had ? 0 : SL.pay === 'cash' ? tt : num(SL.paid); if (paid > tt && !confirm(T('Received amount is more than the bill. Save anyway?'))) return;
  if (!ord) { const nd = {}; its.forEach(i => nd[i.prodId] = (nd[i.prodId] || 0) + num(i.qty)); if (had && done(had)) had.items.forEach(i => { if (i.prodId in nd) nd[i.prodId] -= num(i.qty); }); const sh = Object.keys(nd).filter(p => nd[p] > 0 && nd[p] > stockOf(p) + 0.001 && counted(p)); if (sh.length && !confirm(T('This is more than the stock. Save anyway?') + '\n' + sh.map(p => pName(P(p)) + ': ' + fmtQ(stockOf(p)) + ' ' + unitOf(P(p))).join('\n'))) return; }
  const cid = SL.custId || (name ? custFor(name, SL.phone, '') : '');
  const o = put('sale', Object.assign({}, had || { no: nextNo() }, { status: ord ? 'order' : 'done', custId: cid, date: ord ? (had ? had.date : dayKey()) : SL.date || dayKey(), items: its, disc, total: tt, note: SL.note.trim() }, ord ? { due: SL.due || dayKey() } : {}));
  if (had) list('payment').filter(p => p.saleId === o.id && (p.custId || '') !== cid).forEach(p => put('payment', Object.assign(p, { custId: cid })));
  if (paid) put('payment', { custId: cid, saleId: o.id, amount: paid, method: SL.method, date: ord ? dayKey() : o.date, note: '' });
  const again = !had && !ord && !cid; SL = newSale(); toast('Saved'); if (again) { render(); scrollTo(0, 0); } else { PAGE = 'sale'; go('sale', o.id); }
}
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
function suggest(nm, ph, pick) {
  const n = String(nm).trim().toLowerCase(), p = normPh(ph), cs = n.length < 2 && p.length < 4 ? [] : list('customer').filter(c => (n.length > 1 && String(c.name).toLowerCase().includes(n)) || (p.length > 3 && normPh(c.phone).includes(p))).slice(0, 4);
  $('sug').innerHTML = cs.map(c => `<button data-sug="${c.id}">👤 <b>${esc(c.name)}</b> ${esc(c.phone || '')} ${custBal(c.id) > 0 ? '· ' + T('Balance') + ' ' + money(custBal(c.id)) : ''}</button>`).join('');
  $('sug').querySelectorAll('button').forEach(b => b.onclick = () => pick(C(b.dataset.sug)));
}
/* Naam/number se customer: pehle se ho to wohi, warna naya */
function custFor(name, phone, addr) {
  const ph = normPh(phone), all = list('customer'), low = name.toLowerCase(), same = all.filter(c => ph && normPh(c.phone) === ph), ex = same.find(c => c.name.trim().toLowerCase() === low) || (!ph && all.find(c => c.name.trim().toLowerCase() === low));
  if (ex) return ex.id;
  if (same[0] && confirm(T('This number is already saved for') + ': ' + same[0].name + '. ' + T('Use that customer?'))) return same[0].id;
  return put('customer', { name, phone: phone.trim(), address: (addr || '').trim(), type: 'home', regular: 'no', open: 0, plan: {} }).id;
}

/* ---------- Forms ---------- */
const payF = (l, req) => ({ row: [{ k: 'amount', l, type: 'number', req }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] });
const shiftF = () => twoShifts() ? [{ k: 'shift', l: 'Time', type: 'select', opts: mOpts(SHIFT) }] : [];
const dateRow = () => ({ row: [{ k: 'date', l: 'Date', type: 'date', req: true }, ...shiftF()] });
const custOpts = () => list('customer').sort((a, b) => (custBal(b.id) > 0) - (custBal(a.id) > 0) || byName(a, b)).map(c => [c.id, c.name + (c.phone ? ' · ' + c.phone : '')]);
const prodOpts = f => prods().filter(f || (() => true)).map(p => [p.id, pName(p) + ' (' + unitOf(p) + ')']);
const used = (k, id, kinds) => kinds.some(x => list(x).some(a => a[k] === id));
const noDel = () => { toast('This has records, so it cannot be deleted.'); return false; };
const onOff = l => ({ k: 'active', l, type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] });
function paymentForm(custId, saleId, p) {
  if (!custId && !p && !list('customer').length) return toast('First add a customer');
  const bal = custId ? custBal(custId) : 0, dir = p && num(p.amount) < 0 ? 'out' : 'in';
  openForm(T(p ? 'Edit' : 'Receive payment') + (custId ? ' · ' + T(bal < 0 ? 'Advance' : 'Balance') + ' ' + money(Math.abs(bal)) : ''), [...(custId || p ? [] : [{ k: 'custId', l: 'Customer', type: 'select', opts: custOpts(), blank: 'Select', req: true, onchange: id => { const b = custBal(id); $('f_amount').value = b > 0 ? Math.round(b) : ''; } }]), payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'dir', l: 'Payment type', type: 'select', opts: [['in', T('Received')], ['out', T('Returned to customer')]] }] }, { k: 'note', l: 'Note' }],
    p ? Object.assign({}, p, { amount: Math.abs(p.amount), dir }) : { date: dayKey(), dir: 'in' }, v => {
      const cid = custId || v.custId || (p && p.custId) || '', amt = v.dir === 'out' ? -v.amount : v.amount, was = p ? num(p.amount) : 0;
      if (cid && !saleId && v.dir === 'in' && amt - was > Math.max(0, custBal(cid)) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
      put('payment', Object.assign({ saleId: saleId || '' }, p || {}, { custId: cid, amount: amt, method: v.method, date: v.date, note: v.note }));
    }, p && isOwner() ? () => del('payment', p.id) : null);
}
function starterForm() {
  openForm(T('Add milk, dahi, ghee with rates'), STARTER.map(([n, , u], i) => ({ k: 's' + i, l: n, sfx: ' · ' + T('rate of 1') + ' ' + T(u), type: 'number' })), {}, v => {
    const a = STARTER.map((x, i) => [x, num(v['s' + i]), i]).filter(x => x[1] > 0); if (!a.length) { toast('Rate is missing'); return false; }
    a.forEach(([[name, type, unit], rate, i]) => put('product', { id: 'std' + i, std: 1, name, type, unit, rate, openQty: 0, low: '', active: 'yes', sort: i, hist: [] })); PAGE = 'stock';
  });
}
function productForm(p) {
  const k = p ? K(p.id) : {};
  openForm(T(p ? 'Edit' : 'Add item'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'type', l: 'Type', type: 'select', opts: [['milk', T('Milk')], ['item', T('Other thing')]] }, { k: 'unit', l: 'Sold by', type: 'select', opts: mOpts(UNITS) }] }, ...(p ? [] : [{ k: 'rate', l: 'Sale rate', type: 'number', req: true }]), { row: [{ k: 'openQty', l: p ? 'Stock at start' : 'Stock in hand', type: 'number' }, { k: 'low', l: 'Warn when less than', type: 'number' }] }, { row: [{ k: 'openRate', l: 'Buying rate (if known)', type: 'number' }, onOff('Selling now')] }],
    p ? Object.assign({}, p, { name: pName(p), openRate: k.openRate }) : { type: 'item', unit: 'kg' }, v => {
      const r = v.openRate; delete v.openRate; const same = p && p.std && v.name === pName(p); if (same) v.name = p.name;
      const n = put('product', Object.assign({ sort: 50, hist: [] }, p || {}, v, { std: same ? 1 : 0 })); if (num(r) || db.cost[n.id]) put('cost', Object.assign({}, K(n.id), { id: n.id, openRate: r }));
    }, p ? () => { const inL = (kd, f) => list(kd).some(o => (o[f] || []).some(i => i.prodId === p.id)); if (inL('sale', 'items') || inL('daily', 'items') || inL('make', 'used') || inL('make', 'made') || used('prodId', p.id, ['receive', 'waste', 'adjust']) || list('customer').some(c => c.plan && c.plan[p.id])) return noDel(); del('product', p.id); if (db.cost[p.id]) del('cost', p.id); PAGE = 'stock'; } : null);
}
function countForm(id) {
  const p = P(id), have = stockOf(id);
  openForm(T('Count what is left') + ' · ' + pName(p), [{ html: `<p class="hint">${T('By record it should be')}: <b>${fmtQ(have)} ${unitOf(p)}</b></p>` }, { k: 'q', l: 'Really left in the shop', type: 'number', req: true, zero: true }, { k: 'note', l: 'Note' }], {}, v => { const d = r3(v.q - have); if (d) put('adjust', { prodId: id, qty: d, date: dayKey(), note: v.note }); });
}
function wasteForm(id, o) {
  if (!prods().length) return toast('First add your milk and rates in Stock');
  openForm(T('Went bad'), [{ row: [{ k: 'prodId', l: 'What', type: 'select', opts: prodOpts() }, { k: 'qty', l: 'Quantity', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Reason' }], o || { date: dayKey(), prodId: id || prods()[0].id }, v => { put('waste', Object.assign({}, o || {}, v)); }, o && isOwner() ? () => del('waste', o.id) : null);
}
/* Doodh se dahi / ghee: 1 ya 2 cheezein lagin, 1 ya 2 cheezein baniin (jaise doodh se makkhan aur lassi) */
function makeForm(o) {
  const ps = prods(); if (ps.length < 2) return toast('First add dahi or ghee in Stock');
  const g = (a, i) => (a || [])[i] || {}, m0 = (milks()[0] || ps[0]).id, i0 = (ps.find(p => p.type !== 'milk') || ps[1]).id;
  const two = (p, q, l, req) => ({ row: [{ k: p, l, type: 'select', opts: prodOpts(), ...(req ? {} : { blank: 'Nothing' }) }, { k: q, l: 'Quantity', type: 'number', req }] });
  openForm(T('Make dahi, ghee...'), [two('u0', 'uq0', 'What was used', 1), two('u1', 'uq1', 'Also used'), two('m0', 'mq0', 'What was made', 1), two('m1', 'mq1', 'Also made'), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }],
    o ? { u0: g(o.used, 0).prodId, uq0: g(o.used, 0).qty, u1: g(o.used, 1).prodId, uq1: g(o.used, 1).qty, m0: g(o.made, 0).prodId, mq0: g(o.made, 0).qty, m1: g(o.made, 1).prodId, mq1: g(o.made, 1).qty, date: o.date, note: o.note } : { u0: m0, m0: i0, date: dayKey() }, v => {
      const L = k => [0, 1].map(i => ({ prodId: v[k + i], qty: num(v[k + 'q' + i]) })).filter(i => i.prodId && i.qty > 0), U = L('u'), M = L('m');
      if (U.some(i => M.some(j => j.prodId === i.prodId))) { toast('Used and made cannot be the same thing'); return false; }
      put('make', Object.assign({}, o || {}, { used: U, made: M, date: v.date, note: v.note }));
    }, o && isOwner() ? () => del('make', o.id) : null);
}
/* Plan ke khane: har doodh ke liye subah / shaam */
const planF = ps => ps.map(p => ({ row: shifts().map(s => ({ k: 'q_' + s + '_' + p.id, l: '', sfx: pName(p) + ' · ' + (twoShifts() ? T(SHIFT[s]) : T('every day')) + ' (' + unitOf(p) + ')', type: 'number' })) }));
const planV = (c, ps) => { const o = {}; ps.forEach(p => { const q = (c.plan || {})[p.id] || {}; if (twoShifts()) { o['q_m_' + p.id] = q.m || ''; o['q_e_' + p.id] = q.e || ''; } else o['q_m_' + p.id] = num(q.m) + num(q.e) || ''; }); return o; };
function takePlan(v, old) { const pl = JSON.parse(JSON.stringify(old || {})); Object.keys(v).filter(k => k.startsWith('q_')).forEach(k => { const s = k[2], p = k.slice(4), q = pl[p] = pl[p] || {}; q[s] = num(v[k]); if (!twoShifts()) q.e = 0; if (!num(q.m) && !num(q.e)) delete pl[p]; delete v[k]; }); return pl; }
function customerForm(c, daily) {
  const ps = milks(), reg = c ? c.regular === 'yes' : !!daily, areas = [...new Set(list('customer').map(x => x.area).filter(Boolean))].sort();
  openForm(T(c ? 'Edit' : daily ? 'Add daily customer' : 'Add customer'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'type', l: 'Type', type: 'select', opts: mOpts(CTYPES) }] }, { row: [{ k: 'area', l: 'Area / street' }, { k: 'seq', l: 'Delivery turn number', type: 'number' }] }, { html: `<div class="chips">${areas.slice(0, 12).map(a => `<button type="button" data-ar="${esc(a)}">${esc(a)}</button>`).join('')}</div>` }, { k: 'address', l: 'Address' },
    ...(daily ? [...planF(ps), { row: [{ k: 'start', l: 'Milk starts from', type: 'date' }, { k: 'open', l: 'Old balance', type: 'number' }] }] : [{ k: 'open', l: 'Old balance', type: 'number' }, ...(reg ? [onOff('Milk is going')] : [])]), { k: 'note', l: 'Note' }],
    c ? Object.assign({ active: 'yes' }, c) : { type: 'home', start: dayKey() }, v => {
      const pl = daily ? takePlan(v, {}) : null; if (daily && !Object.keys(pl).length) { toast('Write how much milk'); return false; }
      const n = put('customer', Object.assign({ regular: 'no', plan: {} }, c || {}, v, daily ? { regular: 'yes', active: 'yes', plan: pl } : {})); if (daily && PAGE === 'daily') return; PAGE = 'customer'; ARG = n.id;
    }, c && isOwner() ? () => { if (used('custId', c.id, ['sale', 'payment', 'daily'])) return noDel(); del('customer', c.id); PAGE = 'customers'; } : null);
  document.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => $('f_area').value = b.dataset.ar);
}
function planForm(id) {
  const c = C(id), ps = prods(); if (!ps.length) return toast('First add your milk and rates in Stock');
  openForm(T('Daily milk') + ' · ' + c.name, [...planF(ps), { k: 'start', l: 'Milk starts from', type: 'date' }], Object.assign(planV(c, ps), { start: c.start || dayKey() }), v => { const pl = takePlan(v, c.plan); put('customer', Object.assign(c, { plan: pl, start: v.start, regular: Object.keys(pl).length ? 'yes' : 'no', active: 'yes' })); });
}
function offForm(id) {
  const c = C(id); openForm(T('Stop milk for some days') + ' · ' + c.name, [{ row: [{ k: 'offFrom', l: 'From date', type: 'date' }, { k: 'offTo', l: 'To date', type: 'date' }] }, { html: `<p class="hint">${T('Leave both empty to start the milk again. Leave the second empty if the day is not known.')}</p>` }], c, v => { if (v.offTo && v.offTo < v.offFrom) { toast('Dates are not correct'); return false; } put('customer', Object.assign(c, v)); });
}
/* Ek din ki entry badalna: plan wali cheezein + baaqi sab */
function dayForm(cid, d, s) {
  const c = C(cid), o = db.daily[dayId(d, s, cid)], cur = o ? o.items : stopped(c, d) ? [] : planOf(c, s), pids = new Set([...planOf(c, s), ...cur].map(i => i.prodId)), ps = prods(1).filter(p => pids.has(p.id)), more = prods().filter(p => !pids.has(p.id));
  openForm(c.name + ' · ' + niceDay(d) + (twoShifts() ? ' · ' + T(SHIFT[s]) : ''), [...ps.map(p => ({ k: 'p_' + p.id, l: '', sfx: pName(p) + ' (' + unitOf(p) + ')', type: 'number' })), ...(more.length ? [{ row: [{ k: 'xp', l: 'Something else too', type: 'select', opts: more.map(p => [p.id, pName(p) + ' (' + unitOf(p) + ')']), blank: 'Nothing' }, { k: 'xq', l: 'Quantity', type: 'number' }] }] : []), { html: `<p class="hint">${T('Write 0 if no milk was given.')}</p>` }], Object.fromEntries(ps.map(p => ['p_' + p.id, (cur.find(i => i.prodId === p.id) || { qty: 0 }).qty])), v => {
    const its = ps.map(p => ({ prodId: p.id, qty: num(v['p_' + p.id]) })); if (v.xp && num(v.xq)) its.push({ prodId: v.xp, qty: num(v.xq) });
    if (o) its.forEach(i => { const w = o.items.find(x => x.prodId === i.prodId); if (w) i.rate = w.rate; }); giveDaily(c, d, s, its); // purani entry ka rate wahi rahe
  }, o && isOwner() ? () => del('daily', o.id) : null);
}
function custRates(id) {
  const c = C(id); openForm(T('Special rate') + ' · ' + c.name, [...prods().map(p => ({ k: 'r_' + p.id, l: '', sfx: pName(p) + ' (' + T('Shop rate') + ' ' + money(p.rate) + ')', type: 'number' })), { k: 'from', l: 'New rate starts from', type: 'date' }], Object.assign(Object.fromEntries(Object.entries(c.rates || {}).map(([p, r]) => ['r_' + p, r])), { from: dayKey() }), v => {
    const r = {}, from = v.from || dayKey(); delete v.from; Object.entries(v).forEach(([k, n]) => { if (num(n)) r[k.slice(2)] = num(n); }); put('customer', Object.assign(c, { rates: r })); reDaily(from, o => o.custId === id);
  });
}
/* Rate badla: us tareekh se rozana ki likhi hui entries bhi naye rate par */
function reDaily(from, ok) { list('daily').filter(o => o.date >= from && !o.off && ok(o)).forEach(o => { const its = o.items.map(i => { const rate = rateFor(i.prodId, o.custId, o.date); return { prodId: i.prodId, qty: i.qty, rate, amt: Math.round(num(i.qty) * rate) }; }); const t = sum(its, i => i.amt); if (t !== num(o.total) || its.some((i, n) => i.rate !== num(o.items[n].rate))) put('daily', Object.assign(o, { items: its, total: t })); }); }
function saveRates(from, nw) {
  const t = dayKey(); if (from > t) from = t; const df = {};
  Object.entries(nw).forEach(([id, r]) => {
    const p = P(id), x = r2(r - num(p.rate)); if (!x) return; df[id] = x;
    // from se pehle ke liye purana rate yaad; from ke baad wale purane nishan ab bekaar
    const h = (p.hist || []).filter(a => a.to < from); h.push({ to: from, rate: shopRate(id, addDays(from, -1)) }); put('product', Object.assign(p, { rate: r, hist: h.slice(-40) }));
  });
  if (!Object.keys(df).length) return;
  list('customer').forEach(c => { const ks = Object.keys(c.rates || {}).filter(p => df[p]); if (ks.length) { ks.forEach(p => c.rates[p] = Math.max(1, r2(num(c.rates[p]) + df[p]))); put('customer', c); } });
  reDaily(from, o => o.items.some(i => df[i.prodId]));
}

/* ---------- Gawale / farm / supplier ---------- */
function supplierForm(s, then) {
  const k = s ? K('s_' + s.id) : {}, ms = milks();
  openForm(T(s ? 'Edit' : 'Add milk supplier'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'kind', l: 'Gives', type: 'select', opts: [['milk', T('Milk')], ['goods', T('Bread, sugar and other goods')]] }] }, { k: 'address', l: 'Address / village' }, ...(s || !ms.length ? [] : ms.map(p => ({ k: 'b_' + p.id, l: 'Buying rate', sfx: ' · ' + pName(p) + ' / ' + unitOf(p), type: 'number' }))), { row: [{ k: 'open', l: 'Old balance to pay', type: 'number' }, onOff('Giving milk now')] }, ...(fatOn() ? [{ row: [{ k: 'byFat', l: 'Rate changes with fat', type: 'select', opts: [['no', T('No')], ['yes', T('Yes')]] }, { k: 'stdFat', l: 'Rate is for fat (%)', type: 'number', ph: '6' }] }] : []), { k: 'note', l: 'Note' }],
    s ? Object.assign({}, s, { open: k.open }) : { kind: 'milk' }, v => {
      if (v.byFat === 'yes' && !num(v.stdFat)) { $('f_stdFat').focus(); toast('Fill required fields'); return false; }
      const open = v.open, rates = (k.rates || []).slice(); delete v.open; Object.keys(v).filter(x => x.startsWith('b_')).forEach(x => { if (num(v[x])) rates.push({ p: x.slice(2), from: '2000-01-01', rate: num(v[x]) }); delete v[x]; });
      const n = put('supplier', Object.assign({}, s || {}, v)); put('cost', Object.assign({}, k, { id: 's_' + n.id, open, rates })); if (then) then(n.id);
    }, s ? () => { if (used('suppId', s.id, ['receive', 'spay'])) return noDel(); del('supplier', s.id); if (db.cost['s_' + s.id]) del('cost', 's_' + s.id); PAGE = 'suppliers'; } : null);
}
const setSuppRate = (sid, p, from, rate) => { const k = K('s_' + sid), a = (k.rates || []).filter(r => !(r.p === p && r.from >= from)); a.push({ p, from, rate }); put('cost', Object.assign({}, k, { id: 's_' + sid, rates: a })); };
function suppRateForm(id) {
  const ps = SP(id).kind === 'goods' ? prods() : [...milks(), ...prods().filter(p => p.type !== 'milk' && (K('s_' + id).rates || []).some(r => r.p === p.id))];
  openForm(T('Buying rate') + ' · ' + SP(id).name, [...ps.map(p => ({ k: 'b_' + p.id, l: '', sfx: pName(p) + ' / ' + unitOf(p), type: 'number' })), { k: 'from', l: 'New rate starts from', type: 'date', req: true }], Object.assign(Object.fromEntries(ps.map(p => ['b_' + p.id, suppRate(id, p.id) || ''])), { from: dayKey() }), v => {
    ps.forEach(p => { const r = num(v['b_' + p.id]); if (r && r !== suppRate(id, p.id, v.from)) setSuppRate(id, p.id, (K('s_' + id).rates || []).some(x => x.p === p.id) ? v.from : '2000-01-01', r); });
  });
}
function receiveForm(sid, o, goods) {
  const own = isOwner(), ss = list('supplier').filter(s => (s.active !== 'no' && !!goods === (s.kind === 'goods')) || (o && o.suppId === s.id) || s.id === sid).sort(byName); if (SP(sid).kind === 'goods' || (o && SP(o.suppId).kind === 'goods')) goods = 1;
  if (!ss.length) { if (!own) return toast('Ask the owner to add the milk supplier'); toast(goods ? 'First add who gives these goods' : 'First add a milk supplier'); return supplierForm(null); }
  const ps = goods ? prodOpts() : prodOpts(p => p.type === 'milk' || (o && o.prodId === p.id)), pick = id => { const l = lastRec(id), r = (K('s_' + id).rates || [])[0]; return (l && ps.some(p => p[0] === l.prodId) && l.prodId) || (r && ps.some(p => p[0] === r.p) && r.p) || (ps[0] || [''])[0]; };
  if (!ps.length) return toast('First add your milk and rates in Stock');
  const s0 = o ? o.suppId : sid || ss[0].id, p0 = o ? o.prodId : pick(s0), onP = PAGE === 'milkin', dt = o ? o.date : onP ? DAY : dayKey();
  const rt = () => { if ($('f_rate')) $('f_rate').value = suppRate($('f_suppId').value, $('f_prodId').value, $('f_date').value) || ''; };
  openForm(T(o ? 'Edit' : goods ? 'Goods bought' : 'Milk In'), [{ k: 'suppId', l: 'From', type: 'select', opts: ss.map(s => [s.id, s.name]), onchange: id => { $('f_prodId').value = pick(id); rt(); } }, { row: [{ k: 'prodId', l: 'What', type: 'select', opts: ps, onchange: rt }, { k: 'qty', l: 'Quantity', type: 'number', req: true }] }, ...(fatOn() && !goods ? [{ row: [{ k: 'fat', l: 'Fat (%)', type: 'number' }, { k: 'lr', l: 'LR', type: 'number' }] }] : []), ...(own ? [{ k: 'rate', l: 'Buying rate', type: 'number' }] : []), goods ? { k: 'date', l: 'Date', type: 'date', req: true, onchange: rt } : dateRow(), { k: 'note', l: 'Note' }],
    o ? Object.assign({}, o, { rate: recRate(o) || '' }) : { suppId: s0, prodId: p0, date: dt, shift: onP ? SH : nowShift(), rate: suppRate(s0, p0, dt) || '' }, v => {
      const r = num(v.rate); delete v.rate; const n = put('receive', Object.assign({ shift: goods ? '' : 'm' }, o || {}, v)); if (!own) return;
      const std = suppRate(n.suppId, n.prodId, n.date), key = 'in_' + n.id;
      if (r && !std) setSuppRate(n.suppId, n.prodId, '2000-01-01', r); // pehli dafa: yehi is ka rate
      if (r && std && r !== std) put('cost', { id: key, rate: r }); else if (db.cost[key]) del('cost', key);
    }, o && own ? () => { del('receive', o.id); if (db.cost['in_' + o.id]) del('cost', 'in_' + o.id); } : null);
}
function spayForm(suppId, p) {
  const b = suppBal(suppId); openForm(SP(suppId).name + ' · ' + T(b < 0 ? 'Advance' : 'To pay') + ' ' + money(Math.abs(b)), [payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], p || { date: dayKey() }, v => { put('spay', Object.assign({}, p || {}, v, { suppId })); }, p ? () => del('spay', p.id) : null);
}
function expenseForm(e) { openForm(T(e ? 'Edit' : 'Add expense'), [{ row: [{ k: 'type', l: 'Expense type', type: 'select', opts: tOpts(EXP) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], e || { date: dayKey() }, v => { put('expense', Object.assign({}, e || {}, v)); }, e ? () => del('expense', e.id) : null); }

/* ---------- Bill aur hisaab ka kaghaz: print (A4 / 80 mm), WhatsApp tasveer, WhatsApp paigham ----------
   doc = { title, no, date, c, who, head, num, rows (print), lines (tasveer / 80 mm / paigham), sums, note } */
let DOC = null;
const shop = () => db.setting.name || T('Milk Shop');
function billDoc(o) {
  const paid = paidOf(o), sums = [], b = o.custId ? custBal(o.custId) : 0;
  if (num(o.disc)) sums.push([T('Discount'), '-' + money(o.disc)]); sums.push([T('Total'), money(o.total), 1], [T('Received'), money(paid)]);
  if (o.status !== 'order' && b) sums.push([T(b < 0 ? 'Advance' : 'Full account balance'), money(Math.abs(b)), 1]); if (o.status === 'order' && o.total > paid) sums.push([T('Left to pay'), money(o.total - paid), 1]);
  return { file: 'bill-' + o.no, title: T(o.status === 'order' ? 'ORDER' : 'BILL'), no: '#' + o.no, date: niceDay(o.status === 'order' ? o.due : o.date), c: o.custId ? C(o.custId) : { name: T('Cash customer') }, head: ['#', T('Item'), T('Quantity'), T('Rate'), T('Amount')], rows: o.items.map((i, n) => [n + 1, `<b>${esc(pName(P(i.prodId)))}</b>`, qtyTxt(i), fmt(i.rate), amtOf(i).toLocaleString('en-PK')]), lines: o.items.map((i, n) => ({ t: (n + 1) + '. ' + pName(P(i.prodId)), s: [qtyTxt(i) + ' × ' + fmt(i.rate)], a: money(amtOf(i)) })), sums, note: db.setting.billNote };
}
/* Customer ka hisaab: har din ek line (subah + shaam), naagha bhi likha */
function custDoc(id, from, to) {
  const c = C(id), mine = k => list(k).filter(o => o.custId === id), inn = o => o.date >= from && o.date <= to, was = o => o.date < from, D0 = mine('daily'), S0 = mine('sale').filter(done), P0 = mine('payment');
  let bal = num(c.open) + sum([...D0, ...S0].filter(was), o => o.total) - sum(P0.filter(was), p => p.amount); const old = bal, dl = D0.filter(inn), sl = S0.filter(inn), pl = P0.filter(inn), q = {};
  dl.forEach(o => o.items.forEach(i => { const k = q[i.prodId + '|' + i.rate] = q[i.prodId + '|' + i.rate] || { p: i.prodId, r: i.rate, q: 0, a: 0 }; k.q += num(i.qty); k.a += amtOf(i); }));
  const one = new Set(Object.values(q).map(k => k.p)).size < 2, ds = {}, day = d => ds[d] = ds[d] || { m: null, e: null, a: 0, p: 0, x: [] };
  dl.forEach(o => { const k = day(o.date); k[o.shift] = o; k.a += num(o.total); }); sl.forEach(o => { const k = day(o.date); k.a += num(o.total); k.x.push(listTxt(o.items)); }); pl.forEach(p => { const k = day(p.date); k.p += num(p.amount); });
  const it = o => o.off ? T('No milk') : one ? qtyTxt(o.items[0]) : listTxt(o.items), rows = [['', T('Old balance'), '', '', money(old)]], lines = [];
  Object.keys(ds).sort().forEach(d => {
    const k = ds[d]; bal += k.a - k.p; const s = [...['m', 'e'].filter(x => k[x]).map(x => (twoShifts() ? T(SHIFT[x]) + ': ' : '') + it(k[x])), ...k.x].join(', ');
    rows.push([niceDay(d), esc(s) + (k.p ? (s ? '<br>' : '') + T('Payment received') : ''), k.a ? money(k.a) : '', k.p ? money(k.p) : '', money(bal)]);
    if (s) lines.push({ t: niceDay(d).slice(0, -5) + ' · ' + s, s: [], a: k.a ? money(k.a) : '' }); if (k.p) lines.push({ t: niceDay(d).slice(0, -5) + ' · ' + T('Payment received'), s: [], a: '-' + money(k.p) });
  });
  const sums = Object.values(q).map(k => [pName(P(k.p)) + ' ' + fmtQ(k.q) + ' ' + unitOf(P(k.p)) + ' × ' + fmt(k.r), money(k.a)]); if (sl.length) sums.push([T('Other sales'), money(sum(sl, o => o.total))]);
  sums.push([T(old < 0 ? 'Old advance' : 'Old balance'), money(Math.abs(old))], [T('Received'), money(sum(pl, p => p.amount))], [T(bal < 0 ? 'Advance' : 'Balance to pay'), money(Math.abs(bal)), 1]);
  return { file: 'bill-' + from.slice(0, 7), title: T('MILK BILL'), no: perTxt(from, to), date: niceDay(dayKey()), c, head: [T('Date'), T('Details'), T('Amount'), T('Received'), T('Balance')], num: 2, compact: 1, rows, lines, sums, note: db.setting.billNote };
}
const monthEnd = m => addDays(addMonth(m, 1) + '-01', -1);
const perTxt = (a, b) => a.slice(8) === '01' && b === monthEnd(a.slice(0, 7)) ? niceMonth(a.slice(0, 7)) : niceDay(a) + ' - ' + niceDay(b);
function suppDoc(id, from, to) {
  const s = SP(id), R0 = list('receive').filter(o => o.suppId === id), P0 = list('spay').filter(o => o.suppId === id), inn = o => o.date >= from && o.date <= to, was = o => o.date < from;
  let bal = num(K('s_' + id).open) + sum(R0.filter(was), recAmt) - sum(P0.filter(was), p => p.amount); const old = bal, rl = R0.filter(inn), pl = P0.filter(inn), q = {}; rl.forEach(o => { const k = q[o.prodId] = q[o.prodId] || { q: 0, a: 0 }; k.q += num(o.qty); k.a += recAmt(o); });
  const rows = [['', T('Old balance'), '', '', money(old)]], lines = [];
  [...rl.map(o => [o.date, o.shift === 'e' ? 2 : 1, o]), ...pl.map(p => [p.date, 3, null, p])].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]).forEach(([d, , o, p]) => {
    if (o) { const a = recAmt(o), t = (o.shift && twoShifts() ? T(SHIFT[o.shift]) + ': ' : '') + lineTxt(o) + ' × ' + fmt(recRate(o)) + (num(o.fat) ? ' · ' + T('Fat') + ' ' + fmt(o.fat) + '%' : ''); bal += a; rows.push([niceDay(d), esc(t), money(a), '', money(bal)]); lines.push({ t: niceDay(d).slice(0, -5) + ' · ' + t, s: [], a: money(a) }); }
    else { bal -= num(p.amount); rows.push([niceDay(d), T('Paid') + ' (' + T(p.method || 'Cash') + ')', '', money(p.amount), money(bal)]); lines.push({ t: niceDay(d).slice(0, -5) + ' · ' + T('Paid'), s: [], a: '-' + money(p.amount) }); }
  });
  const sums = [...Object.entries(q).map(([p, k]) => [lineTxt({ prodId: p, qty: k.q }), money(k.a)]), [T(old < 0 ? 'Old advance' : 'Old balance'), money(Math.abs(old))], [T('Paid'), money(sum(pl, p => p.amount))], [T(bal < 0 ? 'Advance' : 'Balance to pay'), money(Math.abs(bal)), 1]];
  return { file: 'account-' + from, title: T('ACCOUNT'), no: perTxt(from, to), date: niceDay(dayKey()), c: s, who: T('Milk Supplier'), head: [T('Date'), T('Details'), T('Amount'), T('Paid'), T('Balance')], num: 2, compact: 1, rows, lines, sums, note: '' };
}
/* Kaun se din ka hisaab: mahine ke button, ya apni tareekhein (gawale ko 10 / 15 din par bhi dete hain) */
function periodSheet(title, show) {
  const t = dayKey(), m = t.slice(0, 7);
  openForm(title, [{ html: [0, 1, 2, 3].map(i => `<button type="button" class="lopt" data-sm="${addMonth(m, -i)}">${niceMonth(addMonth(m, -i))}</button>`).join('') + `<p class="hint">${T('Or choose your own dates')}</p>` }, { row: [{ k: 'a', l: 'From date', type: 'date', req: true }, { k: 'b', l: 'To date', type: 'date', req: true }] }], { a: m + '-01', b: t }, v => { if (v.b < v.a) { toast('Dates are not correct'); return false; } closeSheet(); show(v.a, v.b); return false; });
  $('frm').querySelector('[type=submit]').textContent = T('Show');
  document.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { closeSheet(); show(b.dataset.sm + '-01', monthEnd(b.dataset.sm)); });
}
const small = () => db.setting.paper === '80';
function showDoc(d) {
  const s = db.setting, nc = d.num || 2; DOC = d; $('billPage').className = 'billPage' + (small() ? ' p80' : '');
  $('billPage').innerHTML = small() ? `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(s.phone)}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(d.c.phone) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`
    : `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${d.who || T('Customer')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
    <table class="bt"><tr>${d.head.map((h, i) => `<th class="${i >= nc ? 'n' : ''}">${h}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= nc ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${esc(v)}</td></tr>`).join('')}</table></div>
    ${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${d.who || T('Customer')}</div><div>${esc(shop())}</div></div>`;
  $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; fitBill(); armBack();
}
function fitBill() { const z = Math.min(1, (innerWidth - 12) / (small() ? 303 : 794)); $('billPage').style.zoom = z < 1 ? z : ''; }
addEventListener('resize', () => { if ($('billWrap').classList.contains('show')) fitBill(); });
addEventListener('beforeprint', () => { $('billPage').style.zoom = ''; $('pgSize').textContent = `@media print{@page{size:${small() ? '80mm ' + Math.max(80, Math.ceil($('billPage').scrollHeight * 25.4 / 96) + 4) + 'mm' : 'A4'};margin:0}}`; }); addEventListener('afterprint', fitBill);
function wrap(x, t, w) { const out = []; let c = ''; String(t).split(/\s+/).forEach(p => { const q = c ? c + ' ' + p : p; if (c && x.measureText(q).width > w) { out.push(c); c = p; } else c = q; }); if (c) out.push(c); return out; }
/* Tasveer: phone par seedhi parhi jaye, is liye chaurai 900 aur bare harf */
function docCanvas(d) {
  const s = db.setting, W0 = 900, Q = 44, cv = document.createElement('canvas'), x = cv.getContext('2d'), F = (n, b) => x.font = (b ? 'bold ' : '') + n + 'px system-ui, Roboto, sans-serif';
  const paint = dr => {
    let y = 0; const tx = (t, X, Y, al, col) => { if (!dr) return; x.textAlign = al || 'left'; x.fillStyle = col || '#1f2937'; x.fillText(t, X, Y); };
    F(42, 1); const nm = wrap(x, shop(), W0 - Q * 2 - 320), sub = [s.address, s.phone].filter(Boolean), hh = Math.max(150, 40 + nm.length * 50 + sub.length * 32 + 16);
    if (dr) { x.fillStyle = '#23500F'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#F4C84A'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#dcebd2'; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', '#FFE7A3'); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += d.compact ? 34 : 44; F(d.compact ? 24 : 28, !d.compact); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += d.compact ? 14 : 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = '#eff6ea'; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', '#23500F'); tx(v, W0 - Q - 16, y + 42, 'right', '#23500F'); y += 68; }
      else { F(26); const lw = x.measureText(l).width + 30; tx(l, Q + 16, y + 32); wrap(x, v, W0 - Q * 2 - 32 - lw).forEach((t, k) => { if (k) y += 36; tx(t, W0 - Q - 16, y + 32, 'right'); }); y += 46; }
    });
    if (d.note) { y += 14; F(23); String(d.note).split('\n').forEach(q => wrap(x, q, W0 - Q * 2).forEach(l => { y += 32; tx(l, Q, y, 'left', '#4b5563'); })); }
    return y + 44;
  };
  cv.width = W0; cv.height = 10; const H = Math.ceil(paint(false)); cv.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W0, H); paint(true); return cv;
}
async function sharePic(d) {
  const b = await new Promise(r => docCanvas(d).toBlob(r, 'image/png')), f = new File([b], d.file + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); toast('Picture saved. Attach it in WhatsApp');
}
function waNumber(p) { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '92' + d.slice(1); if (d.length === 10 && d.startsWith('3')) d = '92' + d; return d; }
function wa(phone, msg) { const n = waNumber(phone); if (!n) return toast('WhatsApp number is missing'); window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(msg + '\n\n' + shop() + (db.setting.phone ? '\n📞 ' + db.setting.phone : '')), '_blank'); }
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${d.who || T('Customer')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '');
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billPic').onclick = () => sharePic(DOC);
$('billWa').onclick = () => wa(DOC.c.phone, docText(DOC));

/* ---------- Clicks ---------- */
function monthMsg(id, m) {
  const d = custDoc(id, m + '-01', monthEnd(m)); return hello(C(id).name) + `*${T('MILK BILL')} · ${niceMonth(m)}*\n\n` + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + '\n\n' + T('Thank you');
}
const CLICK = '[data-sale],[data-cust],[data-prod],[data-supp],[data-pay],[data-spay],[data-exp],[data-make],[data-waste],[data-adjust],[data-rec],[data-recnew],[data-day1],[data-give],[data-off],[data-dedit],[data-old],[data-stat],[data-mwa],[data-area],[data-sh],[data-go],[data-filter],[data-mon],[data-day],[data-rm],[data-newfor],button[id]';
$('main').addEventListener('click', e => {
  const el = e.target.closest(CLICK); if (!el || PAGE === 'sell' || !$('main').contains(el)) return;
  const d = el.dataset, own = isOwner(), o = PAGE === 'sale' ? db.sale[ARG] : null, redo = t => { if (t) toast(t); const y = scrollY; render(); scrollTo(0, y); };
  if (d.sale) return go('sale', d.sale); if (d.cust) return go('customer', d.cust); if (d.supp) return go('supplier', d.supp);
  if (d.pay) { const p = db.payment[d.pay]; return paymentForm(p.custId, p.saleId, p); } if (d.spay) return spayForm(db.spay[d.spay].suppId, db.spay[d.spay]); if (d.exp) return expenseForm(db.expense[d.exp]);
  if (d.make) return makeForm(db.make[d.make]); if (d.waste) return wasteForm('', db.waste[d.waste]); if (d.rec) return receiveForm('', db.receive[d.rec]); if (d.recnew) return receiveForm(d.recnew);
  if (d.adjust) { if (own && confirm(T('Are you sure? This will be deleted.'))) { del('adjust', d.adjust); redo('Deleted'); } return; }
  if (d.give) { const c = C(d.give); giveDaily(c, DAY, SH, planOf(c, SH)); return redo(); }
  if (d.off) { giveDaily(C(d.off), DAY, SH, []); return redo(); }
  if (d.dedit) return dayForm(d.dedit, DAY, SH); if (d.day1) { const x = db.daily[d.day1]; return dayForm(x.custId, x.date, x.shift); }
  if (d.old) { const [a, b] = d.old.split('|'); go('daily'); DAY = a; SH = b; return render(); }
  if (d.stat) return showDoc(custDoc(d.stat, MON + '-01', monthEnd(MON))); if (d.mwa) return wa(C(d.mwa).phone, monthMsg(d.mwa, MON));
  if (d.area !== undefined) { AREA = d.area; return render(); } if (d.sh) { SH = d.sh; return render(); }
  if (d.prod) return go('product', d.prod); if (d.go) return go(d.go);
  if (d.filter) { FILTER = d.filter; return render(); }
  if (d.mon) { MON = addMonth(MON, +d.mon); return render(); }
  if (d.day) { const n = addDays(DAY, +d.day); if (n > dayKey()) return; DAY = n; return render(); }
  if (d.rm) { RMODE = d.rm; return render(); }
  if (d.newfor) return go('sell', d.newfor);
  switch (el.id) {
    case 'qPay': return paymentForm('', ''); case 'starter': return starterForm();
    case 'allGiven': { const cs = waiting(DAY, SH).filter(c => (!AREA || c.area === AREA) && hit([c.name, c.phone, c.address, c.area])); if (!confirm(T('Give milk to all remaining') + ' (' + cs.length + ')?')) return; cs.forEach(c => giveDaily(c, DAY, SH, planOf(c, SH))); return redo('Saved'); }
    case 'addDaily': return milks().length ? customerForm(null, true) : toast('First add your milk and rates in Stock');
    case 'recAny': return receiveForm(''); case 'buyGoods': return receiveForm('', null, 1);
    case 'sEdit': case 'sGive':
      if (el.id === 'sGive') { put('sale', Object.assign(o, { status: 'done', date: dayKey() })); redo('Saved'); const l = o.total - paidOf(o); if (l > 0) { paymentForm(o.custId, o.id); $('f_amount').value = l; } return; }
      SL = Object.assign(newSale(), { id: o.id, items: JSON.parse(JSON.stringify(o.items)), custId: o.custId, name: o.custId ? C(o.custId).name : '', disc: o.disc || '', pay: o.status === 'order' ? 'order' : 'credit', date: o.date, due: o.due || dayKey(), note: o.note || '' }); PAGE = 'sell'; render(); return scrollTo(0, 0);
    case 'sBill': return showDoc(billDoc(o)); case 'sPay': return paymentForm(o.custId, o.id);
    case 'sCancel': return openForm(T('Cancel bill') + ' #' + o.no, [{ k: 'reason', l: 'Reason', req: true }, { html: `<p class="hint">${T('Its payments will also be removed. Stock will go back.')}</p>` }], {}, v => { list('payment').filter(p => p.saleId === o.id).forEach(p => del('payment', p.id)); put('sale', Object.assign(o, { status: 'cancelled', reason: v.reason })); });
    case 'addProd': return productForm(null); case 'pEdit': return productForm(db.product[ARG]); case 'pFix': return countForm(ARG); case 'addMake': return makeForm(null); case 'addWaste': return wasteForm(PAGE === 'product' ? ARG : '');
    case 'addCust': return customerForm(null); case 'cEdit': return customerForm(db.customer[ARG]); case 'cPay': { const b = custBal(ARG); paymentForm(ARG, ''); if (b > 0) $('f_amount').value = Math.round(b); return; }
    case 'cPlan': return planForm(ARG); case 'cOff': return offForm(ARG); case 'cRates': return custRates(ARG);
    case 'cStat': { const id = ARG; return periodSheet(T('Monthly bill'), (a, b) => showDoc(custDoc(id, a, b))); }
    case 'cWa': return wa(C(ARG).phone, hello(C(ARG).name) + T('Your balance is') + ': *' + money(custBal(ARG)) + '*\n' + T('Thank you'));
    case 'addSupp': return supplierForm(null); case 'fEdit': return supplierForm(db.supplier[ARG]); case 'fPay': return spayForm(ARG); case 'fRate': return suppRateForm(ARG);
    case 'fStat': { const id = ARG; return periodSheet(T('Account paper'), (a, b) => showDoc(suppDoc(id, a, b))); }
    case 'addExp': return expenseForm(null);
  }
});
$('main').addEventListener('submit', e => {
  e.preventDefault(); const g = k => $(k).value.trim();
  if (e.target.id === 'setFrm') { const v = {}; ['name', 'phone', 'address', 'billNote', 'paper', 'shifts', 'make', 'fat'].forEach(k => { if ($('f_' + k)) v[k] = g('f_' + k); }); Object.assign(db.setting, v); putSetting(); toast('Saved'); render(); }
  if (e.target.id === 'rateFrm') { const nw = {}; prods().forEach(p => nw[p.id] = num(g('r_' + p.id))); if (Object.values(nw).some(n => !(n > 0))) return toast('Rate is missing'); saveRates(g('f_from') || dayKey(), nw); toast('Saved'); go('stock'); }
});
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir pichli screen, phir Dashboard. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  armBack();
  for (const id of ['langPop', 'sheet', 'billWrap']) if ($(id).classList.contains('show')) return $(id).classList.remove('show');
  if ($('drawer').classList.contains('show')) return menu(false);
  if (PAGE === 'sell' && SL.id) return go('sale', SL.id);
  if (PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: Punjab Milk Shop (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; db = blank(); const t = dayKey(), add = (k, o) => put(k, Object.assign({ by: 'demo' }, o)), rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), D = n => addDays(t, -n), N = 40;
  db.setting = Object.assign(defSetting(), { name: 'Punjab Milk Shop', phone: '0300 0000000', address: 'Main Bazaar, Faisalabad', billNote: LX('Pure milk, fresh every day. Thank you!', 'Khalis doodh, har roz taaza. Shukriya!') });
  STARTER.slice(0, 7).forEach(([name, type, unit, rate], i) => add('product', { id: 'std' + i, std: 1, name, type, unit, rate, openQty: [0, 0, 8, 0, 6, 3, 4][i], low: [0, 0, 5, 0, 3, 1, 5][i], active: 'yes', sort: i, hist: [] }));
  [['std8', 'Bread', 180, 24, 10, 160], ['std9', 'Eggs (dozen)', 330, 15, 6, 300]].forEach(([id, name, rate, q, low, c], i) => { add('product', { id, std: 1, name, type: 'item', unit: 'pcs', rate, openQty: q, low, active: 'yes', sort: 20 + i, hist: [] }); add('cost', { id, openRate: c }); });
  add('cost', { id: 'std4', openRate: 2300 }); add('cost', { id: 'std5', openRate: 1450 }); add('cost', { id: 'std6', openRate: 950 }); add('cost', { id: 'std2', openRate: 195 });
  [['g1', 'Rafiq Gujjar', '0301 0000001', 'Chak 204', 'std0', 175, 45, 38], ['g2', 'Bashir Dairy Farm', '0302 0000002', 'Jhang Road', 'std0', 180, 30, 26], ['g3', 'Aslam Dodhi', '0303 0000003', 'Chak 7', 'std1', 155, 28, 22]].forEach(([id, name, phone, address, p, r, m, e], x) => {
    add('supplier', { id, name, phone, address, kind: 'milk', active: 'yes', note: '' }); add('cost', { id: 's_' + id, open: x ? 0 : 12000, rates: [{ p, from: '2000-01-01', rate: r }] });
    for (let i = N; i >= 0; i--) { add('receive', { id: id + i + 'm', suppId: id, prodId: p, qty: m + Math.round(rnd() * 6 - 3), date: D(i), shift: 'm', note: '' }); if (i) add('receive', { id: id + i + 'e', suppId: id, prodId: p, qty: e + Math.round(rnd() * 6 - 3), date: D(i), shift: 'e', note: '' }); }
    [30, 15, 5].forEach(i => add('spay', { suppId: id, amount: Math.round((m + e) * r * (i === 30 ? 10 : i === 15 ? 14 : 11) / 1000) * 1000, method: 'Cash', date: D(i), note: '' }));
  });
  add('supplier', { id: 'g4', name: 'City Bakery', phone: '0304 0000004', address: '', kind: 'goods', active: 'yes', note: '' }); add('cost', { id: 's_g4', open: 0, rates: [{ p: 'std8', from: '2000-01-01', rate: 160 }] }); [20, 8].forEach(i => add('receive', { suppId: 'g4', prodId: 'std8', qty: 30, date: D(i), shift: '', note: '' })); add('spay', { suppId: 'g4', amount: 5000, method: 'Cash', date: D(8), note: '' });
  const A = ['Gulshan Colony', 'Madina Town', 'Peoples Colony'];
  [['Ahmed Raza', 0, 'home', { std0: { m: 2, e: 0 } }], ['Sajid Mehmood', 0, 'home', { std0: { m: 1, e: 1 } }], ['Bilal Hussain', 0, 'home', { std1: { m: 1.5, e: 0 } }], ['Al-Madina Hotel', 0, 'hotel', { std0: { m: 10, e: 8 }, std2: { m: 3, e: 0 } }], ['Farhan Ali', 1, 'home', { std0: { m: 1, e: 0 } }], ['Usman Ghani', 1, 'home', { std0: { m: 2, e: 1 } }], ['Kashif Tea Stall', 1, 'hotel', { std1: { m: 8, e: 6 } }], ['Naveed Akhtar', 1, 'home', { std1: { m: 2, e: 0 } }], ['Imran Sheikh', 2, 'home', { std0: { m: 1.5, e: 1.5 } }], ['Shahid Iqbal', 2, 'home', { std0: { m: 3, e: 0 } }], ['Tariq Mahmood', 2, 'home', { std0: { m: 0, e: 2 } }], ['Waseem Abbas', 2, 'home', { std1: { m: 1, e: 1 } }]].forEach(([name, a, type, plan], n) => {
    const c = add('customer', { id: 'c' + n, name, phone: '0310 00000' + pad(n), area: A[a], address: 'House ' + (n * 7 + 3), seq: n + 1, type, regular: 'yes', active: 'yes', plan, start: D(N), open: n === 5 ? 1500 : 0, rates: type === 'hotel' ? (plan.std0 ? { std0: 210 } : { std1: 190 }) : {}, offFrom: n === 9 ? D(1) : '', offTo: n === 9 ? addDays(t, 3) : '', note: '' });
    let due = num(c.open); for (let i = N; i >= 0; i--) ['m', 'e'].forEach(s => { if ((!i && (s === 'e' || n > 6)) || (n === 9 && i < 2) || !planOf(c, s).length) return; due += giveDaily(c, D(i), s, rnd() < 0.04 ? [] : planOf(c, s)).total; if (+D(i).slice(8) === 5 && s === 'm' && n % 5 !== 4) { add('payment', { custId: c.id, saleId: '', amount: Math.floor(due / 100) * 100, method: n % 3 ? 'Cash' : 'EasyPaisa', date: D(i), note: '' }); due %= 100; } });
  });
  [['c20', 'Hafiz Sweets', 'shop'], ['c21', 'Zubair Khan', 'home']].forEach(([id, name, type]) => add('customer', { id, name, phone: '0311 00000' + id.slice(1), area: A[1], address: '', type, regular: 'no', plan: {}, open: 0, note: '' }));
  for (let i = N; i >= 0; i--) { add('make', { id: 'mk' + i, used: [{ prodId: 'std0', qty: 18 }], made: [{ prodId: 'std2', qty: 17 }], date: D(i), note: '' }); add('make', { id: 'ml' + i, used: [{ prodId: 'std1', qty: 4 }], made: [{ prodId: 'std3', qty: 8 }], date: D(i), note: '' }); }
  let no = 1000; const sell = (i, items, custId, paid, more) => { const its = items.filter(x => x[1] > 0).map(([p, q]) => ({ prodId: p, qty: q, rate: P(p).rate, amt: Math.round(q * P(p).rate) })), total = sum(its, x => x.amt), o = add('sale', Object.assign({ no: ++no, status: 'done', custId: custId || '', date: D(i), items: its, disc: 0, total, note: '' }, more || {})); if (paid) add('payment', { custId: custId || '', saleId: o.id, amount: paid === true ? total : paid, method: 'Cash', date: D(i), note: '' }); };
  // counter par utna hi bika ke raat ko thora sa bache
  const left = { std0: 0, std1: 0, std2: 8, std3: 0 };
  for (let i = N; i >= 0; i--) {
    const f = flow(d => d === D(i)), q = p => { const k = f[p] || {}, keep = p === 'std0' ? 3 + rnd() * 4 : 1 + rnd() * 3; let n = left[p] + num(k.in) + num(k.made) - num(k.sold) - num(k.used); if (p === 'std0') { if (i % 7 === 3) n -= 5; if (i === 5) n -= 6; } const s = Math.max(0, Math.floor((n - keep) * (i ? 1 : 0.6))); left[p] = n - s; return s; };
    sell(i, [['std0', q('std0')], ['std1', q('std1')]], '', true); sell(i, [['std2', q('std2')], ['std3', q('std3')]], '', true);
    if (i % 8 === 1) sell(i, [['std4', 0.5], ['std8', 3]], '', true); if (i % 7 === 3) sell(i, [['std0', 5], ['std6', 0.25]], 'c20', i > 10);
  }
  sell(0, [['std2', 1], ['std9', 2]], '', true); sell(0, [['std2', 10], ['std0', 20]], 'c21', 2000, { status: 'order', due: addDays(t, 2), note: LX('Wedding order', 'Shaadi ka order') });
  add('waste', { prodId: 'std0', qty: 6, date: D(5), note: LX('Spoiled in heat', 'Garmi se phat gaya') });
  [['Shop rent', 35000, 20], ['Electricity', 18500, 14], ['Staff salary', 30000, 22], ['Delivery petrol', 1500, 3], ['Ice', 400, 1], ['Shopping bags & packing', 2200, 6]].forEach(([type, amount, i]) => add('expense', { type, amount, date: D(i), note: '' }));
  db.sync.dirty = {}; SEEDING = false; VER++; Store.write();
}


/* ---------- Platform login ---------- */
/* "Delete all demo data" (../demo-clear.js): delete ke baad namoona dobara nahi bharta, phone wala apna data khulta hai */
let DSN = null;
async function demoOpen(name) {
  const f = DemoSaaf.flag(CODE, KEY);
  if (f) { await loadDb(); DSN = f.sn; if (!db.setting.name) db.setting.name = name || ''; } else { seedDemo(); DSN = DemoSaaf.snap(db, KINDS); }
}
function demoButton(name) {
  DemoSaaf.mount({ code: CODE, id: KEY, read: () => JSON.stringify(db), write: v => { db = JSON.parse(v); return Store.write(); }, lang: LG, extra: { sn: DSN },
    clear: async () => { db = DemoSaaf.cleanDb(db, DSN, KINDS, blank(), name); await Store.write(); } });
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
async function startApp(ctx, uidv, features) {
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.username || ctx.full_name || '' }; HIDE = features || {}; DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid + '_' + uidv; // har login ki apni copy: staff ko malik wala data phone par na mile
  if (DEMO) { await demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar" data-t>DEMO: sample data, saved only on this phone</div>'); demoButton(ctx.business.name); }
  else { await loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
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
  await startApp(ctx, uidv, m.features);
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { if (!leaveForm()) return; menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
if (!window.MK_TEST) hubBoot();
