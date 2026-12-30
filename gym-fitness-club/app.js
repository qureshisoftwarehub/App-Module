/* Gym & Fitness Club (Qureshi Software Hub module, hub code gm, table gym_fitness_club_records). 30 Dec 2026.
   Counter par member ka naam likhte hi rang se pata chale fee jama hai, aane wali hai ya guzar chuki. Admission + mahana / 3 / 6 / 12 mahine ki fee,
   haazri, chhor kar wapas aane walon ka purana record, fee rokna, trainer ki fee aur kamai, body ka naap, gym ki dukan, kharche, munafa.
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'gm', TBL = 'gym_fitness_club_records', LS = 'qsh_gym_fitness_club_';
const KINDS = ['member', 'package', 'term', 'payment', 'visit', 'freeze', 'measure', 'product', 'stockin', 'adjust', 'sale', 'staff', 'cost', 'spay', 'expense'];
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
/* ---------- Zaban: English default, Roman Urdu. اردو urdu.js Roman se banata hai. Chuni hui zaban mein har cheez ---------- */
const UR = {
  '-': '-', '1 day': '1 din', '1 month': '1 mahina', '12 months': '12 mahine', '15 days': '15 din', '2 months': '2 mahine', '3 months': '3 mahine',
  '3 months fee': '3 mahine ki fee', '6 months': '6 mahine', '6 months fee': '6 mahine ki fee', '7 days': '7 din',
  'A new rate is used from the next fee. Old fees do not change.': 'Naya rate agli fee se lagega. Purani fees nahi badaltin.', 'A4': 'A4', 'ACCOUNT': 'HISAAB',
  'Account is off': 'Account band hai', 'Add expense': 'Kharcha likhein', 'Add item': 'Cheez add karein', 'Add staff': 'Staff likhein',
  'Add trainer or staff': 'Trainer ya staff likhein', 'Add water, protein and other things that you sell': 'Pani, protein aur jo cheezein bechte hain wo likhein',
  'Add your first member. The app will tell you when the fee is due.': 'Pehla member likhein. Fee kab deni hai, app khud batayegi.', 'Address': 'Pata',
  'Admission fee': 'Dakhla fee', 'Admission fee again': 'Dakhla fee dobara', 'Advance': 'Advance', 'Advertising': 'Ishtehar', 'Age': 'Umar', 'All': 'Sab',
  'Already marked today': 'Aaj ki haazri lag chuki hai', 'Amount': 'Raqam', 'Amount cannot be negative': 'Raqam minus mein nahi ho sakti',
  'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?', 'Any time': 'Kisi bhi waqt',
  'App settings did not load. Turn on internet and open again.': 'App ki settings nahi aayin. Internet chala kar dobara kholein.',
  'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Arms': 'Bazu', 'Ask the owner to write the fees': 'Malik se kahein ke fees likhein',
  'Assalam o Alaikum': 'Assalam o Alaikum', 'Attendance': 'Haazri', 'BILL': 'BILL', 'Back': 'Wapas', 'Balance': 'Baqaya', 'Bank transfer': 'Bank transfer',
  'Busy time of the gym': 'Gym mein rush ka waqt', 'Buying rate': 'Khareed rate', 'CNIC': 'CNIC', 'Came back': 'Wapas aaye', 'Came on this day': 'Is din aaye',
  'Came today': 'Aaj aaye', 'Card': 'Card', 'Cash': 'Naqad', 'Cash customer': 'Naqad customer', 'Change from first day': 'Pehle din se farq',
  'Check your internet': 'Internet dekhein', 'Chest': 'Seena', 'Cleaner': 'Safai wala', 'Cleaning': 'Safai', 'Closed': 'Band', 'Coming': 'Fee aane wali',
  'Contact Qureshi Software Hub to get this module.': 'Ye module lene ke liye Qureshi Software Hub se rabta karein.', 'Cost of things sold': 'Biki cheezon ki laagat',
  'Counter': 'Counter', 'Credit': 'Udhaar', 'DEMO: sample data, saved only on this phone': 'DEMO: namoona data, sirf isi phone par', 'Dashboard': 'Dashboard', 'Date': 'Tareekh',
  'Date of birth': 'Paidaish ki tareekh', 'Dates are not correct': 'Tareekhein theek nahi', 'Days': 'Din', 'Delete': 'Mitayein', 'Deleted': 'Mit gaya', 'Details': 'Tafseel',
  'Discount': 'Riayat', 'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'Do not mark until fee is taken': 'Fee ke baghair haazri na lage', 'Due': 'Fee baqi',
  'Due date': 'Fee ki tareekh', 'EasyPaisa': 'EasyPaisa', 'Edit': 'Badlein', 'Electricity': 'Bijli', 'Emergency contact': 'Emergency ka rabta',
  'Emergency contact name': 'Emergency mein kis ko batayein', 'Emergency mobile': 'Emergency ka mobile', 'Evening': 'Shaam', 'Expense type': 'Kharche ki qism',
  'Expenses': 'Kharche', 'FEE RECEIPT': 'FEE KI RASEED', 'Father / husband name': 'Walid / shohar ka naam', 'Father name': 'Walid ka naam', 'Fee': 'Fee',
  'Fee due': 'Fee deni hai', 'Fee is already paid till': 'Fee kis tareekh tak di hui hai', 'Fee is coming': 'Fee aane wali hai', 'Fee is due today': 'Fee aaj deni hai',
  'Fee is due tomorrow': 'Fee kal deni hai', 'Fee is due. First take the fee.': 'Fee baqi hai. Pehle fee lein.', 'Fee is paid': 'Fee jama hai',
  'Fee not taken yet': 'Fee abhi nahi li', 'Fee of these days is already taken. Save anyway?': 'In dinon ki fee pehle li ja chuki hai. Phir bhi save karein?',
  'Fee paid': 'Fee jama', 'Fee paid before this app': 'App se pehle ki fee', 'Fee received': 'Fee mili', 'Fee record': 'Fee ka record', 'Fee starts from': 'Fee kab se',
  'Fees': 'Fees', 'Fees by package': 'Kis package ki kitni fee', 'Female': 'Aurat', 'Fill required fields': 'Zaroori khaane bharein',
  'First write your fees': 'Pehle apni fees likhein', 'First write your fees. Then add members.': 'Pehle apni fees likhein. Phir member likhein.', 'Fitness': 'Fitness',
  'Food & tea': 'Khana aur chai', 'For how long': 'Kitne arse ke liye', 'From (shop name)': 'Kis dukan se', 'From date': 'Kis tareekh se', 'Full account': 'Poora hisaab',
  'Full month': 'Poora mahina', 'Full record': 'Poora record', 'Gender': 'Mard ya aurat', 'Generator fuel': 'Generator ka tel', 'Give salary / advance': 'Tankhwah / advance dein',
  'Goal': 'Maqsad', 'Goods came': 'Maal aaya', 'Gym & Fitness Club': 'Gym & Fitness Club', 'Gym Shop': 'Gym ki dukan', 'Gym Shop money received': 'Gym ki dukan se mile',
  'Gym fee': 'Gym ki fee', 'Gym name': 'Gym ka naam', 'Gym time': 'Gym ka waqt', 'Gym time (write like 6 am to 11 am)': 'Gym ka waqt (jaise 6 se 11)',
  'Health note': 'Sehat ka note', 'How money came': 'Paise kaise aaye',
  'If you delete this fee, its payment will also be deleted.': 'Ye fee mitayein to is ki raqam bhi mit jayegi.', 'Illness or injury (if any)': 'Beemari ya chot (agar ho)',
  'Internet': 'Internet', 'Internet is needed the first time.': 'Pehli dafa internet zaroori hai.', 'Item': 'Cheez', 'JazzCash': 'JazzCash', 'Joined on': 'Kab shamil hua',
  'Ladies time': 'Ladies ka waqt', 'Language': 'Zaban', 'Last came': 'Aakhri dafa aana', 'Left': 'Baqi', 'Left and came back': 'Chhor kar wapas aana', 'Left now': 'Abhi bacha',
  'Left the gym': 'Gym chhor diya', 'Left the job': 'Kaam chhor diya', 'Locker number': 'Locker number', 'Logout': 'Logout', 'Machine repair': 'Machine ki marammat',
  'Male': 'Mard', 'Mark it and show a warning': 'Lag jaye, magar khabardar kare', 'Mark present': 'Haazri lagayein', 'Marked present': 'Haazri lag gayi', 'Member': 'Member',
  'Member (needed only for credit)': 'Member (sirf udhaar mein zaroori)', 'Member number': 'Member number', 'Members': 'Members', 'Members now': 'Abhi ke members',
  'Membership is stopped': 'Membership ruki hui hai', 'Men and women': 'Mard aur auratein', 'Method': 'Tareeqa', 'Mobile': 'Mobile', 'Module is off': 'Module band hai',
  'Module not available': 'Ye module nahi mila', 'Monthly': 'Mahana', 'Monthly salary': 'Mahine ki tankhwah', 'More details': 'Aur tafseel', 'Morning': 'Subah',
  'Muscle building': 'Body banana', 'Name': 'Naam', 'Name / number / mobile': 'Naam / number / mobile', 'Net loss': 'Asal nuqsan', 'Net profit': 'Asal munafa',
  'New Sale': 'Nayi bikri', 'New entry': 'Nayi entry', 'New equipment': 'Naya saman', 'New member': 'Naya member', 'New members': 'Naye members', 'New package': 'Naya package',
  'Next': 'Aage', 'Next fee': 'Agli fee', 'Next fee date': 'Agli fee ki tareekh', 'No': 'Nahi', 'No fee is due': 'Kisi ki fee baqi nahi',
  'No member found': 'Koi member nahi mila', 'No one came yet': 'Abhi koi nahi aaya', 'Not coming': 'Nahi aa rahe', 'Not coming after how many days': 'Kitne din na aaye to batao',
  'Not coming to the gym': 'Gym nahi aa rahe', 'Note': 'Note', 'Note on receipt': 'Raseed ke neeche note', 'Nothing here': 'Yahan kuch nahi', 'OFF': 'OFF', 'ON': 'ON',
  'Old balance': 'Purana baqaya', 'Old member of the gym (from your register)': 'Gym ka purana member (register se)', 'Old record is safe.': 'Purana record mehfooz hai.',
  'One day': 'Ek din', 'One day guest': 'Ek din ka mehman', 'Only ladies': 'Sirf ladies', 'Only men': 'Sirf mard', 'Other': 'Doosra', 'Package': 'Package', 'Packages': 'Packages',
  'Paid': 'Diye', 'Paid now': 'Abhi diye', 'Pay of this month': 'Is mahine ki kamai', 'Payment': 'Raqam', 'Payment type': 'Raqam ki qism', 'Payments': 'Raqam ka record',
  'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', 'Photo': 'Tasveer',
  'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein', 'Please contact Qureshi Software Hub.': 'Qureshi Software Hub se rabta karein.',
  'Present': 'Haazir', 'Present. But the fee is due!': 'Haazri lag gayi. Magar fee baqi hai!', 'Press what the member is buying': 'Member jo le raha hai wo dabayein',
  'Press 💬 to send a reminder on WhatsApp. Press 💵 to take the fee.': 'WhatsApp par yaad dilane ke liye 💬 dabayein. Fee lene ke liye 💵 dabayein.', 'Print': 'Print',
  'Profit': 'Munafa', 'Profit Report': 'Munafa Report', 'Quantity': 'Miqdar', 'Rate': 'Rate', 'Reason': 'Wajah', 'Receipt': 'Raseed',
  'Receipt paper size': 'Raseed ke kaghaz ka size', 'Received': 'Mile', 'Received today': 'Aaj ki wasooli', 'Remove': 'Hatayein', 'Remove this attendance?': 'Ye haazri hatayein?',
  'Rent': 'Kiraya', 'Returned': 'Wapas diye', 'Returned to customer': 'Wapas diye', 'Running low': 'Kam reh gaya', 'Salaries paid': 'Tankhwahein di', 'Salary': 'Tankhwah',
  'Salary of month': 'Kis mahine ki tankhwah', 'Sale': 'Bikri', 'Sale rate': 'Bechne ka rate', 'Sales': 'Bikri', 'Save': 'Save karein', 'Save anyway?': 'Phir bhi save karein?',
  'Save sale': 'Bikri save karein', 'Saved': 'Save ho gaya', 'Search': 'Talash karein', 'See all': 'Sab dekhein', 'Select': 'Chunein',
  'Select the member for credit': 'Udhaar ke liye member chunein', 'Selling now': 'Abhi bechte hain', 'Selling water, protein and other things': 'Pani, protein waghera bechna',
  'Settings': 'Settings', 'Share cannot be more than 100': 'Hissa 100 se zyada nahi ho sakta', 'Share of trainer fee': 'Trainer fee ka hissa',
  'Share of trainer fee (%)': 'Trainer fee ka hissa (%)', 'Showing the latest': 'Sab se nayi entries', 'Some fee is left': 'Kuch fee baqi hai',
  'Special gym fee for this member (if any)': 'Is member ki khaas fee (agar ho)', 'Staff': 'Staff', 'Start again': 'Dobara shuru', 'Start here': 'Yahan se shuru karein',
  'Stock': 'Stock', 'Stock now': 'Abhi ka stock', 'Stop for some days': 'Kuch din rokein',
  'Stop is possible only in the days whose fee is paid': 'Sirf un dinon mein rok sakte hain jin ki fee jama hai', 'Stopped': 'Ruke hue', 'Stopped days': 'Ruke hue din',
  'Take fee': 'Fee lein', 'Take the balance': 'Baqaya lein', 'Tell before how many days': 'Kitne din pehle batao', 'Tell when less than': 'Is se kam ho to batao',
  'Thank you': 'Shukriya', 'The fee date will move forward by these days.': 'Fee ki tareekh itne din aage ho jayegi.',
  'The full record will stay. If the member comes again, press Start again.': 'Poora record rahega. Member wapas aaye to Dobara shuru dabayein.',
  'These days are already stopped': 'Ye din pehle se ruke hue hain', 'Thigh': 'Raan', 'This gym is for': 'Ye gym kin ke liye hai',
  'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye nahi mit sakta.',
  'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'This locker is already given to': 'Ye locker pehle se in ke paas hai',
  'This member number is already used': 'Ye member number pehle se laga hua hai', 'This mobile is already saved for': 'Ye mobile pehle se is naam par hai',
  'This picture did not open': 'Ye tasveer nahi khuli', 'To date': 'Kis tareekh tak', 'To pay': 'Dena hai', 'To take now': 'Abhi lene hain', 'Today': 'Aaj', 'Total': 'Kul',
  'Total bill': 'Kul bill', 'Trainer': 'Trainer', 'Trainer fee': 'Trainer ki fee', 'Trainer fee in it': 'Is mein trainer ki fee',
  'Trainer fee is more than the total fee': 'Trainer ki fee kul fee se zyada hai', 'Trainer fee of this month': 'Is mahine ki trainer fee',
  'Trainers & Staff': 'Trainer aur staff', 'Use now': 'Abhi chalu hai', 'Waist': 'Kamar', 'Water': 'Pani', 'Weight': 'Wazan', 'Weight and body size': 'Wazan aur naap',
  'Weight and body size record': 'Wazan aur naap ka record', 'Weight gain': 'Wazan barhana', 'Weight loss': 'Wazan kam karna', 'WhatsApp picture': 'WhatsApp tasveer',
  'When fee is due, attendance': 'Fee baqi ho to haazri', 'With trainer (monthly)': 'Trainer ke sath (mahana)', 'Work': 'Kaam', 'Working now': 'Abhi kaam par hai',
  'Write': 'Likhein', 'Write at least one fee': 'Kam se kam ek fee likhein', 'Write fees': 'Fees likhein',
  'Write name, member number or mobile': 'Naam, member number ya mobile likhein',
  'Write only the fees that you have. Leave the others empty.': 'Sirf wo fees likhein jo aap ke gym mein hain. Baaqi khali chhor dein.',
  'Write the weight every month to see the change': 'Farq dekhne ke liye har mahine wazan likhein', 'Yearly': 'Saalana', 'Yes': 'Haan',
  'Your account is off. Please contact Qureshi Software Hub.': 'Aap ka account band hai. Qureshi Software Hub se rabta karein.', 'am': 'subah', 'days': 'din', 'inch': 'inch',
  'kg': 'kg', 'pm': 'shaam', '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi'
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
const METHODS = ['Cash', 'Bank transfer', 'EasyPaisa', 'JazzCash', 'Card'];
const EXP = ['Rent', 'Electricity', 'Water', 'Machine repair', 'New equipment', 'Cleaning', 'Generator fuel', 'Internet', 'Advertising', 'Food & tea', 'Other'];
const SEX = { m: 'Male', f: 'Female' };
const GOALS = ['Weight loss', 'Muscle building', 'Fitness', 'Weight gain', 'Other'];
const DUR = { d1: '1 day', d7: '7 days', d15: '15 days', m1: '1 month', m2: '2 months', m3: '3 months', m6: '6 months', m12: '12 months' };
const ROLES = { trainer: 'Trainer', counter: 'Counter', cleaner: 'Cleaner', other: 'Other' };
const tOpts = a => a.map(x => [x, T(x)]), mOpts = o => Object.entries(o).map(([k, l]) => [k, T(l)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', billNote: '', paper: 'A4', admission: '', remind: 3, absent: 10, block: 'no', shop: 'yes', measure: 'yes', tMorning: '', tEvening: '', tLadies: '', gymFor: 'all' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Roz ki bohat entries hoti hain, is liye localStorage (5 MB) ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_gym_fitness_club', 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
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
/* Khaas cheezein jo har gym mein nahi hotin: Super Admin ON/OFF (hub_licenses.features.hide_<naam>). Dukan aur naap malik Settings se bhi band kar sakta hai. */
const on = k => !HIDE['hide_' + k];
/* Ladies gym: Super Admin (on_ladiesgym) ya malik Settings se. Mard ka option, ladies time phir nahi aate. */
const ladiesOnly = () => !!HIDE.on_ladiesgym || db.setting.gymFor === 'f', oneSex = () => ladiesOnly() ? 'f' : db.setting.gymFor === 'm' ? 'm' : '';
const ladiesOn = () => on('ladies') && !oneSex();
const shopOn = () => on('shop') && db.setting.shop !== 'no', measOn = () => on('measure') && db.setting.measure !== 'no';
const M = id => db.member[id] || {}, PK = id => db.package[id] || {}, P = id => db.product[id] || {}, S = id => db.sale[id] || {}, W = id => db.staff[id] || {}, K = id => db.cost[id] || {}, TR = id => db.term[id] || {};
const SLOT = { morning: 'Morning', evening: 'Evening', ladies: 'Ladies time' };
const slots = () => Object.keys(SLOT).filter(k => k !== 'ladies' || ladiesOn());
const roles = () => Object.fromEntries(Object.entries(ROLES).filter(([k]) => k !== 'trainer' || on('trainer')));
const slotTime = k => db.setting['t' + k[0].toUpperCase() + k.slice(1)] || '';
const slotTxt = k => SLOT[k] ? T(SLOT[k]) + (slotTime(k) ? ' (' + slotTime(k) + ')' : '') : '';

/* ---------- Hisaab ----------
   term = fee ki ek muddat (from..to, dono din shamil). Fee "to" ke agle din due hoti hai. Freeze ke din aakhri term ke aage jurte hain.
   Baqaya = purana + (term + bikri) - payments. Jo nayi fee abhi li nahi gayi wo baqaya mein nahi, "Fee due" mein alag dikhti hai. */
const byName = (a, b) => String(a.name).localeCompare(b.name);
const byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at);
const toD = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const diff = (a, b) => toD(b) - toD(a); // a se b tak kitne din
const dim = (y, m) => new Date(y, m, 0).getDate();
/* n mahine baad wahi tareekh. day = asal tareekh (31), taake Feb ke baad tareekh peeche na khisakti jaye */
function addM(s, n, day) { const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1 + n, 1), Y = t.getFullYear(), Q = t.getMonth() + 1; return Y + '-' + pad(Q) + '-' + pad(Math.min(day || d, dim(Y, Q))); }
const endOf = (from, dur, day) => addDays(dur[0] === 'd' ? addDays(from, +dur.slice(1)) : addM(from, +dur.slice(1), day), -1);
let IX = null;
function ix() {
  if (IX && IX.v === VER && IX.d === dayKey()) return IX;
  const x = { v: VER, d: dayKey(), last: {}, terms: {}, bal: {}, spaid: {}, frz: {}, st: {}, seen: {}, cnt: {}, memo: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); };
  list('member').forEach(m => add(x.bal, m.id, m.open));
  list('term').forEach(t => { (x.terms[t.memberId] = x.terms[t.memberId] || []).push(t); add(x.bal, t.memberId, t.total); });
  Object.keys(x.terms).forEach(k => { x.terms[k].sort((a, b) => a.to.localeCompare(b.to) || num(a.at) - num(b.at)); x.last[k] = x.terms[k][x.terms[k].length - 1]; });
  list('freeze').forEach(f => (x.frz[f.termId] = x.frz[f.termId] || []).push(f));
  list('product').forEach(p => add(x.st, p.id, p.openQty));
  list('stockin').forEach(o => add(x.st, o.prodId, o.qty));
  list('adjust').forEach(o => add(x.st, o.prodId, o.qty));
  list('sale').forEach(o => { add(x.bal, o.memberId, o.total); (o.items || []).forEach(i => add(x.st, i.prodId, -i.qty)); });
  list('payment').forEach(p => { add(x.bal, p.memberId, -num(p.amount)); add(x.spaid, p.saleId, p.amount); });
  list('visit').forEach(v => { if (!x.seen[v.memberId] || v.date > x.seen[v.memberId]) x.seen[v.memberId] = v.date; });
  return IX = x;
}
const balOf = id => Math.round(num(ix().bal[id])), stockOf = id => r2(ix().st[id]), termsOf = id => ix().terms[id] || [];
const frzOf = t => ix().frz[t.id] || [], frzDays = t => sum(frzOf(t), f => diff(f.from, f.to) + 1);
const tillOf = t => addDays(t.to, frzDays(t));
const feeOf = (m, pid) => { const p = PK(pid || m.packageId); return (num(m.special) && (!pid || pid === m.packageId) ? num(m.special) : num(p.price)) + num(p.pt); };
/* Member ka haal: ok hara, soon peela, due laal, bal (kuch paise baaqi), frozen, left, new (fee kabhi li hi nahi) */
function st(m) {
  const x = ix(); if (x.memo[m.id]) return x.memo[m.id];
  const t = x.last[m.id], d = dayKey(), b = balOf(m.id), o = { k: 'ok', till: t ? tillOf(t) : '', bal: b, n: 0, amt: Math.max(0, b) };
  o.next = o.till ? addDays(o.till, 1) : '';
  if (m.status === 'left') o.k = 'left';
  else if (!t) { o.k = 'new'; o.amt += feeOf(m); }
  else if (frzOf(t).some(f => f.from <= d && f.to >= d)) { o.k = 'frozen'; o.f = frzOf(t).find(f => f.from <= d && f.to >= d); }
  else if (o.next <= d) { o.k = 'due'; o.n = diff(o.next, d); o.amt = Math.max(0, b + feeOf(m)); }
  else { o.n = diff(d, o.next); if (o.n <= num(db.setting.remind)) o.k = 'soon'; else if (b > 0) o.k = 'bal'; }
  return x.memo[m.id] = o;
}
const live = m => m.status !== 'left';
const isIn = (id, d) => db.visit[(d || dayKey()) + '_' + id];
/* Kitne din se nahi aaya (haazri ho ya na ho, shamil hone ke din se) */
const awayDays = m => { const s = ix().seen[m.id] || m.back || m.joined; return s ? Math.max(0, diff(s, dayKey())) : 0; };
const away = () => list('member').filter(m => live(m) && !['frozen', 'new'].includes(st(m).k) && awayDays(m) >= num(db.setting.absent)).sort((a, b) => awayDays(b) - awayDays(a));
function nextNo(kind, base) { let m = base; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
/* Laagat (sirf malik): product ka ausat = (shuru + khareed) / kul adad */
const avgCost = id => { const a = list('stockin').filter(o => o.prodId === id), q = num(P(id).openQty) + sum(a, o => o.qty); return q ? (num(P(id).openQty) * num(K(id).openRate) + sum(a, o => K('in_' + o.id).amount)) / q : num(K(id).openRate); };
/* Staff ki mahine ki kamai: tankhwah + apne members ki trainer fee ka % */
const ptTerms = (id, mon) => list('term').filter(t => t.trainerId === id && num(t.pt) && monthOf(t.date) === mon);
const wages = (id, mon) => { const k = K('s_' + id), c = Math.round(sum(ptTerms(id, mon), t => t.pt) * num(k.pct) / 100), started = !W(id).joined || monthOf(W(id).joined) <= mon, sal = started && W(id).active !== 'no' ? num(k.salary) : 0, paid = sum(list('spay').filter(p => p.staffId === id && p.month === mon), p => p.amount); return { sal, c, total: sal + c, paid, left: sal + c - paid }; };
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
      const ch = await pull(); S.first = true; VER++; Store.write(); if (ch && !document.querySelector('.ovl.show') && !(PAGE === 'counter' && QRY) && PAGE !== 'shop' && PAGE !== 'settings') render();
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
let PAGE = 'home', ARG = null, FILTER = 'all', QRY = '', MON = dayKey().slice(0, 7), DAY = dayKey(), RMODE = 'month', SL = {}, LASTIN = '';
const TITLES = { home: 'Dashboard', counter: 'Counter', members: 'Members', member: 'Member', fees: 'Fees', packages: 'Packages', shop: 'Gym Shop', stock: 'Stock', staff: 'Trainers & Staff', worker: 'Trainers & Staff', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings' };
const PARENT = { member: 'members', stock: 'shop', worker: 'staff' };
const OWNER_PAGES = ['packages', 'staff', 'worker', 'expenses', 'reports', 'settings'];
const leaveForm = () => true;
function go(p, arg) {
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home'; if ((p === 'shop' || p === 'stock') && !shopOn()) p = 'home';
  if (p !== PAGE) { QRY = ''; FILTER = p === 'fees' ? 'due' : 'all'; DAY = dayKey(); MON = DAY.slice(0, 7); LASTIN = ''; if (p === 'shop') SL = {}; }
  if (p === 'members' && arg) { FILTER = arg; arg = null; }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  document.querySelectorAll('.drawer .shp').forEach(b => b.style.display = shopOn() ? '' : 'none');
  $('bizName').textContent = $('dName').textContent = shop();
  const html = PAGES[PAGE](ARG);
  $('pgTitle').textContent = T(!on('trainer') && main === 'staff' ? 'Staff' : TITLES[PAGE]); $('main').innerHTML = html; $('stfN')._o = on('trainer') ? 'Trainers & Staff' : 'Staff'; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) {
    s.oninput = () => { QRY = s.value; LASTIN = ''; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } };
    if (PAGE === 'counter') s.onkeydown = e => { if (e.key === 'Enter') { const a = find(QRY); if (a.length === 1) ACT.in(a[0].id); } };
  }
}
const searchBox = ph => `<input class="search" id="qry" placeholder="${T(ph || 'Search')}..." aria-label="${T('Search')}" autocomplete="off" value="${esc(QRY)}">`;
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
/* Naam, member number, mobile ya CNIC se dhoondna */
function find(q, a) {
  q = q.trim().toLowerCase(); a = a || list('member'); if (!q) return a; const n = /\d/.test(q) ? normPh(q) : '', s = a.filter(m => String(m.no) === q); if (s.length) return s;
  return a.filter(m => [m.name, m.father].join(' ').toLowerCase().includes(q) || (n.length > 2 && (normPh(m.phone).includes(n) || normPh(m.cnic).includes(n) || String(m.no).startsWith(n)))).sort(byName);
}
const chips = F => `<div class="chips">${F.map(([k, l, n]) => `<button data-a="filter:${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}${n !== undefined ? ' ' + n : ''}</button>`).join('')}</div>`;
const nav = (a, lbl) => `<div class="mn"><button data-a="${a}:-1" aria-label="‹">‹</button><b>${lbl}</b><button data-a="${a}:1" aria-label="›">›</button></div>`;
const monthNav = () => nav('mon', niceMonth(MON)), dayNav = () => nav('day', (DAY === dayKey() ? T('Today') + ' · ' : '') + niceDay(DAY));
const tot = (l, v, c = '', big) => `<div class="tot ${big ? 'gt' : ''}"><span>${T(l)}</span><b class="${c}">${v}</b></div>`;
const seeAll = (n, k) => n > k ? `<p class="hint">${T('Showing the latest')} ${k} / ${n}</p>` : '';
const btn = (a, l, c = '') => `<button class="btn ${c}" data-a="${a}">${l}</button>`;
const TONE = { ok: 'ok', soon: 'soon', due: 'due', bal: 'soon', frozen: 'frz', left: 'gone', new: 'due' };
const dayN = n => n + ' ' + (LG() === 'en' ? (n === 1 ? 'day' : 'days') : T('days'));
function stTxt(m, s = st(m)) {
  switch (s.k) {
    case 'due': return s.n ? LX(`Fee is ${dayN(s.n)} late`, `Fee ${s.n} din late hai`) : T('Fee is due today');
    case 'soon': return s.n === 1 ? T('Fee is due tomorrow') : LX(`Fee is due in ${s.n} days`, `Fee ${s.n} din baad deni hai`);
    case 'bal': return T('Some fee is left'); case 'frozen': return T('Membership is stopped'); case 'left': return T('Left the gym'); case 'new': return T('Fee not taken yet'); default: return T('Fee is paid');
  }
}
const tag = m => `<span class="tag c-${TONE[st(m).k]}">${stTxt(m)}</span>`;
const ph = s => s && LG() === 'ur' ? '\u2066' + s + '\u2069' : s || ''; // Urdu (dayein se bayein) mein number ulta na ho
const memN = n => LX(n + (n === 1 ? ' member' : ' members'), n + ' member');
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const hue = s => [...String(s)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 6;
const pic = (m, big) => m.photo && on('photo') ? `<img class="av ${big ? 'big' : ''}" src="${esc(m.photo)}" alt="">` : `<span class="av notr h${hue(m.id)} ${big ? 'big' : ''}">${LG() === 'ur' ? '👤' : esc(initials(m.name))}</span>`;
const mRow = (m, right, extra) => `<div class="mr click" data-a="member:${m.id}"><i class="bar2 c-${TONE[st(m).k]}"></i>${pic(m)}<div class="mi"><b>${esc(m.name)}</b><small>#${m.no}${m.phone ? ' · ' + esc(ph(m.phone)) : ''}</small>${extra ? `<small>${extra}</small>` : tag(m)}</div><div class="mr2">${right || ''}</div></div>`;
const waBtn = m => `<button class="cb wa" data-a="remind:${m.id}" aria-label="WhatsApp">💬</button>`;
const nextAmt = m => { const s = st(m); return s.k === 'soon' ? Math.max(0, s.bal + feeOf(m)) : s.amt; }; // jald due: aane wali fee samet
const feeRow = m => { const s = st(m); return mRow(m, `<b class="${s.k === 'soon' ? '' : 'rd'}">${money(nextAmt(m))}</b><div class="cbs">${waBtn(m)}<button class="cb yes" data-a="fee:${m.id}" aria-label="${T('Take fee')}">💵</button></div>`); };
const payRow = p => row(`data-a="pay:${p.id}"`, PAGE === 'member' ? niceDay(p.date) : esc(p.memberId ? M(p.memberId).name || '-' : T('Cash customer')), [T(num(p.amount) < 0 ? 'Returned' : p.saleId ? 'Gym Shop' : 'Fee') + ' · ' + T(p.method || 'Cash') + (PAGE === 'member' ? '' : ' · ' + niceDay(p.date)), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const itemsTxt = o => (o.items || []).map(i => (P(i.prodId).name || '-') + (i.qty > 1 ? ' × ' + fmtQ(i.qty) : '')).join(', ');
const saleRow = o => row(`data-a="sale:${o.id}"`, esc(itemsTxt(o)), [esc(o.memberId ? M(o.memberId).name || '-' : T('Cash customer')) + ` · #${o.no} · ${niceDay(o.date)}`], `<b>${money(o.total)}</b>`, num(o.total) > num(ix().spaid[o.id]) && (!o.memberId || balOf(o.memberId) > 0) ? `<span class="tag c-soon">${T('Credit')}</span>` : '');
const pkgName = p => p.std ? T(p.name) : p.name || '-';
const termTxt = t => t.old ? T('Fee paid before this app') : pkgName(PK(t.packageId).name ? PK(t.packageId) : { name: t.name });
const time12 = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + ':' + pad(m) + ' ' + T(h < 12 ? 'am' : 'pm'); };
const nowT = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;

/* Counter ka bara card: rang dekhte hi pata chale fee ka haal */
function bigCard(m) {
  const s = st(m), v = isIn(m.id), c = TONE[s.k], gone = s.k === 'left';
  return `<div class="big3 c-${c}"><div class="bh">${pic(m, 1)}<div><b>${esc(m.name)}</b><small>#${m.no}${m.phone ? ' · ' + esc(ph(m.phone)) : ''}</small><small>${esc([pkgName(PK(m.packageId)), slotTxt(m.slot)].filter(x => x && x !== '-').join(' · '))}</small></div></div>
  <div class="bs"><strong>${stTxt(m)}</strong>${s.next && !gone ? `<span>${T(s.k === 'due' ? 'Due date' : 'Next fee')}: ${niceDay(s.next)}</span>` : gone && m.leftOn ? `<span>${niceDay(m.leftOn)}</span>` : ''}${s.amt > 0 ? `<em>${money(s.amt)}</em>` : ''}</div>
  ${m.health ? `<p class="hl">⚠️ ${T('Health note')}: ${esc(m.health)}</p>` : ''}
  <div class="bb">${gone ? btn('back:' + m.id, '🔄 ' + T('Start again')) : (v ? `<span class="done">✓ ${T('Present')} ${time12(v.time)}</span>` : btn('in:' + m.id, '✓ ' + T('Mark present'))) + btn('fee:' + m.id, '💵 ' + T('Take fee'), 'lite')}${btn('member:' + m.id, T('Full record'), 'lite')}</div></div>`;
}

const PAGES = {
  home() {
    const t = dayKey(), all = list('member'), act = all.filter(live), due = act.filter(m => ['due', 'new'].includes(st(m).k)).sort((a, b) => st(b).n - st(a).n), soon = act.filter(m => st(m).k === 'soon').sort((a, b) => st(a).n - st(b).n), inn = list('visit').filter(v => v.date === t), aw = away();
    const got = sum(list('payment').filter(p => p.date === t), p => p.amount), low = shopOn() ? list('product').filter(p => p.active !== 'no' && num(p.low) && stockOf(p.id) <= num(p.low)) : [];
    if (!all.length) return `<div id="syncNote" class="sync" style="display:none"></div><div class="card"><h2>🏋️ ${T('Start here')}</h2>${list('package').length ? `<p>${T('Add your first member. The app will tell you when the fee is due.')}</p><button class="btn full" data-a="newMember">＋ ${T('New member')}</button>` : isOwner() ? `<p>${T('First write your fees. Then add members.')}</p><button class="btn full" data-a="starter">＋ ${T('Write fees')}</button>` : empty('Ask the owner to write the fees')}</div>`;
    return `<div id="syncNote" class="sync" style="display:none"></div>
    <div class="quick"><button data-go="counter"><i>✅</i>${T('Attendance')}</button><button data-a="feeAny"><i>💵</i>${T('Take fee')}</button><button data-a="newMember"><i>👤</i>${T('New member')}</button><button ${shopOn() ? 'data-go="shop"' : 'data-go="members"'}><i>${shopOn() ? '🥤' : '👥'}</i>${T(shopOn() ? 'Gym Shop' : 'Members')}</button></div>
    <div class="stats">${stat(1, 'Members now', act.length, 'members')}${stat(2, 'Came today', new Set(inn.map(v => v.memberId)).size, 'counter')}${stat(3, 'Fee due', due.length, 'fees')}${stat(4, 'Received today', money(got))}</div>
    <div class="card"><h2>🔴 ${T('Fee due')} (${due.length})<b class="rd">${money(sum(due, m => st(m).amt))}</b></h2>${due.slice(0, 6).map(feeRow).join('') || empty('No fee is due')}${due.length > 6 ? `<button class="btn ghost full" data-go="fees">${T('See all')}</button>` : ''}</div>
    ${soon.length ? `<div class="card"><h2>🟡 ${T('Fee is coming')} (${soon.length})</h2>${soon.slice(0, 5).map(feeRow).join('')}</div>` : ''}
    ${aw.length ? `<div class="card"><h2>😴 ${T('Not coming to the gym')} (${aw.length})</h2>${aw.slice(0, 5).map(m => mRow(m, `<button class="cb wa" data-a="miss:${m.id}" aria-label="WhatsApp">💬</button>`, LX(`Did not come for ${dayN(awayDays(m))}`, `${awayDays(m)} din se nahi ${m.sex === 'f' ? 'aayi' : 'aaya'}`))).join('')}${aw.length > 5 ? `<button class="btn ghost full" data-a="seeAway">${T('See all')}</button>` : ''}</div>` : ''}
    ${low.length ? `<div class="card"><h2>⚠️ ${T('Running low')}</h2>${low.map(p => row('data-go="stock"', esc(p.name), [], `<b class="rd">${fmtQ(stockOf(p.id))}</b>`)).join('')}</div>` : ''}`;
  },
  counter() {
    const t = dayKey(), f = QRY.trim() ? find(QRY).slice(0, 6) : LASTIN && db.member[LASTIN] ? [db.member[LASTIN]] : [], vs = list('visit').filter(v => v.date === DAY && db.member[v.memberId]).sort((a, b) => String(b.time).localeCompare(a.time));
    return `<div class="cbox"><label for="qry">${T('Write name, member number or mobile')}</label>${searchBox('Name / number / mobile')}</div>
    ${QRY.trim() && !f.length ? `<div class="card">${empty('No member found')}<button class="btn full" data-a="newMember">＋ ${T('New member')}</button></div>` : f.length === 1 ? bigCard(f[0]) : f.length ? `<div class="card">${f.map(m => mRow(m, isIn(m.id) ? `<span class="g">✓</span>` : live(m) ? `<button class="cb yes" data-a="in:${m.id}" aria-label="${T('Mark present')}">✓</button>` : '')).join('')}</div>` : ''}
    ${dayNav()}<div class="card"><h2>${T(DAY === t ? 'Came today' : 'Came on this day')} (${vs.length})</h2>${vs.map(v => { const m = M(v.memberId); return mRow(m, `<b>${time12(v.time)}</b>${isOwner() || v.date === t ? `<button class="lnk rd" data-a="unin:${v.id}">${T('Remove')}</button>` : ''}`); }).join('') || empty('No one came yet')}</div>`;
  },
  members() {
    const all = list('member'), F = { all: live, ok: m => ['ok', 'bal'].includes(st(m).k), soon: m => st(m).k === 'soon', due: m => ['due', 'new'].includes(st(m).k), away: m => A.has(m.id), frozen: m => st(m).k === 'frozen', left: m => !live(m) }, A = new Set(away().map(m => m.id)), n = k => all.filter(F[k]).length;
    const ms = (QRY.trim() ? find(QRY) : all.filter(F[FILTER] || live)).sort(byName), show = ms.slice(0, 150);
    return `${searchBox('Name / number / mobile')}${QRY.trim() ? '' : chips([['all', 'All', n('all')], ['ok', 'Fee paid', n('ok')], ['soon', 'Coming', n('soon')], ['due', 'Due', n('due')], ['away', 'Not coming', n('away')], ...(on('freeze') ? [['frozen', 'Stopped', n('frozen')]] : []), ['left', 'Left the gym', n('left')]])}
    <div class="card">${show.map(m => mRow(m, FILTER === 'away' && !QRY ? `<b>${dayN(awayDays(m))}</b>` : st(m).amt > 0 ? `<b class="rd">${money(st(m).amt)}</b>` : '')).join('') || empty()}${ms.length > 150 ? `<p class="hint">150 / ${ms.length}</p>` : ''}</div><button class="btn full" data-a="newMember">＋ ${T('New member')}</button>`;
  },
  member(id) {
    const m = db.member[id]; if (!m) return empty(); const s = st(m), ts = termsOf(id).slice().reverse(), ps = list('payment').filter(p => p.memberId === id).sort(byDate), vs = list('visit').filter(v => v.memberId === id), mon = dayKey().slice(0, 7), fz = list('freeze').filter(f => f.memberId === id).sort((a, b) => b.from.localeCompare(a.from)), ss = list('sale').filter(o => o.memberId === id).sort(byDate), gone = !live(m);
    return `${bigCard(m).replace(btn('member:' + m.id, T('Full record'), 'lite'), btn('mWa:' + m.id, '💬 WhatsApp', 'lite'))}
    <div class="card"><h2>${T('Details')}${btn('mEdit:' + id, '✎ ' + T('Edit'), 'sm ghost')}</h2>${kv([[m.sex === 'f' ? 'Father / husband name' : 'Father name', m.father], ['Mobile', ph(m.phone)], ['Gender', oneSex() ? '' : T(SEX[m.sex] || '')], ['Age', m.birth ? String(age(m.birth)) : ''], ['Gym time', slotTxt(m.slot)], ['Package', pkgName(PK(m.packageId))], ['Fee', money(feeOf(m))], ['Trainer', on('trainer') && m.trainerId ? W(m.trainerId).name : ''], ['Goal', T(m.goal || '')], ['Locker number', on('locker') ? m.locker : ''], ['CNIC', m.cnic], ['Address', m.address], ['Emergency contact', m.emName || m.emPhone ? [m.emName, ph(m.emPhone)].filter(Boolean).join(' · ') : ''], ['Joined on', niceDay(m.joined)], ['Note', m.note]])}
      <div class="btns">${btn('mStat:' + id, '📄 ' + T('Full account'), 'sm ghost')}${!gone && ts.length && on('freeze') ? btn('freeze:' + id, '⏸ ' + T('Stop for some days'), 'sm ghost') : ''}${gone ? '' : btn('leave:' + id, T('Left the gym'), 'sm red')}</div></div>
    ${(m.hist || []).length ? `<div class="card"><h2>🔄 ${T('Left and came back')}</h2>${m.hist.map(h => row('', niceDay(h.left) + ' → ' + (h.back ? niceDay(h.back) : '...'), [esc(h.reason || '')], '')).join('')}</div>` : ''}
    <div class="card"><h2>🗓️ ${T('Attendance')}<b>${LX(`${vs.filter(v => monthOf(v.date) === mon).length} days this month`, `Is mahine ${vs.filter(v => monthOf(v.date) === mon).length} din`)}</b></h2>${calen(id, vs)}</div>
    <div class="card"><h2>💵 ${T('Fee record')}${s.bal ? `<b class="${s.bal > 0 ? 'rd' : 'g'}">${T(s.bal > 0 ? 'Balance' : 'Advance')} ${money(Math.abs(s.bal))}</b>` : ''}</h2>${ts.map(t => row(`data-a="term:${t.id}"`, esc(termTxt(t)), [(t.old ? '' : niceDay(t.from) + ' - ') + niceDay(tillOf(t)), num(t.adm) ? T('Admission fee') + ' ' + money(t.adm) : '', frzDays(t) ? '⏸ ' + dayN(frzDays(t)) : ''], t.old ? '' : `<b>${money(t.total)}</b>`)).join('') || empty('Fee not taken yet')}${s.bal > 0 ? btn('payBal:' + id, T('Take the balance'), 'sm') : ''}</div>
    ${ps.length ? `<div class="card"><h2>${T('Payments')}</h2>${ps.slice(0, 30).map(payRow).join('')}${seeAll(ps.length, 30)}</div>` : ''}
    ${fz.length ? `<div class="card"><h2>⏸ ${T('Stopped days')}</h2>${fz.map(f => row(`data-a="fzEdit:${f.id}"`, niceDay(f.from) + ' - ' + niceDay(f.to), [esc(f.note || '')], dayN(diff(f.from, f.to) + 1))).join('')}</div>` : ''}
    ${measOn() ? measCard(id) : ''}
    ${ss.length ? `<div class="card"><h2>🥤 ${T('Gym Shop')}</h2>${ss.slice(0, 15).map(saleRow).join('')}</div>` : ''}`;
  },
  fees() {
    const act = list('member').filter(live), L = { due: act.filter(m => ['due', 'new'].includes(st(m).k)).sort((a, b) => st(b).n - st(a).n), soon: act.filter(m => st(m).k === 'soon').sort((a, b) => st(a).n - st(b).n), bal: list('member').filter(m => balOf(m.id) > 0).sort((a, b) => balOf(b.id) - balOf(a.id)), got: list('payment').filter(p => monthOf(p.date) === MON).sort(byDate) }, a = L[FILTER] || L.due;
    return `${chips([['due', 'Fee due', L.due.length], ['soon', 'Fee is coming', L.soon.length], ['bal', 'Balance', L.bal.length], ['got', 'Received']])}${FILTER === 'got' ? monthNav() : ''}
    <div class="card"><h2>${T({ due: 'Fee due', soon: 'Fee is coming', bal: 'Balance', got: 'Received' }[FILTER])}<b class="${FILTER === 'got' ? 'g' : 'rd'}">${money(sum(a, x => FILTER === 'got' ? x.amount : FILTER === 'bal' ? balOf(x.id) : nextAmt(x)))}</b></h2>
    ${FILTER === 'got' ? a.slice(0, 200).map(payRow).join('') || empty() : a.map(m => FILTER === 'bal' ? mRow(m, `<b class="rd">${money(balOf(m.id))}</b><div class="cbs">${waBtn(m)}<button class="cb yes" data-a="payBal:${m.id}" aria-label="${T('Take the balance')}">💵</button></div>`) : feeRow(m)).join('') || empty('No fee is due')}</div>
    ${FILTER === 'due' || FILTER === 'soon' ? `<p class="hint">${T('Press 💬 to send a reminder on WhatsApp. Press 💵 to take the fee.')}</p>` : ''}`;
  },
  packages() {
    const ps = list('package').sort((a, b) => (a.active === 'no') - (b.active === 'no') || num(a.sort) - num(b.sort) || num(a.price) - num(b.price));
    return `<div class="card"><h2>🎟️ ${T('Packages')}</h2>${ps.map(p => row(`data-a="pkg:${p.id}"`, esc(pkgName(p)), [T(DUR[p.dur]) + (num(p.pt) ? ' · ' + T('Trainer fee') + ' ' + money(p.pt) : ''), memN(list('member').filter(m => live(m) && m.packageId === p.id).length)], `<b>${money(num(p.price) + num(p.pt))}</b>`, p.active === 'no' ? `<span class="tag c-gone">${T('Closed')}</span>` : '')).join('') || empty()}</div>
    ${ps.length ? btn('pkg:', '＋ ' + T('New package'), 'full') : btn('starter', '＋ ' + T('Write fees'), 'full')}<p class="hint">${T('A new rate is used from the next fee. Old fees do not change.')}</p>`;
  },
  shop() {
    const ps = list('product').filter(p => p.active !== 'no').sort(byName), it = Object.entries(SL.items || {}).filter(x => x[1] > 0), sub = sum(it, ([p, q]) => q * num(P(p).rate)), ss = list('sale').sort(byDate);
    if (!ps.length) return `<div class="card">${empty('Add water, protein and other things that you sell')}${isOwner() ? btn('prod:', '＋ ' + T('Add item'), 'full') : ''}</div>`;
    return `<div class="pg">${ps.map(p => `<button data-a="plus:${p.id}" class="${(SL.items || {})[p.id] ? 'on' : ''}"><b>${esc(p.name)}</b><small>${money(p.rate)}</small><small>${T('Left')}: ${fmtQ(stockOf(p.id))}</small></button>`).join('')}</div>
    ${it.length ? `<div class="card"><h2>🛒 ${T('New Sale')}</h2>${it.map(([p, q]) => `<div class="row"><div class="l"><b>${esc(P(p).name)}</b><small>${money(P(p).rate)}</small></div><div class="qt"><button class="cb" data-a="minus:${p}" aria-label="-">−</button><b>${q}</b><button class="cb" data-a="plus:${p}" aria-label="+">＋</button></div></div>`).join('')}${tot('Total', money(sub), '', 1)}<div class="btns">${btn('sellNow', '✓ ' + T('Save sale'), 'full')}</div></div>` : `<p class="hint">${T('Press what the member is buying')}</p>`}
    <div class="card"><h2>🧾 ${T('Sales')}<button class="btn sm ghost" data-go="stock">${T('Stock')}</button></h2>${ss.slice(0, 40).map(saleRow).join('') || empty()}${seeAll(ss.length, 40)}</div>`;
  },
  stock() {
    const ps = list('product').sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b)), si = list('stockin').sort(byDate);
    return `<div class="card"><h2>📦 ${T('Stock')}</h2>${ps.map(p => row(isOwner() ? `data-a="prod:${p.id}"` : '', esc(p.name), [T('Sale rate') + ' ' + money(p.rate), p.active === 'no' ? T('Closed') : ''], `<b class="${num(p.low) && stockOf(p.id) <= num(p.low) ? 'rd' : 'g'}">${fmtQ(stockOf(p.id))}</b>`)).join('') || empty()}</div>
    ${isOwner() ? `<div class="btns">${btn('stockin:', '📥 ' + T('Goods came'))}${btn('prod:', '＋ ' + T('Add item'), 'ghost')}</div>` : ''}
    ${si.length ? `<div class="card tm"><h2>${T('Goods came')}</h2>${si.slice(0, 30).map(o => row(isOwner() ? `data-a="stockin:${o.id}"` : '', esc(P(o.prodId).name || '-'), [niceDay(o.date), esc(o.from || '')], `<b>${fmtQ(o.qty)}</b>`, isOwner() ? `<small>${money(K('in_' + o.id).amount)}</small>` : '')).join('')}</div>` : ''}`;
  },
  staff() {
    const ws = list('staff').sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b)), left = sum(ws, w => Math.max(0, wages(w.id, MON).left));
    return `${monthNav()}<div class="card"><h2>🏋️ ${T('Trainers & Staff')}<b class="rd">${T('To pay')} ${money(left)}</b></h2>${ws.map(w => { const g = wages(w.id, MON); return row(`data-a="worker:${w.id}"`, esc(w.name), [T(ROLES[w.role]) + (w.role === 'trainer' ? ' · ' + memN(list('member').filter(m => live(m) && m.trainerId === w.id).length) : ''), w.active === 'no' ? T('Left the job') : ''], `<b>${money(g.total)}</b>`, `<small class="${g.left > 0 ? 'rd' : 'g'}">${g.left > 0 ? T('To pay') + ' ' + money(g.left) : T('Paid')}</small>`); }).join('') || empty()}</div>${btn('wEdit:', '＋ ' + T(on('trainer') ? 'Add trainer or staff' : 'Add staff'), 'full')}`;
  },
  worker(id) {
    const w = db.staff[id]; if (!w) return empty(); const g = wages(id, MON), k = K('s_' + id), pt = ptTerms(id, MON), ps = list('spay').filter(p => p.staffId === id).sort(byDate), ms = list('member').filter(m => live(m) && m.trainerId === id).sort(byName);
    return `<div class="card"><h2>${esc(w.name)}${btn('wEdit:' + id, '✎ ' + T('Edit'), 'sm ghost')}</h2>${kv([['Work', T(ROLES[w.role])], ['Mobile', ph(w.phone)], ['Salary', num(k.salary) ? money(k.salary) : ''], ['Share of trainer fee', num(k.pct) ? k.pct + '%' : ''], ['Joined on', w.joined ? niceDay(w.joined) : '']])}</div>
    ${monthNav()}<div class="card"><h2>💰 ${T('Pay of this month')}</h2>${tot('Salary', money(g.sal))}${num(k.pct) ? tot('Share of trainer fee', money(g.c)) : ''}${tot('Paid', money(g.paid), 'g')}${tot(g.left < 0 ? 'Advance' : 'To pay', money(Math.abs(g.left)), g.left > 0 ? 'rd' : 'g', 1)}<div class="btns">${btn('spay:' + id, '💵 ' + T('Give salary / advance'), 'full')}</div></div>
    ${pt.length ? `<div class="card"><h2>${T('Trainer fee of this month')}</h2>${pt.map(t => row(`data-a="member:${t.memberId}"`, esc(M(t.memberId).name || '-'), [niceDay(t.date)], money(t.pt))).join('')}</div>` : ''}
    ${ms.length ? `<div class="card"><h2>👥 ${T('Members')} (${ms.length})</h2>${ms.map(m => mRow(m)).join('')}</div>` : ''}
    ${ps.length ? `<div class="card"><h2>${T('Payments')}</h2>${ps.slice(0, 30).map(p => row(`data-a="spayE:${p.id}"`, niceDay(p.date), [niceMonth(p.month) + ' · ' + T(p.method || 'Cash'), esc(p.note || '')], `<b>${money(p.amount)}</b>`)).join('')}</div>` : ''}`;
  },
  expenses() {
    const es = list('expense').filter(e => monthOf(e.date) === MON).sort(byDate);
    return `${monthNav()}<div class="card"><h2>${T('Total')}: ${money(sum(es, e => e.amount))}${btn('exp:', '＋ ' + T('Add expense'), 'sm')}</h2>${es.map(e => row(`data-a="exp:${e.id}"`, esc(T(e.type)), [niceDay(e.date), esc(e.note || '')], `<b>${money(e.amount)}</b>`)).join('') || empty()}</div>`;
  },
  reports() {
    const dy = RMODE === 'day', inR = d => d && (dy ? d === DAY : monthOf(d) === MON), L = k => list(k).filter(o => inR(o.date)), ps = L('payment'), fee = sum(ps.filter(p => !p.saleId), p => p.amount), shp = sum(ps.filter(p => p.saleId), p => p.amount), avg = {}, cost = sum(L('sale'), o => sum(o.items, i => num(i.qty) * (avg[i.prodId] ??= avgCost(i.prodId)))), ex = L('expense'), exT = sum(ex, e => e.amount), sal = sum(L('spay'), p => p.amount), net = fee + shp - cost - exT - sal, neg = v => v ? '-' + money(v) : money(0);
    const byM = {}, byE = {}, byP = {}, hrs = {}; ps.forEach(p => byM[p.method || 'Cash'] = (byM[p.method || 'Cash'] || 0) + num(p.amount)); ex.forEach(e => byE[e.type] = (byE[e.type] || 0) + num(e.amount));
    const ts = L('term').filter(t => !t.old); ts.forEach(t => { const k = byP[termTxt(t)] = byP[termTxt(t)] || { n: 0, a: 0 }; k.n++; k.a += num(t.total); });
    const vs = L('visit'); vs.forEach(v => { const h = +String(v.time || '0').slice(0, 2); hrs[h] = (hrs[h] || 0) + 1; }); const top = Math.max(1, ...Object.values(hrs)), h12 = h => (h % 12 || 12) + ' ' + T(h < 12 ? 'am' : 'pm');
    const ms = list('member'), nw = ms.filter(m => inR(m.joined)).length, gone = ms.filter(m => (!live(m) && inR(m.leftOn)) || (m.hist || []).some(h => inR(h.left) && h.left !== m.leftOn)).length, bk = ms.filter(m => (m.hist || []).some(h => inR(h.back))).length;
    return `<div class="seg big2"><button class="P ${dy ? 'on' : ''}" data-a="rm:day">${T('One day')}</button><button class="P ${dy ? '' : 'on'}" data-a="rm:month">${T('Full month')}</button></div>${dy ? dayNav() : monthNav()}
    <div class="card"><h2>📈 ${T('Profit')}</h2>${tot('Fee received', money(fee), 'g')}${shopOn() || shp ? tot('Gym Shop money received', money(shp), 'g') + tot('Cost of things sold', neg(cost)) : ''}${tot('Expenses', neg(exT))}${tot('Salaries paid', neg(sal))}${tot(net < 0 ? 'Net loss' : 'Net profit', money(Math.abs(net)), net < 0 ? 'rd' : 'g', 1)}</div>
    <div class="card"><h2>👥 ${T('Members')}</h2>${tot('New members', nw)}${tot('Came back', bk)}${tot('Left the gym', gone)}${tot('Members now', ms.filter(live).length)}</div>
    ${ts.length ? `<div class="card"><h2>🎟️ ${T('Fees by package')}</h2>${Object.entries(byP).sort((a, b) => b[1].a - a[1].a).map(([k, v]) => row('', esc(k), [], `<b>${money(v.a)}</b>`, `<small>${v.n}</small>`)).join('')}</div>` : ''}
    ${ps.length ? `<div class="card"><h2>💵 ${T('How money came')}</h2>${Object.entries(byM).map(([k, v]) => tot(k, money(v))).join('')}</div>` : ''}
    ${ex.length ? `<div class="card"><h2>💸 ${T('Expenses')}</h2>${Object.entries(byE).sort((a, b) => b[1] - a[1]).map(([k, v]) => tot(k, money(v))).join('')}</div>` : ''}
    ${vs.length ? `<div class="card"><h2>⏰ ${T('Busy time of the gym')}</h2>${Object.keys(hrs).map(Number).sort((a, b) => a - b).map(h => `<div class="hr"><span>${h12(h)}</span><div class="bar"><i style="width:${Math.round(hrs[h] / top * 100)}%"></i></div><b>${hrs[h]}</b></div>`).join('')}</div>` : ''}`;
  },
  settings() {
    const s = db.setting, yn = [['yes', T('ON')], ['no', T('OFF')]], f = x => fieldHtml(x, s);
    return `<div class="card"><form id="setFrm" novalidate>${f({ k: 'name', l: 'Gym name' })}<div class="two">${f({ k: 'phone', l: 'Mobile', type: 'tel' })}${f({ k: 'admission', l: 'Admission fee', type: 'number' })}</div>${f({ k: 'address', l: 'Address' })}
      <div class="two">${f({ k: 'remind', l: 'Tell before how many days', type: 'number' })}${f({ k: 'absent', l: 'Not coming after how many days', type: 'number' })}</div>
      ${HIDE.on_ladiesgym ? '' : f({ k: 'gymFor', l: 'This gym is for', type: 'select', opts: [['all', T('Men and women')], ['m', T('Only men')], ['f', T('Only ladies')]] })}
      ${f({ k: 'block', l: 'When fee is due, attendance', type: 'select', opts: [['no', T('Mark it and show a warning')], ['yes', T('Do not mark until fee is taken')]] })}
      <p class="hint">${T('Gym time (write like 6 am to 11 am)')}</p><div class="${ladiesOn() ? 'three' : 'two'}">${f({ k: 'tMorning', l: 'Morning' })}${f({ k: 'tEvening', l: 'Evening' })}${ladiesOn() ? f({ k: 'tLadies', l: 'Ladies time' }) : ''}</div>
      ${!on('shop') ? '' : f({ k: 'shop', l: 'Selling water, protein and other things', type: 'select', opts: yn })}${!on('measure') ? '' : f({ k: 'measure', l: 'Weight and body size record', type: 'select', opts: yn })}
      <div class="two">${f({ k: 'paper', l: 'Receipt paper size', type: 'select', opts: [['A4', 'A4'], ['80', '80 mm']] })}</div>${f({ k: 'billNote', l: 'Note on receipt', type: 'textarea' })}
      <button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  }
};
const age = b => { const t = dayKey(), n = +t.slice(0, 4) - +b.slice(0, 4); return n - (t.slice(5) < b.slice(5) ? 1 : 0); };
/* Is mahine ka chhota calendar: jis din aaya wo rangeen */
function calen(id, vs) {
  const t = dayKey(), m = t.slice(0, 7), [y, q] = m.split('-').map(Number), s = new Set(vs.map(v => v.date)); let h = '';
  for (let i = 1; i <= dim(y, q); i++) { const d = m + '-' + pad(i); h += `<span class="${s.has(d) ? 'on' : d > t ? 'fu' : ''} ${d === t ? 'td' : ''}">${i}</span>`; }
  const l = ix().seen[id]; return `<div class="cal notr">${h}</div><p class="hint">${T('Last came')}: ${l ? niceDay(l) : '-'}</p>`;
}
const MEAS = [['weight', 'Weight', 'kg'], ['chest', 'Chest', 'inch'], ['waist', 'Waist', 'inch'], ['arms', 'Arms', 'inch'], ['thigh', 'Thigh', 'inch']];
function measCard(id) {
  const a = list('measure').filter(x => x.memberId === id).sort((x, y) => x.date.localeCompare(y.date) || num(x.at) - num(y.at)), f = a[0], l = a[a.length - 1], ch = k => { const g = a.filter(x => num(x[k])); if (g.length < 2) return ''; const d = r2(num(g[g.length - 1][k]) - num(g[0][k])); return d ? (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) : '='; };
  return `<div class="card"><h2>📏 ${T('Weight and body size')}${btn('meas:' + id, '＋ ' + T('Write'), 'sm ghost')}</h2>${a.length ? `<div class="ms">${MEAS.filter(([k]) => a.some(x => num(x[k]))).map(([k, n, u]) => { const g = a.filter(x => num(x[k])); return `<div><small>${T(n)}</small><b>${fmtQ(g[g.length - 1][k])}</b><small>${T(u)}</small><em>${ch(k)}</em></div>`; }).join('')}</div><p class="hint">${T('Change from first day')}: ${niceDay(f.date)} - ${niceDay(l.date)}</p>${a.slice().reverse().slice(0, 12).map(x => row(`data-a="measE:${x.id}"`, niceDay(x.date), [MEAS.filter(([k]) => num(x[k])).map(([k, n]) => T(n) + ' ' + fmtQ(x[k])).join(' · '), esc(x.note || '')], '')).join('')}` : empty('Write the weight every month to see the change')}</div>`;
}
/* ---------- Forms ---------- */
const noDel = () => { toast('This has records, so it cannot be deleted.'); return false; };
const pkgOpts = cur => list('package').filter(p => p.active !== 'no' || p.id === cur).sort((a, b) => num(a.sort) - num(b.sort) || num(a.price) - num(b.price)).map(p => [p.id, pkgName(p) + ' · ' + money(num(p.price) + num(p.pt))]);
const trainers = () => list('staff').filter(w => w.role === 'trainer' && w.active !== 'no').sort(byName).map(w => [w.id, w.name]);
const memOpts = f => list('member').filter(f || live).sort(byName).map(m => [m.id, m.name + ' · #' + m.no]);
/* Pehli dafa: aam packages ke rate ek hi form mein */
const STARTER = [['Monthly', 'm1'], ['3 months fee', 'm3'], ['6 months fee', 'm6'], ['Yearly', 'm12'], ['With trainer (monthly)', 'm1'], ['One day guest', 'd1']];
function starterForm() {
  const a = STARTER.filter(([n]) => on('trainer') || !/trainer/.test(n));
  openForm(T('Write fees'), [{ html: `<p class="hint">${T('Write only the fees that you have. Leave the others empty.')}</p>` }, { k: 'adm', l: 'Admission fee', type: 'number' }, ...a.flatMap(([n], i) => /trainer/.test(n) ? [{ row: [{ k: 'p' + i, l: n, type: 'number' }, { k: 't' + i, l: 'Trainer fee in it', type: 'number' }] }] : [{ k: 'p' + i, l: n, type: 'number' }])], {}, v => {
    if (!a.some((x, i) => v['p' + i] > 0)) { toast('Write at least one fee'); return false; }
    if (a.some((x, i) => num(v['t' + i]) > num(v['p' + i]))) { toast('Trainer fee is more than the total fee'); return false; }
    a.forEach(([name, dur], i) => { if (v['p' + i] > 0) put('package', { id: 'std' + STARTER.findIndex(x => x[0] === name), std: 1, name, dur, price: v['p' + i] - num(v['t' + i]), pt: num(v['t' + i]), active: 'yes', sort: i }); });
    if (v.adm !== '') { db.setting.admission = v.adm; putSetting(); }
  });
}
function packageForm(id) {
  const p = db.package[id], has = p && (list('term').some(t => t.packageId === id) || list('member').some(m => m.packageId === id));
  openForm(T(p ? 'Edit' : 'New package'), [{ k: 'name', l: 'Name', req: true, ph: LX('Monthly + cardio', 'Mahana + cardio') }, { row: [{ k: 'dur', l: 'For how long', type: 'select', opts: mOpts(DUR), def: 'm1' }, { k: 'price', l: 'Gym fee', type: 'number', req: true }] }, { row: [...(on('trainer') ? [{ k: 'pt', l: 'Trainer fee', type: 'number' }] : []), { k: 'active', l: 'Use now', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }] }],
    p ? Object.assign({}, p, { name: pkgName(p) }) : {}, v => { const o = Object.assign({ sort: 50 }, p || {}, v); if (p && p.std && v.name === pkgName(p)) o.name = p.name; else delete o.std; put('package', o); }, p ? () => has ? noDel() : del('package', id) : null);
}
/* Chhoti tasveer (240px) entry ke andar hi rehti hai */
function shrink(file) {
  return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { const z = Math.min(i.width, i.height), c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(i, (i.width - z) / 2, (i.height - z) / 2, z, z, 0, 0, 240, 240); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.72)); }; i.onerror = no; i.src = u; });
}
function memberForm(id) {
  const m = db.member[id]; let photo = m ? m.photo || '' : ''; const tr = trainers();
  if (!list('package').length) { if (isOwner()) { toast('First write your fees'); return starterForm(); } return toast('Ask the owner to write the fees'); }
  openForm(T(m ? 'Edit' : 'New member'), [
    ...(on('photo') ? [{ html: `<div class="phb"><span id="phV">${photo ? `<img class="av big" src="${esc(photo)}" alt="">` : '<span class="av big h0">👤</span>'}</span><label class="btn sm ghost">📷 ${T('Photo')}<input type="file" id="phF" accept="image/*" hidden></label></div>` }] : []),
    { k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Mobile', type: 'tel' }, ...(oneSex() ? [] : [{ k: 'sex', l: 'Gender', type: 'select', opts: mOpts(SEX) }])] },
    { row: [{ k: 'packageId', l: 'Package', type: 'select', opts: pkgOpts(m && m.packageId), req: true }, { k: 'slot', l: 'Gym time', type: 'select', opts: slots().map(k => [k, slotTxt(k)]), blank: 'Any time' }] },
    { row: [{ k: 'joined', l: 'Joined on', type: 'date', req: true }, { k: 'no', l: 'Member number', type: 'number', req: true }] },
    { html: `<details ${m ? 'open' : ''}><summary>${T('More details')}</summary>` },
    { row: [{ k: 'father', l: oneSex() === 'm' ? 'Father name' : 'Father / husband name' }, { k: 'birth', l: 'Date of birth', type: 'date' }] }, { row: [{ k: 'cnic', l: 'CNIC' }, { k: 'goal', l: 'Goal', type: 'select', opts: tOpts(GOALS), blank: '-' }] }, { k: 'address', l: 'Address' },
    { row: [{ k: 'emName', l: 'Emergency contact name' }, { k: 'emPhone', l: 'Emergency mobile', type: 'tel' }] }, { k: 'health', l: 'Illness or injury (if any)' },
    { row: [...(on('trainer') && (tr.length || (m && m.trainerId)) ? [{ k: 'trainerId', l: 'Trainer', type: 'select', opts: m && m.trainerId && !tr.some(t => t[0] === m.trainerId) ? [...tr, [m.trainerId, W(m.trainerId).name || '-']] : tr, blank: '-' }] : []), ...(on('locker') ? [{ k: 'locker', l: 'Locker number' }] : [])] },
    { k: 'special', l: 'Special gym fee for this member (if any)', type: 'number' }, { k: 'note', l: 'Note' }, { html: '</details>' },
    ...(m ? [] : [{ html: `<details><summary>${T('Old member of the gym (from your register)')}</summary>` }, { row: [{ k: 'till', l: 'Fee is already paid till', type: 'date' }, { k: 'open', l: 'Old balance', type: 'number' }] }, { html: '</details>' }])],
    m || { no: nextNo('member', 100), joined: dayKey(), sex: oneSex() || 'm', packageId: (list('package').filter(p => p.active !== 'no').sort((a, b) => num(a.sort) - num(b.sort))[0] || {}).id }, v => {
      const ph = normPh(v.phone), all = list('member').filter(x => x.id !== id), same = all.find(x => ph && normPh(x.phone) === ph), lk = v.locker && all.find(x => live(x) && String(x.locker || '').trim().toLowerCase() === v.locker.toLowerCase());
      if (all.some(x => num(x.no) === v.no)) { toast('This member number is already used'); return false; }
      if (v.joined > dayKey()) { toast('Dates are not correct'); return false; }
      if (same && (!m || normPh(m.phone) !== ph) && !confirm(T('This mobile is already saved for') + ': ' + same.name + ' #' + same.no + (live(same) ? '' : ' (' + T('Left the gym') + ')') + '. ' + T('Save anyway?'))) return false;
      if (lk && !confirm(T('This locker is already given to') + ': ' + lk.name + '. ' + T('Save anyway?'))) return false;
      const till = v.till, o = Object.assign({ status: 'active' }, m || {}, v, { photo }); delete o.till; put('member', o); if (m) return;
      if (till) { put('term', { memberId: o.id, packageId: o.packageId, from: o.joined < till ? o.joined : till, to: till, day: +addDays(till, 1).slice(8), date: o.joined, total: 0, old: 1 }); setTimeout(() => go('member', o.id)); } else { go('member', o.id); setTimeout(() => feeForm(o.id)); }
    }, m && isOwner() ? () => { if (termsOf(id).length || list('payment').some(p => p.memberId === id) || list('sale').some(p => p.memberId === id)) return noDel(); list('visit').filter(v => v.memberId === id).forEach(v => del('visit', v.id)); list('measure').filter(v => v.memberId === id).forEach(v => del('measure', v.id)); del('member', id); go('members'); } : null);
  if ($('phF')) $('phF').onchange = async e => { try { photo = await shrink(e.target.files[0]); $('phV').innerHTML = `<img class="av big" src="${photo}" alt="">`; } catch (x) { toast('This picture did not open'); } };
}
/* Fee lena. Naya mahina pichli fee ke agle din se; bohat der baad aaye to malik/counter tareekh aaj ki kar de. */
function feeForm(id) {
  const m = db.member[id]; if (!m) return; const s = st(m), first = !termsOf(id).length, back = m.needAdm, t = dayKey(), last = ix().last[id];
  if (s.k === 'left') return backForm(id);
  // due ke baad kabhi nahi aaya aur 15 din guzar gaye: nayi muddat aaj se
  const cold = s.k === 'due' && s.n > 15 && !(ix().seen[id] >= s.next), from0 = first ? (m.joined > addDays(t, -31) ? m.joined : t) : back || cold ? t : s.next;
  const val = { packageId: m.packageId, from: from0, adm: first || back ? num(db.setting.admission) || '' : '', disc: '', method: 'Cash', date: t, trainerId: m.trainerId || '' }, tr = trainers();
  const G = k => { const e = $('f_' + k); return e ? e.value : ''; }; let touched = false;
  const calc = () => { const p = PK(G('packageId')), price = num(m.special) && p.id === m.packageId ? num(m.special) : num(p.price), pt = num(p.pt), adm = num(G('adm')), total = Math.max(0, price + pt + adm - num(G('disc'))), old = balOf(id), day = last && !last.old && G('from') === s.next ? last.day : last && last.old && G('from') === s.next ? last.day : +(G('from') || t).slice(8); return { p, price, pt, adm, total, old, day, from: G('from') || t, to: endOf(G('from') || t, p.dur || 'm1', day) }; };
  const draw = () => { const c = calc(); $('feeSum').innerHTML = `${tot('Gym fee', money(c.price))}${c.pt ? tot('Trainer fee', money(c.pt)) : ''}${c.adm ? tot('Admission fee', money(c.adm)) : ''}${num(G('disc')) ? tot('Discount', '-' + money(G('disc'))) : ''}${c.old ? tot(c.old > 0 ? 'Old balance' : 'Advance', money(c.old), c.old > 0 ? 'rd' : 'g') : ''}${tot('To take now', money(Math.max(0, c.total + c.old)), '', 1)}<p class="hint">${T('Next fee')}: <b>${niceDay(addDays(c.to, 1))}</b></p>`; if (!touched) $('f_paid').value = Math.max(0, c.total + c.old); };
  openForm(T('Take fee') + ' · ' + m.name, [{ k: 'packageId', l: 'Package', type: 'select', opts: pkgOpts(m.packageId), req: true }, { row: [{ k: 'from', l: 'Fee starts from', type: 'date', req: true }, { k: 'adm', l: 'Admission fee', type: 'number' }] }, ...(on('trainer') && tr.length ? [{ k: 'trainerId', l: 'Trainer', type: 'select', opts: tr, blank: '-' }] : []), { k: 'disc', l: 'Discount', type: 'number' }, { html: '<div class="fsum" id="feeSum"></div>' }, { row: [{ k: 'paid', l: 'Paid now', type: 'number' }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], val, v => {
    const c = calc(), gross = c.price + c.pt + c.adm; if (num(v.disc) > gross) { toast('Discount is more than the total'); return false; }
    if (last && v.from <= s.till && !confirm(T('Fee of these days is already taken. Save anyway?'))) return false;
    if (num(v.paid) > Math.max(0, c.total + c.old) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
    const o = put('term', { memberId: id, packageId: v.packageId, name: PK(v.packageId).name, from: c.from, to: c.to, day: c.day, price: c.price, pt: c.pt, trainerId: v.trainerId || '', adm: c.adm, disc: num(v.disc), total: c.total, date: v.date, note: v.note });
    if (num(v.paid)) put('payment', { memberId: id, termId: o.id, amount: num(v.paid), method: v.method, date: v.date, note: '' });
    const mm = Object.assign({}, db.member[id], { packageId: v.packageId }); if (mm.packageId !== m.packageId) mm.special = ''; if (v.trainerId !== undefined) mm.trainerId = v.trainerId; delete mm.needAdm; put('member', mm);
    setTimeout(() => showDoc(feeDoc(o)));
  });
  ['packageId', 'from', 'adm', 'disc'].forEach(k => { $('f_' + k).addEventListener('input', draw); $('f_' + k).addEventListener('change', draw); }); $('f_paid').addEventListener('input', () => touched = true); draw();
}
function payForm(mid, p) {
  const b = mid ? balOf(mid) : 0;
  openForm(T(p ? 'Edit' : 'Take the balance') + (mid ? ' · ' + M(mid).name : ''), [{ row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'dir', l: 'Payment type', type: 'select', opts: [['in', T('Received')], ['out', T('Returned')]] }] }, { k: 'note', l: 'Note' }], p ? Object.assign({}, p, { amount: Math.abs(p.amount), dir: num(p.amount) < 0 ? 'out' : 'in' }) : { amount: b > 0 ? b : '', method: 'Cash', date: dayKey(), dir: 'in' }, v => {
    const amt = v.dir === 'out' ? -v.amount : v.amount; if (mid && amt - (p ? num(p.amount) : 0) > Math.max(0, balOf(mid)) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
    put('payment', Object.assign({ memberId: mid || '' }, p || {}, { amount: amt, method: v.method, date: v.date, note: v.note }));
  }, p && isOwner() ? () => del('payment', p.id) : null);
}
/* Fee ki entry: raseed, aur malik badal / mita sakta hai */
function termSheet(id) {
  const t = TR(id), own = isOwner(); if (t.old && !own) return;
  if (!own) return showDoc(feeDoc(t));
  openForm(termTxt(t), [...(t.old ? [] : [{ html: `<button type="button" class="btn ghost full" id="tRec">📄 ${T('Receipt')}</button>` }]), { row: [{ k: 'from', l: 'From date', type: 'date', req: true }, { k: 'to', l: 'To date', type: 'date', req: true }] }, ...(t.old ? [] : [{ row: [{ k: 'price', l: 'Gym fee', type: 'number' }, ...(on('trainer') ? [{ k: 'pt', l: 'Trainer fee', type: 'number' }] : [])] }, { row: [{ k: 'adm', l: 'Admission fee', type: 'number' }, { k: 'disc', l: 'Discount', type: 'number' }] }]), { k: 'note', l: 'Note' }, ...(t.old ? [] : [{ html: `<p class="hint">${T('If you delete this fee, its payment will also be deleted.')}</p>` }])], t, v => {
    if (v.to < v.from) { toast('Dates are not correct'); return false; } const o = Object.assign({}, t, v, { day: +addDays(v.to, 1).slice(8) === +addDays(t.to, 1).slice(8) ? t.day : +addDays(v.to, 1).slice(8) });
    if (!t.old) { const g = num(o.price) + num(o.pt) + num(o.adm); if (num(o.disc) > g) { toast('Discount is more than the total'); return false; } o.total = g - num(o.disc); } put('term', o);
  }, () => { frzOf(t).forEach(f => del('freeze', f.id)); list('payment').filter(p => p.termId === id).forEach(p => del('payment', p.id)); del('term', id); });
  if ($('tRec')) $('tRec').onclick = () => { closeSheet(); showDoc(feeDoc(t)); };
}
/* Kuch din rokna (beemari, safar): utne din fee ki tareekh aage */
function freezeForm(mid, f) {
  const t = f ? TR(f.termId) : ix().last[mid], till = tillOf(t);
  openForm(T('Stop for some days') + ' · ' + M(mid).name, [{ html: `<p class="hint">${T('The fee date will move forward by these days.')}</p>` }, { row: [{ k: 'from', l: 'From date', type: 'date', req: true }, { k: 'to', l: 'To date', type: 'date', req: true }] }, { k: 'note', l: 'Reason' }], f || { from: dayKey(), to: addDays(dayKey(), 6) }, v => {
    if (v.to < v.from) { toast('Dates are not correct'); return false; } if (!f && (v.from > till || v.from < t.from)) { toast('Stop is possible only in the days whose fee is paid'); return false; }
    if (frzOf(t).some(x => (!f || x.id !== f.id) && v.from <= x.to && v.to >= x.from)) { toast('These days are already stopped'); return false; }
    put('freeze', Object.assign({ memberId: mid, termId: t.id }, f || {}, v));
  }, f && isOwner() ? () => del('freeze', f.id) : null);
}
function leaveForm2(id) {
  const m = M(id); openForm(T('Left the gym') + ' · ' + m.name, [{ k: 'leftOn', l: 'Date', type: 'date', req: true }, { k: 'reason', l: 'Reason' }, { html: `<p class="hint">${T('The full record will stay. If the member comes again, press Start again.')}</p>` }], { leftOn: dayKey() }, v => { if (v.leftOn < m.joined || v.leftOn > dayKey()) { toast('Dates are not correct'); return false; } put('member', Object.assign({}, m, { status: 'left', leftOn: v.leftOn, hist: [...(m.hist || []), { left: v.leftOn, reason: v.reason }] })); });
}
/* Wapas aaya: purana record wahi, admission fee dobara leni hai ya nahi poocho */
function backForm(id) {
  const m = M(id), b = balOf(id); openForm(T('Start again') + ' · ' + m.name, [{ html: `<p class="hint">${T('Old record is safe.')} ${m.leftOn ? T('Left the gym') + ': ' + niceDay(m.leftOn) + '. ' : ''}${b > 0 ? `<b class="rd">${T('Old balance')} ${money(b)}</b>` : ''}</p>` }, { k: 'adm', l: 'Admission fee again', type: 'select', opts: [['no', T('No')], ['yes', T('Yes')]] }, { k: 'locker', l: 'Locker number' }].filter(x => x.k !== 'locker' || on('locker')), { adm: 'no', locker: '' }, v => {
    const h = (m.hist || []).map(x => Object.assign({}, x)), o = Object.assign({}, m, { status: 'active', back: dayKey(), hist: h, needAdm: v.adm === 'yes' ? dayKey() : '', locker: v.locker || '' }); if (h.length) h[h.length - 1].back = dayKey(); delete o.leftOn; put('member', o); go('member', id); setTimeout(() => { feeForm(id); $('f_from').value = dayKey(); if (v.adm !== 'yes') $('f_adm').value = ''; $('f_from').dispatchEvent(new Event('input')); });
  });
}
function measForm(mid, x) { openForm(T('Weight and body size') + ' · ' + M(mid).name, [{ row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'weight', l: 'Weight', sfx: ' (' + T('kg') + ')', type: 'number' }] }, { row: MEAS.slice(1, 3).map(([k, n]) => ({ k, l: n, sfx: ' (' + T('inch') + ')', type: 'number' })) }, { row: MEAS.slice(3).map(([k, n]) => ({ k, l: n, sfx: ' (' + T('inch') + ')', type: 'number' })) }, { k: 'note', l: 'Note' }], x || { date: dayKey() }, v => { if (!MEAS.some(([k]) => num(v[k]))) { toast('Fill required fields'); return false; } put('measure', Object.assign({ memberId: mid }, x || {}, v)); }, x && isOwner() ? () => del('measure', x.id) : null); }
/* ---------- Gym ki dukan ---------- */
function productForm(id) {
  const p = db.product[id], used = p && (list('sale').some(o => o.items.some(i => i.prodId === id)) || list('stockin').some(o => o.prodId === id));
  openForm(T(p ? 'Edit' : 'Add item'), [{ k: 'name', l: 'Name', req: true, ph: LX('Water, protein...', 'Pani, protein...') }, { row: [{ k: 'rate', l: 'Sale rate', type: 'number', req: true }, { k: 'openRate', l: 'Buying rate', type: 'number' }] }, { row: [p ? { k: 'count', l: 'Left now', type: 'number' } : { k: 'openQty', l: 'Stock now', type: 'number' }, { k: 'low', l: 'Tell when less than', type: 'number' }] }, { k: 'active', l: 'Selling now', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }], p ? Object.assign({}, p, { openRate: K(id).openRate, count: stockOf(id) }) : {}, v => {
    const c = v.openRate, n = v.count; delete v.openRate; delete v.count; const o = put('product', Object.assign({ openQty: 0 }, p || {}, v)); put('cost', { id: o.id, openRate: c });
    if (p && n !== '' && r2(n - stockOf(id))) put('adjust', { prodId: id, qty: r2(n - stockOf(id)), date: dayKey() });
  }, p ? () => { if (used) return noDel(); list('adjust').filter(a => a.prodId === id).forEach(a => del('adjust', a.id)); del('cost', id); del('product', id); } : null);
}
function stockForm(id) {
  const o = db.stockin[id]; if (!list('product').length) return productForm('');
  openForm(T(o ? 'Edit' : 'Goods came'), [{ k: 'prodId', l: 'Item', type: 'select', opts: list('product').sort(byName).map(p => [p.id, p.name]), req: true }, { row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'amount', l: 'Total bill', type: 'number', req: true }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'from', l: 'From (shop name)' }] }], o ? Object.assign({}, o, { amount: K('in_' + id).amount }) : { date: dayKey() }, v => { const a = v.amount; delete v.amount; const x = put('stockin', Object.assign({}, o || {}, v)); put('cost', { id: 'in_' + x.id, amount: a }); }, o ? () => { del('cost', 'in_' + id); del('stockin', id); } : null);
}
function sellForm() {
  const it = Object.entries(SL.items || {}).filter(x => x[1] > 0).map(([p, q]) => ({ prodId: p, qty: q, rate: num(P(p).rate) })), sub = sum(it, i => i.qty * i.rate); if (!it.length) return;
  const over = it.find(i => i.qty > stockOf(i.prodId)); if (over && !confirm(P(over.prodId).name + ': ' + T('This is more than the stock. Save anyway?'))) return;
  openForm(T('Save sale') + ' · ' + money(sub), [{ k: 'memberId', l: 'Member (needed only for credit)', type: 'select', opts: memOpts(), blank: 'Cash customer' }, { row: [{ k: 'disc', l: 'Discount', type: 'number' }, { k: 'pay', l: 'Payment', type: 'select', opts: [...tOpts(METHODS), ['credit', T('Credit')]] }] }], {}, v => {
    if (num(v.disc) > sub) { toast('Discount is more than the total'); return false; } if (v.pay === 'credit' && !v.memberId) { toast('Select the member for credit'); return false; }
    const o = put('sale', { no: nextNo('sale', 1000), memberId: v.memberId, items: it, disc: num(v.disc), total: sub - num(v.disc), date: dayKey() }); if (v.pay !== 'credit' && o.total) put('payment', { memberId: v.memberId, saleId: o.id, amount: o.total, method: v.pay, date: o.date, note: '' }); SL = {};
  });
}
function saleSheet(id) {
  const o = S(id); openSheet(T('Sale') + ' #' + o.no, `${o.items.map(i => row('', esc(P(i.prodId).name || '-'), [fmtQ(i.qty) + ' × ' + money(i.rate)], `<b>${money(i.qty * i.rate)}</b>`)).join('')}${num(o.disc) ? tot('Discount', '-' + money(o.disc)) : ''}${tot('Total', money(o.total), '', 1)}<div class="btns"><button class="btn" id="slB">📄 ${T('Receipt')}</button>${isOwner() ? `<button class="btn red" id="slD">${T('Delete')}</button>` : ''}</div>`);
  $('slB').onclick = () => { closeSheet(); showDoc(saleDoc(o)); }; if ($('slD')) $('slD').onclick = () => { if (!confirm(T('Are you sure? This will be deleted.'))) return; list('payment').filter(p => p.saleId === id).forEach(p => del('payment', p.id)); del('sale', id); closeSheet(); toast('Deleted'); render(); };
}
/* ---------- Trainer / staff / kharche ---------- */
function staffForm(id) {
  const w = db.staff[id], k = K('s_' + id); openForm(T(w ? 'Edit' : on('trainer') ? 'Add trainer or staff' : 'Add staff'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'role', l: 'Work', type: 'select', opts: mOpts(roles()) }, { k: 'phone', l: 'Mobile', type: 'tel' }] }, { row: [{ k: 'salary', l: 'Monthly salary', type: 'number' }, ...(on('trainer') ? [{ k: 'pct', l: 'Share of trainer fee (%)', type: 'number' }] : [])] }, { row: [{ k: 'joined', l: 'Joined on', type: 'date' }, { k: 'active', l: 'Working now', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }] }], Object.assign({ joined: dayKey(), role: on('trainer') ? 'trainer' : 'counter' }, w || {}, { salary: k.salary, pct: k.pct }), v => {
    if (num(v.pct) > 100) { toast('Share cannot be more than 100'); return false; } const c = { salary: v.salary, pct: v.pct ?? k.pct }; delete v.salary; delete v.pct; const o = put('staff', Object.assign({}, w || {}, v)); put('cost', Object.assign({ id: 's_' + o.id }, c));
  }, w ? () => { if (list('spay').some(p => p.staffId === id) || list('term').some(t => t.trainerId === id) || list('member').some(t => t.trainerId === id)) return noDel(); del('cost', 's_' + id); del('staff', id); go('staff'); } : null);
}
function spayForm(sid, p) { const g = wages(sid, MON); openForm(T('Give salary / advance') + ' · ' + W(sid).name, [{ row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] }, { row: [{ k: 'month', l: 'Salary of month', type: 'month', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Note' }], p || { amount: g.left > 0 ? g.left : '', month: MON, date: dayKey(), method: 'Cash' }, v => { put('spay', Object.assign({ staffId: sid }, p || {}, v)); }, p ? () => del('spay', p.id) : null); }
function expenseForm(e) { openForm(T(e ? 'Edit' : 'Add expense'), [{ row: [{ k: 'type', l: 'Expense type', type: 'select', opts: tOpts(EXP) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], e || { date: dayKey() }, v => { put('expense', Object.assign({}, e || {}, v)); }, e ? () => del('expense', e.id) : null); }
/* Kis member se: naam ki list */
function pickMember(title, then) { openForm(T(title), [{ k: 'mid', l: 'Member', type: 'select', opts: list('member').filter(live).sort((a, b) => (['due', 'new'].includes(st(b).k)) - (['due', 'new'].includes(st(a).k)) || byName(a, b)).map(m => [m.id, m.name + ' · #' + m.no + (['due', 'new'].includes(st(m).k) ? ' · ' + stTxt(m) : '')]), blank: 'Select', req: true }], {}, v => { closeSheet(); then(v.mid); return false; }); $('frm').querySelector('[type=submit]').textContent = T('Next'); }

/* ---------- Raseed aur hisaab ka kaghaz: print (A4 / 80 mm), WhatsApp tasveer, WhatsApp paigham ---------- */
let DOC = null;
const shop = () => db.setting.name || T('Gym & Fitness Club');
function feeDoc(t) {
  const m = M(t.memberId), paid = sum(list('payment').filter(p => p.termId === t.id), p => p.amount), b = balOf(m.id), its = [[termTxt(t), niceDay(t.from) + ' - ' + niceDay(tillOf(t)), num(t.price)]]; if (num(t.pt)) its.push([T('Trainer fee'), t.trainerId ? W(t.trainerId).name || '' : '', num(t.pt)]); if (num(t.adm)) its.push([T('Admission fee'), '', num(t.adm)]);
  const sums = []; if (num(t.disc)) sums.push([T('Discount'), '-' + money(t.disc)]); sums.push([T('Total'), money(t.total), 1], [T('Received'), money(paid)]); if (b) sums.push([T(b < 0 ? 'Advance' : 'Balance'), money(Math.abs(b)), 1]); sums.push([T('Next fee date'), niceDay(addDays(tillOf(t), 1)), 1]);
  return { file: 'fee-' + m.no + '-' + t.date, title: T('FEE RECEIPT'), no: '#' + m.no, date: niceDay(t.date), c: m, head: ['#', T('Details'), T('Days'), T('Amount')], num: 3, rows: its.map((i, n) => [n + 1, `<b>${esc(i[0])}</b>`, esc(i[1]), money(i[2])]), lines: its.map(i => ({ t: i[0], s: i[1] ? [i[1]] : [], a: money(i[2]) })), sums, note: db.setting.billNote };
}
function saleDoc(o) { const paid = num(ix().spaid[o.id]), sums = []; if (num(o.disc)) sums.push([T('Discount'), '-' + money(o.disc)]); sums.push([T('Total'), money(o.total), 1], [T('Received'), money(paid)]); return { file: 'sale-' + o.no, title: T('BILL'), no: '#' + o.no, date: niceDay(o.date), c: o.memberId ? M(o.memberId) : { name: T('Cash customer') }, head: ['#', T('Item'), T('Quantity'), T('Rate'), T('Amount')], rows: o.items.map((i, n) => [n + 1, `<b>${esc(P(i.prodId).name || '-')}</b>`, fmtQ(i.qty), fmt(i.rate), money(i.qty * i.rate)]), lines: o.items.map(i => ({ t: P(i.prodId).name || '-', s: [fmtQ(i.qty) + ' × ' + fmt(i.rate)], a: money(i.qty * i.rate) })), sums, note: db.setting.billNote }; }
function memDoc(id) {
  const m = M(id), ev = [...termsOf(id).filter(t => !t.old).map(t => [t.date, 1, termTxt(t) + ' (' + niceDay(t.from) + ' - ' + niceDay(tillOf(t)) + ')' + (num(t.adm) ? ' + ' + T('Admission fee') : ''), num(t.total)]), ...list('sale').filter(o => o.memberId === id).map(o => [o.date, 1, itemsTxt(o), num(o.total)]), ...list('payment').filter(p => p.memberId === id).map(p => [p.date, 2, T(num(p.amount) < 0 ? 'Returned' : 'Received') + ' (' + T(p.method || 'Cash') + ')', -num(p.amount)])].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  let bal = num(m.open); const rows = [['', T('Old balance'), '', '', money(bal)]], lines = []; ev.forEach(([d, k, x, a]) => { bal += a; rows.push([niceDay(d), esc(x), k === 1 ? money(a) : '', k === 2 ? money(-a) : '', money(bal)]); lines.push({ t: niceDay(d) + ' · ' + x, s: [], a: money(a) }); });
  const s = st(m), sums = [[T('Old balance'), money(m.open)], [T('Total'), money(sum(ev.filter(e => e[1] === 1), e => e[3]))], [T('Received'), money(-sum(ev.filter(e => e[1] === 2), e => e[3]))], [T(bal < 0 ? 'Advance' : 'Balance'), money(Math.abs(bal)), 1]]; if (s.next && live(m)) sums.push([T('Next fee date'), niceDay(s.next)]);
  return { file: 'account-' + m.no, title: T('ACCOUNT'), no: '#' + m.no, date: niceDay(dayKey()), c: m, head: [T('Date'), T('Details'), T('Amount'), T('Received'), T('Balance')], num: 2, compact: 1, rows, lines, sums, note: '' };
}
const small = () => db.setting.paper === '80';
function showDoc(d) {
  const s = db.setting, nc = d.num || 2; DOC = d; $('billPage').className = 'billPage' + (small() ? ' p80' : '');
  $('billPage').innerHTML = small() ? `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(ph(s.phone))}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(ph(d.c.phone)) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`
    : `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(ph(s.phone))}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${d.who || T('Member')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(ph(d.c.phone))}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
    <table class="bt"><tr>${d.head.map((h, i) => `<th class="${i >= nc ? 'n' : ''}">${h}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= nc ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${esc(v)}</td></tr>`).join('')}</table></div>
    ${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${d.who || T('Member')}</div><div>${esc(shop())}</div></div>`;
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
    if (dr) { x.fillStyle = '#15171C'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#C6F135'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#d5d8de'; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', '#C6F135'); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += d.compact ? 34 : 44; F(d.compact ? 24 : 28, !d.compact); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += d.compact ? 14 : 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = '#f0f7d8'; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', '#15171C'); tx(v, W0 - Q - 16, y + 42, 'right', '#15171C'); y += 68; }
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
function wa(phone, msg) { QshWa(phone, msg + '\n\n' + shop() + (db.setting.phone ? '\n📞 ' + db.setting.phone : ''), LG()); }
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${d.who || T('Member')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '');
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billPic').onclick = () => sharePic(DOC);
$('billWa').onclick = () => wa(DOC.c.phone, docText(DOC));

/* ---------- Clicks ---------- */
const redo = t => { if (t) toast(t); const y = scrollY; render(); scrollTo(0, y); };
/* Fee ka paigham: due, jald, ya baqaya */
function remindMsg(m) {
  const s = st(m), a = [hello(m.name).trim()];
  if (s.k === 'due') a.push(LX(`Your gym fee was due on ${niceDay(s.next)}.`, `Aap ki gym ki fee ${niceDay(s.next)} ko deni thi.`)); else if (s.k === 'soon') a.push(LX(`Your gym fee is due on ${niceDay(s.next)}.`, `Aap ki gym ki fee ${niceDay(s.next)} ko deni hai.`)); else if (s.next && live(m)) a.push(T('Next fee') + ': ' + niceDay(s.next));
  const f = s.k === 'due' || s.k === 'soon' || s.k === 'new' ? feeOf(m) : 0; if (f) a.push(T('Fee') + ': ' + money(f)); if (s.bal > 0) a.push(T('Old balance') + ': ' + money(s.bal)); if (f && s.bal) a.push('*' + T('Total') + ': ' + money(Math.max(0, f + s.bal)) + '*'); a.push(T('Thank you')); return a.join('\n');
}
const ACT = {
  filter: k => { FILTER = k; render(); }, mon: n => { MON = addMonth(MON, +n); render(); }, day: n => { const d = addDays(DAY, +n); if (d <= dayKey()) { DAY = d; render(); } }, rm: k => { RMODE = k; render(); },
  member: id => go('member', id), worker: id => go('worker', id), newMember: () => memberForm(''), mEdit: memberForm, starter: starterForm, feeAny: () => list('member').some(live) ? pickMember('Take fee', feeForm) : memberForm(''), fee: feeForm, back: backForm, leave: leaveForm2,
  in: id => {
    const m = M(id), s = st(m); if (!live(m)) return backForm(id); if (isIn(id)) return redo('Already marked today');
    if (s.k === 'frozen') { if (!confirm(T('Membership is stopped') + '. ' + T('Mark present') + '?')) return; }
    else if (['due', 'new'].includes(s.k) && db.setting.block === 'yes') { toast('Fee is due. First take the fee.'); return feeForm(id); }
    put('visit', { id: dayKey() + '_' + id, memberId: id, date: dayKey(), time: nowT() }); QRY = ''; LASTIN = id; if (PAGE === 'counter') DAY = dayKey(); redo(['due', 'new'].includes(s.k) ? 'Present. But the fee is due!' : 'Marked present');
  },
  unin: id => { if (confirm(T('Remove this attendance?'))) { del('visit', id); redo(); } },
  remind: id => wa(M(id).phone, remindMsg(M(id))), miss: id => wa(M(id).phone, hello(M(id).name) + LX(`You did not come to the gym for ${dayN(awayDays(M(id)))}. We are waiting for you.`, `Aap ${awayDays(M(id))} din se gym nahi ${M(id).sex === 'f' ? 'aayin' : 'aaye'}. Hum aap ka intezar kar rahe hain.`)), mWa: id => wa(M(id).phone, remindMsg(M(id))),
  seeAway: () => go('members', 'away'), payBal: id => payForm(id), pay: id => { const p = db.payment[id]; payForm(p.memberId, p); }, term: termSheet, mStat: id => showDoc(memDoc(id)), freeze: id => freezeForm(id), fzEdit: id => freezeForm(db.freeze[id].memberId, db.freeze[id]), meas: id => measForm(id), measE: id => measForm(db.measure[id].memberId, db.measure[id]),
  pkg: packageForm, prod: productForm, stockin: stockForm, plus: id => { SL.items = SL.items || {}; SL.items[id] = num(SL.items[id]) + 1; redo(); }, minus: id => { SL.items[id] = Math.max(0, num(SL.items[id]) - 1); redo(); }, sellNow: sellForm, sale: saleSheet,
  wEdit: staffForm, spay: id => spayForm(id), spayE: id => spayForm(db.spay[id].staffId, db.spay[id]), exp: id => expenseForm(db.expense[id])
};
$('main').addEventListener('click', e => { const el = e.target.closest('[data-a],[data-go]'); if (!el || !$('main').contains(el)) return; if (el.dataset.go) return go(el.dataset.go); const s = el.dataset.a, i = s.indexOf(':'); ACT[i < 0 ? s : s.slice(0, i)](i < 0 ? '' : s.slice(i + 1)); });
$('main').addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'setFrm') return; const v = {}; Object.keys(defSetting()).forEach(k => { const el = $('f_' + k); if (el) v[k] = el.value.trim(); }); ['remind', 'absent', 'admission'].forEach(k => v[k] = v[k] === '' && k === 'admission' ? '' : Math.max(k === 'absent' ? 1 : 0, num(v[k]))); Object.assign(db.setting, v); putSetting(); toast('Saved'); render(); });
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => b.dataset.p === 'plus' ? plusMenu() : go(b.dataset.p));
/* ＋: sab nayi entries ek jagah */
function plusMenu() {
  const a = [['👤', 'New member', () => memberForm('')], ['💵', 'Take fee', () => ACT.feeAny()], ['✅', 'Attendance', () => go('counter')], ...(shopOn() ? [['🥤', 'New Sale', () => go('shop')]] : []), ...(measOn() ? [['📏', 'Weight and body size', () => pickMember('Weight and body size', measForm)]] : []), ...(isOwner() ? [['💸', 'Add expense', () => expenseForm(null)]] : [])];
  openSheet(T('New entry'), `<div class="pm">${a.map(([i, l], n) => `<button data-n="${n}"><i>${i}</i>${T(l)}</button>`).join('')}</div>`); $('shBody').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { closeSheet(); a[+b.dataset.n][2](); });
}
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
  if (PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: Power Zone Gym (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; db = blank(); const t = dayKey(), add = (k, o) => put(k, Object.assign({ by: 'demo' }, o)), rnd = (() => { let s = 11; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), D = n => addDays(t, -n), lo = ladiesOnly();
  db.setting = Object.assign(defSetting(), { name: lo ? 'Pink Fitness Ladies Gym' : 'Power Zone Gym', phone: '0300 0000000', address: 'Main Road, Faisalabad', admission: 1000, billNote: LX('Thank you!', 'Shukriya!'), tMorning: '6 - 11', tEvening: '5 - 11', tLadies: '2 - 5' });
  [['std0', 'Monthly', 'm1', 4000, 0], ['std1', '3 months fee', 'm3', 11000, 0], ['std2', '6 months fee', 'm6', 21000, 0], ['std3', 'Yearly', 'm12', 38000, 0], ['std4', 'With trainer (monthly)', 'm1', 4000, 5000], ['std5', 'One day guest', 'd1', 300, 0]].forEach(([id, name, dur, price, pt], i) => { if (on('trainer') || !pt) add('package', { id, std: 1, name, dur, price, pt, active: 'yes', sort: i }); });
  (lo ? [['w1', 'Sana Malik', 'trainer', 20000, 40], ['w2', 'Hina Shah', 'trainer', 18000, 40], ['w3', 'Rabia Noor', 'counter', 16000, 0], ['w4', 'Nasreen Bibi', 'cleaner', 9000, 0]] : [['w1', 'Kamran Butt', 'trainer', 20000, 40], ['w2', 'Asif Javed', 'trainer', 18000, 40], ['w3', 'Danish Ali', 'counter', 16000, 0], ['w4', 'Boota Masih', 'cleaner', 9000, 0]]).forEach(([id, name, role, salary, pct], i) => { if (role === 'trainer' && !on('trainer')) return; add('staff', { id, name, role, phone: '0320 000000' + i, joined: D(300), active: 'yes' }); add('cost', { id: 's_' + id, salary, pct }); [1, 2].forEach(n => { const mn = addMonth(monthOf(t), -n); add('spay', { staffId: id, amount: salary, method: 'Cash', month: mn, date: addMonth(mn, 1) + '-02' > t ? t : addMonth(mn, 1) + '-02', note: '' }); }); });
  const men = ['Ahmed Raza', 'Bilal Hussain', 'Usman Ghani', 'Hamza Tariq', 'Ali Haider', 'Zain Abbas', 'Shahzaib Khan', 'Fahad Iqbal', 'Hassan Mehmood', 'Umar Farooq', 'Saad Sheikh', 'Talha Nadeem', 'Junaid Akram', 'Waqas Ahmed', 'Faizan Malik', 'Arslan Yousaf', 'Adeel Aslam', 'Kashif Rana', 'Noman Saleem', 'Rizwan Ashraf', 'Haris Mirza', 'Awais Anwar', 'Shoaib Latif', 'Taimoor Baig', 'Moiz Qadir', 'Sohail Riaz', 'Imran Yaqoob', 'Salman Bashir', 'Zubair Khan', 'Waleed Arif', 'Rehan Siddiq', 'Atif Nawaz'], wom = ['Ayesha Khan', 'Fatima Noor', 'Maryam Ali', 'Hira Shahid', 'Iqra Aslam', 'Zainab Raza', 'Sadia Butt', 'Mehwish Tariq'];
  const wMore = ['Amna Saeed', 'Kiran Javed', 'Nimra Asif', 'Laiba Akram', 'Saba Rafiq', 'Anum Bashir', 'Rida Fatima', 'Hafsa Umar', 'Bushra Anwar', 'Sumaira Latif', 'Komal Riaz', 'Tayyaba Naz', 'Aqsa Mehmood', 'Noor ul Ain', 'Eman Zahid', 'Areeba Hassan'];
  const names = lo ? [...wom, ...wMore] : db.setting.gymFor === 'm' ? men : [...men, ...wom];
  // late: fee guzre itne din; minus = itne din baaqi
  const LATE = [-22, -14, 4, -2, -9, 12, -18, 0, -26, -3, -11, 21, -7, -16, -1, -24, 7, -12, -19, -5, -8, 2, -27, -13, -20, 35, -6, -15, -10, -23, -4, -17, -21, -2, 9, -12, -25, 1, -8, -14];
  names.forEach((name, n) => {
    const w = lo || n >= men.length, id = 'm' + pad(n), pk = n % 11 === 3 && on('trainer') ? 'std4' : n % 9 === 4 ? 'std1' : n % 17 === 8 ? 'std2' : 'std0', p = PK(pk), len = +p.dur.slice(1), late = LATE[n % LATE.length], gone = [11, 25].includes(n), months = [0, 6, 15, 22, 26, 34].includes(n) ? 1 : 2 + n * 7 % 9, k = Math.max(1, Math.floor(months / len)), due = [22, 26].includes(n) ? addM(t, 1) : D(late), day = +due.slice(8), tr = pk === 'std4' ? (n % 2 ? 'w1' : 'w2') : '', start = addM(due, -len * k, day);
    const m = { id, no: 101 + n, name, father: n % 3 ? '' : men[(n * 5 + 7) % men.length], phone: '0311 00000' + pad(n), sex: w ? 'f' : 'm', packageId: pk, slot: w && !lo ? (on('ladies') ? 'ladies' : 'morning') : n % 3 === 1 ? 'morning' : 'evening', joined: start, goal: GOALS[n % 4], health: n === 5 ? LX('Old knee injury', 'Ghutne ki purani chot') : n === 17 ? LX('Back pain', 'Kamar dard') : '', trainerId: tr, locker: on('locker') && n % 6 === 1 ? String(n + 1) : '', birth: (1988 + n * 7 % 18) + '-0' + (1 + n % 9) + '-15', emName: '', emPhone: '', address: '', note: '', open: 0, status: 'active' };
    if (n === 7 || n === 20) m.hist = [{ left: addDays(start, 0), reason: LX('Exams', 'Imtihan'), back: addM(start, len, day) }];
    if (gone) Object.assign(m, { status: 'left', leftOn: D(late - 3), hist: [{ left: D(late - 3), reason: LX('Moved to another city', 'Doosre shehar chala gaya') }] }); add('member', m);
    for (let i = 0; i < k; i++) {
      const from = addM(start, len * i, day), to = addDays(addM(start, len * (i + 1), day), -1), adm = i ? 0 : 1000, disc = n % 8 === 2 && !i ? 500 : 0, total = p.price + p.pt + adm - disc, dt = i ? addDays(from, [0, 1, 0, 2, 3][(n + i) % 5]) : from, date = dt > t ? t : dt, o = add('term', { id: id + 't' + i, memberId: id, packageId: pk, name: p.name, from, to, day, price: p.price, pt: p.pt, trainerId: tr, adm, disc, total, date, note: '' }), short = i === k - 1 && [8, 18, 28].includes(n) ? 1000 : 0;
      add('payment', { id: id + 'p' + i, memberId: id, termId: o.id, amount: total - short, method: ['Cash', 'Cash', 'EasyPaisa', 'Cash', 'JazzCash'][(n + i) % 5], date, note: '' });
    }
    const off = on('freeze') && [6, 24].includes(n), stop = off ? 4 : gone ? late - 3 : [12, 22, 30].includes(n) ? 11 + n % 7 : 0;
    if (off) { const l = id + 't' + (k - 1); add('freeze', { memberId: id, termId: l, from: D(3), to: addDays(t, 6), note: LX(n === 6 ? 'Out of city' : 'Fever', n === 6 ? 'Shehar se bahar' : 'Bukhar') }); }
    for (let i = 60; i >= stop; i--) { const d = D(i), wd = new Date(d + 'T12:00').getDay(); if (d < start || !wd || rnd() > (i ? 0.72 : 0.45)) continue; const h = m.slot === 'ladies' ? 14 + Math.floor(rnd() * 3) : m.slot === 'morning' ? 6 + Math.floor(rnd() * 4) : 17 + Math.floor(rnd() * rnd() * 9 % 5), nh = new Date().getHours(); add('visit', { id: d + '_' + id, memberId: id, date: d, time: pad(!i && h > nh ? Math.max(0, nh - Math.floor(rnd() * 2)) : h) + ':' + (!i && h >= nh ? '00' : pad(Math.floor(rnd() * 60))) }); }
    if (n % 4 === 0) [62, 31, 2].forEach((b, j) => { if (D(b) < start) return; const lose = m.goal === 'Weight loss' ? -1 : 1, base = w ? 64 : 76 + n % 12; add('measure', { memberId: id, date: D(b), weight: base + lose * j * 2.5, chest: w ? '' : 38 + j * 0.5, waist: (w ? 31 : 35) + (lose < 0 ? -j * 0.8 : 0), arms: w ? '' : 13 + j * 0.4, thigh: '', note: '' }); });
  });
  [['p1', 'Mineral water', 60, 40, 96, 24], ['p2', 'Protein shake', 350, 230, 20, 8], ['p3', 'Energy drink', 180, 140, 24, 6], ['p4', 'Gym gloves', 900, 600, 8, 2], ['p5', 'Shaker bottle', 700, 450, 6, 3]].forEach(([id, name, rate, c, q, low]) => { add('product', { id, name, rate, openQty: q, low, active: 'yes' }); add('cost', { id, openRate: c }); });
  [['p1', 144, 5760, 35], ['p2', 60, 13800, 30], ['p3', 48, 6720, 22], ['p1', 144, 5760, 12]].forEach(([p, q, a, i], n) => { add('stockin', { id: 'si' + n, prodId: p, qty: q, date: D(i), from: 'City Traders' }); add('cost', { id: 'in_si' + n, amount: a }); });
  let no = 1000; for (let i = 44; i >= 0; i--) { [[['p1', 4 + i % 3], ['p2', 1]], ...(i % 2 ? [[['p3', 1 + i % 2]]] : []), ...(i % 9 === 4 ? [[[i % 2 ? 'p4' : 'p5', 1]]] : [])].forEach(a => { const items = a.map(([p, q]) => ({ prodId: p, qty: q, rate: P(p).rate })), o = add('sale', { no: ++no, memberId: '', items, disc: 0, total: sum(items, x => x.qty * x.rate), date: D(i) }); add('payment', { memberId: '', saleId: o.id, amount: o.total, method: 'Cash', date: D(i), note: '' }); }); }
  add('sale', { no: ++no, memberId: 'm01', items: [{ prodId: 'p2', qty: 2, rate: 350 }], disc: 0, total: 700, date: D(3) });
  [0, 1, 2].forEach(n => { const mn = addMonth(monthOf(t), -n); [['Rent', 30000, 1], ['Electricity', 16000, 8], ['Water', 1500, 9], ['Machine repair', 3500, 14], ['Cleaning', 3000, 17]].forEach(([type, amount, d]) => { const date = mn + '-' + pad(d); if (date <= t) add('expense', { type, amount: amount + (d > 2 ? n * 500 : 0), date, note: '' }); }); });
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
if (!window.GM_TEST) hubBoot();
