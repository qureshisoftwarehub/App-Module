/* Electric Shop & Repairing (Qureshi Software Hub module, hub code es, table electric_shop_repairing_records). 25 Dec 2026.
   Charger, juicer, istri waghera banane, bechne aur repair karne wali dukan ke liye: repairing (token, kharabi, parts, mazdoori, tayyar, wapsi),
   parts se naya maal banana (ek piece ki laagat), purana maal theek kar ke bechna, retail / wholesale bill, warranty, wapas maal, stock, karigar, udhaar, munafa.
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'es', TBL = 'electric_shop_repairing_records', LS = 'qsh_electric_shop_repairing_';
const KINDS = ['customer', 'item', 'cost', 'sale', 'ret', 'payment', 'repair', 'supplier', 'stockin', 'make', 'adjust', 'worker', 'spay', 'wearn', 'wpay', 'expense', 'close', 'photo'];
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
const UR = {
  'Dashboard': 'Dashboard', 'Repairing': 'Repairing', 'Repair': 'Repair', 'New': 'Naya', 'New Repair': 'Nayi Repairing', 'New Sale': 'Naya Bill', 'Edit sale': 'Bill badlein', 'Sale': 'Bill', 'Sales': 'Bikri', 'Stock': 'Stock', 'Making': 'Maal banana', 'Make goods': 'Maal banayein', 'Stock In': 'Maal aaya', 'Customers': 'Customers', 'Customer': 'Customer', 'Money Due': 'Lene wali raqam', 'Suppliers': 'Suppliers', 'Supplier': 'Supplier', 'Workers': 'Karigar', 'Worker': 'Karigar', 'Expenses': 'Kharche', 'Profit Report': 'Munafa Report', 'Settings': 'Settings', 'Language': 'Zaban', 'Logout': 'Logout', 'Back': 'Wapas', 'Print': 'Print', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham', 'Electric Shop & Repairing': 'Electric Shop & Repairing',
  'Save': 'Save karein', 'Save bill': 'Bill save karein', 'Delete': 'Mitayein', 'Edit': 'Badlein', 'Search': 'Talash karein', 'Nothing here': 'Abhi kuch nahi', 'Select': 'Chunein', 'Date': 'Tareekh', 'Note': 'Note', 'Amount': 'Raqam', 'Name': 'Naam', 'Phone': 'Phone', 'Address': 'Pata', 'WhatsApp number': 'WhatsApp number', 'Total': 'Kul', 'Paid': 'Diye', 'Balance': 'Baqaya', 'Advance': 'Advance', 'Method': 'Tareeqa', 'Saved': 'Save ho gaya', 'Deleted': 'Mit gaya', 'Yes': 'Haan', 'No': 'Nahi', 'All': 'Sab', 'Type': 'Qism', 'Reason': 'Wajah', 'Details': 'Tafseel', 'Show': 'Dikhayein', 'History': 'Record', '90 days': '90 din', 'Showing the latest': 'Aakhri dikhaye ja rahe hain', 'Written by': 'Kis ne likha', 'Qty': 'Tadaad',
  'Cash': 'Naqad', 'Bank transfer': 'Bank transfer', 'EasyPaisa': 'EasyPaisa', 'JazzCash': 'JazzCash', 'Cheque': 'Cheque',
  'Fill required fields': 'Zaroori khaane bharein', 'Amount cannot be negative': 'Raqam minus mein nahi ho sakti', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi', 'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein',
  'Start here': 'Yahan se shuru karein', 'First write the things you sell and the parts you use. Then you can make bills and repair jobs.': 'Pehle wo cheezein likhein jo aap bechte hain aur jo parts lagate hain. Phir bill aur repairing likh sakte hain.', 'Add my first items': 'Pehli cheezein add karein', 'Ask the owner to add items': 'Malik se kahein ke cheezein add karein', 'Only repairing?': 'Sirf repairing karte hain?', 'Write the sale rate. Leave empty what you do not have. Names can be changed later.': 'Bechne ka rate likhein. Jo cheez aap ke paas nahi wo khali chhor dein. Naam baad mein badal sakte hain.', 'What do you want to write?': 'Kya likhna hai?',
  'In repair': 'Kaam jari', 'Ready to give': 'Dene ke liye tayyar', 'Sale today': 'Aaj ki bikri', 'Received today': 'Aaj mile', 'To take from customers': 'Customers se lene hain', 'Write the buying rate': 'Khareed ka rate likhein', 'Late repairs': 'Late repairing', 'ready jobs not taken for 15 days': 'tayyar cheezein 15 din se koi lene nahi aaya', 'Stock is low': 'Stock kam hai', 'Low': 'Kam', 'Late': 'Late',
  'Token, name, phone or serial': 'Token, naam, phone ya serial', 'All in shop': 'Dukan mein', 'Received': 'Mile', 'Taken in': 'Jama hui', 'Waiting': 'Intezar', 'Ready': 'Tayyar', 'Finished': 'Mukammal', 'Given back': 'De di', 'Returned without repair': 'Baghair repair wapas', 'Give on': 'Dene ka din', 'Under warranty': 'Warranty mein', 'Estimate': 'Andaza kharcha',
  'Jobs left': 'Baqi kaam', 'Handed over': 'De diye', 'Repair money received': 'Repairing ke mile', 'Repair balance due': 'Repairing ka baqaya',
  'Start repair': 'Kaam shuru karein', 'Mark ready': 'Tayyar ho gayi', 'Start again': 'Dobara shuru karein', 'Give to customer': 'Customer ko dein', 'Not ready yet': 'Abhi tayyar nahi', 'Tell customer it is ready': 'Customer ko tayyar ka message', 'Send estimate': 'Andaza kharcha bhejein', 'Problem': 'Kharabi', 'Serial no.': 'Serial no.', 'Serial no. (if any)': 'Serial no. (agar ho)', 'Came with': 'Saath kya aaya', 'Came with (cable, jug, box)': 'Saath kya aaya (cable, jug, dabba)', 'Received on': 'Jama ki tareekh', 'Waiting for': 'Kis ka intezar', 'Part or customer answer': 'Part ya customer ka jawab', 'Given on': 'Dene ki tareekh', 'Repair warranty till': 'Repair ki warranty kab tak', 'Sold on bill': 'Is bill par bika', 'Repaired before': 'Pehle repair hui', 'Token slip': 'Token parchi', 'View bill': 'Bill dekhein', 'Customer account': 'Customer ka khata',
  'Parts used': 'Lage hue parts', 'Not from stock': 'Stock se nahi', 'No parts written yet': 'Abhi koi part nahi likha', 'Add part': 'Part add karein', 'Part': 'Part', 'Part name': 'Part ka naam', 'Rate for customer': 'Customer ke liye rate', 'Choose a part or write its name': 'Part chunein ya us ka naam likhein', 'Bill': 'Bill', 'This job is under warranty, so the customer pays nothing.': 'Ye kaam warranty mein hai, is liye customer se kuch nahi lena.', 'Checking fee': 'Check karne ki fees', 'Repair charges': 'Repair ki mazdoori', 'Discount': 'Riayat', 'Left to pay': 'Baqi raqam', 'To return': 'Wapas dene hain', 'Receive payment': 'Payment wasool karein', 'Profit on this job': 'Is kaam ka munafa', 'Cost of parts': 'Parts ki laagat', 'Other cost': 'Doosra kharcha', 'Worker share': 'Karigar ka hissa', 'Profit': 'Munafa', 'Loss': 'Nuqsan', 'Return without repair': 'Baghair repair wapas karein', 'Came back again': 'Dobara aa gayi', 'Open this job again': 'Kaam dobara kholein',
  'What is it?': 'Kya cheez hai?', 'Company / model': 'Company / model', 'Warranty': 'Warranty', 'No, customer pays': 'Nahi, customer paise dega', 'Yes, free repair': 'Haan, muft repair', 'No charges are written on this job. Give it anyway?': 'Is kaam par koi raqam nahi likhi. Phir bhi de dein?', 'Received now': 'Abhi kitne mile', 'Repair warranty (days)': 'Repair ki warranty (din)', 'Amount is more than the bill': 'Raqam bill se zyada hai', 'Parts written on this job will go back to stock.': 'Is kaam par likhe hue parts stock mein wapas chale jayenge.', 'Other cost (outside work, parts from market)': 'Doosra kharcha (bahar ka kaam, bazaar ke parts)', 'Worker share (empty = as set)': 'Karigar ka hissa (khali = jo tay hai)', 'First delete its payments': 'Pehle is ki payments mitayein',
  'Bill no., name, item or serial': 'Bill no., naam, cheez ya serial', 'Credit': 'Udhaar', 'Cancelled': 'Cancel', 'Bills today': 'Aaj ke bill', 'Cash customer': 'Naqad customer', 'Returned': 'Wapas aaya', 'Items': 'Cheezein', 'Item': 'Cheez', 'Quantity': 'Tadaad', 'Rate': 'Rate', 'Take for repair': 'Repair ke liye lein', 'Warranty till': 'Warranty kab tak', 'Warranty ended': 'Warranty khatam', 'Returned items': 'Wapas aaya maal', 'Faulty': 'Kharab', 'Back in stock': 'Stock mein wapas', 'Payments': 'Payments', 'Received on this bill': 'Is bill par mile', 'Left on this bill': 'Is bill par baqi', 'Profit on this bill': 'Is bill ka munafa', 'Cost of goods': 'Maal ki laagat', 'Return items': 'Maal wapas lein', 'Cancel bill': 'Bill cancel karein', 'Its payments will also be removed. Stock will go back.': 'Is ki payments bhi hat jayengi. Maal stock mein wapas aa jayega.',
  'Retail': 'Retail', 'Wholesale': 'Wholesale', 'Search to find more items': 'Baqi cheezein talash se milengi', 'Warranty (months)': 'Warranty (mahine)', 'Press what the customer is buying': 'Jo cheez customer le raha hai us par dabayein', 'Customer (not needed for cash)': 'Customer (naqad par zaroori nahi)', 'Customer name': 'Customer ka naam', 'Change payments from the bill page.': 'Payment bill ke page se badlein.', 'Paid now': 'Abhi diye', 'Some amount received': 'Kuch raqam mili', 'Rate is missing': 'Rate nahi likha', 'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'Write the customer name': 'Customer ka naam likhein', 'Received amount is more than the bill. Save anyway?': 'Mili hui raqam bill se zyada hai. Phir bhi save karein?', 'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'This number is already saved for': 'Ye number pehle se is naam par hai', 'Use that customer?': 'Wohi customer rakhein?', 'Save anyway?': 'Phir bhi save karein?', 'First add your items in Stock': 'Pehle Stock mein cheezein add karein',
  'All items are already returned': 'Saari cheezein wapas aa chuki hain', 'Condition': 'Halat', 'Good, back in stock': 'Theek, stock mein wapas', 'Faulty, not in stock': 'Kharab, stock mein nahi', 'Cash given back': 'Naqad wapas diye', 'Write the quantity': 'Tadaad likhein', 'Quantity is more than what was sold': 'Tadaad biki hui se zyada hai', 'Delete this return? The items will count as sold again.': 'Ye wapsi mitayein? Cheezein dobara biki hui ginti jayengi.', 'Change this from the returned items': 'Ye wapas aaye maal se badlein',
  'Made by us': 'Hamara bana', 'Ready goods': 'Tayyar maal', 'Parts': 'Parts', 'Old pieces': 'Purana maal', 'pcs': 'adad', 'set': 'set', 'meter': 'meter', 'kg': 'kg', 'packet': 'packet', 'Add item': 'Cheez add karein', 'Stock value': 'Stock ki qeemat', 'Low items': 'Kam cheezein', 'Not in use now': 'Ab istemal mein nahi', 'Old or broken pieces you bought. Repair them with parts from Make goods, then sell them.': 'Purani ya kharab cheezein jo aap ne khareedi. Maal banayein se parts laga kar theek karein, phir bechein.', 'In stock': 'Stock mein', 'Sale rate': 'Bechne ka rate', 'Wholesale rate': 'Wholesale rate', 'months': 'mahine', 'Average cost': 'Ausat laagat', 'Profit on one': 'Ek par munafa', 'Warn when less than': 'Is se kam ho to batao', 'Correct the count': 'Ginti theek karein', 'Unit': 'Paimana', 'Code (if any)': 'Code (agar ho)', 'Stock at start': 'Shuru ka stock', 'Stock in hand': 'Abhi maujood', 'Buying rate (if known)': 'Khareed ka rate (agar pata ho)', 'In use': 'Istemal mein', 'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye mit nahi sakta.', 'How many are there really?': 'Asal mein kitne hain?',
  'Parts in one piece': 'Ek piece ke parts', 'Parts for 1 piece': '1 piece ke parts', 'Write the parts once, then making is one step': 'Parts ek dafa likh dein, phir banana ek hi qadam ka kaam hai', 'Labour of one piece': 'Ek piece ki mazdoori', 'One piece costs': 'Ek piece ki laagat', 'From the parts in stock you can make': 'Maujooda parts se itne ban sakte hain', 'Can be made now': 'Abhi kitne ban sakte hain', 'Made': 'Bana', 'cost of one': 'ek ki laagat', 'What was made?': 'Kya banaya?', 'How many?': 'Kitne?', 'Parts used (all pieces together)': 'Lage hue parts (sab pieces ke)', 'Who made it?': 'Kis ne banaya?', 'No worker': 'Koi karigar nahi', 'Labour (empty = as set)': 'Mazdoori (khali = jo tay hai)', 'First add the item that you make in Stock': 'Jo cheez aap banate hain pehle wo Stock mein add karein', 'The same item cannot be its own part': 'Cheez khud apna part nahi ho sakti', 'No parts written. Save anyway?': 'Koi part nahi likha. Phir bhi save karein?', 'Choose the item and write the quantity': 'Cheez chunein aur tadaad likhein', 'Add one more': 'Ek aur add karein',
  'Came': 'Aaya', 'Used in making': 'Banane mein laga', 'Sold': 'Bika', 'Used in repair': 'Repairing mein laga', 'Count corrected': 'Ginti theek ki', 'Market': 'Bazaar', 'No rate': 'Rate nahi', 'What came?': 'Kya aaya?', 'What came? (quantity and buying rate)': 'Kya aaya? (tadaad aur khareed ka rate)',
  'Add customer': 'Customer add karein', 'To take': 'Lene hain', 'Nobody owes you': 'Kisi se kuch nahi lena', 'Old balance': 'Purana baqaya', 'Account paper': 'Khate ka kaghaz', 'Send balance': 'Baqaya bhejein', 'First add a customer': 'Pehle customer add karein', 'Payment type': 'Payment ki qism', 'Returned to customer': 'Customer ko wapas diye', 'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?',
  'To pay': 'Dena hai', 'Add supplier': 'Supplier add karein', 'Pay supplier': 'Supplier ko dein', 'Old balance to pay': 'Purana dena baqi', 'To pay workers': 'Karigaron ko dena hai', 'Add worker': 'Karigar add karein', 'Left work': 'Kaam chhor diya', 'Monthly salary': 'Mahine ki tankhwah', 'Monthly salary (if any)': 'Mahine ki tankhwah (agar ho)', 'Share of repair charges': 'Repair ki mazdoori mein hissa', 'Share of repair charges %': 'Repair ki mazdoori mein hissa %', 'Labour for making goods is written on each item, in Parts in one piece.': 'Maal banane ki mazdoori har cheez par likhi jati hai, Ek piece ke parts mein.', 'Working now': 'Abhi kaam par hai', 'Share cannot be more than 100': 'Hissa 100 se zyada nahi ho sakta', 'Pay worker': 'Karigar ko dein', 'Salary or wage': 'Tankhwah ya dihari', 'Send account': 'Hisaab bhejein', 'Earned': 'Kamaya', 'Salary': 'Tankhwah', 'Daily wage': 'Dihari', 'Bonus': 'Inaam', 'Deduction': 'Katauti', 'Salary of this month is already written. Write again?': 'Is mahine ki tankhwah pehle likhi ja chuki hai. Dobara likhein?', 'Total left to pay': 'Kul dena baqi',
  'Add expense': 'Kharcha likhein', 'Shop rent': 'Dukan ka kiraya', 'Electricity': 'Bijli', 'Transport': 'Kiraya / gaadi', 'Tools and machines': 'Auzaar aur machine', 'Packing': 'Packing', 'Food & tea': 'Khana aur chai', 'Other': 'Doosra',
  'Net profit': 'Asal munafa', 'Goods sold': 'Bika hua maal', 'Repair bills': 'Repairing ke bill', 'Shop costs': 'Dukan ke kharche', 'Stock count difference': 'Stock ki ginti ka farq', 'Cash this month': 'Is mahine ki naqdi', 'Received from customers': 'Customers se mile', 'Paid for stock': 'Maal ke diye', 'Paid to workers': 'Karigaron ko diye', 'Cash left': 'Baqi naqdi', 'Made this month': 'Is mahine kya bana', 'Best items': 'Zyada munafe wali cheezein', 'Best repairs': 'Zyada munafe wali repairing', 'jobs': 'kaam',
  'Shop name': 'Dukan ka naam', 'Bill paper': 'Bill ka kaghaz', 'Note at the end of bill': 'Bill ke neeche note', 'Note on token slip': 'Token parchi par note', 'Repair is ready in (days)': 'Repair kitne din mein dete hain', 'We do repairing': 'Hum repairing karte hain', 'We make goods': 'Hum maal banate hain', 'We sell wholesale': 'Hum wholesale bechte hain',
  'BILL': 'BILL', 'REPAIR BILL': 'REPAIR BILL', 'REPAIR TOKEN': 'REPAIR TOKEN', 'ACCOUNT': 'KHATA', 'Full account balance': 'Poore khate ka baqaya', 'Free': 'Muft', 'Please bring this token when you come to take your item.': 'Apni cheez lene aayein to ye token saath layein.', 'Bills': 'Bill', 'Old advance': 'Purana advance', 'Balance to pay': 'Kul baqaya', 'Payment received': 'Payment mili', 'From date': 'Is tareekh se', 'To date': 'Is tareekh tak', 'Or choose your own dates': 'Ya apni tareekhein chunein', 'Dates are not correct': 'Tareekhein theek nahi', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein', 'WhatsApp number is missing': 'WhatsApp number nahi likha',
  'Assalam o Alaikum': 'Assalam o Alaikum', 'Token': 'Token', 'Your item is repaired and ready. Please come and take it.': 'Aap ki cheez repair ho kar tayyar hai. Aa kar le jayein.', 'Repair will cost about': 'Repair ka kharcha taqreeban', 'Should we start the work?': 'Kya kaam shuru karein?', 'Your balance is': 'Aap ka baqaya hai', 'Thank you': 'Shukriya',
  'Iron': 'Istri', 'Juicer': 'Juicer', 'Blender': 'Blender', 'Charger': 'Charger', 'Fan': 'Pankha', 'Heater': 'Heater', 'Kettle': 'Kettle', 'Hair dryer': 'Hair dryer', 'Washing machine': 'Washing machine', 'Microwave oven': 'Microwave oven', 'LED light': 'LED light', 'Extension board': 'Extension board', 'Water pump': 'Pani ki motor', 'Rice cooker': 'Rice cooker', 'Sandwich maker': 'Sandwich maker', 'UPS': 'UPS',
  'Transformer': 'Transformer', 'PCB board': 'PCB board', 'Cable': 'Cable', 'Motor': 'Motor', 'Heating element': 'Element', 'Body': 'Body'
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
const EXP = ['Shop rent', 'Electricity', 'Transport', 'Tools and machines', 'Packing', 'Food & tea', 'Other'];
const ITYPES = { made: 'Made by us', bought: 'Ready goods', part: 'Parts', old: 'Old pieces' };
const UNITS = { pcs: 'pcs', set: 'set', meter: 'meter', kg: 'kg', packet: 'packet' };
const CTYPES = { retail: 'Retail', wholesale: 'Wholesale' };
const EARN = { salary: 'Salary', wage: 'Daily wage', bonus: 'Bonus', cut: 'Deduction' };
const ST = { got: 'Taken in', work: 'In repair', wait: 'Waiting', ready: 'Ready', given: 'Given back', back: 'Returned without repair' };
const TAG = { got: 'quote', work: 'working', wait: 'booked', ready: 'ready', given: 'delivered', back: 'cancelled' };
const THINGS = ['Iron', 'Juicer', 'Blender', 'Charger', 'Fan', 'Heater', 'Kettle', 'Hair dryer', 'Washing machine', 'Microwave oven', 'LED light', 'Extension board', 'Water pump', 'Rice cooker', 'Sandwich maker', 'UPS'];
const tOpts = a => a.map(x => [x, T(x)]), mOpts = o => Object.entries(o).map(([k, l]) => [k, T(l)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', billNote: '', slipNote: '', paper: 'A4', days: 3, repWarr: 7, repair: 'yes', make: 'yes', whole: 'yes', cash: 'yes', branch: 'no', brMain: '', branches: [], points: 'no', ptEvery: 100, ptWorth: 1, ptFrom: '', store: 'no' }; }
function blank() { const d = { setting: defSetting(), staff: {}, sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Roz ki bohat entries hoti hain, is liye localStorage (5 MB) ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_electric_shop_repairing', 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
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
function put(kind, o) { if (!o.id) { o.id = uid(); if (o.br === undefined && BRK.includes(kind) && brOn()) o.br = curBr(); } o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const repOn = () => !HIDE.hide_repair && db.setting.repair !== 'no', makeOn = () => !HIDE.hide_make && db.setting.make !== 'no', cashOn = () => !HIDE.hide_cash && db.setting.cash !== 'no', storeOn = () => !HIDE.hide_store && db.setting.store === 'yes', ptsOn = () => !HIDE.hide_points && db.setting.points === 'yes', wholeOn = () => !HIDE.hide_wholesale && db.setting.whole !== 'no'; // Super Admin + malik
const C = id => db.customer[id] || {}, I = id => db.item[id] || {}, S = id => db.sale[id] || {}, R = id => db.repair[id] || {}, SP = id => db.supplier[id] || {}, W = id => db.worker[id] || {}, K = id => db.cost[id] || {};

/* Staff ki ijazat: setting row 'staff' { map: { user_id: { br, no: ['sale', ...] } } }. sale / repair / stockin / make / close server par bhi rukte hain (SQL 039) */
const may = k => isOwner() || !((db.staff[HUB.uid] || {}).no || []).includes(k);
/* Dukanein (branches): purani entries aur pehli dukan ki br '' hai. VB = jo dukan dekh rahe hain ('*' = sab), curBr = jis mein likh rahe hain */
const BRK = ['sale', 'ret', 'payment', 'repair', 'stockin', 'make', 'adjust', 'spay', 'wpay', 'expense'];
let VB = '*';
const brAll = () => [{ id: '', n: db.setting.brMain || T('Main shop') }, ...(db.setting.branches || [])], brOn = () => !HIDE.hide_branch && db.setting.branch === 'yes' && (db.setting.branches || []).length > 0;
const brName = id => (brAll().find(b => b.id === (id || '')) || { n: '-' }).n, brOf = o => o.br || '';
const curBr = () => { const b = isOwner() ? lsJ(LS + 'br_' + HUB.bid, '') : (db.staff[HUB.uid] || {}).br || ''; return brAll().some(x => x.id === b) ? b : ''; };
const vb = () => !brOn() ? '*' : isOwner() ? VB : curBr(), inBr = o => vb() === '*' || brOf(o) === vb();

/* ---------- Hisaab ----------
   Stock = shuru + aaya (stockin) + bana (make) + theek halat mein wapas (ret) - bika (sale) - banane mein laga (make.used) - repairing mein laga (repair.parts) + ginti theek (adjust).
   Rate / laagat sirf malik ke phone par (kind cost). Staff ke phone par stock sahi rehta hai, rate aata hi nahi. */
const byName = (a, b) => String(a.name).localeCompare(b.name, 'en', { numeric: true }), byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at);
const live = p => p.active !== 'no';
const items = (f, all) => list('item').filter(p => (all || live(p)) && (!f || f(p))).sort((a, b) => Object.keys(ITYPES).indexOf(a.type) - Object.keys(ITYPES).indexOf(b.type) || byName(a, b));
const unitOf = p => T(UNITS[p.unit] || 'pcs');
const amtOf = i => Math.round(num(i.qty) * num(i.rate));
const done = o => o.status === 'done', closed = r => r.status === 'given' || r.status === 'back', inShop = r => !closed(r);
const saleTotal = o => sum(o.items || [], amtOf) - num(o.disc);
const partsAmt = r => sum(r.parts || [], amtOf);
const repTotal = r => r.warr === 'yes' ? 0 : partsAmt(r) + num(r.labour) - num(r.disc); // warranty ka kaam muft
const isLate = r => ['got', 'work', 'wait'].includes(r.status) && r.due && r.due < dayKey();
/* Tareekh ke saath rate: naya rate purane hisaab ko nahi badalta */
const asOf = (a, date) => { let v = 0; (a || []).slice().sort((x, y) => x.from.localeCompare(y.from)).forEach(x => { if (x.from <= date) v = num(x.rate); }); return v; };
function dated(a, rate) { a = (a || []).slice(); if (!a.length) return num(rate) ? [{ from: '2000-01-01', rate: num(rate) }] : []; if (asOf(a, dayKey()) === num(rate)) return a; a = a.filter(x => x.from !== dayKey()); a.push({ from: dayKey(), rate: num(rate) }); return a; }
const plusMonths = (s, n) => { const m = addMonth(s, n), last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); return m + '-' + pad(Math.min(+s.slice(8), last)); };
let IX = null, CX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, stk: {}, bs: {}, sp: {}, rp: {}, cp: {}, cs: {}, sr: {}, rq: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); }, st = (o, id, q) => { add(x.stk, id, q); if (id) add(x.bs, brOf(o) + '|' + id, q); };
  list('item').forEach(p => st({}, p.id, p.openQty));
  list('stockin').forEach(o => (o.items || []).forEach(i => st(o, i.itemId, i.qty)));
  list('make').forEach(o => { st(o, o.itemId, o.qty); (o.used || []).forEach(i => st(o, i.itemId, -i.qty)); });
  list('adjust').forEach(o => st(o, o.itemId, o.qty));
  list('sale').forEach(o => { if (!done(o)) return; o.items.forEach(i => st(o, i.itemId, -i.qty)); add(x.cs, o.custId, o.total); });
  list('ret').forEach(o => { o.items.forEach(i => { if (o.good !== 'no') st(o, i.itemId, i.qty); add(x.rq, o.saleId + '|' + i.n, i.qty); }); add(x.cs, o.custId, -o.amount); add(x.sr, o.saleId, o.amount); });
  list('repair').forEach(r => { (r.parts || []).forEach(i => st(r, i.itemId, -i.qty)); if (closed(r)) add(x.cs, r.custId, repTotal(r)); });
  list('payment').forEach(p => { add(x.sp, p.saleId, p.amount); add(x.rp, p.repairId, p.amount); add(x.cp, p.custId, p.amount); });
  return IX = x;
}
const r3 = n => Math.round(num(n) * 1000) / 1000;
const stockOf = (id, br) => r3(br === undefined || !brOn() ? ix().stk[id] : ix().bs[br + '|' + id]), stkV = id => vb() === '*' ? stockOf(id) : stockOf(id, vb());
const custBal = id => num(C(id).open) + (ix().cs[id] || 0) - (ix().cp[id] || 0); // + lena hai, - advance
const netOf = o => num(o.total) - (ix().sr[o.id] || 0), paidOf = o => ix().sp[o.id] || 0, repPaid = r => ix().rp[r.id] || 0;
const lowP = p => num(p.low) > 0 && stkV(p.id) <= num(p.low);
const labOf = o => { if (!o.workerId) return 0; const k = K('mk_' + o.id); return k.labour !== undefined && k.labour !== '' ? num(k.labour) : Math.round(asOf(K(o.itemId).lab, o.date) * num(o.qty)); };
const shareOf = r => { if (r.status !== 'given' || !r.workerId || r.warr === 'yes') return K('rp_' + r.id).pay ? num(K('rp_' + r.id).pay) : 0; const k = K('rp_' + r.id); return k.pay !== undefined && k.pay !== '' ? num(k.pay) : Math.round(num(r.labour) * asOf(K('w_' + r.workerId).share, r.doneDate || r.date) / 100); };
/* Laagat (sirf malik): har entry tareekh ke hisaab se, chalta ausat rate. Ek din mein: aamad, banana, bikri, phir wapsi. */
function cx() {
  if (CX && CX.v === VER) return CX;
  const ev = [], e = (o, date, p, f) => ev.push({ d: date || '', p, at: num(o.at), f });
  let q, a, x, seed = {}, miss;
  const avg = id => a[id] || seed[id] || 0;
  const inn = (id, n, rate) => { const h = Math.max(0, q[id] || 0); if (rate > 0) a[id] = h > 0 && a[id] ? (h * a[id] + n * rate) / (h + n) : rate; q[id] = (q[id] || 0) + n; };
  const out = (id, n) => { q[id] = (q[id] || 0) - n; if (!avg(id)) miss = true; return n * avg(id); };
  list('stockin').forEach(o => { const rt = K('in_' + o.id).rates || {}; e(o, o.date, 0, () => o.items.forEach(i => inn(i.itemId, num(i.qty), num(rt[i.itemId])))); });
  list('ret').forEach(o => e(o, o.date, 4, () => { x.ret[o.id] = o.good === 'no' ? 0 : sum(o.items, i => { const l = (S(o.saleId).items || [])[i.n], u = l && num(l.qty) ? (x.line[o.saleId + '|' + i.n] || 0) / num(l.qty) : avg(i.itemId); inn(i.itemId, num(i.qty), u); return num(i.qty) * u; }); })); // jis laagat par bika tha usi par wapas
  list('make').forEach(o => e(o, o.date, 2, () => { const c = sum(o.used || [], i => out(i.itemId, num(i.qty))) + labOf(o) + num(K('mk_' + o.id).extra); x.make[o.id] = c; inn(o.itemId, num(o.qty), num(o.qty) ? c / num(o.qty) : 0); }));
  list('sale').forEach(o => { if (done(o)) e(o, o.date, 3, () => { x.sale[o.id] = 0; o.items.forEach((i, n) => { const c = out(i.itemId, num(i.qty)); x.sale[o.id] += c; x.line[o.id + '|' + n] = c; }); }); });
  list('repair').forEach(r => { (r.parts || []).forEach(i => { if (i.itemId) e(r, i.date || r.date, 3, () => { x.rep[r.id] = (x.rep[r.id] || 0) + out(i.itemId, num(i.qty)); }); }); });
  list('adjust').forEach(o => e(o, o.date, 3, () => { if (num(o.qty) > 0) { x.adj[o.id] = num(o.qty) * avg(o.itemId); q[o.itemId] = (q[o.itemId] || 0) + num(o.qty); } else x.adj[o.id] = -out(o.itemId, -num(o.qty)); }));
  ev.sort((m, n) => m.d.localeCompare(n.d) || m.p - n.p || m.at - n.at);
  const run = () => { q = {}; a = {}; miss = false; x = { v: VER, sale: {}, line: {}, rep: {}, make: {}, ret: {}, adj: {}, avg: {} }; list('item').forEach(p => { q[p.id] = num(p.openQty); if (num(K(p.id).openRate)) a[p.id] = num(K(p.id).openRate); }); ev.forEach(v => v.f()); };
  run(); if (miss) { seed = a; run(); } // khareed baad mein likhi ho to wohi rate
  x.avg = Object.assign({}, seed, a); return CX = x;
}
const repCost = r => { const p = cx().rep[r.id] || 0, x = num(K('rp_' + r.id).ext), s = shareOf(r); return { p, x, s, all: p + x + s }; };
const inTotal = o => { const rt = K('in_' + o.id).rates || {}; return Math.round(sum(o.items, i => num(i.qty) * num(rt[i.itemId]))); };
const noRate = o => { const rt = K('in_' + o.id).rates || {}; return o.items.some(i => !(num(rt[i.itemId]) > 0)); };
const suppBal = id => num(K('s_' + id).open) + sum(list('stockin').filter(o => o.suppId === id), inTotal) - sum(list('spay').filter(p => p.suppId === id), p => p.amount);
const wkEarn = (id, m) => { const ok = d => !m || monthOf(d) === m; return sum(list('make').filter(o => o.workerId === id && ok(o.date)), labOf) + sum(list('repair').filter(r => r.workerId === id && closed(r) && ok(r.doneDate)), shareOf) + sum(list('wearn').filter(o => o.workerId === id && ok(o.date)), o => o.amount); };
const wkPaid = (id, m) => sum(list('wpay').filter(p => p.workerId === id && (!m || monthOf(p.date) === m)), p => p.amount);
const wkBal = id => num(K('w_' + id).open) + wkEarn(id) - wkPaid(id);
/* Nuskha se: ek piece ki laagat, aur maujooda parts se kitne ban sakte hain */
const pieceCost = p => { const lab = asOf(K(p.id).lab, dayKey()), pt = sum(p.recipe || [], i => num(i.qty) * (cx().avg[i.itemId] || 0)); return { pt, lab, all: pt + lab }; };
// Band kaam ki qismein chhupi rahein (sirf bikri wali dukan ko Parts / Purana maal nahi), jab tak us qism ki koi cheez na ho
const typesOn = () => Object.fromEntries(Object.entries(ITYPES).filter(([k]) => k === 'bought' || (k === 'made' ? makeOn() : makeOn() || repOn()) || items(p => p.type === k, 1).length));
const canMakeN = p => { const a = (p.recipe || []).filter(i => num(i.qty) > 0); return a.length ? Math.max(0, Math.floor(Math.min(...a.map(i => stockOf(i.itemId) / num(i.qty))) + 1e-9)) : null; };
function nextNo(kind) { let m = kind === 'sale' ? 1000 : 100; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
const neg = n => Math.round(num(n)) ? money(-n) : money(0);
const lineTxt = i => (i.itemId ? I(i.itemId).name || '-' : i.name) + ' × ' + fmtQ(i.qty) + (I(i.itemId).unit && I(i.itemId).unit !== 'pcs' ? ' ' + unitOf(I(i.itemId)) : '');
const listTxt = a => (a || []).map(lineTxt).join(', ');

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
        if (r.kind === 'setting') { if (r.id === 'main') { const n = Object.assign(defSetting(), r.data || {}); if (JSON.stringify(n) !== JSON.stringify(db.setting)) { db.setting = n; ch++; } } else if (r.id === 'staff') { const m = (r.data && r.data.map) || {}; if (JSON.stringify(m) !== JSON.stringify(db.staff)) { db.staff = m; ch++; } } return; }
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
        if (kind === 'setting') { if (isOwner()) rows.push({ business_id: HUB.bid, kind, id, data: id === 'staff' ? { map: db.staff } : db.setting, deleted: false }); return; }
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
      const ch = await pull(); S.first = true; VER++; Store.write(); if (ch && !document.querySelector('.ovl.show,.qshScan,.qshExcel') && PAGE !== 'sell') render();
    } catch (e) { console.log('sync', e); }
    finally { busy = false; note(); } Online.later();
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
function openSheet(title, html) { LNS = null; $('shTitle').textContent = title; $('shBody').innerHTML = html; $('sheet').classList.add('show'); }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
$('langPop').addEventListener('click', e => { if (e.target === $('langPop')) $('langPop').classList.remove('show'); });

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, FILTER = '', QRY = '', MON = dayKey().slice(0, 7), STAB = '', SL = newSale();
const TITLES = { home: 'Dashboard', repairs: 'Repairing', repair: 'Repair', sell: 'New Sale', sales: 'Sales', sale: 'Sale', stock: 'Stock', item: 'Stock', makes: 'Making', stockins: 'Stock In', customers: 'Customers', customer: 'Customer', dues: 'Money Due', suppliers: 'Suppliers', supplier: 'Supplier', workers: 'Workers', worker: 'Worker', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings', cash: 'Cash count', replist: 'Reports', rep: 'Reports', staff: 'Staff', branches: 'Shops', orders: 'Online orders', store: 'Online store' };
const PARENT = { repair: 'repairs', sale: 'sales', item: 'stock', customer: 'customers', dues: 'customers', supplier: 'suppliers', worker: 'workers', replist: 'reports', rep: 'replist', staff: 'settings', branches: 'settings', store: 'settings' };
const OWNER_PAGES = ['suppliers', 'supplier', 'workers', 'worker', 'expenses', 'reports', 'settings', 'replist', 'rep', 'staff', 'branches', 'store'];
const FIRST = { repairs: 'open', customers: 'all' };
const leaveForm = () => true;
function go(p, arg) {
  if (p === 'add') return addSheet();
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home';
  if (p === 'sell' && !may('sale')) { toast('The owner has not allowed this'); p = PAGE === 'sell' ? 'home' : PAGE; if (p === 'home') arg = null; else return; }
  if (p === 'cash' && !(cashOn() && may('close')) || p === 'orders' && !(storeOn() && may('sale'))) p = 'home'; if (p === 'repairs' && !repOn()) p = 'home'; if (p === 'makes' && !makeOn()) p = 'home';
  if (p === 'sell') { if (!isOwner() && !items(i => i.type !== 'old').length) { toast('First add your items in Stock'); p = 'stock'; } else if (arg) SL = Object.assign(newSale(), { custId: arg, name: C(arg).name || '', whole: wholeOn() && C(arg).type === 'wholesale' }); else if (PAGE !== 'sell' && SL.id) SL = newSale(); }
  if (p !== PAGE) { QRY = ''; FILTER = FIRST[p] || ''; if (['reports', 'expenses', 'worker'].includes(p)) MON = dayKey().slice(0, 7); }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  document.querySelectorAll('[data-need]').forEach(b => { b.style.display = { repair: repOn, make: makeOn, sale: () => may('sale'), cash: () => cashOn() && may('close'), store: () => storeOn() && may('sale') }[b.dataset.need]() ? '' : 'none'; });
  $('bizName').textContent = $('dName').textContent = shop();
  const html = PAGES[PAGE](ARG);
  $('pgTitle').textContent = PAGE === 'sell' && SL.id ? T('Edit sale') : PAGE === 'sale' && S(ARG).no ? T('Sale') + ' #' + S(ARG).no : PAGE === 'rep' && REPS[ARG] ? T(REPS[ARG].t) : PAGE === 'repair' && R(ARG).no ? T('Repair') + ' #' + R(ARG).no : T(TITLES[PAGE]);
  $('main').innerHTML = html; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  if (PAGE === 'sell') wireSell();
}
const searchBox = ph => `<input class="search" id="qry" placeholder="${T(ph || 'Search')}..." aria-label="${T(ph || 'Search')}" value="${esc(QRY)}">`;
const hit = a => !QRY.trim() || a.join(' ').toLowerCase().includes(QRY.trim().toLowerCase());
const chips = F => `<div class="chips">${F.map(([k, l, n]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}${n ? ' (' + n + ')' : ''}</button>`).join('')}</div>`;
const monthNav = () => `<div class="mn"><button data-mon="-1" aria-label="‹">‹</button><b>${niceMonth(MON)}</b><button data-mon="1" aria-label="›">›</button></div>`;
const tot = (l, v, c = '', big) => `<div class="tot ${big ? 'gt' : ''}"><span>${T(l)}</span><b class="${c}">${v}</b></div>`;
const btn = (x, l, cls = '') => `<button class="btn ${cls}" data-x="${x}">${l}</button>`;
const cname = o => o.custId ? C(o.custId).name || '-' : T('Cash customer');
const seeAll = (n, k) => n > k ? `<p class="hint">${T('Showing the latest')} ${k} / ${n}</p>` : '';
const rtag = r => `<span class="tag t-${TAG[r.status]}">${T(ST[r.status])}</span>${isLate(r) ? ` <span class="tag t-late">${T('Late')}</span>` : ''}`;
const rname = r => [r.thing, r.brand].filter(Boolean).join(' · ');
const repRow = r => row(`data-x="repair:${r.id}"`, `#${r.no} ${esc(rname(r))}`, [PAGE === 'customer' ? '' : esc(cname(r)), esc(r.fault || ''), closed(r) ? niceDay(r.doneDate) : r.due ? T('Give on') + ': ' + niceDay(r.due) : ''], repTotal(r) ? `<b>${money(repTotal(r))}</b>` : r.warr === 'yes' ? `<small class="g">${T('Under warranty')}</small>` : num(r.est) ? `<small>${T('Estimate')} ${money(r.est)}</small>` : '', '<br>' + rtag(r));
const owes = o => done(o) && netOf(o) > paidOf(o) && custBal(o.custId) > 0; // khate mein ikatthi raqam di ho to bhi theek
const saleRow = o => row(`data-x="sale:${o.id}"`, esc(PAGE === 'customer' ? listTxt(o.items) : cname(o)), [PAGE === 'customer' ? '' : esc(listTxt(o.items)), `#${o.no} · ${niceDay(o.date)}`], `<b>${money(o.total)}</b>`,
  o.status === 'cancelled' ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : (ix().sr[o.id] ? `<span class="tag t-booked">${T('Returned')}</span> ` : '') + (owes(o) ? `<span class="tag t-late">${T('Credit')}</span>` : ''));
const payRow = p => row(`data-x="pay:${p.id}"`, PAGE === 'customer' || PAGE === 'sale' || PAGE === 'repair' ? niceDay(p.date) : esc(cname(p)), [T(num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' · ' + T(p.method || 'Cash') + (PAGE === 'customer' ? p.saleId ? ' · ' + T('Sale') + ' #' + (S(p.saleId).no || '') : p.repairId ? ' · ' + T('Repair') + ' #' + (R(p.repairId).no || '') : '' : ''), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const custRow = c => { const b = custBal(c.id); return row(`data-x="cust:${c.id}"`, esc(c.name), [esc([c.type === 'wholesale' ? T('Wholesale') : '', c.phone].filter(Boolean).join(' · '))], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'Balance' : 'Advance')}</small>` : ''); };
const itemRow = p => `<div class="pw">${pic(p)}` + row(`data-x="item:${p.id}"`, esc(p.name), [p.type === 'old' ? '' : !num(p.rate) ? p.type === 'part' ? '' : `<span class="rd">${T('Rate is missing')}</span>` : money(p.rate) + (wholeOn() && num(p.wrate) ? ' · ' + T('Wholesale') + ' ' + money(p.wrate) : '')], `<b class="${lowP(p) || stkV(p.id) < 0 ? 'rd' : 'g'}">${fmtQ(stkV(p.id))} ${unitOf(p)}</b>`, lowP(p) ? `<span class="tag t-late">${T('Low')}</span>` : '') + '</div>';
const makeRow = o => row(`data-x="make:${o.id}"`, esc(lineTxt({ itemId: o.itemId, qty: o.qty })), [niceDay(o.date) + (o.workerId ? ' · ' + esc(W(o.workerId).name || '') : ''), esc(o.note || '')], isOwner() && num(o.qty) ? `<b>${money((cx().make[o.id] || 0) / num(o.qty))}</b>` : '', isOwner() ? `<small>${T('cost of one')}</small>` : '');
const inRow = o => row(`data-x="in:${o.id}"`, esc(SP(o.suppId).name || T('Market')), [esc(listTxt(o.items)), niceDay(o.date) + (o.note ? ' · ' + esc(o.note) : '')], isOwner() ? noRate(o) ? `<b class="rd">${T('No rate')}</b>` : `<b>${money(inTotal(o))}</b>` : '');
const expRow = e => row(`data-x="exp:${e.id}"`, esc(T(e.type)), [niceDay(e.date), esc(e.note || '')], `<b>${money(e.amount)}</b>`);
const card = (h, body, b = '') => `<div class="card"><h2><span>${h}</span>${b}</h2>${body}</div>`;
const saleHit = o => hit([o.no, o.total, cname(o), C(o.custId).phone, listTxt(o.items), o.items.map(i => i.sn || '').join(' '), o.note]);
const repHit = r => hit([r.no, cname(r), C(r.custId).phone, r.thing, r.brand, r.sn, r.fault]);

/* Repairing ka khulasa (client ke purane software jaisa): baqi kaam, is mahine de diye, mili raqam, baqaya */
function repStats(all) {
  const m = dayKey().slice(0, 7), gv = all.filter(r => closed(r) && monthOf(r.doneDate) === m), got = sum(list('payment').filter(p => p.repairId && monthOf(p.date) === m), p => p.amount), due = sum(all.filter(r => (closed(r) || r.status === 'ready') && custBal(r.custId) + (closed(r) ? 0 : repTotal(r)) > 0), r => Math.max(0, repTotal(r) - repPaid(r))), M = ' · ' + MONTHS[+m.slice(5) - 1];
  return `<div class="stats">${stat(2, 'Jobs left', all.filter(r => inShop(r) && r.status !== 'ready').length)}${stat(3, 'Handed over', money(sum(gv, repTotal)) + `<small>${M}</small>`)}${stat(1, 'Repair money received', money(got) + `<small>${M}</small>`)}${stat(4, 'Repair balance due', money(due))}</div>`;
}
function quick() {
  const q = []; if (isOwner()) q.push(['newItem', '🏷️', 'New item']);
  if (repOn() && may('repair')) q.push(['newRepair', '🛠️', 'New Repair']); if (may('sale')) q.push(['go:sell', '🧾', 'New Sale']); if (makeOn() && may('make')) q.push(['newMake', '⚙️', 'Make goods']); if (may('stockin')) q.push(['newIn', '📦', 'Stock In']);
  return q;
}
function addSheet() { openSheet(T('What do you want to write?'), quick().map(([x, i, l]) => `<button class="lopt" data-x="${x}">${i} ${T(l)}</button>`).join('') + `<button class="lopt" data-x="payAny">💵 ${T('Receive payment')}</button>`); }

const PAGES = {
  home() {
    const t = dayKey(), note = '<div id="syncNote" class="sync" style="display:none"></div>', rs = repOn() ? list('repair').filter(inBr) : [], open = rs.filter(inShop), ready = open.filter(r => r.status === 'ready'), late = open.filter(isLate).sort((a, b) => a.due.localeCompare(b.due));
    const sale = list('sale').filter(o => done(o) && o.date === t && inBr(o)), got = sum(list('payment').filter(p => p.date === t && inBr(p)), p => p.amount), due = sum(list('customer').map(c => custBal(c.id)).filter(b => b > 0), b => b), low = items(lowP), wait = ready.filter(r => r.readyDate && r.readyDate <= addDays(t, -15)), nr = isOwner() ? list('stockin').filter(noRate) : [];
    return `${note}${brBar(1)}${ordersNote()}<div class="stats">${repOn() ? stat(1, 'In repair', open.length - ready.length, 'repairs') + stat(3, 'Ready to give', ready.length, 'ready') : ''}${stat(2, 'Sale today', money(sum(sale, o => o.total)), 'sales')}${stat(4, 'Received today', money(got))}</div>
    <div class="quick">${(isOwner() ? quick().concat([['payAny', '💵', 'Receive payment']]) : quick()).map(([x, i, l]) => `<button data-x="${x}"><i>${i}</i>${T(l)}</button>`).join('')}</div>
    ${due > 0 ? `<div class="card">${row('data-go="dues"', '💰 ' + T('Money Due'), [T('To take from customers')], `<b class="rd">${money(due)}</b>`)}</div>` : ''}
    ${nr.length ? card('⚠️ ' + T('Write the buying rate'), nr.slice(0, 5).map(inRow).join('')) : ''}
    ${late.length ? card('⏰ ' + T('Late repairs'), late.slice(0, 6).map(repRow).join('')) : ''}
    ${ready.length ? card('✅ ' + T('Ready to give'), ready.sort((a, b) => byNo(b, a)).slice(0, 6).map(repRow).join('')) : ''}
    ${wait.length ? `<div class="sync warn">${wait.length} ${T('ready jobs not taken for 15 days')}</div>` : ''}
    ${low.length ? card('📉 ' + T('Stock is low'), low.slice(0, 8).map(itemRow).join('')) : ''}`;
  },
  repairs() {
    const all = list('repair').filter(inBr), n = s => all.filter(r => r.status === s).length, open = all.filter(inShop), f = FILTER || 'open';
    const rs = all.filter(r => (QRY.trim() ? true : f === 'open' ? inShop(r) : f === 'closed' ? closed(r) : r.status === f) && repHit(r)).sort((a, b) => f === 'closed' ? String(b.doneDate).localeCompare(a.doneDate) || byNo(a, b) : byNo(a, b));
    return `${brBar(1)}<button class="btn full tb0" data-x="newRepair">＋ ${T('New Repair')}</button>${QRY ? '' : repStats(all)}${searchBox('Token, name, phone or serial')}${chips([['open', 'All in shop', open.length], ['got', 'Taken in', n('got')], ['work', 'In repair', n('work')], ['wait', 'Waiting', n('wait')], ['ready', 'Ready', n('ready')], ['closed', 'Finished']])}<div class="card">${rs.slice(0, 150).map(repRow).join('') || empty()}${seeAll(rs.length, 150)}</div>`;
  },
  repair(id) {
    const r = db.repair[id]; if (!r) { PAGE = 'repairs'; FILTER = 'open'; return PAGES.repairs(); }
    const c = C(r.custId), own = isOwner(), cl = closed(r), t = repTotal(r), paid = repPaid(r), pays = list('payment').filter(p => p.repairId === id).sort(byDate), wEnd = r.status === 'given' && num(r.wdays) ? addDays(r.doneDate, num(r.wdays)) : '';
    const step = r.status === 'got' ? btn('rst:work', '🛠️ ' + T('Start repair')) : r.status === 'work' ? btn('rst:ready', '✓ ' + T('Mark ready'), 'green') + btn('rwait', '⏸️ ' + T('Waiting'), 'ghost') : r.status === 'wait' ? btn('rst:work', '🛠️ ' + T('Start again')) : r.status === 'ready' ? btn('rgive', '🤝 ' + T('Give to customer'), 'green') + btn('rst:work', '↩ ' + T('Not ready yet'), 'ghost') : '';
    const wa1 = r.status === 'ready' ? btn('rwa:ready', '💬 ' + T('Tell customer it is ready'), 'wa') : !cl && num(r.est) ? btn('rwa:est', '💬 ' + T('Send estimate'), 'wa') : '';
    return `<div class="card"><h2><span>${esc(rname(r))}</span>${cl && !own ? '' : btn('redit', T('Edit'), 'sm ghost')}</h2>${rtag(r)}${r.warr === 'yes' ? ` <span class="tag t-ready">${T('Under warranty')}</span>` : ''}
      ${kv([['Customer', c.name], ['Phone', c.phone], ['Problem', r.fault], ['Serial no.', r.sn], ['Came with', r.acc], ['Received on', niceDay(r.date)], !cl && r.due && ['Give on', niceDay(r.due)], num(r.est) && ['Estimate', money(r.est)], ['Worker', W(r.workerId).name], r.status === 'wait' && ['Waiting for', r.waitNote], cl && ['Given on', niceDay(r.doneDate)], ['Reason', r.reason], wEnd && ['Repair warranty till', niceDay(wEnd), wEnd >= dayKey() ? 'g' : 'mu'], r.saleId && ['Sold on bill', '#' + (S(r.saleId).no || '')], r.oldId && ['Repaired before', '#' + (R(r.oldId).no || '')], ['Note', r.note], ['Written by', r.by]])}
      <div class="btns">${step}${wa1}</div><div class="btns">${btn('rslip', '🎫 ' + T('Token slip'), 'ghost')}${cl || r.status === 'ready' ? btn('rbill', '🧾 ' + T('View bill'), 'ghost') : ''}<button class="btn ghost" data-x="cust:${r.custId}">👤 ${T('Customer account')}</button></div></div>
    ${card(T('Parts used'), (r.parts || []).map((i, n) => row(cl && !own ? '' : `data-x="rpart:${n}"`, esc(i.itemId ? I(i.itemId).name || '-' : i.name), [fmtQ(i.qty) + ' × ' + fmt(i.rate) + (i.itemId ? '' : ' · ' + T('Not from stock'))], `<b>${money(amtOf(i))}</b>`)).join('') || empty('No parts written yet'), cl ? '' : btn('rpart:new', '＋ ' + T('Add part'), 'sm'))}
    ${card(T('Bill'), `${r.warr === 'yes' ? `<p class="hint">${T('This job is under warranty, so the customer pays nothing.')}</p>` : `${tot('Parts', money(partsAmt(r)))}${tot(r.status === 'back' ? 'Checking fee' : 'Repair charges', money(r.labour))}${num(r.disc) ? tot('Discount', neg(r.disc)) : ''}`}${tot('Total', money(t), '', 1)}${pays.map(payRow).join('')}${paid ? tot(cl ? 'Received' : 'Advance', money(paid), 'g') : ''}${t - paid > 0 ? tot('Left to pay', money(t - paid), 'rd') : t - paid < 0 && (cl || t) ? tot('To return', money(paid - t), 'rd') : ''}
      <div class="btns">${(cl && !own) || r.warr === 'yes' ? '' : btn('rlab', '✏️ ' + T('Repair charges'), 'ghost')}${btn('rpay', '＋ ' + T('Receive payment'), 'green')}</div>`)}
    ${own ? (() => { const k = repCost(r), pf = t - k.all; return card('📈 ' + T('Profit on this job'), `${tot('Cost of parts', neg(k.p))}${k.x ? tot('Other cost', neg(k.x)) : ''}${k.s ? tot('Worker share', neg(k.s)) : ''}${tot(pf < 0 ? 'Loss' : 'Profit', money(Math.abs(pf)), pf < 0 ? 'rd' : 'g', 1)}`, btn('rcost', T('Edit'), 'sm ghost')); })() : ''}
    <div class="btns">${!cl ? btn('rback', '↩ ' + T('Return without repair'), 'ghost') : r.status === 'given' ? btn('ragain', '🔁 ' + T('Came back again'), 'ghost') : ''}${cl && own ? btn('ropen', T('Open this job again'), 'ghost') : ''}${own ? btn('rdel', T('Delete'), 'red') : ''}</div>`;
  },
  sales() {
    const os = list('sale').filter(o => (!FILTER || (FILTER === 'credit' ? owes(o) : o.status === 'cancelled')) && inBr(o) && saleHit(o) && sfHit(o)).sort((a, b) => byDate(a, b)), t = os.filter(o => done(o) && o.date === dayKey());
    return `<div class="btns tb0"><button class="btn" data-x="go:sell">＋ ${T('New Sale')}</button>${btn('sfilter', '🔎 ' + T('Date or amount'), 'ghost')}</div>${brBar(1)}${searchBox('Bill no., name, item or serial')}${sfNote(os)}${chips([['', 'All'], ['credit', 'Credit'], ['cancelled', 'Cancelled']])}${t.length && !FILTER && !sfOn() ? `<div class="stats">${stat(1, 'Bills today', t.length)}${stat(2, 'Sale today', money(sum(t, o => o.total)))}</div>` : ''}<div class="card">${os.slice(0, 150).map(saleRow).join('') || empty()}${seeAll(os.length, 150)}</div>`;
  },
  sale(id) {
    const o = db.sale[id]; if (!o) { PAGE = 'sales'; FILTER = ''; return PAGES.sales(); }
    const c = C(o.custId), can = o.status === 'cancelled', own = isOwner(), pays = list('payment').filter(p => p.saleId === id).sort(byDate), paid = paidOf(o), rt = list('ret').filter(x => x.saleId === id).sort(byDate), net = netOf(o), left = net - paid, cost = own && !can ? (cx().sale[id] || 0) - sum(rt, x => cx().ret[x.id]) : 0;
    const wt = i => num(i.wty) ? (e => `<span class="${e >= dayKey() ? 'g' : 'rd'}">${T(e >= dayKey() ? 'Warranty till' : 'Warranty ended')} ${niceDay(e)}</span>`)(plusMonths(o.date, num(i.wty))) : '';
    return `<div class="card"><h2><span>${esc(cname(o))}</span>${can || rt.length || !own ? '' : btn('sedit', T('Edit'), 'sm ghost')}</h2>${can ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : ''}${o.whole ? `<span class="tag t-booked">${T('Wholesale')}</span>` : ''}
      ${kv([['Phone', c.phone], ['Date', niceDay(o.date)], ['Note', o.note], ['Reason', o.reason], ['Written by', o.by]])}
      <div class="btns">${btn('sbill', '🧾 ' + T('View bill'))}${o.custId ? `<button class="btn ghost" data-x="cust:${o.custId}">👤 ${T('Customer account')}</button>` : ''}</div></div>
    ${card(T('Items'), `${o.items.map((i, n) => row('', esc(I(i.itemId).name || '-'), [fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)) + ' × ' + fmt(i.rate), i.sn ? T('Serial no.') + ': ' + esc(i.sn) : '', wt(i)], `<b>${money(amtOf(i))}</b>`, repOn() && !can && num(i.wty) ? `<br><button class="lnk" data-x="swarr:${n}">🛠️ ${T('Take for repair')}</button>` : '')).join('')}${num(o.disc) ? tot('Discount', neg(o.disc)) : ''}${tot('Total', money(o.total), '', 1)}`)}
    ${rt.length ? card('↩ ' + T('Returned items'), rt.map(x => row(own ? `data-x="ret:${x.id}"` : '', esc(listTxt(x.items)), [niceDay(x.date) + ' · ' + T(x.good === 'no' ? 'Faulty' : 'Back in stock'), esc(x.note || '')], `<b class="rd">-${money(x.amount)}</b>`)).join('')) : ''}
    ${can ? '' : card(T('Payments'), `${pays.map(payRow).join('') || empty()}${tot('Received on this bill', money(paid), 'g')}${left > 0 ? tot('Left on this bill', money(left), 'rd') : left < 0 ? tot('To return', money(-left), 'rd') : ''}`, o.custId ? btn('spay1', '＋ ' + T('Receive payment'), 'sm') : '')}
    ${own && !can ? card('📈 ' + T('Profit on this bill'), `${tot('Cost of goods', neg(cost))}${tot(net - cost < 0 ? 'Loss' : 'Profit', money(Math.abs(net - cost)), net - cost < 0 ? 'rd' : 'g', 1)}`) : ''}
    ${own && !can ? `<div class="btns">${btn('sret', '↩ ' + T('Return items'), 'ghost')}${btn('scancel', T('Cancel bill'), 'red')}</div>` : ''}`;
  },
  stock() {
    const own = isOwner(), cats = catsOf(STAB), a = items(p => (STAB ? p.type === STAB : p.type !== 'old') && (!CAT || p.cat === CAT) && hit([p.name, p.code, p.cat])), off = items(p => !live(p) && (!STAB || p.type === STAB), 1), val = own ? sum(items(), p => Math.max(0, stkV(p.id)) * (cx().avg[p.id] || 0)) : 0;
    return `${own ? `<button class="btn full tb0" data-x="newItem">＋ ${T('Add item')}</button>` : ''}<details class="more"${MOREB ? ' open' : ''}><summary>⋯ ${T('More work')}</summary><div class="btns tb0">${own ? btn('many', '📋 ' + T('Add many items'), 'ghost') : ''}${btn('newIn', '📦 ' + T('Stock In'), 'ghost')}${makeOn() ? btn('newMake', '⚙️ ' + T('Make goods'), 'ghost') : ''}${btn('scanItem', '📷 ' + T('Scan'), 'ghost')}${own ? btn('excelIn', '📄 ' + T('Add from Excel'), 'ghost') : ''}${own && brOn() ? btn('move', '🔁 ' + T('Move stock'), 'ghost') : ''}${items(lowP).length ? btn('orderList', '📝 ' + T('Order list'), 'ghost') : ''}${own ? btn('delMany', '🗑️ ' + T('Delete items'), 'red') : ''}</div></details>${brBar(1)}
    ${own ? `<div class="stats">${stat(2, 'Stock value', money(val))}${stat(4, 'Low items', items(lowP).length)}</div>` : ''}
    <div class="chips">${(t => t.length > 1 ? [['', 'All'], ...t] : [])(Object.entries(typesOn())).map(([k, l]) => `<button data-tab="${k}" class="${STAB === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>${catChips(cats)}${searchBox('Name or barcode')}
    <button class="lnk vw" data-x="viewT">${LISTV ? '▦ ' + T('Show as boxes') : '☰ ' + T('Show as a list')}</button>
    <div class="card">${!a.length ? empty() : LISTV ? groupRows(a.slice(0, 300)) : `<div class="pg">${stockTiles(a).slice(0, 300).join('')}</div>`}${STAB === 'old' ? `<p class="hint">${T('Old or broken pieces you bought. Repair them with parts from Make goods, then sell them.')}</p>` : ''}</div>${off.length ? `<button class="lnk" data-x="offT">${OFFT ? '▾' : '▸'} ${T('Hidden items')} (${off.length})</button>${OFFT ? card('', off.map(itemRow).join('')) : ''}` : ''}`;
  },
  item(id) {
    const p = db.item[id]; if (!p) { PAGE = 'stock'; return PAGES.stock(); }
    const own = isOwner(), u = unitOf(p), ev = [], from = addDays(dayKey(), -90), add = (o, t, q, x, s) => { if (o.date >= from && q && inBr(o)) ev.push({ date: o.date, at: o.at, t, q, x, s }); }, inn = a => sum((a || []).filter(i => i.itemId === id), i => i.qty);
    list('stockin').forEach(o => add(o, 'Came', inn(o.items), 'in:' + o.id, SP(o.suppId).name));
    list('make').forEach(o => { if (o.itemId === id) add(o, 'Made', num(o.qty), 'make:' + o.id, W(o.workerId).name); add(o, 'Used in making', -inn(o.used), 'make:' + o.id, I(o.itemId).name); });
    list('sale').forEach(o => { if (done(o)) add(o, 'Sold', -inn(o.items), 'sale:' + o.id, cname(o) + ' #' + o.no); });
    list('ret').forEach(o => { if (o.good !== 'no') add(o, 'Returned', inn(o.items), 'sale:' + o.saleId, ''); });
    list('repair').forEach(r => (r.parts || []).forEach(i => { if (i.itemId === id) add({ date: i.date || r.date, at: r.at, br: r.br }, 'Used in repair', -num(i.qty), 'repair:' + r.id, rname(r) + ' #' + r.no); }));
    list('adjust').forEach(o => { if (o.itemId === id) add(o, o.tr ? 'Moved' : 'Count corrected', num(o.qty), own ? 'adj:' + o.id : '', o.note); });
    ev.sort(byDate); const av = own ? cx().avg[id] || 0 : 0, n = canMakeN(p), mk = makeOn() && p.type !== 'part' && p.type !== 'old', pc = own && mk && (p.recipe || []).length ? pieceCost(p) : null;
    return `<div class="card"><h2><span>${esc(p.name)}</span>${own ? btn('iedit', T('Edit'), 'sm ghost') : ''}</h2>${bigPic(p)}${tot('In stock', fmtQ(stockOf(id)) + ' ' + u, lowP(p) || stockOf(id) < 0 ? 'rd' : 'g', 1)}${brOn() ? brAll().map(b => tot('', `${esc(b.n)}: ${fmtQ(stockOf(id, b.id))}`)).join('') : ''}
      ${kv([['Type', T(ITYPES[p.type])], ['Category', p.cat], ['Barcode', p.code], p.type !== 'old' && ['Sale rate', money(p.rate)], wholeOn() && num(p.wrate) && ['Wholesale rate', money(p.wrate)], num(p.wty) && ['Warranty', p.wty + ' ' + T('months')], own && av && ['Average cost', money(av)], own && av && p.type !== 'old' && ['Profit on one', money(num(p.rate) - av), num(p.rate) < av ? 'rd' : 'g'], num(p.low) && ['Warn when less than', fmtQ(p.low) + ' ' + u]])}
      <div class="btns">${mk ? btn('newMake:' + id, '⚙️ ' + T('Make goods')) : btn('newIn:' + id, '📦 ' + T('Stock In'))}${own ? btn('icount', '⚖️ ' + T('Correct the count'), 'ghost') : ''}${own ? btn('iphoto', '🖼️ ' + T('Photo'), 'ghost') + btn('ivar', '＋ ' + T('Size / colour'), 'ghost') : ''}${btn('ilabel', '🏷️ ' + T('Barcode label'), 'ghost')}${own ? btn('idel', '🗑️ ' + T('Delete'), 'red') : ''}</div></div>${sibs(p)}
    ${mk ? card('⚙️ ' + T('Parts in one piece'), `${(p.recipe || []).map(i => row(`data-x="item:${i.itemId}"`, esc(I(i.itemId).name || '-'), [fmtQ(i.qty) + ' ' + unitOf(I(i.itemId))], own ? `<b>${money(num(i.qty) * (cx().avg[i.itemId] || 0))}</b>` : '')).join('') || empty('Write the parts once, then making is one step')}${pc ? tot('Labour of one piece', money(pc.lab)) + tot('One piece costs', money(pc.all), '', 1) : ''}${n !== null ? `<p class="hint">${T('From the parts in stock you can make')}: <b>${n}</b></p>` : ''}`, own ? btn('irecipe', T('Edit'), 'sm ghost') : '') : ''}
    ${card(T('History') + ' <small class="mu">· ' + T('90 days') + '</small>', ev.slice(0, 80).map(e => row(e.x ? `data-x="${e.x}"` : '', T(e.t), [niceDay(e.date), esc(e.s || '')], `<b class="${e.q < 0 ? 'rd' : 'g'}">${e.q > 0 ? '+' : ''}${fmtQ(e.q)}</b>`)).join('') || empty())}`;
  },
  makes() {
    const ms = list('make').filter(o => inBr(o) && hit([I(o.itemId).name, W(o.workerId).name, o.note])).sort(byDate), can = items(p => (p.recipe || []).length);
    return `${may('make') ? `<button class="btn full tb0" data-x="newMake">＋ ${T('Make goods')}</button>` : ''}${brBar(1)}${can.length ? card(T('Can be made now'), can.map(p => row(`data-x="item:${p.id}"`, esc(p.name), [T('In stock') + ': ' + fmtQ(stockOf(p.id)), isOwner() ? T('One piece costs') + ' ' + money(pieceCost(p).all) : ''], `<b class="${canMakeN(p) ? 'g' : 'rd'}">${canMakeN(p)}</b>`)).join('')) : ''}${searchBox()}${card(T('Made'), ms.slice(0, 100).map(makeRow).join('') + seeAll(ms.length, 100) || empty())}`;
  },
  stockins() {
    const a = list('stockin').filter(o => inBr(o) && hit([SP(o.suppId).name, listTxt(o.items), o.note])).sort(byDate);
    return `${may('stockin') ? `<button class="btn full tb0" data-x="newIn">＋ ${T('Stock In')}</button>` : ''}${brBar(1)}${searchBox()}<div class="card">${a.slice(0, 150).map(inRow).join('') || empty()}${seeAll(a.length, 150)}</div>`;
  },
  customers() {
    const cs = list('customer').filter(c => (FILTER !== 'wholesale' && FILTER !== 'retail' || (c.type || 'retail') === FILTER) && hit([c.name, c.phone, c.address])).sort(byName);
    return `<div class="btns tb0">${btn('newCust', '＋ ' + T('Add customer'))}${btn('go:dues', '💰 ' + T('Money Due'), 'ghost')}</div>${searchBox()}${wholeOn() ? chips([['all', 'All'], ['retail', 'Retail'], ['wholesale', 'Wholesale']]) : ''}<div class="card">${cs.slice(0, 200).map(custRow).join('') || empty()}${seeAll(cs.length, 200)}</div>`;
  },
  dues() {
    const cs = list('customer').filter(c => custBal(c.id) > 0 && hit([c.name, c.phone])).sort((a, b) => custBal(b.id) - custBal(a.id));
    return `<div class="stats">${stat(4, 'To take', money(sum(cs, c => custBal(c.id))))}${stat(2, 'Customers', cs.length)}</div>${searchBox()}<div class="card">${cs.map(custRow).join('') || empty('Nobody owes you')}</div>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) { PAGE = 'customers'; return PAGES.customers(); }
    const b = custBal(id), f = k => list(k).filter(o => o.custId === id), rs = f('repair').sort(byNo), os = f('sale').sort(byDate), ps = f('payment').sort(byDate);
    return `<div class="card"><h2><span>${esc(c.name)}</span>${btn('cedit', T('Edit'), 'sm ghost')}</h2>${tot(b < 0 ? 'Advance' : 'Balance', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}${kv([['Phone', c.phone], ['Address', c.address], wholeOn() && ['Type', T(CTYPES[c.type] || 'Retail')], num(c.open) && ['Old balance', money(c.open)], ptsOn() && ['Points', fmt(ptsOf(id))], ['Note', c.note]])}
      <div class="btns">${btn('cpay', '＋ ' + T('Receive payment'), 'green')}${btn('sellto:' + id, '🧾 ' + T('New Sale'))}${repOn() ? btn('newRepair:' + id, '🛠️ ' + T('New Repair'), 'ghost') : ''}${btn('cstat', '📄 ' + T('Account paper'), 'ghost')}${b > 0 ? btn('cwa', '💬 ' + T('Send balance'), 'wa') : ''}</div></div>
    ${rs.length && repOn() ? card('🛠️ ' + T('Repairing'), rs.slice(0, 40).map(repRow).join('')) : ''}${os.length ? card('🧾 ' + T('Sales'), os.slice(0, 40).map(saleRow).join('') + seeAll(os.length, 40)) : ''}${card('💵 ' + T('Payments'), ps.slice(0, 40).map(payRow).join('') || empty())}`;
  },
  suppliers() {
    const a = list('supplier').filter(s => hit([s.name, s.phone])).sort(byName);
    return `<div class="stats">${stat(4, 'To pay', money(sum(a.map(s => suppBal(s.id)).filter(b => b > 0), b => b)))}</div><div class="btns tb0">${btn('newSupp', '＋ ' + T('Add supplier'))}${btn('go:stockins', '📦 ' + T('Stock In'), 'ghost')}</div>${searchBox()}<div class="card">${a.map(s => { const b = suppBal(s.id); return row(`data-x="supp:${s.id}"`, esc(s.name), [esc(s.phone || '')], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  supplier(id) {
    const s = db.supplier[id]; if (!s) { PAGE = 'suppliers'; return PAGES.suppliers(); }
    const b = suppBal(id), a = list('stockin').filter(o => o.suppId === id).sort(byDate), ps = list('spay').filter(p => p.suppId === id).sort(byDate);
    return `<div class="card"><h2><span>${esc(s.name)}</span>${btn('fedit', T('Edit'), 'sm ghost')}</h2>${tot(b < 0 ? 'Advance' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}${kv([['Phone', s.phone], ['Address', s.address], num(K('s_' + id).open) && ['Old balance', money(K('s_' + id).open)], ['Note', s.note]])}<div class="btns">${btn('fpay', '💵 ' + T('Pay supplier'), 'green')}${btn('newIn:~' + id, '📦 ' + T('Stock In'))}</div></div>
    ${card('📦 ' + T('Stock In'), a.slice(0, 60).map(inRow).join('') || empty())}${card('💵 ' + T('Payments'), ps.slice(0, 60).map(p => row(`data-x="spayE:${p.id}"`, niceDay(p.date), [T(p.method || 'Cash'), esc(p.note || '')], `<b>${money(p.amount)}</b>`)).join('') || empty())}`;
  },
  workers() {
    const a = list('worker').sort((x, y) => live(y) - live(x) || byName(x, y));
    return `<div class="stats">${stat(4, 'To pay workers', money(sum(a.map(w => wkBal(w.id)).filter(b => b > 0), b => b)))}</div><button class="btn full tb0" data-x="newWorker">＋ ${T('Add worker')}</button><div class="card">${a.map(w => { const b = wkBal(w.id); return row(`data-x="worker:${w.id}"`, esc(w.name), [live(w) ? esc(w.phone || '') : T('Left work')], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  worker(id) {
    const w = db.worker[id]; if (!w) { PAGE = 'workers'; return PAGES.workers(); }
    const k = K('w_' + id), b = wkBal(id), m = o => o.workerId === id && monthOf(o.date) === MON, sh = asOf(k.share, dayKey()), rs = list('repair').filter(r => r.workerId === id && closed(r) && monthOf(r.doneDate) === MON).sort((x, y) => String(y.doneDate).localeCompare(x.doneDate)), mk = list('make').filter(m).sort(byDate), er = list('wearn').filter(m).sort(byDate), ps = list('wpay').filter(m).sort(byDate);
    return `<div class="card"><h2><span>${esc(w.name)}</span>${btn('wedit', T('Edit'), 'sm ghost')}</h2>${tot(b < 0 ? 'Advance' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}${kv([['Phone', w.phone], num(k.salary) && ['Monthly salary', money(k.salary)], sh && repOn() && ['Share of repair charges', sh + '%'], num(k.open) && ['Old balance', money(k.open)]])}
      <div class="btns">${btn('wpay', '💵 ' + T('Pay worker'), 'green')}${btn('wearn', '＋ ' + T('Salary or wage'))}${btn('wwa', '💬 ' + T('Send account'), 'wa')}</div></div>${monthNav()}
    <div class="stats">${stat(2, 'Earned', money(wkEarn(id, MON)))}${stat(3, 'Paid', money(wkPaid(id, MON)))}</div>
    ${mk.length ? card('⚙️ ' + T('Made'), mk.map(o => row(`data-x="make:${o.id}"`, esc(lineTxt({ itemId: o.itemId, qty: o.qty })), [niceDay(o.date)], `<b>${money(labOf(o))}</b>`)).join('')) : ''}${rs.length ? card('🛠️ ' + T('Repairing'), rs.map(r => row(`data-x="repair:${r.id}"`, `#${r.no} ${esc(rname(r))}`, [niceDay(r.doneDate) + ' · ' + T('Repair charges') + ' ' + money(r.warr === 'yes' ? 0 : r.labour)], `<b>${money(shareOf(r))}</b>`)).join('')) : ''}
    ${er.length ? card(T('Salary or wage'), er.map(o => row(`data-x="wearnE:${o.id}"`, T(EARN[o.type] || 'Salary'), [niceDay(o.date), esc(o.note || '')], `<b class="${num(o.amount) < 0 ? 'rd' : ''}">${money(o.amount)}</b>`)).join('')) : ''}${card('💵 ' + T('Payments'), ps.map(p => row(`data-x="wpayE:${p.id}"`, niceDay(p.date), [T(p.method || 'Cash'), esc(p.note || '')], `<b>${money(p.amount)}</b>`)).join('') || empty())}`;
  },
  expenses() {
    const a = list('expense').filter(e => monthOf(e.date) === MON && inBr(e)).sort(byDate);
    return `${monthNav()}${brBar(1)}<div class="stats">${stat(4, 'Total', money(sum(a, e => e.amount)))}</div><button class="btn full tb0" data-x="newExp">＋ ${T('Add expense')}</button><div class="card">${a.map(expRow).join('') || empty()}</div>`;
  },
  reports() {
    const m = d => monthOf(d) === MON, x = cx(), sl = list('sale').filter(o => done(o) && m(o.date) && inBr(o)), rt = list('ret').filter(o => m(o.date) && inBr(o)), rp = list('repair').filter(r => closed(r) && m(r.doneDate) && inBr(r)), rc = rp.map(repCost), mk = list('make').filter(o => m(o.date) && inBr(o)), f = k => sum(list(k).filter(o => m(o.date) && inBr(o)), o => o.amount);
    const sales = sum(sl, o => o.total), back = sum(rt, o => o.amount), gc = sum(sl, o => x.sale[o.id]) - sum(rt, o => x.ret[o.id]), gp = sales - back - gc, rr = sum(rp, repTotal), rcost = sum(rc, k => k.all), rpf = rr - rcost, adj = sum(list('adjust').filter(o => m(o.date) && !o.tr && inBr(o)), o => x.adj[o.id]), ex = f('expense'), we = f('wearn'), net = gp + rpf + adj - ex - we;
    const by = {}; sl.forEach(o => { const sub = sum(o.items, amtOf); o.items.forEach((i, n) => { const k = by[i.itemId] = by[i.itemId] || { q: 0, p: 0 }; k.q += num(i.qty); k.p += amtOf(i) - (sub ? amtOf(i) / sub * num(o.disc) : 0) - (x.line[o.id + '|' + n] || 0); }); });
    const md = {}; mk.forEach(o => { const k = md[o.itemId] = md[o.itemId] || { q: 0, c: 0 }; k.q += num(o.qty); k.c += x.make[o.id] || 0; }); const th = {}; rp.forEach((r, n) => { const k = th[r.thing] = th[r.thing] || { q: 0, p: 0 }; k.q++; k.p += repTotal(r) - rc[n].all; });
    const buy = sum(list('stockin').filter(o => m(o.date) && !o.suppId && inBr(o)), inTotal) + f('spay'), pay = f('payment'), wp = f('wpay'), top = (o, n) => Object.entries(o).sort((a, b) => b[1].p - a[1].p).slice(0, n), pr = v => `<b class="${v < 0 ? 'rd' : 'g'}">${money(v)}</b>`;
    return `<button class="btn full tb0" data-x="go:replist">📊 ${T('All reports')}</button>${monthNav()}${brBar(1)}<div class="card">${tot(net < 0 ? 'Loss' : 'Net profit', money(Math.abs(net)), net < 0 ? 'rd' : 'g', 1)}</div>
    ${card('🧾 ' + T('Goods sold'), `${tot('Sales', money(sales))}${back ? tot('Returned items', neg(back)) : ''}${tot('Cost of goods', neg(gc))}${tot('Profit', money(gp), gp < 0 ? 'rd' : 'g', 1)}`)}
    ${rp.length ? card('🛠️ ' + T('Repairing') + ` (${rp.length})`, `${tot('Repair bills', money(rr))}${tot('Cost of parts', neg(sum(rc, k => k.p)))}${sum(rc, k => k.x) ? tot('Other cost', neg(sum(rc, k => k.x))) : ''}${tot('Worker share', neg(sum(rc, k => k.s)))}${tot('Profit', money(rpf), rpf < 0 ? 'rd' : 'g', 1)}`) : ''}
    ${card(T('Shop costs'), `${tot('Expenses', neg(ex))}${tot('Salary or wage', neg(we))}${adj ? tot('Stock count difference', money(adj)) : ''}`)}
    ${card('💵 ' + T('Cash this month'), `${tot('Received from customers', money(pay), 'g')}${tot('Paid for stock', neg(buy))}${tot('Paid to workers', neg(wp))}${tot('Expenses', neg(ex))}${tot('Cash left', money(pay - buy - wp - ex), pay - buy - wp - ex < 0 ? 'rd' : 'g', 1)}`)}
    ${mk.length ? card('⚙️ ' + T('Made this month'), Object.entries(md).map(([i, k]) => row(`data-x="item:${i}"`, esc(I(i).name || '-'), [T('One piece costs') + ' ' + money(k.q ? k.c / k.q : 0)], `<b>${fmtQ(k.q)}</b>`)).join('')) : ''}
    ${sl.length ? card(T('Best items'), top(by, 10).map(([i, k]) => row(`data-x="item:${i}"`, esc(I(i).name || '-'), [T('Sold') + ' ' + fmtQ(k.q)], pr(k.p))).join('')) : ''}${rp.length ? card(T('Best repairs'), top(th, 8).map(([i, k]) => row('', esc(i), [k.q + ' ' + T('jobs')], pr(k.p))).join('')) : ''}`;
  },
  settings() {
    const s = db.setting, yn = [['yes', T('Yes')], ['no', T('No')]];
    return `<div class="card"><form id="setFrm" novalidate>${[{ k: 'name', l: 'Shop name' }, { k: 'phone', l: 'Phone', type: 'tel' }, { k: 'address', l: 'Address' }, { k: 'paper', l: 'Bill paper', type: 'select', opts: [['A4', 'A4'], ['80', '80 mm']] }, { k: 'billNote', l: 'Note at the end of bill', type: 'textarea' }, ...(repOn() ? [{ k: 'slipNote', l: 'Note on token slip', type: 'textarea' }, { k: 'days', l: 'Repair is ready in (days)', type: 'number' }, { k: 'repWarr', l: 'Repair warranty (days)', type: 'number' }] : []), ...(HIDE.hide_repair ? [] : [{ k: 'repair', l: 'We do repairing', type: 'select', opts: yn }]), ...(HIDE.hide_make ? [] : [{ k: 'make', l: 'We make goods', type: 'select', opts: yn }]), ...(HIDE.hide_wholesale ? [] : [{ k: 'whole', l: 'We sell wholesale', type: 'select', opts: yn }]), ...moreSet(yn)].map(x => fieldHtml(x, s)).join('')}<button class="btn full" type="submit">${T('Save')}</button></form></div>${setLinks()}`;
  }
};

/* ---------- Bikri ka bill ---------- */
function newSale() { return { id: '', items: [], whole: false, tab: '', custId: '', name: '', phone: '', disc: '', pts: '', pay: 'cash', method: 'Cash', paid: '', date: dayKey(), note: '' }; }
const rateFor = (p, whole) => whole && num(p.wrate) ? num(p.wrate) : num(p.rate);
PAGES.sell = () => {
  const ed = !!SL.id, a = items(p => p.type !== 'old' && (!SL.tab || p.type === SL.tab) && (!CAT || p.cat === CAT) && hit([p.name, p.code, p.cat])), cats = catsOf(SL.tab);
  return `${brOn() && isOwner() && !ed ? brBar(0) : ''}<div class="card">${wholeOn() ? `<div class="seg big2"><button data-wh="" class="P ${SL.whole ? '' : 'on'}">${T('Retail')}</button><button data-wh="1" class="P ${SL.whole ? 'on' : ''}">${T('Wholesale')}</button></div>` : ''}<div class="scn">${searchBox('Name or barcode')}<button type="button" class="btn" data-x="scanSell" aria-label="${T('Scan')}">📷</button></div>
    <div class="chips">${[['', 'All'], ...Object.entries(ITYPES).filter(([k]) => k !== 'old' && items(p => p.type === k).length)].map(([k, l]) => `<button data-stab="${k}" class="${SL.tab === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>${catChips(cats)}
    <div class="pg">${isOwner() ? `<button data-x="sellNew" class="nw"><i>＋</i><b>${QRY.trim() && !a.length ? esc(QRY.trim()) : T('New item')}</b><small>${T('Write it yourself')}</small></button>` : ''}${groupTiles(a).slice(0, 300).join('')}</div>${a.length ? groupTiles(a).length > 300 ? `<p class="hint">${T('Search to find more items')}</p>` : '' : empty()}</div>
  ${SL.items.length ? `<button class="gob" data-x="goBill"><span>🧾 ${T('Go to bill')} (${fmtQ(sum(SL.items, i => num(i.qty)))})</span><b id="gobT"></b></button><div class="card" id="billTop"><h2><span>${T('Items')}</span><button class="btn sm ghost" data-x="moreIt">＋ ${T('Add more')}</button></h2>${SL.items.map((i, n) => `<div class="item"><div class="ih"><b>${esc(I(i.itemId).name || '-')}</b><button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button></div>
    <div class="three"><div class="fld"><label for="q${n}">${T('Quantity')}</label><input id="q${n}" data-i="${n}" data-k="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.qty)}"></div><div class="fld"><label for="r${n}">${T('Rate')}</label><input id="r${n}" data-i="${n}" data-k="rate" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.rate)}"${may('rate') ? '' : ' readonly'}></div><div class="fld"><label for="w${n}">${T('Warranty (months)')}</label><input id="w${n}" data-i="${n}" data-k="wty" type="number" inputmode="numeric" min="0" value="${esc(i.wty ?? '')}"></div></div>
    ${num(i.wty) || i.sn ? `<div class="fld"><input data-i="${n}" data-k="sn" value="${esc(i.sn || '')}" placeholder="${T('Serial no. (if any)')}" aria-label="${T('Serial no.')}"></div>` : ''}<div class="amt" id="amt${n}"></div></div>`).join('')}</div>` : `<p class="hint" style="text-align:center;margin-bottom:12px">${T('Press what the customer is buying')}</p>`}
  <div class="card">${tot('Total', '<span id="slTot"></span>', '', 1)}
    <div class="fld"><label for="fName">${T(SL.pay === 'cash' ? 'Customer (not needed for cash)' : 'Customer name')}</label><input id="fName" autocomplete="off" value="${esc(SL.name)}"></div><div class="sug" id="sug"></div>
    ${SL.name && !SL.custId || SL.pay === 'credit' && !SL.custId ? `<div class="fld"><label for="slPhone">${T('WhatsApp number')}</label><input id="slPhone" type="tel" value="${esc(SL.phone)}" placeholder="03XX XXXXXXX"></div>` : ''}
    ${ed ? `<p class="hint">${T('Change payments from the bill page.')}</p>` : `<div class="seg big2"><button data-pm="cash" class="P ${SL.pay === 'cash' ? 'on' : ''}">${T('Paid now')}</button>${may('credit') ? `<button data-pm="credit" class="P ${SL.pay === 'credit' ? 'on' : ''}">${T('Credit')}</button>` : ''}</div>`}
    <div class="two"><div class="fld"><label for="slDate">${T('Date')}</label><input id="slDate" type="date" value="${SL.date}"></div><div class="fld"><label for="slDisc">${T('Discount')}</label><input id="slDisc" type="number" inputmode="decimal" min="0" value="${esc(SL.disc)}"${may('disc') ? '' : ' readonly'}></div></div>${ptsBox()}
    ${ed ? '' : `<div class="two">${SL.pay === 'cash' ? '' : `<div class="fld"><label for="slPaid">${T('Some amount received')}</label><input id="slPaid" type="number" inputmode="decimal" min="0" value="${esc(SL.paid)}"></div>`}<div class="fld"><label for="slMethod">${T('Method')}</label><select id="slMethod">${opts(tOpts(METHODS), SL.method)}</select></div></div>`}
    <div class="fld"><label for="slNote">${T('Note')}</label><input id="slNote" value="${esc(SL.note)}"></div><button class="btn full" id="slSave">✓ ${T('Save bill')}</button></div>`;
};
let OBS = null;
function wireSell() {
  const box = $('main'), all = (q, f) => box.querySelectorAll(q).forEach(f), keep = () => { const y = scrollY; render(); scrollTo(0, y); };
  const draw = () => { SL.items.forEach((i, n) => { $('amt' + n).textContent = money(amtOf(i)); }); $('slTot').textContent = money(sum(SL.items, amtOf) - num(SL.disc) - ptsRs()); if ($('gobT')) $('gobT').textContent = $('slTot').textContent; };
  const reprice = w => { SL.whole = w; SL.items.forEach(i => { i.rate = rateFor(I(i.itemId), w); }); };
  all('[data-wh]', b => b.onclick = () => { reprice(!!b.dataset.wh); keep(); }); all('[data-stab]', b => b.onclick = () => { SL.tab = b.dataset.stab; CAT = ''; keep(); });
  all('[data-pick]', b => b.onclick = () => { pickItem(b.dataset.pick); keep(); });
  all('[data-less]', b => b.onclick = e => { e.stopPropagation(); const n = SL.items.findIndex(i => i.itemId === b.dataset.less); if (n < 0) return; if (num(SL.items[n].qty) > 1) SL.items[n].qty = num(SL.items[n].qty) - 1; else SL.items.splice(n, 1); keep(); });
  if (OBS) OBS.disconnect(); const bt = $('billTop'), gb = box.querySelector('.gob'); if (bt) { OBS = new IntersectionObserver(x => gb.classList.toggle('off', x[0].isIntersecting || x[0].boundingClientRect.top < 0), { rootMargin: '0px 0px -130px 0px' }); OBS.observe(bt); }
  all('[data-irem]', b => b.onclick = () => { SL.items.splice(+b.dataset.irem, 1); keep(); });
  all('[data-i]', el => { el.oninput = () => { SL.items[+el.dataset.i][el.dataset.k] = el.value; draw(); }; });
  all('[data-pm]', b => b.onclick = () => { SL.pay = b.dataset.pm; keep(); });
  $('fName').oninput = () => { SL.name = $('fName').value; SL.custId = ''; suggest(SL.name, SL.name, c => { SL.custId = c.id; SL.name = c.name; if (!SL.id && wholeOn() && c.type === 'wholesale' && !SL.whole) reprice(true); keep(); }); };
  $('fName').onchange = () => { if (SL.name && !SL.custId && !$('slPhone')) setTimeout(() => { if (PAGE === 'sell' && !SL.custId && !(document.activeElement && document.activeElement.tagName === 'INPUT')) keep(); }, 250); };
  [['slPhone', 'phone'], ['slDisc', 'disc'], ['slPts', 'pts'], ['slPaid', 'paid'], ['slNote', 'note'], ['slDate', 'date'], ['slMethod', 'method']].forEach(([e, k]) => { const el = $(e); if (el) el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { SL[k] = el.value; draw(); }; });
  $('slSave').onclick = saveSale; draw();
}
function pickItem(id) { const p = I(id), had = SL.items.find(i => i.itemId === p.id); if (had) had.qty = num(had.qty) + 1; else SL.items.push({ itemId: p.id, qty: 1, rate: rateFor(p, SL.whole), wty: num(p.wty) || '', sn: '' }); }
/* Stock se zyada ho to poochho. need = [{itemId, qty}], had = pehle se nikla hua (edit par) */
function enough(need, had, br) {
  if (br === undefined) br = curBr(); const stk = id => stockOf(id, br);
  const nd = {}; need.forEach(i => { if (i.itemId) nd[i.itemId] = (nd[i.itemId] || 0) + num(i.qty); }); (had || []).forEach(i => { if (i.itemId in nd) nd[i.itemId] -= num(i.qty); });
  const sh = Object.keys(nd).filter(p => nd[p] > 0 && nd[p] > stk(p) + 0.0001);
  return !sh.length || confirm(T('This is more than the stock. Save anyway?') + '\n' + sh.map(p => I(p).name + ': ' + fmtQ(stk(p)) + ' ' + unitOf(I(p))).join('\n'));
}
function saveSale() {
  const had = SL.id ? db.sale[SL.id] : null, its = SL.items.filter(i => num(i.qty) > 0).map(i => ({ itemId: i.itemId, qty: num(i.qty), rate: num(i.rate), wty: num(i.wty) || '', sn: String(i.sn || '').trim() })), name = SL.name.trim(), pRs = ptsRs(), disc = num(SL.disc) + pRs, tt = sum(its, amtOf) - disc;
  if (!its.length) return toast('Press what the customer is buying'); if (its.some(i => i.rate <= 0)) return toast('Rate is missing');
  if (disc < 0 || num(SL.paid) < 0) return toast('Amount cannot be negative'); if (tt < 0) return toast('Discount is more than the total');
  if (!name && (had ? tt > paidOf(had) : SL.pay !== 'cash')) { $('fName').focus(); return toast('Write the customer name'); }
  const paid = had ? 0 : SL.pay === 'cash' ? tt : num(SL.paid); if (paid > tt && !confirm(T('Received amount is more than the bill. Save anyway?'))) return;
  if (ptsBad()) return; if (!enough(its, had && done(had) ? had.items : [], had ? brOf(had) : undefined)) return;
  if (!may('credit') && SL.pay !== 'cash') return toast('The owner has not allowed this');
  const cid = SL.custId || (name ? custFor(name, SL.phone, SL.whole ? 'wholesale' : 'retail') : ''); if (cid === null) return;
  const o = put('sale', Object.assign({}, had || { no: nextNo('sale') }, { status: 'done', custId: cid, whole: SL.whole ? 1 : 0, date: SL.date || dayKey(), items: its, disc, total: tt, note: SL.note.trim() }, pRs || (had && had.pts) ? { pts: num(SL.pts), ptsRs: pRs } : {}, SL.ord ? { ord: SL.ord } : {}));
  if (had) list('payment').filter(p => p.saleId === o.id && (p.custId || '') !== cid).forEach(p => put('payment', Object.assign(p, { custId: cid })));
  if (paid) put('payment', { custId: cid, saleId: o.id, amount: paid, method: SL.method, date: o.date, note: '' });
  if (SL.ord) orderDone(SL.ord); SL = newSale(); toast('Saved'); PAGE = 'sale'; go('sale', o.id);
}
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
function suggest(nm, ph, pick) {
  const n = String(nm).trim().toLowerCase(), p = normPh(ph), cs = n.length < 2 && p.length < 4 ? [] : list('customer').filter(c => (n.length > 1 && String(c.name).toLowerCase().includes(n)) || (p.length > 3 && normPh(c.phone).includes(p))).slice(0, 4);
  $('sug').innerHTML = cs.map(c => `<button type="button" data-sug="${c.id}">👤 <b>${esc(c.name)}</b> ${esc(c.phone || '')} ${custBal(c.id) > 0 ? '· ' + T('Balance') + ' ' + money(custBal(c.id)) : ''}</button>`).join('');
  $('sug').querySelectorAll('button').forEach(b => b.onclick = () => pick(C(b.dataset.sug)));
}
/* Naam / number se customer: pehle se ho to wohi, warna naya */
function custFor(name, phone, type) {
  const ph = normPh(phone), all = list('customer'), low = name.toLowerCase(), same = all.filter(c => ph && normPh(c.phone) === ph), ex = same.find(c => c.name.trim().toLowerCase() === low) || (!ph && all.find(c => c.name.trim().toLowerCase() === low));
  if (ex) return ex.id;
  if (same[0] && confirm(T('This number is already saved for') + ': ' + same[0].name + '. ' + T('Use that customer?'))) return same[0].id;
  return put('customer', { name, phone: String(phone || '').trim(), address: '', type: type || 'retail', open: 0, note: '' }).id;
}

/* ---------- Forms ---------- */
const payF = (l, req) => ({ row: [{ k: 'amount', l, type: 'number', req }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] });
const custOpts = () => list('customer').sort((a, b) => (custBal(b.id) > 0) - (custBal(a.id) > 0) || byName(a, b)).map(c => [c.id, c.name + (c.phone ? ' · ' + c.phone : '')]);
const workerOpts = sel => list('worker').filter(w => live(w) || w.id === sel).sort(byName).map(w => [w.id, w.name]);
const itemOpts = f => items(f).map(p => [p.id, p.name + ' (' + fmtQ(stockOf(p.id)) + ' ' + unitOf(p) + ')']);
const noDel = () => { toast('This has records, so it cannot be deleted.'); return false; };
const onOff = l => ({ k: 'active', l, type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] });
const setCost = (id, v) => { if (db.cost[id] || Object.values(v).some(x => x !== '' && x !== undefined && !(Array.isArray(x) && !x.length))) put('cost', Object.assign({}, K(id), v, { id })); };
const delCost = id => { if (db.cost[id]) del('cost', id); };
function paymentForm(custId, ref, p) {
  if (!custId && !p && !list('customer').length) return toast('First add a customer');
  const bal = custId ? custBal(custId) : 0, dir = p && num(p.amount) < 0 ? 'out' : 'in';
  openForm(T(p ? 'Edit' : 'Receive payment') + (custId ? ' · ' + T(bal < 0 ? 'Advance' : 'Balance') + ' ' + money(Math.abs(bal)) : ''), [...(custId || p ? [] : [{ k: 'custId', l: 'Customer', type: 'select', opts: custOpts(), blank: 'Select', req: true, onchange: id => { const b = custBal(id); $('f_amount').value = b > 0 ? Math.round(b) : ''; } }]), payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'dir', l: 'Payment type', type: 'select', opts: [['in', T('Received')], ['out', T('Returned to customer')]] }] }, { k: 'note', l: 'Note' }],
    p ? Object.assign({}, p, { amount: Math.abs(p.amount), dir }) : { date: dayKey(), dir: 'in', amount: (ref && ref.left) || (custId && bal > 0 && !ref ? Math.round(bal) : '') }, v => {
      const cid = custId || v.custId || (p && p.custId) || '', amt = v.dir === 'out' ? -v.amount : v.amount, was = p ? num(p.amount) : 0;
      if (cid && !ref && !p && v.dir === 'in' && amt - was > Math.max(0, custBal(cid)) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
      put('payment', Object.assign({ saleId: (ref && ref.saleId) || '', repairId: (ref && ref.repairId) || '' }, p || {}, { custId: cid, amount: amt, method: v.method, date: v.date, note: v.note }));
    }, p && isOwner() ? () => del('payment', p.id) : null);
}
function itemForm(p, pre) {
  const k = p ? K(p.id) : {};
  openForm(T(p ? 'Edit' : 'Add item'), [{ k: 'name', l: 'Name', req: true, ph: 'Fast charger 20W' }, ...(p && p.grp ? [{ k: 'vn', l: 'Size / colour', req: true }] : []), { row: [{ k: 'type', l: 'Type', type: 'select', opts: mOpts(typesOn()) }, { k: 'unit', l: 'Unit', type: 'select', opts: mOpts(UNITS) }] }, { row: [{ k: 'rate', l: 'Sale rate', type: 'number' }, ...(wholeOn() ? [{ k: 'wrate', l: 'Wholesale rate', type: 'number' }] : [])] }, { row: [{ k: 'code', l: 'Barcode (if any)' }, { k: 'cat', l: 'Category', ph: T('Chargers') }] }, { html: codeBtns() }, { row: [{ k: 'openQty', l: p ? 'Stock at start' : 'Stock in hand', type: 'number' }, { k: 'openRate', l: 'Buying rate (if known)', type: 'number' }] }, { row: [{ k: 'wty', l: 'Warranty (months)', type: 'number' }, { k: 'low', l: 'Warn when less than', type: 'number' }] }, ...(storeOn() ? [{ k: 'web', l: 'Show in online store', type: 'select', opts: [['', T('Yes')], ['no', T('No')]] }] : []), ...(p ? [onOff('In use')] : [])],
    p ? Object.assign({}, p, { openRate: k.openRate }, p.grp ? { name: p.base } : {}) : Object.assign({ type: STAB || 'bought', unit: 'pcs', cat: CAT }, pre || {}), v => {
      const r = v.openRate; delete v.openRate; if (!(num(v.rate) > 0) && (v.type === 'made' || v.type === 'bought')) { $('f_rate').focus(); toast('Rate is missing'); return false; }
      if (codeTaken(v.code, p && p.id)) return false; if (p && p.grp) { const nb = v.name; v.base = nb; v.name = nb + ' · ' + v.vn; list('item').forEach(x => { if (x.grp === p.grp && x.id !== p.id && x.base !== nb) put('item', Object.assign({}, x, { base: nb, name: nb + ' · ' + x.vn })); }); }
      const n = put('item', Object.assign({ active: 'yes', recipe: [] }, p || {}, v)); setCost(n.id, { openRate: r }); if (!p) { PAGE = 'stock'; if (STAB && STAB !== v.type || v.type === 'old') STAB = v.type; }
    }, p ? () => { if (!dropItem(p.id)) return false; PAGE = 'stock'; } : null);
  wireCode(); if (!p || !photoOf(p)) symLive();
}
function countForm(id) {
  const p = I(id), br = vb() === '*' ? curBr() : vb(), have = stockOf(id, br);
  openForm(T('Correct the count') + ' · ' + p.name + (brOn() ? ' · ' + brName(br) : ''), [{ html: tot('In stock', fmtQ(have) + ' ' + unitOf(p)) }, { row: [{ k: 'now', l: 'How many are there really?', type: 'number', req: true, zero: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Reason', ph: '' }], { date: dayKey() }, v => { const d = r3(v.now - have); if (d) put('adjust', { itemId: id, qty: d, date: v.date, note: v.note, br }); });
}
/* Kai cheezon ki list (parts / aamad) ka chhota editor: arr = [{itemId, qty, rate?}] */
function linesEd(box, arr, f, o = {}) {
  const draw = () => {
    box.innerHTML = arr.map((i, n) => `<div class="ln ${o.rate ? 'r3' : ''} ${i.itemId === '+' ? 'nl' : ''}"><select data-n="${n}" data-k="itemId" aria-label="${T('Item')}">${opts((o.type && isOwner() ? [['+', '＋ ' + T('New item (write the name)')]] : []).concat(itemOpts(f), i.itemId && i.itemId !== '+' && !items(f).some(p => p.id === i.itemId) ? [[i.itemId, I(i.itemId).name || '-']] : []), i.itemId, T('Select'))}</select>${i.itemId === '+' ? `<input class="nm" data-n="${n}" data-k="nm" value="${esc(i.nm || '')}" placeholder="${T('Name of the new item')}" aria-label="${T('Name of the new item')}">` : ''}<input data-n="${n}" data-k="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.qty)}" placeholder="${T('Qty')}" aria-label="${T('Quantity')}">${o.rate ? `<input data-n="${n}" data-k="rate" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.rate ?? '')}" placeholder="${T('Rate')}" aria-label="${T('Rate')}">` : ''}<button type="button" class="x" data-del="${n}" aria-label="${T('Delete')}">✕</button></div>`).join('') + `<button type="button" class="lnk" data-more>＋ ${T('Add one more')}</button> &nbsp; <button type="button" class="lnk" data-scl>📷 ${T('Scan')}</button>`;
    LNS = code => { const p = byCode(code); if (!p) return null; const h = arr.find(i => i.itemId === p.id); if (h) h.qty = r3(num(h.qty) + 1); else { const e = arr.find(i => !i.itemId), n = { itemId: p.id, qty: 1 }; if (o.rate) n.rate = r2(cx().avg[p.id]) || ''; if (e) Object.assign(e, n); else arr.push(n); } draw(); return p; }; box.querySelector('[data-scl]').onclick = () => QshScan.open({ lang: LG(), many: true, on: c => { const p = LNS(c); return p ? '✓ ' + p.name : T('Not in your stock list') + ': ' + c; } });
    box.querySelectorAll('[data-k]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const i = arr[+el.dataset.n]; i[el.dataset.k] = el.value; if (el.dataset.k === 'itemId') { if (o.rate) i.rate = Math.round((cx().avg[i.itemId] || 0) * 100) / 100 || ''; draw(); if (i.itemId === '+') box.querySelector(`.nm[data-n="${el.dataset.n}"]`).focus(); } else if (o.on) o.on(); });
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { arr.splice(+b.dataset.del, 1); draw(); }); box.querySelector('[data-more]').onclick = () => { arr.push({ itemId: '', qty: '' }); draw(); };
    if (o.on) o.on();
  };
  draw(); return draw;
}
function cleanLines(arr, type) { // ek cheez do dafa ho to jama; adhoori line par rok
  const a = arr.filter(i => i.itemId || num(i.qty)); if (a.some(i => !i.itemId || !(num(i.qty) > 0))) { toast('Choose the item and write the quantity'); return null; }
  if (a.some(i => i.itemId === '+' && !(i.nm || '').trim())) { toast('Write the name of the new item'); return null; }
  a.forEach(i => { if (i.itemId === '+') { i.itemId = quickPut(i.nm, type).id; delete i.nm; } }); // apni likhi hui nayi cheez
  const m = new Map(); a.forEach(i => { const h = m.get(i.itemId); if (h) h.qty = r3(h.qty + num(i.qty)); else m.set(i.itemId, Object.assign({}, i, { qty: r3(i.qty) })); }); return [...m.values()];
}
const hidden = box => ({ html: `<div class="fld"><label>${T(box[1])}</label><div id="${box[0]}"></div></div>` });
function recipeForm(id) {
  const p = I(id), arr = JSON.parse(JSON.stringify(p.recipe || [])); if (!arr.length) arr.push({ itemId: '', qty: 1 });
  openForm(T('Parts in one piece') + ' · ' + p.name, [hidden(['lines', 'Parts for 1 piece']), { k: 'lab', l: 'Labour of one piece', type: 'number' }], { lab: asOf(K(id).lab, dayKey()) || '' }, v => {
    const a = cleanLines(arr, 'part'); if (!a) return false; put('item', Object.assign({}, p, { recipe: a.map(i => ({ itemId: i.itemId, qty: i.qty })) })); setCost(id, { lab: dated(K(id).lab, v.lab) });
  });
  linesEd($('lines'), arr, x => x.type !== 'old' && x.id !== id, { type: 'part' });
}
function makeForm(itemId, m) {
  const own = isOwner(), can = items(p => p.type === 'made' || p.type === 'bought'); if (!can.length) return own ? quickItem('made', p => makeForm(p.id)) : toast('First add the item that you make in Stock');
  const arr = m ? JSON.parse(JSON.stringify(m.used || [])) : [], k = m ? K('mk_' + m.id) : {}; let touched = !!m, draw;
  const fill = () => { if (touched) return; const p = I($('f_itemId').value), q = num($('f_qty').value) || 1; arr.length = 0; (p.recipe || []).forEach(i => arr.push({ itemId: i.itemId, qty: r3(num(i.qty) * q) })); if (!arr.length) arr.push({ itemId: '', qty: '' }); draw(); };
  openForm(T(m ? 'Edit' : 'Make goods'), [{ row: [{ k: 'itemId', l: 'What was made?', type: 'select', opts: can.map(p => [p.id, p.name]), blank: 'Select', req: true, onchange: fill }, { k: 'qty', l: 'How many?', type: 'number', req: true, onchange: fill }] }, ...(own && !m ? [{ html: `<button type="button" class="lnk" data-x="makeNew" style="margin:-4px 0 10px">＋ ${T('New item (write the name)')}</button>` }] : []), hidden(['lines', 'Parts used (all pieces together)']), { html: `<div id="mkSum" class="hint" style="margin-bottom:10px"></div>` }, { row: [{ k: 'workerId', l: 'Who made it?', type: 'select', opts: workerOpts(m && m.workerId), blank: 'No worker' }, { k: 'date', l: 'Date', type: 'date', req: true }] }, ...(own ? [{ row: [{ k: 'labour', l: 'Labour (empty = as set)', type: 'number', onchange: () => note() }, { k: 'extra', l: 'Other cost', type: 'number', onchange: () => note() }] }] : []), { k: 'note', l: 'Note' }],
    m ? Object.assign({}, m, { labour: k.labour, extra: k.extra }) : { itemId: itemId || '', qty: 1, date: dayKey() }, v => {
      const u = cleanLines(arr, 'part'); if (!u) return false; if (u.some(i => i.itemId === v.itemId)) { toast('The same item cannot be its own part'); return false; }
      if (!u.length && !confirm(T('No parts written. Save anyway?'))) return false; if (!enough(u, m ? m.used : [], m ? brOf(m) : undefined)) return false;
      const c = { labour: v.labour, extra: v.extra }; delete v.labour; delete v.extra; const o = put('make', Object.assign({}, m || {}, v, { used: u })); if (own) setCost('mk_' + o.id, c);
    }, m && own ? () => { del('make', m.id); delCost('mk_' + m.id); } : null);
  const note = () => { if (!$('mkSum') || !own) return; const q = num($('f_qty').value), it = $('f_itemId').value, lab = $('f_labour').value !== '' ? num($('f_labour').value) : $('f_workerId').value ? asOf(K(it).lab, $('f_date').value || dayKey()) * q : 0, all = sum(arr, i => num(i.qty) * (cx().avg[i.itemId] || 0)) + lab + num($('f_extra').value); $('mkSum').innerHTML = q > 0 && all ? `${T('One piece costs')}: <b>${money(all / q)}</b>` : ''; };
  draw = linesEd($('lines'), arr, p => p.id !== $('f_itemId').value, { on: note, type: 'part' }); $('f_workerId').onchange = note; $('lines').addEventListener('input', () => { touched = true; }); fill();
}
function stockinForm(arg, o) {
  const own = isOwner(), supp = String(arg || '').startsWith('~') ? arg.slice(1) : '', rt = o ? K('in_' + o.id).rates || {} : {}, arr = o ? o.items.map(i => ({ itemId: i.itemId, qty: i.qty, rate: rt[i.itemId] ?? '' })) : [{ itemId: supp ? '' : arg || '', qty: '', rate: supp || !arg || !own ? '' : r2(cx().avg[arg]) || '' }];
  if (!items().length && !own) return toast('First add your items in Stock');
  openForm(T(o ? 'Edit' : 'Stock In'), [hidden(['lines', own ? 'What came? (quantity and buying rate)' : 'What came?']), { html: '<div id="inSum"></div>' }, { row: [{ k: 'suppId', l: 'Supplier', type: 'select', opts: list('supplier').sort(byName).map(s => [s.id, s.name]), blank: 'Market', onchange: () => sm() }, { k: 'date', l: 'Date', type: 'date', req: true }] }, ...(own && !o ? [{ html: `<div id="inPay">${fieldHtml({ k: 'paid', l: 'Paid now', type: 'number' }, {})}</div>` }] : []), { k: 'note', l: 'Note' }],
    o || { date: dayKey(), suppId: supp }, v => {
      const a = cleanLines(arr, 'bought'); if (!a) return false; if (!a.length) { toast('Choose the item and write the quantity'); return false; }
      const paid = own && !o && v.suppId ? num($('f_paid').value) : 0; if (paid < 0 || a.some(i => num(i.rate) < 0)) { toast('Amount cannot be negative'); return false; }
      const n = put('stockin', Object.assign({}, o || {}, v, { items: a.map(i => ({ itemId: i.itemId, qty: i.qty })) }));
      if (own) { const r = {}; a.forEach(i => { if (num(i.rate)) r[i.itemId] = num(i.rate); }); put('cost', { id: 'in_' + n.id, rates: r }); } if (paid) put('spay', { suppId: v.suppId, amount: paid, method: 'Cash', date: v.date, note: '' });
    }, o && own ? () => { del('stockin', o.id); delCost('in_' + o.id); } : null);
  const sm = () => { if (own) $('inSum').innerHTML = tot('Total', money(sum(arr, i => num(i.qty) * num(i.rate)))); if ($('inPay')) $('inPay').style.display = $('f_suppId').value ? '' : 'none'; };
  linesEd($('lines'), arr, null, { rate: own, on: sm, type: 'bought' });
}
function customerForm(c) {
  openForm(T(c ? 'Edit' : 'Add customer'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, ...(wholeOn() ? [{ k: 'type', l: 'Type', type: 'select', opts: mOpts(CTYPES) }] : [])] }, { k: 'address', l: 'Address' }, { k: 'open', l: 'Old balance', type: 'number' }, { k: 'note', l: 'Note' }], c || { type: 'retail' }, v => {
    const ph = normPh(v.phone), same = ph && list('customer').find(x => normPh(x.phone) === ph && (!c || x.id !== c.id)); if (same && !confirm(T('This number is already saved for') + ': ' + same.name + '. ' + T('Save anyway?'))) return false; put('customer', Object.assign({ type: 'retail' }, c || {}, v));
  }, c && isOwner() ? () => { if (['sale', 'repair', 'payment', 'ret'].some(k => list(k).some(o => o.custId === c.id))) return noDel(); del('customer', c.id); PAGE = 'customers'; FILTER = 'all'; } : null);
}
function supplierForm(s) {
  openForm(T(s ? 'Edit' : 'Add supplier'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'open', l: 'Old balance to pay', type: 'number' }] }, { k: 'address', l: 'Address' }, { k: 'note', l: 'Note' }], s ? Object.assign({}, s, { open: K('s_' + s.id).open }) : {}, v => { const op = v.open; delete v.open; const n = put('supplier', Object.assign({}, s || {}, v)); setCost('s_' + n.id, { open: op }); },
    s ? () => { if (['stockin', 'spay'].some(k => list(k).some(o => o.suppId === s.id))) return noDel(); del('supplier', s.id); delCost('s_' + s.id); PAGE = 'suppliers'; } : null);
}
const outForm = (title, kind, base, o) => openForm(title, [payF('Amount', true), { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], o || { date: dayKey() }, v => { put(kind, Object.assign({}, o || {}, base, v)); }, o ? () => del(kind, o.id) : null);
function workerForm(w) {
  const k = w ? K('w_' + w.id) : {};
  openForm(T(w ? 'Edit' : 'Add worker'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'open', l: 'Old balance to pay', type: 'number' }] }, { row: [{ k: 'salary', l: 'Monthly salary (if any)', type: 'number' }, ...(repOn() ? [{ k: 'share', l: 'Share of repair charges %', type: 'number' }] : [])] }, ...(makeOn() ? [{ html: `<p class="hint" style="margin-bottom:10px">${T('Labour for making goods is written on each item, in Parts in one piece.')}</p>` }] : []), ...(w ? [onOff('Working now')] : [])], w ? Object.assign({}, w, { open: k.open, salary: k.salary, share: asOf(k.share, dayKey()) || '' }) : {}, v => {
    if (num(v.share) > 100) { toast('Share cannot be more than 100'); return false; } const c = { open: v.open, salary: v.salary, share: repOn() ? dated(k.share, v.share) : k.share };['open', 'salary', 'share'].forEach(x => delete v[x]); const n = put('worker', Object.assign({ active: 'yes' }, w || {}, v)); setCost('w_' + n.id, c);
  }, w ? () => { if (['make', 'repair', 'wearn', 'wpay'].some(x => list(x).some(o => o.workerId === w.id))) return noDel(); del('worker', w.id); delCost('w_' + w.id); PAGE = 'workers'; } : null);
}
function earnForm(id, o) {
  openForm(T('Salary or wage') + ' · ' + W(id).name, [{ row: [{ k: 'type', l: 'Type', type: 'select', opts: mOpts(EARN) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], o ? Object.assign({}, o, { amount: Math.abs(o.amount) }) : { type: 'salary', amount: K('w_' + id).salary || '', date: dayKey() }, v => {
    if (!o && v.type === 'salary' && list('wearn').some(x => x.workerId === id && x.type === 'salary' && monthOf(x.date) === monthOf(v.date)) && !confirm(T('Salary of this month is already written. Write again?'))) return false; if (v.type === 'cut') v.amount = -v.amount; put('wearn', Object.assign({}, o || {}, v, { workerId: id }));
  }, o ? () => del('wearn', o.id) : null);
}
function expenseForm(e) { openForm(T(e ? 'Edit' : 'Add expense'), [{ k: 'type', l: 'Type', type: 'select', opts: tOpts(EXP) }, payF('Amount', true), { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], e || { date: dayKey() }, v => { put('expense', Object.assign({}, e || {}, v)); }, e ? () => del('expense', e.id) : null); }

/* ---------- Repairing ---------- */
function repairForm(r, pre) {
  pre = pre || {}; let cid = r ? r.custId : pre.custId || ''; const c = C(cid);
  openForm(T(r ? 'Edit' : 'New Repair'), [{ k: 'cname', l: 'Customer name', req: true }, { html: '<div class="sug" id="sug"></div>' }, { k: 'cphone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { row: [{ k: 'thing', l: 'What is it?', req: true, ph: T('Iron') }, { k: 'brand', l: 'Company / model' }] }, { k: 'fault', l: 'Problem', type: 'textarea' }, { row: [{ k: 'est', l: 'Estimate', type: 'number' }, r ? { k: 'date', l: 'Received on', type: 'date', req: true } : { k: 'adv', l: 'Advance', type: 'number' }] }, { row: [{ k: 'due', l: 'Give on', type: 'date' }, { k: 'workerId', l: 'Worker', type: 'select', opts: workerOpts(r && r.workerId), blank: 'Select' }] }, { row: [{ k: 'sn', l: 'Serial no.' }, { k: 'warr', l: 'Warranty', type: 'select', opts: [['no', T('No, customer pays')], ['yes', T('Yes, free repair')]] }] }, { k: 'acc', l: 'Came with (cable, jug, box)' }, { k: 'note', l: 'Note' }],
    r ? Object.assign({}, r, { cname: c.name, cphone: c.phone }) : Object.assign({ cname: c.name || '', cphone: c.phone || '', warr: 'no', due: addDays(dayKey(), num(db.setting.days) || 0) }, pre), v => {
      const nm = v.cname.trim(); if (!cid) cid = custFor(nm, v.cphone, 'retail'); else if (v.cphone && v.cphone !== C(cid).phone) put('customer', Object.assign({}, C(cid), { phone: v.cphone }));
      const adv = num(v.adv);['cname', 'cphone', 'adv'].forEach(x => delete v[x]); const old = r && r.custId;
      const n = put('repair', Object.assign({}, r || { no: nextNo('repair'), status: 'got', date: dayKey(), parts: [], labour: '', disc: '', saleId: pre.saleId || '', oldId: pre.oldId || '' }, v, { custId: cid }));
      if (old && old !== cid) list('payment').filter(p => p.repairId === n.id).forEach(p => put('payment', Object.assign(p, { custId: cid }))); if (adv) put('payment', { custId: cid, saleId: '', repairId: n.id, amount: adv, method: 'Cash', date: n.date, note: '' });
      if (!r) { PAGE = 'repair'; ARG = n.id; scrollTo(0, 0); setTimeout(() => showDoc(slipDoc(n)), 60); }
    });
  $('f_thing').setAttribute('list', 'things'); $('frm').insertAdjacentHTML('beforeend', `<datalist id="things">${[...new Set([...THINGS.map(T), ...list('repair').map(x => x.thing)])].map(x => `<option value="${esc(x)}">`).join('')}</datalist>`);
  const pick = x => { cid = x.id; $('f_cname').value = x.name; $('f_cphone').value = x.phone || ''; $('sug').innerHTML = ''; };
  $('f_cname').oninput = $('f_cphone').oninput = e => { if (e.target.id === 'f_cname') cid = ''; if (!cid) suggest($('f_cname').value, $('f_cphone').value, pick); };
}
const setRep = (r, v) => put('repair', Object.assign({}, r, v));
function partForm(r, n) {
  const i = n === 'new' ? null : r.parts[+n];
  openForm(T(i ? 'Edit' : 'Add part'), [{ k: 'itemId', l: 'Part', type: 'select', opts: itemOpts(p => p.type === 'part' || p.type === 'bought' || (i && p.id === i.itemId)), blank: 'Not from stock', onchange: id => { $('f_rate').value = id ? num(I(id).rate) || '' : ''; $('f_name').closest('.fld').style.display = id ? 'none' : ''; } }, { k: 'name', l: 'Part name' }, { row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'rate', l: 'Rate for customer', type: 'number' }] }], i || { qty: 1 }, v => {
    if (!v.itemId && !v.name) { toast('Choose a part or write its name'); return false; } if (v.itemId) { v.name = ''; if (!enough([v], i ? [i] : [], brOf(r))) return false; }
    const parts = r.parts.slice(), l = { itemId: v.itemId, name: v.name, qty: num(v.qty), rate: num(v.rate), date: i ? i.date : dayKey() }; if (i) parts[+n] = l; else parts.push(l); setRep(r, { parts });
  }, i ? () => { setRep(r, { parts: r.parts.filter((x, k) => k !== +n) }); } : null);
  if (i && i.itemId) $('f_name').closest('.fld').style.display = 'none';
}
const labForm = r => openForm(T('Repair charges'), [{ row: [{ k: 'labour', l: r.status === 'back' ? 'Checking fee' : 'Repair charges', type: 'number' }, ...(may('disc') ? [{ k: 'disc', l: 'Discount', type: 'number' }] : [])] }], r, v => { if (partsAmt(r) + num(v.labour) - num(may('disc') ? v.disc : r.disc) < 0) { toast('Discount is more than the total'); return false; } setRep(r, v); });
function giveForm(r) {
  const t = repTotal(r), left = t - repPaid(r); if (!t && r.warr !== 'yes' && !confirm(T('No charges are written on this job. Give it anyway?'))) return;
  openForm(T('Give to customer') + ' · ' + T('Left to pay') + ' ' + money(Math.max(0, left)), [...(left > 0 ? [payF('Received now')] : []), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'wdays', l: 'Repair warranty (days)', type: 'number' }] }], { date: dayKey(), amount: left > 0 ? left : '', wdays: db.setting.repWarr }, v => {
    if (num(v.amount) > left && left > 0) { toast('Amount is more than the bill'); return false; } setRep(r, { status: 'given', doneDate: v.date, wdays: v.wdays }); if (num(v.amount)) put('payment', { custId: r.custId, saleId: '', repairId: r.id, amount: num(v.amount), method: v.method, date: v.date, note: '' });
    setTimeout(() => showDoc(repDoc(R(r.id))), 60);
  });
}
function backForm(r) {
  openForm(T('Return without repair'), [{ k: 'reason', l: 'Reason', req: true }, { row: [{ k: 'labour', l: 'Checking fee', type: 'number' }, { k: 'date', l: 'Date', type: 'date', req: true }] }, ...((r.parts || []).length ? [{ html: `<p class="hint" style="margin-bottom:10px">${T('Parts written on this job will go back to stock.')}</p>` }] : [])], { date: dayKey(), labour: '' }, v => { setRep(r, { status: 'back', reason: v.reason, labour: v.labour, disc: '', parts: [], doneDate: v.date }); const p = repPaid(r) - repTotal(R(r.id)); if (p > 0) setTimeout(() => { paymentForm(r.custId, { repairId: r.id, left: p }); $('f_dir').value = 'out'; }, 60); });
}
function costForm(r) { const k = K('rp_' + r.id); openForm(T('Profit on this job'), [{ k: 'ext', l: 'Other cost (outside work, parts from market)', type: 'number' }, ...(r.workerId ? [{ k: 'pay', l: 'Worker share (empty = as set)', type: 'number' }] : [])], k, v => setCost('rp_' + r.id, v)); }

/* ---------- Bika hua maal wapas ---------- */
function retForm(o) {
  const can = o.items.map((i, n) => ({ n, i, q: r3(num(i.qty) - (ix().rq[o.id + '|' + n] || 0)) })).filter(x => x.q > 0); if (!can.length) return toast('All items are already returned');
  const sub = sum(o.items, amtOf), f = sub ? 1 - num(o.disc) / sub : 1, calc = () => { $('f_amount').value = Math.round(sum(can, x => num($('f_q' + x.n).value) * num(x.i.rate)) * f); cash(); }, cash = () => { const left = netOf(o) - paidOf(o), a = num($('f_amount').value); if ($('f_cash')) $('f_cash').value = Math.max(0, a - Math.max(0, left)) || ''; };
  openForm(T('Return items') + ' · #' + o.no, [...can.map(x => ({ k: 'q' + x.n, l: I(x.i.itemId).name || '-', sfx: ' (' + fmtQ(x.q) + ')', type: 'number', onchange: calc })), { row: [{ k: 'good', l: 'Condition', type: 'select', opts: [['yes', T('Good, back in stock')], ['no', T('Faulty, not in stock')]] }, { k: 'amount', l: 'Amount', type: 'number', onchange: cash }] }, { row: [...(o.custId ? [{ k: 'cash', l: 'Cash given back', type: 'number' }] : []), { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Reason' }], { date: dayKey(), good: 'yes' }, v => {
    const a = can.filter(x => num(v['q' + x.n]) > 0); if (!a.length) { toast('Write the quantity'); return false; } if (a.some(x => num(v['q' + x.n]) > x.q)) { toast('Quantity is more than what was sold'); return false; } if (num(v.amount) > netOf(o)) { toast('Amount is more than the bill'); return false; }
    const n = put('ret', { saleId: o.id, custId: o.custId || '', items: a.map(x => ({ itemId: x.i.itemId, n: x.n, qty: num(v['q' + x.n]), rate: x.i.rate })), good: v.good, amount: num(v.amount), date: v.date, note: v.note }), cb = o.custId ? num(v.cash) : num(v.amount);
    if (cb) put('payment', { custId: o.custId || '', saleId: o.id, repairId: '', retId: n.id, amount: -cb, method: 'Cash', date: v.date, note: T('Returned items') });
  });
}

/* ---------- Bill, token, hisaab ka kaghaz: print (A4 / 80 mm), WhatsApp tasveer, WhatsApp paigham ----------
   doc = { title, no, date, c, who, head, num, rows (print), lines (tasveer / 80 mm / paigham), sums, note } */
let DOC = null;
const shop = () => db.setting.name || T('Electric Shop & Repairing');
const docHead = () => ['#', T('Item'), T('Quantity'), T('Rate'), T('Amount')];
const balSums = (sums, id) => { const b = id ? custBal(id) : 0; if (b) sums.push([T(b < 0 ? 'Advance' : 'Full account balance'), money(Math.abs(b)), 1]); return sums; };
function billDoc(o) {
  const paid = paidOf(o), sums = [], rt = ix().sr[o.id] || 0, x = i => [i.sn ? T('Serial no.') + ': ' + i.sn : '', num(i.wty) ? T('Warranty till') + ' ' + niceDay(plusMonths(o.date, num(i.wty))) : ''].filter(Boolean);
  if (num(o.disc) - num(o.ptsRs)) sums.push([T('Discount'), '-' + money(num(o.disc) - num(o.ptsRs))]); if (num(o.ptsRs)) sums.push([T('Points used') + ' (' + fmt(o.pts) + ')', '-' + money(o.ptsRs)]); sums.push([T('Total'), money(o.total), 1]); if (rt) sums.push([T('Returned items'), '-' + money(rt)]); sums.push([T('Received'), money(paid)]); balSums(sums, o.custId); if (ptsOn() && o.custId) sums.push([T('Points'), fmt(ptsOf(o.custId))]);
  return { file: 'bill-' + o.no, title: T('BILL'), no: '#' + o.no, date: niceDay(o.date), c: o.custId ? C(o.custId) : { name: T('Cash customer') }, head: docHead(), rows: o.items.map((i, n) => [n + 1, `<b>${esc(I(i.itemId).name || '-')}</b>${x(i).map(s => '<br><small>' + esc(s) + '</small>').join('')}`, fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)), fmt(i.rate), amtOf(i).toLocaleString('en-PK')]), lines: o.items.map((i, n) => ({ t: (n + 1) + '. ' + (I(i.itemId).name || '-'), s: [fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)) + ' × ' + fmt(i.rate), ...x(i)], a: money(amtOf(i)) })), sums, note: db.setting.billNote };
}
/* Token: cheez jama karwate waqt customer ko */
function slipDoc(r) {
  const f = [[T('Problem'), r.fault], [T('Serial no.'), r.sn], [T('Came with'), r.acc], [T('Give on'), r.due ? niceDay(r.due) : ''], [T('Warranty'), r.warr === 'yes' ? T('Yes, free repair') : '']].filter(x => x[1]), adv = repPaid(r), sums = [];
  if (num(r.est) && r.warr !== 'yes') sums.push([T('Estimate'), money(r.est), 1]); if (adv) sums.push([T('Advance'), money(adv)]);
  return { file: 'token-' + r.no, title: T('REPAIR TOKEN'), no: '#' + r.no, date: niceDay(r.date), c: C(r.custId), head: [T('Item'), T('Details')], num: 9, rows: [[`<b>${esc(rname(r))}</b>`, f.map(([l, v]) => `${esc(l)}: <b>${esc(v)}</b>`).join('<br>')]], lines: [{ t: rname(r), s: f.map(([l, v]) => l + ': ' + v), a: '' }], sums, note: db.setting.slipNote || T('Please bring this token when you come to take your item.') };
}
function repDoc(r) {
  const free = r.warr === 'yes', a = (r.parts || []).map(i => [i.itemId ? I(i.itemId).name || '-' : i.name, i.qty, i.rate, amtOf(i)]), t = repTotal(r), sums = []; if (num(r.labour) || !a.length) a.push([T(r.status === 'back' ? 'Checking fee' : 'Repair charges'), '', '', num(r.labour)]);
  if (num(r.disc) && !free) sums.push([T('Discount'), '-' + money(r.disc)]); if (free) sums.push([T('Under warranty'), T('Free')]); sums.push([T('Total'), money(t), 1], [T('Received'), money(repPaid(r))]); if (closed(r)) balSums(sums, r.custId); else if (t > repPaid(r)) sums.push([T('Left to pay'), money(t - repPaid(r)), 1]);
  if (r.status === 'given' && num(r.wdays)) sums.push([T('Repair warranty till'), niceDay(addDays(r.doneDate, num(r.wdays)))]);
  return { file: 'repair-' + r.no, title: T('REPAIR BILL'), no: '#' + r.no, date: niceDay(closed(r) ? r.doneDate : dayKey()), c: C(r.custId), head: docHead(), rows: [['', `<b>${esc(rname(r))}</b>${r.fault ? '<br>' + esc(r.fault) : ''}`, '', '', ''], ...a.map((i, n) => [n + 1, esc(i[0]), i[1] === '' ? '' : fmtQ(i[1]), i[2] === '' || free ? '' : fmt(i[2]), free ? '0' : i[3].toLocaleString('en-PK')])], lines: [{ t: rname(r), s: [r.fault].filter(Boolean), a: '' }, ...a.map((i, n) => ({ t: (n + 1) + '. ' + i[0], s: i[1] === '' || free ? [] : [fmtQ(i[1]) + ' × ' + fmt(i[2])], a: free ? '' : money(i[3]) }))], sums, note: db.setting.billNote };
}
/* Customer ka hisaab: bill, repair, wapas maal aur payments tareekh se */
function custDoc(id, from, to) {
  const c = C(id), f = k => list(k).filter(o => o.custId === id), ev = [...f('sale').filter(done).map(o => [o.date, 1, T('Bill') + ' #' + o.no + ': ' + listTxt(o.items), num(o.total), 0]), ...f('repair').filter(closed).map(r => [r.doneDate, 1, T('Repair') + ' #' + r.no + ': ' + rname(r), repTotal(r), 0]), ...f('ret').map(o => [o.date, 2, T('Returned items') + ': ' + listTxt(o.items), -num(o.amount), 0]), ...f('payment').map(p => [p.date, 3, T(num(p.amount) < 0 ? 'Returned to customer' : 'Payment received'), 0, num(p.amount)])].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  let bal = num(c.open) + sum(ev.filter(e => e[0] < from), e => e[3] - e[4]); const old = bal, inn = ev.filter(e => e[0] >= from && e[0] <= to), rows = [['', T('Old balance'), '', '', money(old)]], lines = [];
  inn.forEach(e => { bal += e[3] - e[4]; rows.push([niceDay(e[0]), esc(e[2]), e[3] ? money(e[3]) : '', e[4] ? money(e[4]) : '', money(bal)]); lines.push({ t: niceDay(e[0]).slice(0, -5) + ' · ' + e[2], s: [], a: e[3] ? money(e[3]) : money(-e[4]) }); });
  return { file: 'account-' + from, title: T('ACCOUNT'), no: perTxt(from, to), date: niceDay(dayKey()), c, head: [T('Date'), T('Details'), T('Amount'), T('Received'), T('Balance')], num: 2, compact: 1, rows, lines, sums: [[T(old < 0 ? 'Old advance' : 'Old balance'), money(Math.abs(old))], [T('Bills'), money(sum(inn, e => e[3]))], [T('Received'), money(sum(inn, e => e[4]))], [T(bal < 0 ? 'Advance' : 'Balance to pay'), money(Math.abs(bal)), 1]], note: db.setting.billNote };
}
const monthEnd = m => addDays(addMonth(m, 1) + '-01', -1);
const perTxt = (a, b) => a.slice(8) === '01' && b === monthEnd(a.slice(0, 7)) ? niceMonth(a.slice(0, 7)) : niceDay(a) + ' - ' + niceDay(b);
/* Kaun se din ka hisaab: mahine ke button, ya apni tareekhein */
function periodSheet(title, show) {
  const t = dayKey(), m = t.slice(0, 7);
  openForm(title, [{ html: [0, 1, 2, 3].map(i => `<button type="button" class="lopt" data-sm="${addMonth(m, -i)}">${niceMonth(addMonth(m, -i))}</button>`).join('') + `<p class="hint">${T('Or choose your own dates')}</p>` }, { row: [{ k: 'a', l: 'From date', type: 'date', req: true }, { k: 'b', l: 'To date', type: 'date', req: true }] }], { a: m + '-01', b: t }, v => { if (v.b < v.a) { toast('Dates are not correct'); return false; } closeSheet(); show(v.a, v.b); return false; });
  $('frm').querySelector('[type=submit]').textContent = T('Show');
  document.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { closeSheet(); show(b.dataset.sm + '-01', monthEnd(b.dataset.sm)); });
}
const small = () => db.setting.paper === '80';
function showDoc(d) {
  const s = db.setting, nc = d.num || 2; DOC = d; labMode(false); $('billPage').className = 'billPage' + (small() ? ' p80' : '');
  $('billPage').innerHTML = small() ? `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(s.phone)}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(d.c.phone) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`
    : `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${d.who || T('Customer')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
    <table class="bt"><tr>${d.head.map((h, i) => `<th class="${i >= nc ? 'n' : ''}">${h}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= nc ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${esc(v)}</td></tr>`).join('')}</table></div>
    ${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${d.who || T('Customer')}</div><div>${esc(shop())}</div></div>`;
  $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; fitBill(); armBack();
}
function fitBill() { const z = Math.min(1, (innerWidth - 12) / (DOC && DOC.lab ? DOC.lab.px : small() ? 303 : 794)); $('billPage').style.zoom = z < 1 ? z : ''; }
addEventListener('resize', () => { if ($('billWrap').classList.contains('show')) fitBill(); });
addEventListener('beforeprint', () => { $('billPage').style.zoom = ''; $('pgSize').textContent = DOC && DOC.lab ? labPage(DOC) : `@media print{@page{size:${small() ? '80mm ' + Math.max(80, Math.ceil($('billPage').scrollHeight * 25.4 / 96) + 4) + 'mm' : 'A4'};margin:0}}`; }); addEventListener('afterprint', fitBill);
function wrap(x, t, w) { const out = []; let c = ''; String(t).split(/\s+/).forEach(p => { const q = c ? c + ' ' + p : p; if (c && x.measureText(q).width > w) { out.push(c); c = p; } else c = q; }); if (c) out.push(c); return out; }
/* Tasveer: phone par seedhi parhi jaye, is liye chaurai 900 aur bare harf */
function docCanvas(d) {
  const s = db.setting, W0 = 900, Q = 44, cv = document.createElement('canvas'), x = cv.getContext('2d'), F = (n, b) => x.font = (b ? 'bold ' : '') + n + 'px system-ui, Roboto, sans-serif';
  const paint = dr => {
    let y = 0; const tx = (t, X, Y, al, col) => { if (!dr) return; x.textAlign = al || 'left'; x.fillStyle = col || '#1f2937'; x.fillText(t, X, Y); };
    F(42, 1); const nm = wrap(x, shop(), W0 - Q * 2 - 320), sub = [s.address, s.phone].filter(Boolean), hh = Math.max(150, 40 + nm.length * 50 + sub.length * 32 + 16);
    if (dr) { x.fillStyle = '#174a7c'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#8cc4f0'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#e5e7eb'; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', '#FFE27A'); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += d.compact ? 34 : 44; F(d.compact ? 24 : 28, !d.compact); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += d.compact ? 14 : 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = '#eef6fd'; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', '#174a7c'); tx(v, W0 - Q - 16, y + 42, 'right', '#174a7c'); y += 68; }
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
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${d.who || T('Customer')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '');
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billPic').onclick = () => sharePic(DOC);
$('billWa').onclick = () => wa(DOC.c.phone, docText(DOC));

/* ---------- Clicks: data-x="kaam:cheez" ---------- */
const ACT = {
  go, repair: a => go('repair', a), sale: a => go('sale', a), item: a => go('item', a), cust: a => go('customer', a), supp: a => go('supplier', a), worker: a => go('worker', a), sellto: a => go('sell', a),
  newRepair: a => may('repair') ? repairForm(null, a ? { custId: a } : null) : noMay(), newMake: a => may('make') ? makeForm(a) : noMay(), newIn: a => may('stockin') ? stockinForm(a) : noMay(), newCust: () => customerForm(null), payAny: () => paymentForm('', null), 
  make: a => may('make') ? makeForm('', db.make[a]) : noMay(), in: a => may('stockin') ? stockinForm('', db.stockin[a]) : noMay(), pay: a => { const p = db.payment[a]; if (p.retId) return toast('Change this from the returned items'); paymentForm(p.custId, { saleId: p.saleId, repairId: p.repairId }, p); },
  // repairing
  redit: () => may('repair') ? repairForm(R(ARG)) : noMay(), rst: a => { if (!may('repair')) return noMay(); setRep(R(ARG), Object.assign({ status: a }, a === 'ready' ? { readyDate: dayKey() } : {})); toast('Saved'); render(); },
  rwait: () => !may('repair') ? noMay() : openForm(T('Waiting'), [{ k: 'waitNote', l: 'Waiting for', req: true, ph: T('Part or customer answer') }], R(ARG), v => { setRep(R(ARG), Object.assign({ status: 'wait' }, v)); }),
  rgive: () => may('repair') ? giveForm(R(ARG)) : noMay(), rback: () => may('repair') ? backForm(R(ARG)) : noMay(), rpart: a => may('repair') ? partForm(R(ARG), a) : noMay(), rlab: () => may('repair') ? labForm(R(ARG)) : noMay(), rslip: () => showDoc(slipDoc(R(ARG))), rbill: () => showDoc(repDoc(R(ARG))),
  rpay: () => { if (!may('repair')) return noMay(); const r = R(ARG); paymentForm(r.custId, { repairId: r.id, left: Math.max(0, repTotal(r) - repPaid(r)) || '' }); },
  rwa: a => { const r = R(ARG), c = C(r.custId), l = repTotal(r) - repPaid(r); wa(c.phone, hello(c.name) + `${T('Token')} #${r.no}: ${rname(r)}\n` + (a === 'ready' ? T('Your item is repaired and ready. Please come and take it.') + (l > 0 ? `\n${T('Left to pay')}: *${money(l)}*` : '') : `${r.fault ? T('Problem') + ': ' + r.fault + '\n' : ''}${T('Repair will cost about')} *${money(r.est)}*.\n${T('Should we start the work?')}`)); },
  ragain: () => { const r = R(ARG), ok = num(r.wdays) && addDays(r.doneDate, num(r.wdays)) >= dayKey(); repairForm(null, { custId: r.custId, thing: r.thing, brand: r.brand, sn: r.sn, oldId: r.id, warr: ok ? 'yes' : 'no' }); },
  swarr: n => { const o = S(ARG), i = o.items[+n]; if (!o.custId) toast('Write the customer name'); repairForm(null, { custId: o.custId, thing: I(i.itemId).name, sn: i.sn, saleId: o.id, warr: plusMonths(o.date, num(i.wty)) >= dayKey() ? 'yes' : 'no' }); },
};
const OWN = { // sirf malik
  spay1: () => { const o = S(ARG); paymentForm(o.custId, { saleId: o.id, left: Math.max(0, netOf(o) - paidOf(o)) || '' }); },
  newItem: () => itemForm(null), iedit: () => itemForm(I(ARG)), icount: () => countForm(ARG), irecipe: () => recipeForm(ARG), adj: a => { if (confirm(T('Are you sure? This will be deleted.'))) { const t = (db.adjust[a] || {}).tr; if (t) list('adjust').filter(x => x.tr === t && x.id !== a).forEach(x => del('adjust', x.id)); del('adjust', a); toast('Deleted'); render(); } },
  rcost: () => costForm(R(ARG)), ropen: () => { setRep(R(ARG), { status: 'ready', doneDate: '' }); toast('Saved'); render(); },
  rdel: () => { const r = R(ARG); if (list('payment').some(p => p.repairId === r.id)) return toast('First delete its payments'); if (!confirm(T('Are you sure? This will be deleted.'))) return; del('repair', r.id); delCost('rp_' + r.id); toast('Deleted'); go('repairs'); },
  sedit: () => { const o = S(ARG); SL = Object.assign(newSale(), { id: o.id, items: JSON.parse(JSON.stringify(o.items)), whole: !!o.whole, custId: o.custId, name: o.custId ? C(o.custId).name : '', disc: num(o.disc) - num(o.ptsRs) || '', pts: o.pts || '', date: o.date, note: o.note || '', pay: 'credit' }); PAGE = 'sell'; QRY = ''; render(); scrollTo(0, 0); },
  sret: () => retForm(S(ARG)), ret: a => { const o = db.ret[a]; if (!confirm(T('Delete this return? The items will count as sold again.'))) return; list('payment').filter(p => p.retId === a).forEach(p => del('payment', p.id)); del('ret', o.id); toast('Deleted'); render(); },
  scancel: () => { const o = S(ARG); openForm(T('Cancel bill') + ' #' + o.no, [{ k: 'reason', l: 'Reason', req: true }, { html: `<p class="hint">${T('Its payments will also be removed. Stock will go back.')}</p>` }], {}, v => { list('payment').filter(p => p.saleId === o.id).forEach(p => del('payment', p.id)); list('ret').filter(p => p.saleId === o.id).forEach(p => del('ret', p.id)); put('sale', Object.assign({}, o, { status: 'cancelled', reason: v.reason })); }); },
  newSupp: () => supplierForm(null), fedit: () => supplierForm(SP(ARG)), fpay: () => outForm(T('Pay supplier') + ' · ' + SP(ARG).name, 'spay', { suppId: ARG }), spayE: a => outForm(T('Edit'), 'spay', {}, db.spay[a]),
  newWorker: () => workerForm(null), wedit: () => workerForm(W(ARG)), wpay: () => outForm(T('Pay worker') + ' · ' + W(ARG).name, 'wpay', { workerId: ARG }), wpayE: a => outForm(T('Edit'), 'wpay', {}, db.wpay[a]), wearn: () => earnForm(ARG), wearnE: a => earnForm(db.wearn[a].workerId, db.wearn[a]),
  wwa: () => { const b = wkBal(ARG); wa(W(ARG).phone, hello(W(ARG).name) + `*${T('ACCOUNT')} · ${niceMonth(MON)}*\n${T('Earned')}: ${money(wkEarn(ARG, MON))}\n${T('Paid')}: ${money(wkPaid(ARG, MON))}\n*${T(b < 0 ? 'Advance' : 'Total left to pay')}: ${money(Math.abs(b))}*`); },
  newExp: () => expenseForm(null), exp: a => expenseForm(db.expense[a]),
};
ACT.spay1 = OWN.spay1; delete OWN.spay1; // baqaya wasool staff bhi kar sakta hai
Object.assign(ACT, { sbill: () => showDoc(billDoc(S(ARG))), cedit: () => customerForm(C(ARG)), cpay: () => paymentForm(ARG, null), cstat: () => { const id = ARG; periodSheet(T('Account paper'), (a, b) => showDoc(custDoc(id, a, b))); }, cwa: () => wa(C(ARG).phone, hello(C(ARG).name) + T('Your balance is') + ': *' + money(custBal(ARG)) + '*\n' + T('Thank you')) });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-x],[data-go],[data-filter],[data-mon],[data-tab],[data-cat],[data-br]'); if (!el || !(el.closest('#main') || el.closest('#shBody'))) return;
  const d = el.dataset;
  if (d.x) { const i = d.x.indexOf(':'), f = i < 0 ? d.x : d.x.slice(0, i), a = i < 0 ? '' : d.x.slice(i + 1); if (el.closest('#shBody')) closeSheet(); if (f in ACT) return ACT[f](a); if (f in OWN && isOwner()) return OWN[f](a); return; }
  if (d.go) { if (d.go === 'ready') { go('repairs'); FILTER = 'ready'; return render(); } return go(d.go); }
  if (d.filter !== undefined) { FILTER = d.filter; return render(); }
  if (d.tab !== undefined) { STAB = d.tab; CAT = ''; return render(); }
  if (d.cat !== undefined) { CAT = d.cat; return keepY(); }
  if (d.br !== undefined) return setBr(d.br);
  if (d.mon) { MON = addMonth(MON, +d.mon); return render(); }
});
$('main').addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id !== 'setFrm') return;
  const v = {}; Object.keys(defSetting()).forEach(k => { const el = $('f_' + k); if (el && el.form === e.target) v[k] = el.type === 'number' ? Math.max(0, num(el.value)) : el.value.trim(); }); if (v.points === 'yes' && db.setting.points !== 'yes') v.ptFrom = dayKey(); Object.assign(db.setting, v); putSetting(); toast('Saved'); render();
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
  if (QshScan.close() || QshExcel.close()) return;
  for (const id of ['langPop', 'sheet', 'billWrap']) if ($(id).classList.contains('show')) return $(id).classList.remove('show');
  if ($('drawer').classList.contains('show')) return menu(false);
  if (PAGE === 'sell' && SL.id) return go('sale', SL.id);
  if (PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: Bright Electric Works (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; db = blank(); const t = dayKey(), add = (k, o) => put(k, Object.assign({ by: 'demo' }, o)), rnd = (() => { let s = 11; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), D = n => addDays(t, -n), N = 45, ur = LANG !== 'en', L = LX, pick = a => a[Math.floor(rnd() * a.length)];
  db.setting = Object.assign(defSetting(), { name: 'Bright Electric Works', phone: '0300 0000000', address: 'Railway Road, Gujranwala', billNote: L('Thank you! Bring this bill for warranty.', 'Shukriya! Warranty ke liye ye bill saath layein.'), slipNote: L('Please take your item within 30 days.', 'Apni cheez 30 din ke andar le jayein.') });
  const it = (id, name, type, rate, wrate, openQty, openRate, low, wty, recipe, lab, unit) => { add('item', { id, name, type, unit: unit || 'pcs', rate, wrate, wty: wty || '', openQty, low, active: 'yes', recipe: (recipe || []).map(([itemId, qty]) => ({ itemId, qty })) }); add('cost', { id, openRate, lab: lab ? [{ from: '2000-01-01', rate: lab }] : [] }); };
  it('p1', 'PCB board 20W', 'part', 220, '', 60, 130, 40); it('p2', 'Charger body', 'part', 80, '', 80, 38, 50); it('p3', 'Transformer small', 'part', 150, '', 60, 85, 40); it('p4', 'Copper cable', 'part', 60, '', 200, 32, 60, 0, null, 0, 'meter'); it('p5', '2 pin plug', 'part', 50, '', 90, 22, 40); it('p6', 'Iron element 1000W', 'part', 450, '', 25, 260, 15); it('p7', 'Iron body with plate', 'part', 900, '', 18, 620, 10); it('p8', 'Thermostat', 'part', 250, '', 30, 120, 15); it('p9', 'Juicer motor', 'part', 1500, '', 14, 980, 8); it('p10', 'Juicer jug and blade set', 'part', 900, '', 14, 560, 8); it('p11', 'Juicer body', 'part', 800, '', 12, 520, 6); it('p12', 'On / off switch', 'part', 80, '', 70, 28, 25);
  it('m1', 'Fast Charger 20W', 'made', 650, 520, 20, 330, 15, 6, [['p1', 1], ['p2', 1], ['p3', 1], ['p5', 1]], 25); it('m2', 'Dry Iron 1000W', 'made', 2600, 2200, 5, 1300, 4, 12, [['p7', 1], ['p6', 1], ['p8', 1], ['p4', 2], ['p5', 1]], 150); it('m3', 'Juicer Machine 3 in 1', 'made', 5500, 4700, 3, 2700, 3, 12, [['p9', 1], ['p10', 1], ['p11', 1], ['p12', 1], ['p4', 1.5], ['p5', 1]], 350);
  it('b1', 'LED bulb 12W', 'bought', 280, 230, 60, 170, 25, 12); it('b2', 'Extension board 5 way', 'bought', 950, 820, 14, 620, 6, 6); it('b3', 'Electric kettle 1.8L', 'bought', 2400, 2100, 6, 1650, 4, 6); it('b4', 'Used juicer (repaired)', 'bought', 2800, '', 0, '', 0, 1);
  it('o1', 'Old juicer (not working)', 'old', '', '', 3, 600, 0);
  [['s1', 'Hall Road Electronics', '0301 0000001', 15000], ['s2', 'Al-Hamd Plastic Works', '0302 0000002', 0], ['s3', 'City Lights Wholesale', '0303 0000003', 0]].forEach(([id, name, phone, open]) => { add('supplier', { id, name, phone, address: '', note: '' }); add('cost', { id: 's_' + id, open }); });
  [['w1', 'Ustad Nadeem', '0304 0000001', '', 40], ['w2', 'Asif', '0304 0000002', '', 0], ['w3', 'Hamza', '0304 0000003', 28000, 0]].forEach(([id, name, phone, salary, sh]) => { add('worker', { id, name, phone, active: 'yes' }); add('cost', { id: 'w_' + id, open: 0, salary, share: sh ? [{ from: '2000-01-01', rate: sh }] : [] }); });
  [['Ahmed Raza', 'retail'], ['Sajid Mehmood', 'retail'], ['Bilal Hussain', 'retail'], ['Farhan Ali', 'retail'], ['Usman Ghani', 'retail'], ['Naveed Akhtar', 'retail'], ['Imran Sheikh', 'retail'], ['Tariq Mahmood', 'retail'], ['Madina Electronics', 'wholesale'], ['Rehman Mobile Zone', 'wholesale'], ['New Star Traders', 'wholesale']].forEach(([name, type], n) => add('customer', { id: 'c' + n, name, phone: '0310 00000' + pad(n), address: type === 'wholesale' ? 'Main Bazaar' : '', type, open: n === 8 ? 18000 : 0, note: '' }));
  const inn = (id, s, i, a, paid) => { add('stockin', { id, suppId: s, items: a.map(([itemId, qty]) => ({ itemId, qty })), date: D(i), note: '' }); add('cost', { id: 'in_' + id, rates: Object.fromEntries(a.map(([p, , r]) => [p, r])) }); if (paid) add('spay', { suppId: s, amount: paid, method: 'Cash', date: D(i), note: '' }); };
  inn('i1', 's1', 38, [['p1', 120, 135], ['p3', 120, 88], ['p5', 150, 23], ['p6', 20, 270], ['p9', 12, 1010]], 40000); inn('i2', 's2', 36, [['p2', 150, 40], ['p7', 20, 640], ['p11', 12, 530], ['p10', 12, 575]], 25000); inn('i3', 's3', 30, [['b1', 100, 172], ['b2', 15, 630], ['b3', 6, 1680]], 20000);
  inn('i4', 's1', 16, [['p1', 100, 142], ['p3', 100, 90], ['p4', 100, 34], ['p8', 20, 125], ['p5', 120, 24]], 25000); inn('i7', 's2', 15, [['p2', 100, 41], ['p7', 6, 650]], 5000); inn('i5', 's3', 9, [['b1', 60, 176], ['b2', 10, 640]], 12000); inn('i6', '', 4, [['o1', 2, 650], ['p12', 30, 29]]); add('spay', { suppId: 's2', amount: 8000, method: 'EasyPaisa', date: D(12), note: '' });
  const mk = (i, itemId, qty, w, used) => add('make', { itemId, qty, workerId: w, date: D(i), note: '', used: used || I(itemId).recipe.map(x => ({ itemId: x.itemId, qty: r3(x.qty * qty) })) });
  [42, 37, 32, 27, 22, 17, 12, 7, 2].forEach((i, n) => mk(i, 'm1', [25, 30, 28, 25, 30, 25, 28, 30, 20][n], 'w2')); [40, 31, 23, 14, 5].forEach((i, n) => mk(i, 'm2', [6, 6, 6, 7, 5][n], 'w1')); [39, 28, 19, 10, 3].forEach((i, n) => mk(i, 'm3', [4, 4, 5, 4, 3][n], 'w1'));
  mk(20, 'b4', 2, 'w1', [{ itemId: 'o1', qty: 2 }, { itemId: 'p12', qty: 2 }, { itemId: 'p4', qty: 3 }]); mk(1, 'b4', 1, 'w1', [{ itemId: 'o1', qty: 1 }, { itemId: 'p9', qty: 1 }]);
  let no = 1000; const sell = (i, a, c, paid) => { const wh = c && C(c).type === 'wholesale', its = a.map(([p, q]) => ({ itemId: p, qty: q, rate: rateFor(I(p), wh), wty: I(p).wty || '', sn: '' })), total = sum(its, amtOf), o = add('sale', { no: ++no, status: 'done', custId: c || '', whole: wh ? 1 : 0, date: D(i), items: its, disc: 0, total, note: '' }); if (paid) add('payment', { custId: c || '', saleId: o.id, amount: paid === true ? total : paid, method: 'Cash', date: D(i), note: '' }); return o; };
  for (let i = N; i >= 0; i--) {
    sell(i, [['m1', 1 + Math.floor(rnd() * 2)], ['b1', 1 + Math.floor(rnd() * 3)]], '', true); if (i % 3 === 0) sell(i, [[pick(['m2', 'b3', 'b2']), 1]], pick(['', 'c0', 'c3', 'c5']), true); if (i % 9 === 4) sell(i, [['m3', 1]], pick(['', 'c1', 'c6']), true);
    if (i % 9 === 7) sell(i, [['m1', 20], ['m2', 2]], 'c8', 10000); if (i % 10 === 5) sell(i, [['m1', 15], ['b1', 12]], 'c9', i > 20 ? true : 5000); if (i % 15 === 8) sell(i, [['m3', 2], ['m2', 2]], 'c10', 8000);
  }
  sell(6, [['b4', 1]], 'c7', 1500); add('payment', { custId: 'c8', saleId: '', amount: 30000, method: 'Bank transfer', date: D(11), note: '' });
  const rt = sell(13, [['b3', 1], ['b2', 1]], 'c2', true); add('ret', { id: 'rt1', saleId: rt.id, custId: 'c2', items: [{ itemId: 'b2', n: 1, qty: 1, rate: rt.items[1].rate }], good: 'no', amount: rt.items[1].rate, date: D(10), note: L('Two sockets not working', 'Do socket kaam nahi karte') }); add('payment', { custId: 'c2', saleId: rt.id, retId: 'rt1', amount: -rt.items[1].rate, method: 'Cash', date: D(10), note: '' });
  let rn = 100; const P0 = [[L('Iron', 'Istri'), 'National', L('Not heating', 'Garam nahi hoti'), [['p6', 1]], 400], [L('Juicer', 'Juicer'), 'Westpoint', L('Motor makes noise', 'Motor awaz karti hai'), [['p9', 1]], 700], [L('Charger', 'Charger'), 'Samsung', L('Cable broken', 'Cable tooti hui'), [['p4', 1]], 150], [L('Iron', 'Istri'), 'Philips', L('Too hot, does not cut off', 'Bohat garam, khud band nahi hoti'), [['p8', 1]], 350], [L('Fan', 'Pankha'), 'GFC', L('Runs slow', 'Aahista chalta hai'), [], 500], [L('Blender', 'Blender'), 'Anex', L('Switch not working', 'Button kharab'), [['p12', 1]], 300], [L('Hair dryer', 'Hair dryer'), 'Remington', L('Dead', 'Bilkul band'), [['p5', 1]], 350]];
  const rep = (i, k, c, status, more) => { const [thing, brand, fault, pt, lab] = P0[k % P0.length], go1 = ['ready', 'given'].includes(status), free = more && more.warr === 'yes', r = add('repair', Object.assign({ no: ++rn, status, custId: 'c' + c, date: D(i), thing, brand, fault, sn: '', acc: '', est: free ? '' : lab + 400, due: addDays(D(i), 3), workerId: k % 3 === 2 ? 'w3' : 'w1', warr: 'no', parts: go1 || status === 'work' ? pt.map(([itemId, qty]) => ({ itemId, name: '', qty, rate: num(I(itemId).rate), date: D(i) })) : [], labour: go1 ? lab : '', disc: '', note: '', saleId: '', oldId: '' }, go1 ? { readyDate: D(Math.max(0, i - 2)) } : {}, status === 'given' ? { doneDate: D(Math.max(0, i - 3)), wdays: 7 } : {}, more || {})); if (status === 'given' && repTotal(r)) add('payment', { custId: r.custId, saleId: '', repairId: r.id, amount: repTotal(r), method: k % 4 ? 'Cash' : 'JazzCash', date: r.doneDate, note: '' }); return r; };
  for (let i = N, k = 0; i > 5; i -= 2, k++) rep(i, k, k % 8, 'given');
  rep(9, 4, 4, 'back', { doneDate: D(6), labour: 100, parts: [], reason: L('Motor burnt, new fan is cheaper', 'Motor jal gayi, naya pankha sasta hai') }); add('payment', { custId: 'c4', saleId: '', repairId: list('repair').find(r => r.status === 'back').id, amount: 100, method: 'Cash', date: D(6), note: '' });
  rep(19, 5, 6, 'ready', { readyDate: D(17) }); rep(4, 1, 3, 'ready'); rep(5, 3, 0, 'work'); rep(3, 6, 5, 'wait', { waitNote: L('Customer answer on price', 'Customer rate ka jawab de') }); const w = rep(2, 0, 2, 'work'); add('payment', { custId: 'c2', saleId: '', repairId: w.id, amount: 300, method: 'Cash', date: D(2), note: '' }); rep(1, 2, 7, 'got'); rep(0, 5, 1, 'got', { acc: L('Jug', 'Jug') }); rep(0, 1, 8, 'got', { warr: 'yes', thing: 'Juicer Machine 3 in 1', brand: '', parts: [], labour: '' });
  [['Shop rent', 25000, 25], ['Electricity', 9800, 14], ['Transport', 1200, 9], ['Packing', 2500, 7], ['Food & tea', 900, 2], ['Tools and machines', 3200, 18]].forEach(([type, amount, i]) => add('expense', { type, amount, date: D(i), note: '' }));
  add('wearn', { workerId: 'w3', type: 'salary', amount: 28000, date: D(15), note: '' }); [['w3', 20000, 14], ['w1', 9000, 20], ['w1', 6000, 6], ['w2', 3500, 13], ['w2', 1000, 3]].forEach(([workerId, amount, i]) => add('wpay', { workerId, amount, method: 'Cash', date: D(i), note: '' }));
  add('adjust', { itemId: 'b1', qty: -3, date: D(8), note: L('Broken', 'Toot gaye') });
  if (HIDE.hide_repair) { list('payment').forEach(p => { if (p.repairId) delete db.payment[p.id]; }); list('wpay').forEach(p => { if (p.workerId === 'w1' && p.amount > 6000) delete db.wpay[p.id]; }); db.repair = {}; db.item.b4.name = 'Used juicer'; } // Super Admin ne repairing band ki ho to namoona bhi us ke baghair
  seedMore(add, D); db.sync.dirty = {}; SEEDING = false; VER++; Store.write();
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
// hubBoot() features.js ke aakhir mein
