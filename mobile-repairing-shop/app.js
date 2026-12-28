/* Mobile Repairing Shop (Qureshi Software Hub module, hub code mr, table mobile_repairing_shop_records). 28 Dec 2026.
   Repairing ki dukan jahan ek malik ke kai ustad hon: mobile lena (token, andazan bill, lock, dead risk approval), ustad ke naam karna,
   ustad ka apna login (sirf apne mobile, na customer ka number na paisa), customer ka live link (status.html), tareekh barhana,
   parts (stock aur bazar), accessories ki bikri, ustad ka hisaab, udhaar, munafa.
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'mr', TBL = 'mobile_repairing_shop_records', LS = 'qsh_mobile_repairing_shop_';
const KINDS = ['customer', 'item', 'cost', 'sale', 'ret', 'payment', 'repair', 'bill', 'supplier', 'stockin', 'adjust', 'worker', 'spay', 'wearn', 'wpay', 'expense'];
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

const UR = {
  'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', '☁️ Waiting to send online': '☁️ Online bhejni baqi', '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', 'Save': 'Save karein', 'Delete': 'Mitayein', 'Fill required fields': 'Zaroori khaane bharein', 'Amount cannot be negative': 'Raqam minus mein nahi ho sakti', 'Saved': 'Save ho gaya', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Deleted': 'Mit gaya', 'First add your items in Stock': 'Pehle Stock mein cheezein add karein',
  'Your login is not ready yet': 'Aap ka login abhi tayyar nahi', 'Ask the owner to open Ustads, then Logins, and choose your work.': 'Malik se kahein ke Ustad, phir Logins khol kar aap ka kaam chunein.', 'Edit sale': 'Bill badlein', 'Sale': 'Bill', 'Token': 'Token', 'My work': 'Mera kaam', 'Cash customer': 'Naqad customer', 'Showing the latest': 'Aakhri dikhaye ja rahe hain', 'Late': 'Late', 'Risk': 'Khatra', 'Mobile': 'Mobile', 'Give on': 'Dene ka din', 'Not given to any ustad': 'Kisi ustad ko nahi diya', 'Under warranty': 'Warranty mein', 'Cancelled': 'Cancel', 'Returned': 'Wapas aaya',
  'Credit': 'Udhaar', 'Repair': 'Repair', 'Low': 'Kam', 'Market': 'Bazaar', 'No rate': 'Rate nahi', 'Parts and accessories': 'Parts aur accessories', 'Write the parts and accessories that you keep in the shop. If you buy each part from the market, you can leave this empty.': 'Jo parts aur accessories dukan mein rakhte hain wo likhein. Agar har part bazar se laate hain to ye khali chhor sakte hain.', 'Add my first items': 'Pehli cheezein add karein', 'Add item': 'Cheez add karein', 'Ask the owner to add items': 'Malik se kahein ke cheezein add karein', 'Working on': 'Kaam jari',
  'Ready': 'Tayyar', 'What do you want to write?': 'Kya likhna hai?', 'With me': 'Mere paas', 'Finished this month': 'Is mahine mukammal', 'New for me': 'Mere liye naye', 'In repair': 'Kaam jari', 'Waiting': 'Intezar', 'Done, give to counter': 'Ho gaye, counter par dein', 'No mobile with you': 'Aap ke paas koi mobile nahi', 'A new mobile will show here when the owner gives it to you.': 'Malik jab aap ko mobile dega to yahan nazar aayega.', 'Start here': 'Yahan se shuru karein',
  '1. Add your ustads. 2. Take a mobile and give it to an ustad.': '1. Apne ustad add karein. 2. Mobile lein aur kisi ustad ko dein.', 'Add ustad': 'Ustad add karein', 'Take a mobile': 'Mobile lein', 'Ready to give': 'Dene ke liye tayyar', 'To give today': 'Aaj dene hain', 'Received today': 'Aaj mile', 'Give': 'Dein', 'Mobiles with ustads': 'Ustadon ke paas mobile', 'Parts needed': 'Parts chahiye', 'Spare part': 'Spare part', 'Late mobiles': 'Late mobile', 'Ready for 15 days, nobody came': '15 din se tayyar, koi lene nahi aaya', 'Money Due': 'Lene wali raqam',
  'To take from customers': 'Customers se lene hain', 'Write the buying rate': 'Khareed ka rate likhein', 'Stock is low': 'Stock kam hai', 'Ustad': 'Ustad', 'All ustads': 'Saare ustad', 'Start repair': 'Kaam shuru karein', 'Mobile is ready': 'Mobile tayyar hai', 'Part needed / wait': 'Part chahiye / intezar', 'Cannot be repaired': 'Theek nahi ho sakta', 'Change': 'Badlein', 'Give to customer': 'Customer ko dein', 'Repair again': 'Dobara kaam karein', 'Edit': 'Badlein', 'Write a note': 'Note likhein', 'Give to another ustad': 'Doosre ustad ko dein', 'Give to an ustad': 'Ustad ko dein',
  'Dead risk': 'Dead hone ka khatra', 'Customer agreed on the link': 'Customer ne link par manzoor kiya', 'Customer has not agreed yet': 'Customer ne abhi manzoor nahi kiya', 'Send approval message': 'Manzoori ka message bhejein', 'Message to customer': 'Customer ko message', 'Expected bill and link': 'Andazan bill aur link', 'Extend date': 'Tareekh barhayein', 'See customer link': 'Customer ka link dekhein', 'Parts used': 'Lage hue parts', 'No parts written yet': 'Abhi koi part nahi likha', 'Add part': 'Part add karein',
  'This job is under warranty, so the customer pays nothing.': 'Ye kaam warranty mein hai, is liye customer se kuch nahi lena.', 'Discount': 'Riayat', 'Total': 'Kul', 'Left to pay': 'Baqi raqam', 'To return': 'Wapas dene hain', 'Change bill': 'Bill badlein', 'Receive payment': 'Payment wasool karein', 'Receipt': 'Raseed', 'View bill': 'Bill dekhein', 'Customer account': 'Customer ka khata', 'Profit on this job': 'Is kaam ka munafa', 'Parts from stock': 'Stock ke parts', 'Parts from market': 'Bazar ke parts', 'Other cost': 'Doosra kharcha', 'Ustad share': 'Ustad ka hissa', 'History': 'Record',
  'Return without repair': 'Baghair repair wapas karein', 'Came back again': 'Dobara aaya', 'Open this job again': 'Kaam dobara kholein', 'New Sale': 'Naya Bill', 'Bill no., name, item or serial': 'Bill no., naam, cheez ya serial', 'Bills today': 'Aaj ke bill', 'Sale today': 'Aaj ki bikri', 'Items': 'Cheezein', 'Serial no.': 'Serial no.', 'Returned items': 'Wapas aaya maal', 'Payments': 'Payments', 'Received on this bill': 'Is bill par mile', 'Left on this bill': 'Is bill par baqi', 'Profit on this bill': 'Is bill ka munafa', 'Cost of goods': 'Maal ki laagat', 'Return items': 'Maal wapas lein',
  'Cancel bill': 'Bill cancel karein', 'Stock In': 'Maal aaya', 'Stock value': 'Stock ki qeemat', 'Low items': 'Kam cheezein', 'Not in use now': 'Ab istemal mein nahi', 'In stock': 'Stock mein', 'months': 'mahine', 'Correct the count': 'Ginti theek karein', '90 days': '90 din', 'Add customer': 'Customer add karein', 'To take': 'Lene hain', 'Customers': 'Customers', 'Nobody owes you': 'Kisi se kuch nahi lena', 'Account paper': 'Khate ka kaghaz', 'Send balance': 'Baqaya bhejein', 'Repairing': 'Repairing', 'Sales': 'Bikri', 'To pay': 'Dena hai', 'Add supplier': 'Supplier add karein',
  'Pay supplier': 'Supplier ko dein', 'To pay ustads': 'Ustadon ko dene hain', 'Logins': 'Logins', 'Mobiles with ustad': 'Ustad ke paas mobile', 'Left work': 'Kaam chhor diya', 'Pay ustad': 'Ustad ko dein', 'Salary or wage': 'Tankhwah ya dihari', 'Send account': 'Hisaab bhejein', 'Earned': 'Kamaya', 'Paid': 'Diye', 'Mobiles done': 'Mobile theek kiye', 'Finished': 'Mukammal', 'Bill': 'Bill', 'Work': 'Kaam', 'Not chosen': 'Nahi chuna', 'Counter (takes and gives mobiles)': 'Counter (mobile leta aur deta hai)', 'New login': 'Naya login',
  'An ustad sees only the mobiles given to him: no customer number, no bill, no profit. Counter takes mobiles, gives them back and takes money, but does not see profit.': 'Ustad ko sirf us ke apne mobile nazar aate hain: customer ka number, bill ya munafa nahi. Counter wala mobile leta, wapas deta aur paise leta hai, magar munafa use nazar nahi aata.', 'Logins cannot be made in the demo. To see what an ustad sees, open the ustad and press the eye button.': 'Demo mein login nahi bante. Ustad ko kya nazar aata hai, ye dekhne ke liye ustad ko khol kar aankh wala button dabayein.',
  'Loading...': 'Khul raha hai...', 'Username': 'Username', 'Off': 'Band', 'New password': 'Naya password', 'No login yet': 'Abhi koi login nahi', 'Add expense': 'Kharcha likhein', 'Repair bills': 'Repairing ke bill', 'Profit': 'Munafa', 'Work of each ustad': 'Har ustad ka kaam', 'Shop profit': 'Dukan ka munafa', 'Accessories sold': 'Biki hui accessories', 'Shop costs': 'Dukan ke kharche', 'Expenses': 'Kharche', 'Stock count difference': 'Stock ki ginti ka farq', 'Cash this month': 'Is mahine ki naqdi', 'Received from customers': 'Customers se mile',
  'Paid for stock and parts': 'Maal aur parts ke diye', 'Paid to ustads': 'Ustadon ko diye', 'Cash left': 'Baqi naqdi', 'Best repairs': 'Zyada munafe wale kaam', 'jobs': 'kaam', 'Best accessories': 'Zyada munafe wali accessories', 'Sold': 'Bika', 'Yes': 'Haan', 'No': 'Nahi', 'Printer': 'Printer', 'Camera': 'Camera', 'Search to find more items': 'Baqi cheezein talash se milengi', 'Quantity': 'Tadaad', 'Rate': 'Rate', 'Warranty (months)': 'Warranty (mahine)', 'Serial no. (if any)': 'Serial no. (agar ho)', 'Press what the customer is buying': 'Jo cheez customer le raha hai us par dabayein',
  'WhatsApp number': 'WhatsApp number', 'Change payments from the bill page.': 'Payment bill ke page se badlein.', 'Paid now': 'Abhi diye', 'Date': 'Tareekh', 'Some amount received': 'Kuch raqam mili', 'Method': 'Tareeqa', 'Note': 'Note', 'Save bill': 'Bill save karein', 'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'Rate is missing': 'Rate nahi likha', 'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'Write the customer name': 'Customer ka naam likhein',
  'Received amount is more than the bill. Save anyway?': 'Mili hui raqam bill se zyada hai. Phir bhi save karein?', 'Balance': 'Baqaya', 'This number is already saved for': 'Ye number pehle se is naam par hai', 'Use that customer?': 'Wohi customer rakhein?', 'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye mit nahi sakta.', 'First add a customer': 'Pehle customer add karein', 'Received': 'Mile', 'Returned to customer': 'Customer ko wapas diye', 'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?',
  'Write how many you have. Leave empty what you do not have. Names can be changed later.': 'Kitne maujood hain wo likhein. Jo cheez nahi wo khali chhor dein. Naam baad mein badal sakte hain.', 'Write the quantity': 'Tadaad likhein', 'Item': 'Cheez', 'Select': 'Chunein', 'Qty': 'Tadaad', 'Add one more': 'Ek aur add karein', 'Choose the item and write the quantity': 'Cheez chunein aur tadaad likhein', 'Save anyway?': 'Phir bhi save karein?',
  'How is the ustad paid? Write only what you give, leave the others empty.': 'Ustad ko paise kaise dete hain? Jo dete hain sirf wo likhein, baaqi khali chhor dein.', 'Share cannot be more than 100': 'Hissa 100 se zyada nahi ho sakta', 'Salary of this month is already written. Write again?': 'Is mahine ki tankhwah pehle likhi ja chuki hai. Dobara likhein?', 'Problem or work': 'Kharabi ya kaam', 'Amount': 'Raqam', 'No, customer pays': 'Nahi, customer paise dega', 'Yes, free repair': 'Haan, muft repair', 'Can the mobile go dead during repair?': 'Kya repairing mein mobile dead ho sakta hai?',
  'Yes, take approval from customer': 'Haan, customer se manzoori lein', 'Dead risk message': 'Dead hone ke khatre ka message', 'Write the problem': 'Kharabi likhein', 'Clear': 'Saaf karein', 'Expected bill': 'Andazan bill', 'Ask the owner to add ustads': 'Malik se kahein ke ustad add karein', 'Choose a part or write its name': 'Part chunein ya us ka naam likhein', 'On the link, the customer sees only: spare part is coming, or being tested.': 'Link par customer ko sirf itna nazar aata hai: spare part aa raha hai, ya check ho raha hai.', 'Board is burnt': 'Board jal gaya hai',
  'Date extended': 'Tareekh barha di', 'Tell customer on WhatsApp': 'Customer ko WhatsApp par batayein', 'No charges are written on this job. Give it anyway?': 'Is kaam par koi raqam nahi likhi. Phir bhi de dein?', 'Amount is more than the bill': 'Raqam bill se zyada hai', 'Not used, back to stock': 'Istemal nahi hue, stock mein wapas', 'Used or damaged, keep the cost': 'Lag gaye ya kharab hue, kharcha rahe', 'Checking fee': 'Check karne ki fees', 'See the live status of your mobile here:': 'Apne mobile ki live halat yahan dekhein:',
  'If you agree, open the link and press "I agree".': 'Manzoor ho to link khol kar "Manzoor hai" dabayein.', 'We have received your mobile.': 'Aap ka mobile hamein mil gaya hai.', 'Free': 'Muft', 'Advance': 'Advance', 'Your mobile will take some more time.': 'Aap ke mobile mein thora aur waqt lagega.', 'New date': 'Nayi tareekh', 'Reason': 'Wajah', 'Your mobile is ready. Please come and take it.': 'Aap ka mobile tayyar hai. Aa kar le jayein.', 'Sorry, your mobile could not be repaired. Please come and take it.': 'Maazrat, aap ka mobile theek nahi ho saka. Aa kar le jayein.',
  'All items are already returned': 'Saari cheezein wapas aa chuki hain', 'Good, back in stock': 'Theek, stock mein wapas', 'Faulty, not in stock': 'Kharab, stock mein nahi', 'Quantity is more than what was sold': 'Tadaad biki hui se zyada hai', 'Mobile Repairing Shop': 'Mobile Repairing Shop', 'Warranty till': 'Warranty kab tak', 'BILL': 'BILL', 'RECEIPT': 'RASEED', 'Scan to see the live status of your mobile': 'Apne mobile ki live halat dekhne ke liye scan karein', 'Please bring this receipt when you come to take your mobile.': 'Mobile lene aayein to ye raseed saath layein.',
  'IMEI / Serial no.': 'IMEI / Serial no.', 'Came with': 'Saath kya aaya', 'Condition when taken': 'Lete waqt halat', 'Repair warranty till': 'Repair ki warranty kab tak', 'REPAIR BILL': 'REPAIR BILL', 'Taken in on': 'Jama ki tareekh', 'Old balance': 'Purana baqaya', 'ACCOUNT': 'KHATA', 'Details': 'Tafseel', 'Bills': 'Bill', 'Or choose your own dates': 'Ya apni tareekhein chunein', 'Dates are not correct': 'Tareekhein theek nahi', 'Show': 'Dikhayein', 'Customer': 'Customer', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein',
  'WhatsApp number is missing': 'WhatsApp number nahi likha', 'Assalam o Alaikum': 'Assalam o Alaikum', 'Change this from the returned items': 'Ye wapas aaye maal se badlein', 'First delete its payments': 'Pehle is ki payments mitayein', 'Delete this return? The items will count as sold again.': 'Ye wapsi mitayein? Cheezein dobara biki hui ginti jayengi.', 'Its payments will also be removed. Stock will go back.': 'Is ki payments bhi hat jayengi. Maal stock mein wapas aa jayega.', 'Your balance is': 'Aap ka baqaya hai', 'Thank you': 'Shukriya',
  'See this ustad\'s screen': 'Is ustad ki screen dekhein', 'Shop name': 'Dukan ka naam', 'Phone': 'Phone', 'Address': 'Pata', 'Other things you repair (write with a comma between)': 'Aur kya cheezein repair karte hain (beech mein comma)', 'Repair is ready in (days)': 'Repair kitne din mein dete hain', 'Repair warranty (days)': 'Repair ki warranty (din)', 'Note on receipt': 'Raseed par note', 'Note at the end of bill': 'Bill ke neeche note', 'Bill paper': 'Bill ka kaghaz', 'We sell accessories': 'Hum accessories bechte hain', 'Payment type': 'Payment ki qism', 'Name': 'Naam', 'Type': 'Qism',
  'Unit': 'Paimana', 'Stock at start': 'Shuru ka stock', 'Stock in hand': 'Abhi maujood', 'Buying rate (if known)': 'Khareed ka rate (agar pata ho)', 'Sale rate': 'Bechne ka rate', 'Warn when less than': 'Is se kam ho to batao', 'Code (if any)': 'Code (agar ho)', 'How many are there really?': 'Asal mein kitne hain?', 'Supplier': 'Supplier', 'Old balance to pay': 'Purana dena baqi', 'Monthly salary': 'Mahine ki tankhwah', 'For each mobile (Rs)': 'Har mobile par (Rs)', 'Share of profit %': 'Munafe mein hissa %', 'Customer name': 'Customer ka naam', 'What is it?': 'Kya cheez hai?',
  'Company / model': 'Company / model', 'Give to ustad': 'Ustad ko dein', 'Later': 'Baad mein', 'Warranty': 'Warranty', 'Mobile lock': 'Mobile ka lock', 'PIN / password': 'PIN / password', 'Condition (scratches, broken)': 'Halat (nishan, toota hua)', 'Note for ustad': 'Ustad ke liye note', 'Part': 'Part', 'From market (not in shop stock)': 'Bazar se (dukan ke stock mein nahi)', 'Part name': 'Part ka naam', 'What did it cost? (total)': 'Kitne ka aaya? (kul)', 'Waiting for': 'Kis ka intezar', 'Which part? (only the shop sees this)': 'Kaun sa part? (sirf dukan ko nazar aata hai)',
  'Reason (customer will see this)': 'Wajah (customer ko nazar aayegi)', 'Parts written on this job': 'Is kaam par likhe hue parts', 'Other cost (outside work)': 'Doosra kharcha (bahar ka kaam)', 'Ustad share (empty = as set)': 'Ustad ka hissa (khali = jo tay hai)', 'Note for owner': 'Malik ke liye note', 'Condition': 'Halat', 'Cash given back': 'Naqad wapas diye', 'From date': 'Is tareekh se', 'To date': 'Is tareekh tak', 'New password (6 or more)': 'Naya password (6 ya zyada)', 'Whose login?': 'Kis ka login?', 'Username (small English letters)': 'Username (chhote English harf)',
  'Password (6 or more)': 'Password (6 ya zyada)', 'Cash': 'Naqad', 'Shop rent': 'Dukan ka kiraya', 'Screen broken': 'Screen tooti hui', 'SIM': 'SIM', 'Screen': 'Screen', 'Battery': 'Battery', 'Charging jack': 'Charging jack', 'Speaker': 'Speaker', 'Back cover': 'Back cover', 'Glass protector': 'Glass protector', 'Phone cover': 'Mobile cover', 'Charger': 'Charger', 'Data cable': 'Data cable', 'Handsfree': 'Handsfree', 'Why it cannot be repaired': 'Theek kyun nahi ho sakta', 'Given on': 'Dene ki tareekh', 'Sold on bill': 'Is bill par bika', 'Repaired before': 'Pehle repair hui',
  'Note from ustad': 'Ustad ka note', 'Written by': 'Kis ne likha', 'Average cost': 'Ausat laagat', 'Profit on one': 'Ek par munafa', 'For each mobile': 'Har mobile par', 'Share of profit': 'Munafe mein hissa', 'Spare part is coming': 'Spare part aa raha hai', 'Electricity': 'Bijli', 'Transport': 'Kiraya / gaadi', 'Food & tea': 'Khana aur chai', 'Tools and machines': 'Auzaar aur machine', 'Token or mobile': 'Token ya mobile', 'Token, name, phone or IMEI': 'Token, naam, phone ya IMEI', 'Part came, start again': 'Part aa gaya, kaam shuru', 'Start again': 'Dobara shuru karein',
  'Come and take it back': 'Aa kar wapas le jayein', 'From shop stock': 'Dukan ke stock se', 'From market': 'Bazar se', 'Loss': 'Nuqsan', 'Warranty ended': 'Warranty khatam', 'Faulty': 'Kharab', 'Back in stock': 'Stock mein wapas', 'Turn off': 'Band karein', 'Turn on': 'Chalu karein', 'Net profit': 'Asal munafa', 'Customer (not needed for cash)': 'Customer (naqad par zaroori nahi)', 'What came? (quantity and buying rate)': 'Kya aaya? (tadaad aur khareed ka rate)', 'What came?': 'Kya aaya?', 'Send bill, link and approval on WhatsApp': 'WhatsApp par bill, link aur manzoori bhejein',
  'Send bill and link on WhatsApp': 'WhatsApp par bill aur link bhejein', 'Full account balance': 'Poore khate ka baqaya', 'Payment received': 'Payment mili', 'Old advance': 'Purana advance', 'Balance to pay': 'Kul baqaya', 'Total left to pay': 'Kul dena baqi', 'EasyPaisa': 'EasyPaisa', 'Parts': 'Parts', 'Accessories': 'Accessories', 'pcs': 'adad', 'set': 'set', 'packet': 'packet', 'Salary': 'Tankhwah', 'Daily wage': 'Dihari', 'Bonus': 'Inaam', 'Deduction': 'Katauti', 'Taken in': 'Jama hua', 'Given back': 'De diya', 'Returned without repair': 'Baghair repair wapas',
  'Mobile is being tested': 'Mobile check ho raha hai', 'Other reason': 'Doosri wajah', 'No lock': 'Lock nahi', 'Pattern': 'Pattern', 'Dashboard': 'Dashboard', 'Stock': 'Stock', 'Suppliers': 'Suppliers', 'Ustads': 'Ustad', 'Profit Report': 'Munafa Report', 'Settings': 'Settings', 'Bank transfer': 'Bank transfer', 'JazzCash': 'JazzCash', 'Cheque': 'Cheque', 'Other': 'Doosra', 'Tablet': 'Tablet', 'Laptop': 'Laptop', 'Smart watch': 'Smart watch', 'Earbuds': 'Earbuds', 'Touch not working': 'Touch nahi chalta', 'Battery change': 'Battery tabdeel', 'Not charging': 'Charge nahi hota',
  'Dead': 'Bilkul band', 'No signal': 'Signal nahi aate', 'Speaker not working': 'Speaker kharab', 'Mic not working': 'Mic kharab', 'Camera not working': 'Camera kharab', 'Water damage': 'Pani gir gaya', 'Software': 'Software', 'Lock removal': 'Lock kholna', 'Back glass': 'Peeche ka sheesha', 'Button not working': 'Button kharab', 'Memory card': 'Memory card', 'Cover': 'Cover', 'Box': 'Dabba', 'Problem and expected cost': 'Kharabi aur andazan kharcha', 'Work and amount': 'Kaam aur raqam', 'Part removed': 'Part hataya', 'Given to ustad': 'Ustad ko diya', 'Opened again': 'Dobara khola',
  'Logout': 'Logout', 'Screen of': 'Screen', 'Back to owner': 'Malik ki screen par wapas', 'New': 'Naya', 'Language': 'Zaban', 'Back': 'Wapas', 'Print': 'Print', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham', 'DEMO: sample data, saved only on this phone': 'DEMO: namoona data, sirf isi phone par save', 'Search': 'Talash', 'All': 'Sab', 'All in shop': 'Dukan mein saare', 'Received now': 'Abhi mile', 'day': 'din', 'days': 'din', 'More work was found': 'Aur kaam nikal aaya', 'Silicone cover': 'Silicone cover', 'Used in repair': 'Repair mein laga', 'Came': 'Aaya',
  'In use': 'Istemal mein', 'Working now': 'Abhi kaam jari', 'Nothing here': 'Abhi kuch nahi', 'Count corrected': 'Ginti theek ki', 'Internet is needed for this page': 'Is safhe ke liye internet zaroori hai', 'Check your internet': 'Internet dekhein', 'App settings did not load. Turn on internet and open again.': 'App nahi khuli. Internet chala kar dobara kholein.', 'Internet is needed the first time.': 'Pehli dafa internet zaroori hai.', 'Account is off': 'Account band hai',
  'Your account is off. Please contact Qureshi Software Hub.': 'Aap ka account band hai. Qureshi Software Hub se rabta karein.', 'Module not available': 'Ye app maujood nahi', 'Contact Qureshi Software Hub to get this module.': 'Ye app lene ke liye Qureshi Software Hub se rabta karein.', 'Module is off': 'Ye app band hai', 'Please contact Qureshi Software Hub.': 'Qureshi Software Hub se rabta karein.'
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
const EXP = ['Shop rent', 'Electricity', 'Transport', 'Tools and machines', 'Food & tea', 'Other'];
const ITYPES = { part: 'Parts', acc: 'Accessories' };
const UNITS = { pcs: 'pcs', set: 'set', packet: 'packet' };
const EARN = { salary: 'Salary', wage: 'Daily wage', bonus: 'Bonus', cut: 'Deduction' };
const ST = { got: 'Taken in', work: 'In repair', wait: 'Waiting', ready: 'Ready', no: 'Cannot be repaired', given: 'Given back', back: 'Returned without repair' };
const TAG = { got: 'quote', work: 'working', wait: 'booked', ready: 'ready', no: 'cancelled', given: 'delivered', back: 'cancelled' };
const WAITS = { part: 'Spare part is coming', test: 'Mobile is being tested', other: 'Other reason' };
const THINGS = ['Mobile', 'Tablet', 'Laptop', 'Smart watch', 'Earbuds'];
const FAULTS = ['Screen broken', 'Touch not working', 'Battery change', 'Not charging', 'Dead', 'No signal', 'Speaker not working', 'Mic not working', 'Camera not working', 'Water damage', 'Software', 'Lock removal', 'Back glass', 'Button not working'];
const CAME = ['SIM', 'Memory card', 'Cover', 'Charger', 'Box'];
const LOCKS = { '': 'No lock', pin: 'PIN / password', pat: 'Pattern' };
const tOpts = a => a.map(x => [x, T(x)]), mOpts = o => Object.entries(o).map(([k, l]) => [k, T(l)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '', job: 'owner', worker: '' }, VIEW = '', KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', billNote: '', slipNote: '', riskNote: '', paper: 'A4', days: 2, repWarr: 7, things: '', sale: 'yes' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, base: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Roz ki bohat entries hoti hain, is liye localStorage (5 MB) ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_mobile_repairing_shop', 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = (mode, f) => open().then(d => new Promise((ok, no) => { const t = d.transaction('data', mode), q = f(t.objectStore('data')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }));
  async function read(key) { try { const v = await run('readonly', s => s.get(key)); if (v) return v; } catch (e) { console.log('store', e); } return lsJ(key, null); }
  async function write() {
    if (busy) { again = true; return; } busy = true;
    do { again = false; const key = KEY; try { await run('readwrite', s => s.put(db, key)); } catch (e) { console.log('store', e); if (!lsS(key, db)) toast('Phone memory is full. Data was not saved.'); } } while (again);
    busy = false;
  }
  return { read, write };
})();
async function loadDb() { const s = await Store.read(KEY); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, base: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(defSetting(), db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; Store.write(); Cloud.later(); }
const list = kind => Object.values(db[kind]);
/* Malik, counter aur ustad ek hi mobile par kaam karte hain. Is liye repair / bill ki phone wali tabdeeli server wali entry mein MILAI jati hai
   (poori entry nahi badalti): base = tabdeeli se pehle ki halat. */
const MERGE = ['repair', 'bill'], LISTS = ['parts', 'log', 'dues'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function merged(kind, base, mine, srv) {
  const out = Object.assign({}, srv), srvEnd = kind === 'repair' && closed(srv) && !closed(base) && !closed(mine);
  new Set([...Object.keys(base), ...Object.keys(mine)]).forEach(k => {
    if (same(base[k], mine[k])) return;
    if (srvEnd && ['status', 'waitFor', 'waitNote', 'cant', 'readyDate'].includes(k)) return; // mobile customer ko ja chuka
    if (!LISTS.includes(k)) { if (mine[k] === undefined) delete out[k]; else out[k] = mine[k]; return; }
    const by = a => Object.fromEntries((a || []).map(x => [x.id, x])), b = by(base[k]), m = by(mine[k]), s = by(srv[k]);
    out[k] = (srv[k] || []).filter(x => !(x.id in b) || x.id in m).map(x => x.id in m && !same(m[x.id], b[x.id]) ? m[x.id] : x).concat((mine[k] || []).filter(x => !(x.id in s) && !(x.id in b)));
  });
  return out;
}
function put(kind, o) {
  if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; const k = kind + '|' + o.id, old = db[kind][o.id];
  if (MERGE.includes(kind) && old && old !== o && !db.sync.dirty[k]) db.sync.base[k] = old;
  db[kind][o.id] = o; db.sync.dirty[k] = Date.now(); save(); return o;
}
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; delete db.sync.base[kind + '|' + id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
/* VIEW = malik kisi ustad ki screen dekh raha hai ("See this ustad's screen") */
const isOwner = () => HUB.role === 'owner' && !VIEW, isUstad = () => !!VIEW || HUB.job === 'ustad', myId = () => VIEW || HUB.worker;
const saleOn = () => !HIDE.hide_sale && db.setting.sale !== 'no'; // Super Admin + malik
const C = id => db.customer[id] || {}, I = id => db.item[id] || {}, S = id => db.sale[id] || {}, R = id => db.repair[id] || {}, B = id => db.bill[id] || {}, SP = id => db.supplier[id] || {}, W = id => db.worker[id] || {}, K = id => db.cost[id] || {};

/* ---------- Hisaab ----------
   Stock = shuru + aaya (stockin) + theek halat mein wapas (ret) - bika (sale) - repairing mein laga (repair.parts) + ginti theek (adjust).
   Customer ka bill alag (kind bill, id = repair ki id): ustad ke phone par raqam aati hi nahi.
   Rate / laagat sirf malik ke phone par (kind cost). Counter ke phone par stock sahi rehta hai, rate nahi. */
const byName = (a, b) => String(a.name).localeCompare(b.name), byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at);
const live = p => p.active !== 'no';
const items = (f, all) => list('item').filter(p => (all || live(p)) && (!f || f(p))).sort((a, b) => Object.keys(ITYPES).indexOf(a.type) - Object.keys(ITYPES).indexOf(b.type) || byName(a, b));
const unitOf = p => T(UNITS[p.unit] || 'pcs');
const amtOf = i => Math.round(num(i.qty) * num(i.rate));
const done = o => o.status === 'done', closed = r => r.status === 'given' || r.status === 'back', inShop = r => !closed(r), toGive = r => r.status === 'ready' || r.status === 'no';
const repairs = () => { const a = list('repair'); return isUstad() ? a.filter(r => r.workerId === myId()) : a; };
const linesAmt = r => sum(B(r.id).lines || [], l => l.amt);
const repTotal = r => r.warr === 'yes' ? 0 : linesAmt(r) - num(B(r.id).disc); // warranty ka kaam muft
const isLate = r => ['got', 'work', 'wait'].includes(r.status) && r.due && r.due < dayKey();
const faultOf = r => r.fault || '';
/* Tareekh ke saath rate: naya rate purane hisaab ko nahi badalta */
const asOf = (a, date) => { let v = 0; (a || []).slice().sort((x, y) => x.from.localeCompare(y.from)).forEach(x => { if (x.from <= date) v = num(x.rate); }); return v; };
function dated(a, rate) { a = (a || []).slice(); if (!a.length) return num(rate) ? [{ from: '2000-01-01', rate: num(rate) }] : []; if (asOf(a, dayKey()) === num(rate)) return a; a = a.filter(x => x.from !== dayKey()); a.push({ from: dayKey(), rate: num(rate) }); return a; }
const plusMonths = (s, n) => { const m = addMonth(s, n), last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); return m + '-' + pad(Math.min(+s.slice(8), last)); };
let IX = null, CX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, stk: {}, sp: {}, rp: {}, cp: {}, cs: {}, sr: {}, rq: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); };
  list('item').forEach(p => add(x.stk, p.id, p.openQty));
  list('stockin').forEach(o => (o.items || []).forEach(i => add(x.stk, i.itemId, i.qty)));
  list('adjust').forEach(o => add(x.stk, o.itemId, o.qty));
  list('sale').forEach(o => { if (!done(o)) return; o.items.forEach(i => add(x.stk, i.itemId, -i.qty)); add(x.cs, o.custId, o.total); });
  list('ret').forEach(o => { o.items.forEach(i => { if (o.good !== 'no') add(x.stk, i.itemId, i.qty); add(x.rq, o.saleId + '|' + i.n, i.qty); }); add(x.cs, o.custId, -o.amount); add(x.sr, o.saleId, o.amount); });
  list('repair').forEach(r => { (r.parts || []).forEach(i => add(x.stk, i.itemId, -i.qty)); if (closed(r)) add(x.cs, r.custId, repTotal(r)); });
  list('payment').forEach(p => { add(x.sp, p.saleId, p.amount); add(x.rp, p.repairId, p.amount); add(x.cp, p.custId, p.amount); });
  return IX = x;
}
const r3 = n => Math.round(num(n) * 1000) / 1000;
const stockOf = id => r3(ix().stk[id]);
const custBal = id => num(C(id).open) + (ix().cs[id] || 0) - (ix().cp[id] || 0); // + lena hai, - advance
const netOf = o => num(o.total) - (ix().sr[o.id] || 0), paidOf = o => ix().sp[o.id] || 0, repPaid = r => ix().rp[r.id] || 0;
const lowP = p => num(p.low) > 0 && stockOf(p.id) <= num(p.low);
/* Laagat (sirf malik): har entry tareekh ke hisaab se, chalta ausat rate. Ek din mein: aamad, bikri / repair, phir wapsi. */
function cx() {
  if (CX && CX.v === VER) return CX;
  const ev = [], e = (o, date, p, f) => ev.push({ d: date || '', p, at: num(o.at), f });
  let q, a, x, seed = {}, miss;
  const avg = id => a[id] || seed[id] || 0;
  const inn = (id, n, rate) => { const h = Math.max(0, q[id] || 0); if (rate > 0) a[id] = h > 0 && a[id] ? (h * a[id] + n * rate) / (h + n) : rate; q[id] = (q[id] || 0) + n; };
  const out = (id, n) => { q[id] = (q[id] || 0) - n; if (!avg(id)) miss = true; return n * avg(id); };
  list('stockin').forEach(o => { const rt = K('in_' + o.id).rates || {}; e(o, o.date, 0, () => o.items.forEach(i => inn(i.itemId, num(i.qty), num(rt[i.itemId])))); });
  list('ret').forEach(o => e(o, o.date, 4, () => { x.ret[o.id] = o.good === 'no' ? 0 : sum(o.items, i => { const l = (S(o.saleId).items || [])[i.n], u = l && num(l.qty) ? (x.line[o.saleId + '|' + i.n] || 0) / num(l.qty) : avg(i.itemId); inn(i.itemId, num(i.qty), u); return num(i.qty) * u; }); })); // jis laagat par bika tha usi par wapas
  list('sale').forEach(o => { if (done(o)) e(o, o.date, 3, () => { x.sale[o.id] = 0; o.items.forEach((i, n) => { const c = out(i.itemId, num(i.qty)); x.sale[o.id] += c; x.line[o.id + '|' + n] = c; }); }); });
  list('repair').forEach(r => { (r.parts || []).forEach(i => { if (i.itemId) e(r, i.date || r.date, 3, () => { x.rep[r.id] = (x.rep[r.id] || 0) + out(i.itemId, num(i.qty)); }); }); });
  list('adjust').forEach(o => e(o, o.date, 3, () => { if (num(o.qty) > 0) { x.adj[o.id] = num(o.qty) * avg(o.itemId); q[o.itemId] = (q[o.itemId] || 0) + num(o.qty); } else x.adj[o.id] = -out(o.itemId, -num(o.qty)); }));
  ev.sort((m, n) => m.d.localeCompare(n.d) || m.p - n.p || m.at - n.at);
  const run = () => { q = {}; a = {}; miss = false; x = { v: VER, sale: {}, line: {}, rep: {}, ret: {}, adj: {}, avg: {} }; list('item').forEach(p => { q[p.id] = num(p.openQty); if (num(K(p.id).openRate)) a[p.id] = num(K(p.id).openRate); }); ev.forEach(v => v.f()); };
  run(); if (miss) { seed = a; run(); } // khareed baad mein likhi ho to wohi rate
  x.avg = Object.assign({}, seed, a); return CX = x;
}
/* Bazar ka part: malik ka likha kharcha (cost rp_.buy) pehle, warna jo ustad / counter ne likha */
const buyOf = (r, i) => { if (i.itemId) return 0; const b = (K('rp_' + r.id).buy || {})[i.id]; return num(b !== undefined && b !== '' ? b : i.buy); };
const marketAmt = r => sum(r.parts || [], i => buyOf(r, i));
const partCost = r => (cx().rep[r.id] || 0) + marketAmt(r) + num(K('rp_' + r.id).ext);
/* Ustad ki kamai: fi mobile fix raqam aur / ya munafe ka % (jo us ke liye tay ho). Warranty / baghair repair par kuch nahi, malik khud likh sakta hai. */
const shareOf = r => {
  const k = K('rp_' + r.id); if (k.pay !== undefined && k.pay !== '') return num(k.pay); if (r.status !== 'given' || !r.workerId || r.warr === 'yes') return 0;
  const w = K('w_' + r.workerId), d = r.doneDate || r.date; return Math.round(asOf(w.per, d) + Math.max(0, repTotal(r) - partCost(r)) * asOf(w.share, d) / 100);
};
const repCost = r => { const p = cx().rep[r.id] || 0, m = marketAmt(r), x = num(K('rp_' + r.id).ext), s = shareOf(r); return { p, m, x, s, all: p + m + x + s }; };
const inTotal = o => { const rt = K('in_' + o.id).rates || {}; return Math.round(sum(o.items, i => num(i.qty) * num(rt[i.itemId]))); };
const noRate = o => { const rt = K('in_' + o.id).rates || {}; return o.items.some(i => !(num(rt[i.itemId]) > 0)); };
const suppBal = id => num(K('s_' + id).open) + sum(list('stockin').filter(o => o.suppId === id), inTotal) - sum(list('spay').filter(p => p.suppId === id), p => p.amount);
const wkEarn = (id, m) => { const ok = d => !m || monthOf(d) === m; return sum(list('repair').filter(r => r.workerId === id && closed(r) && ok(r.doneDate)), shareOf) + sum(list('wearn').filter(o => o.workerId === id && ok(o.date)), o => o.amount); };
const wkPaid = (id, m) => sum(list('wpay').filter(p => p.workerId === id && (!m || monthOf(p.date) === m)), p => p.amount);
const wkBal = id => num(K('w_' + id).open) + wkEarn(id) - wkPaid(id);
const cameBack = (id, m) => list('repair').filter(r => r.oldId && R(r.oldId).workerId === id && (!m || monthOf(r.date) === m)).length;
function nextNo(kind) { let m = kind === 'sale' ? 1000 : 100; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
const neg = n => Math.round(num(n)) ? money(-n) : money(0);
const lineTxt = i => (i.itemId ? I(i.itemId).name || '-' : i.name) + ' × ' + fmtQ(i.qty) + (I(i.itemId).unit && I(i.itemId).unit !== 'pcs' ? ' ' + unitOf(I(i.itemId)) : '');
const listTxt = a => (a || []).map(lineTxt).join(', ');

/* ---------- Cloud sync ----------
   Pehle server se lao (aur milao), phir bhejo. Ustad sirf apne mobile badal sakta hai (server par trigger), nayi entry nahi bana sakta. */
const Cloud = (() => {
  let ready = false, busy = false, again = false, tm = null;
  const fail = e => { if (e) throw e; };
  async function pull() {
    const Y = db.sync, ask = (op, at) => { let q = sb.from(TBL).select('kind,id,data,deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(1000); return at ? q[op]('updated_at', at) : q; };
    // 10 second pehle se: do phone ek saath likhein to koi entry reh na jaye
    let q = ask('gte', Y.pullAt && new Date(new Date(Y.pullAt) - 10000).toISOString()), ch = 0, more = true;
    while (more) {
      const { data, error } = await q; fail(error);
      (data || []).forEach(r => {
        if (!Y.pullAt || r.updated_at > Y.pullAt) Y.pullAt = r.updated_at;
        const k = r.kind + '|' + r.id, o = Object.assign({}, r.data, { id: r.id });
        if (Y.dirty[k]) { // phone ki tabdeeli pehle jayegi, magar server ki nayi baat us mein mil jaye
          const b = Y.base[k], m = (db[r.kind] || {})[r.id]; if (Y.dirty[k] > 0 && b && m && !r.deleted && !same(b, o)) { db[r.kind][r.id] = Object.assign(merged(r.kind, b, m, o), { id: r.id, at: m.at }); Y.base[k] = o; ch++; }
          return;
        }
        if (r.kind === 'setting') { if (r.id === 'main') { const n = Object.assign(defSetting(), r.data || {}); if (!same(n, db.setting)) { db.setting = n; ch++; } } return; }
        if (!db[r.kind]) return;
        if (r.deleted) { if (db[r.kind][r.id]) { delete db[r.kind][r.id]; ch++; } return; }
        if (!same(db[r.kind][r.id], o)) { db[r.kind][r.id] = o; ch++; }
      });
      more = data && data.length === 1000;
      if (more) q = ask('gt', data[data.length - 1].updated_at);
    }
    return ch;
  }
  /* Jo mobile doosre ustad ko de diya gaya wo server is login ko deta hi nahi: phone se bhi hata do */
  async function mine() {
    const { data, error } = await sb.from(TBL).select('id').eq('business_id', HUB.bid).eq('kind', 'repair').eq('deleted', false).not('data->>status', 'in', '(given,back)').limit(1000); fail(error);
    const ids = new Set(data.map(x => x.id)); if (data.length === 1000) return 0; let n = 0;
    list('repair').forEach(r => { if (!ids.has(r.id) && !closed(r)) { const k = 'repair|' + r.id; delete db.repair[r.id]; delete db.sync.dirty[k]; delete db.sync.base[k]; n++; } }); return n;
  }
  /* Is login ka kaam: malik / counter / ustad / '' (malik ne abhi nahi chuna). Badle to phone ka purana data hata do */
  async function who() {
    if (HUB.role === 'owner') return 0;
    const { data, error } = await sb.rpc('mobile_repairing_shop_me'); fail(error); const sig = (data.job || '') + '|' + (data.worker || '');
    lsS(LS + 'me_' + HUB.uid, data); if (db.sync.sig === sig) return 0;
    const st = db.setting; db = blank(); db.setting = st; db.sync.sig = sig; HUB.job = data.job || ''; HUB.worker = data.worker || ''; VER++; PAGE = 'home'; ARG = null; return 1;
  }
  async function push() {
    const Y = db.sync, snap = Object.assign({}, Y.dirty), rows = [], bad = {}, sent = {};
    Object.keys(snap).forEach(k => {
      const i = k.indexOf('|'), kind = k.slice(0, i), id = k.slice(i + 1);
      if (kind === 'setting') { if (HUB.role === 'owner') rows.push({ business_id: HUB.bid, kind, id, data: db.setting, deleted: false }); return; }
      const o = db[kind] && db[kind][id]; if (snap[k] > 0 && o) sent[k] = o;
      const d = Object.assign({}, snap[k] > 0 ? o : (Y.gone || {})[k]); delete d.id; if (snap[k] < 0 || o) rows.push({ business_id: HUB.bid, kind, id, data: d, deleted: snap[k] < 0 });
    });
    if (HUB.job === 'ustad') {
      for (const r of rows) {
        if (r.kind !== 'repair') continue; const q = () => sb.from(TBL), at = x => x.eq('business_id', HUB.bid).eq('kind', 'repair').eq('id', r.id);
        const { data, error } = await at(q().update({ data: r.data })).select('id'); if (error && !error.code) throw error;
        // server ne mana kiya (mobile kisi aur ko diya ja chuka ya customer ko): server wali halat wapas
        if (error || !data.length) { const x = await at(q().select('data')).maybeSingle(); fail(x.error); if (x.data) db.repair[r.id] = Object.assign({}, x.data.data, { id: r.id }); else delete db.repair[r.id]; }
      }
    } else for (let i = 0; i < rows.length; i += 300) {
      const part = rows.slice(i, i + 300), up = r => sb.from(TBL).upsert(r, { onConflict: 'business_id,kind,id' });
      const { error } = await up(part);
      // Ek kharab entry baaqi sab ko na roke; jo na jaye wo line mein rahe
      if (error) { let n = 0; for (const r of part) { const { error: e2 } = await up([r]); if (e2) { n++; bad[r.kind + '|' + r.id] = 1; console.log('push', r.kind, e2.message); } } if (n === part.length) throw error; }
    }
    Object.keys(snap).forEach(k => { if (bad[k]) return; if (Y.dirty[k] === snap[k]) { delete Y.dirty[k]; delete Y.base[k]; if (Y.gone) delete Y.gone[k]; } else if (sent[k] && Y.base[k]) Y.base[k] = sent[k]; });
    return rows.length;
  }
  async function sync() {
    if (DEMO || !ready || !navigator.onLine) { note(); return; } if (busy) { again = true; return; }
    busy = true;
    try {
      let ch = await who(); if (HUB.job) { ch += await pull(); if (await push()) ch += await pull(); if (HUB.job === 'ustad') ch += await mine(); }
      db.sync.first = true; VER++; Store.write(); if (ch && !document.querySelector('.ovl.show') && PAGE !== 'sell') render();
    } catch (e) { console.log('sync', e); }
    finally { busy = false; note(); if (again) { again = false; later(); } }
  }
  function note() {
    const el = $('syncNote'); if (!el) return; if (!ready || DEMO) { el.style.display = 'none'; return; }
    const p = Object.keys(db.sync.dirty).length; el.style.display = 'block';
    el.textContent = (p || !db.sync.first) ? T('☁️ Waiting to send online') + (p ? ' (' + p + ')' : '') : T('☁️ All entries are safe online');
  }
  function later() { if (DEMO || !ready) return; clearTimeout(tm); tm = setTimeout(sync, 1200); }
  function start() { ready = true; addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); setInterval(() => { if (!document.hidden) sync(); }, 30000); sync(); }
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
let PAGE = 'home', ARG = null, FILTER = '', QRY = '', UST = '', MON = dayKey().slice(0, 7), STAB = 'part', SL = newSale(), STAFF = null;
const TITLES = { home: 'Dashboard', repairs: 'Repairing', repair: 'Repair', sell: 'New Sale', sales: 'Sales', sale: 'Sale', stock: 'Stock', item: 'Stock', stockins: 'Stock In', customers: 'Customers', customer: 'Customer', dues: 'Money Due', suppliers: 'Suppliers', supplier: 'Supplier', workers: 'Ustads', worker: 'Ustad', logins: 'Logins', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings' };
const PARENT = { repair: 'repairs', sale: 'sales', item: 'stock', customer: 'customers', dues: 'customers', supplier: 'suppliers', worker: 'workers', logins: 'workers' };
const OWNER_PAGES = ['suppliers', 'supplier', 'workers', 'worker', 'logins', 'expenses', 'reports', 'settings'], USTAD_PAGES = ['home', 'repairs', 'repair'];
const FIRST = { repairs: 'open', customers: 'all' };
const leaveForm = () => true;
function go(p, arg) {
  if (p === 'add') return addSheet();
  if (isUstad() && !USTAD_PAGES.includes(p)) p = 'home';
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home';
  if ((p === 'sell' || p === 'sales') && !saleOn()) p = 'home';
  if (p === 'sell') { if (!items().length) { toast('First add your items in Stock'); p = 'stock'; } else if (arg) SL = Object.assign(newSale(), { custId: arg, name: C(arg).name || '' }); else if (PAGE !== 'sell' && SL.id) SL = newSale(); }
  if (p !== PAGE) { QRY = ''; FILTER = FIRST[p] || ''; if (p !== 'repair' && PAGE !== 'repair') UST = ''; if (['reports', 'expenses', 'worker'].includes(p)) MON = dayKey().slice(0, 7); }
  PAGE = p; ARG = arg ?? null; if (p === 'logins') loadStaff(); render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE, ust = isUstad(), none = !HUB.job;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  document.querySelectorAll('[data-need]').forEach(b => { b.style.display = saleOn() ? '' : 'none'; });
  document.querySelectorAll('.nou').forEach(b => { b.style.display = ust || none || (b.dataset.need && !saleOn()) ? 'none' : ''; }); document.querySelectorAll('.own').forEach(b => { b.style.display = isOwner() ? '' : 'none'; });
  $('bizName').textContent = $('dName').textContent = shop();
  $('viewBar').style.display = VIEW ? '' : 'none'; $('viewName').textContent = VIEW ? W(VIEW).name || '' : '';
  const html = none ? card('🔒 ' + T('Your login is not ready yet'), `<p>${T('Ask the owner to open Ustads, then Logins, and choose your work.')}</p>`) + '<div id="syncNote" class="sync" style="display:none"></div>' : ust && PAGE === 'home' ? ustadHome() : PAGES[PAGE](ARG);
  $('pgTitle').textContent = PAGE === 'sell' && SL.id ? T('Edit sale') : PAGE === 'sale' && S(ARG).no ? T('Sale') + ' #' + S(ARG).no : PAGE === 'repair' && R(ARG).no ? T('Token') + ' #' + R(ARG).no : ust && PAGE !== 'repair' ? T('My work') : T(TITLES[PAGE]);
  $('main').innerHTML = html; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  const u = $('ustSel'); if (u) u.onchange = () => { UST = u.value; render(); };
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
const rtag = r => `<span class="tag t-${TAG[r.status]}">${T(ST[r.status])}</span>${isLate(r) ? ` <span class="tag t-late">${T('Late')}</span>` : ''}${r.risk === 'yes' && inShop(r) && !r.riskOk ? ` <span class="tag t-late">⚠️ ${T('Risk')}</span>` : ''}`;
const rname = r => [r.brand, r.thing && r.thing !== T('Mobile') && r.thing !== 'Mobile' ? r.thing : ''].filter(Boolean).join(' · ') || r.thing || '-';
const waitTxt = r => r.status === 'wait' ? T(WAITS[r.waitFor] || 'Waiting') : '';
const repRow = r => { const u = isUstad(); return row(`data-x="repair:${r.id}"`, `#${r.no} ${esc(rname(r))}`, [u || PAGE === 'customer' ? '' : esc(cname(r)), esc(faultOf(r)), r.status === 'wait' ? '⏳ ' + esc([waitTxt(r), r.waitNote].filter(Boolean).join(': ')) : '', closed(r) ? niceDay(r.doneDate) : r.due ? T('Give on') + ': ' + niceDay(r.due) : '', u || PAGE === 'worker' ? '' : r.workerId ? '👨‍🔧 ' + esc(W(r.workerId).name || '') : closed(r) ? '' : `<span class="rd">${T('Not given to any ustad')}</span>`], u ? '' : r.warr === 'yes' ? `<small class="g">${T('Under warranty')}</small>` : repTotal(r) ? `<b>${money(repTotal(r))}</b>` : '', '<br>' + rtag(r)); };
const owes = o => done(o) && netOf(o) > paidOf(o) && custBal(o.custId) > 0; // khate mein ikatthi raqam di ho to bhi theek
const saleRow = o => row(`data-x="sale:${o.id}"`, esc(PAGE === 'customer' ? listTxt(o.items) : cname(o)), [PAGE === 'customer' ? '' : esc(listTxt(o.items)), `#${o.no} · ${niceDay(o.date)}`], `<b>${money(o.total)}</b>`,
  o.status === 'cancelled' ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : (ix().sr[o.id] ? `<span class="tag t-booked">${T('Returned')}</span> ` : '') + (owes(o) ? `<span class="tag t-late">${T('Credit')}</span>` : ''));
const payRow = p => row(`data-x="pay:${p.id}"`, PAGE === 'customer' || PAGE === 'sale' || PAGE === 'repair' ? niceDay(p.date) : esc(cname(p)), [T(num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' · ' + T(p.method || 'Cash') + (PAGE === 'customer' ? p.saleId ? ' · ' + T('Sale') + ' #' + (S(p.saleId).no || '') : p.repairId ? ' · ' + T('Repair') + ' #' + (R(p.repairId).no || '') : '' : ''), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const custRow = c => { const b = custBal(c.id); return row(`data-x="cust:${c.id}"`, esc(c.name), [esc(c.phone || '')], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'Balance' : 'Advance')}</small>` : ''); };
const itemRow = p => row(`data-x="item:${p.id}"`, esc(p.name), [p.type === 'acc' && num(p.rate) ? money(p.rate) : ''], `<b class="${lowP(p) || stockOf(p.id) < 0 ? 'rd' : 'g'}">${fmtQ(stockOf(p.id))} ${unitOf(p)}</b>`, lowP(p) ? `<span class="tag t-late">${T('Low')}</span>` : '');
const inRow = o => row(`data-x="in:${o.id}"`, esc(SP(o.suppId).name || T('Market')), [esc(listTxt(o.items)), niceDay(o.date) + (o.note ? ' · ' + esc(o.note) : '')], isOwner() ? noRate(o) ? `<b class="rd">${T('No rate')}</b>` : `<b>${money(inTotal(o))}</b>` : '');
const expRow = e => row(`data-x="exp:${e.id}"`, esc(T(e.type)), [niceDay(e.date), esc(e.note || '')], `<b>${money(e.amount)}</b>`);
const card = (h, body, b = '') => `<div class="card"><h2><span>${h}</span>${b}</h2>${body}</div>`;
const saleHit = o => hit([o.no, cname(o), C(o.custId).phone, listTxt(o.items), o.items.map(i => i.sn || '').join(' '), o.note]);
const repHit = r => hit([r.no, isUstad() ? '' : cname(r) + ' ' + (C(r.custId).phone || ''), r.thing, r.brand, r.sn, r.fault]);
const STARTER = [['Screen', 'part'], ['Battery', 'part'], ['Charging jack', 'part'], ['Speaker', 'part'], ['Back cover', 'part'], ['Glass protector', 'acc'], ['Phone cover', 'acc'], ['Charger', 'acc'], ['Data cable', 'acc'], ['Handsfree', 'acc']];
const startStock = () => card('📦 ' + T('Parts and accessories'), isOwner() ? `<p>${T('Write the parts and accessories that you keep in the shop. If you buy each part from the market, you can leave this empty.')}</p><button class="btn full" data-x="starter">＋ ${T('Add my first items')}</button><div class="btns">${btn('newItem', '＋ ' + T('Add item'), 'ghost')}</div>` : empty('Ask the owner to add items'));
const pushLog = (r, t, x) => (r.log || []).concat({ id: uid(), at: Date.now(), by: HUB.user || '', t, x: x || '' }).slice(-60);
const timeTxt = at => { const d = new Date(num(at)); return niceDay(dayKey(d)).slice(0, -5) + ', ' + (d.getHours() % 12 || 12) + ':' + pad(d.getMinutes()) + (d.getHours() < 12 ? ' AM' : ' PM'); };
/* Kis ustad ke paas kitne mobile */
const load = id => { const a = list('repair').filter(r => r.workerId === id && inShop(r)); return { all: a.length, busy: a.filter(r => !toGive(r)).length, ready: a.filter(r => r.status === 'ready').length, late: a.filter(isLate).length }; };
const ustRow = w => { const l = load(w.id); return row(`data-x="ust:${w.id}"`, '👨‍🔧 ' + esc(w.name), [`${T('Working on')}: <b class="in">${l.busy}</b> · ${T('Ready')}: <b class="in g">${l.ready}</b>${l.late ? ` · <span class="rd">${T('Late')}: ${l.late}</span>` : ''}`], `<b class="big3">${l.all}</b>`); };

function quick() {
  const q = [['newRepair', '📲', 'Take a mobile']]; if (saleOn()) q.push(['go:sell', '🧾', 'New Sale']); q.push(['payAny', '💵', 'Receive payment'], ['newIn', '📦', 'Stock In']); return q;
}
function addSheet() { openSheet(T('What do you want to write?'), quick().map(([x, i, l]) => `<button class="lopt" data-x="${x}">${i} ${T(l)}</button>`).join('')); }

/* Ustad ki screen: sirf us ke mobile. Customer ka number, raqam, munafa yahan kahin nahi. */
function ustadHome() {
  const a = repairs(), o = a.filter(inShop), n = f => o.filter(f).sort((x, y) => String(x.due || '9').localeCompare(y.due || '9') || byNo(y, x)), sec = (h, l) => l.length ? card(h + ` (${l.length})`, l.map(repRow).join('')) : '', m = dayKey().slice(0, 7);
  return `<div id="syncNote" class="sync" style="display:none"></div><div class="stats">${stat(1, 'With me', o.length)}${stat(4, 'Late', o.filter(isLate).length)}${stat(3, 'Ready', n(r => r.status === 'ready').length)}${stat(2, 'Finished this month', a.filter(r => r.status === 'given' && monthOf(r.doneDate) === m).length)}</div>
    ${sec('🆕 ' + T('New for me'), n(r => r.status === 'got'))}${sec('🛠️ ' + T('In repair'), n(r => r.status === 'work'))}${sec('⏳ ' + T('Waiting'), n(r => r.status === 'wait'))}${sec('✅ ' + T('Done, give to counter'), n(toGive))}${o.length ? '' : card('👍 ' + T('No mobile with you'), empty('A new mobile will show here when the owner gives it to you.'))}`;
}
const PAGES = {
  home() {
    const t = dayKey(), note = '<div id="syncNote" class="sync" style="display:none"></div>', rs = list('repair'), open = rs.filter(inShop), ready = open.filter(toGive), late = open.filter(isLate).sort((a, b) => a.due.localeCompare(b.due)), ws = list('worker').filter(live).sort(byName);
    if (!rs.length && !ws.length) return `${note}${card('📱 ' + T('Start here'), isOwner() ? `<p>${T('1. Add your ustads. 2. Take a mobile and give it to an ustad.')}</p><button class="btn full" data-x="newWorker">＋ ${T('Add ustad')}</button><div class="btns">${btn('newRepair', '📲 ' + T('Take a mobile'), 'ghost')}</div>` : `<button class="btn full" data-x="newRepair">📲 ${T('Take a mobile')}</button>`)}`;
    const got = sum(list('payment').filter(p => p.date === t), p => p.amount), due = sum(list('customer').map(c => custBal(c.id)).filter(b => b > 0), b => b), low = items(lowP), old = ready.filter(r => r.readyDate && r.readyDate <= addDays(t, -15)), nr = isOwner() ? list('stockin').filter(noRate) : [], free = open.filter(r => !r.workerId && !toGive(r)).sort(byNo), parts = open.filter(r => r.status === 'wait' && r.waitFor === 'part'), today = open.filter(r => r.due === t && !toGive(r));
    return `${note}<div class="stats">${stat(1, 'In repair', open.length - ready.length, 'repairs')}${stat(3, 'Ready to give', ready.length, 'ready')}${stat(4, 'To give today', today.length, 'today')}${stat(2, 'Received today', money(got))}</div>
    <div class="quick">${quick().map(([x, i, l]) => `<button data-x="${x}"><i>${i}</i>${T(l)}</button>`).join('')}</div>
    ${free.length ? card('🙋 ' + T('Not given to any ustad') + ` (${free.length})`, free.slice(0, 6).map(r => row(`data-x="repair:${r.id}"`, `#${r.no} ${esc(rname(r))}`, [esc(faultOf(r))], `<button class="btn sm" data-x="assign:${r.id}">👨‍🔧 ${T('Give')}</button>`)).join('')) : ''}
    ${ws.length ? card('👨‍🔧 ' + T('Mobiles with ustads'), ws.map(ustRow).join('')) : ''}
    ${parts.length ? card('🔩 ' + T('Parts needed'), parts.slice(0, 8).map(r => row(`data-x="repair:${r.id}"`, esc(r.waitNote || T('Spare part')), [`#${r.no} ${esc(rname(r))}${r.workerId ? ' · ' + esc(W(r.workerId).name || '') : ''}`], `<small>${niceDay(r.due).slice(0, -5)}</small>`)).join('')) : ''}
    ${late.length ? card('⏰ ' + T('Late mobiles') + ` (${late.length})`, late.slice(0, 6).map(repRow).join('')) : ''}
    ${ready.length ? card('✅ ' + T('Ready to give') + ` (${ready.length})`, ready.sort((a, b) => byNo(b, a)).slice(0, 6).map(repRow).join('')) : ''}
    ${old.length ? `<div class="sync warn">⏰ ${T('Ready for 15 days, nobody came')}: <b>${old.length}</b></div>` : ''}
    ${due > 0 ? `<div class="card">${row('data-go="dues"', '💰 ' + T('Money Due'), [T('To take from customers')], `<b class="rd">${money(due)}</b>`)}</div>` : ''}
    ${nr.length ? card('⚠️ ' + T('Write the buying rate'), nr.slice(0, 5).map(inRow).join('')) : ''}
    ${low.length ? card('📉 ' + T('Stock is low'), low.slice(0, 8).map(itemRow).join('')) : ''}`;
  },
  repairs() {
    const ust = isUstad(), all = repairs().filter(r => !UST || (UST === '-' ? !r.workerId : r.workerId === UST)), n = s => all.filter(r => r.status === s).length, open = all.filter(inShop), f = FILTER || 'open', t = dayKey();
    const ok = r => f === 'open' ? inShop(r) : f === 'closed' ? closed(r) : f === 'late' ? isLate(r) : f === 'today' ? inShop(r) && !toGive(r) && r.due === t : f === 'ready' ? toGive(r) : r.status === f;
    const rs = all.filter(r => (QRY.trim() ? true : ok(r)) && repHit(r)).sort((a, b) => f === 'closed' ? String(b.doneDate).localeCompare(a.doneDate) || byNo(a, b) : byNo(a, b));
    return `${ust ? '' : `<button class="btn full tb0" data-x="newRepair">📲 ${T('Take a mobile')}</button>`}${searchBox(ust ? 'Token or mobile' : 'Token, name, phone or IMEI')}${ust ? '' : `<div class="fld"><select id="ustSel" aria-label="${T('Ustad')}">${opts([['', T('All ustads')], ['-', T('Not given to any ustad')], ...workerOpts(UST)], UST)}</select></div>`}
    ${chips([['open', 'All in shop', open.length], ['got', 'Taken in', n('got')], ['work', 'In repair', n('work')], ['wait', 'Waiting', n('wait')], ['ready', 'Ready', open.filter(toGive).length], ['late', 'Late', open.filter(isLate).length], ['closed', 'Finished']])}<div class="card">${rs.slice(0, 150).map(repRow).join('') || empty()}${seeAll(rs.length, 150)}</div>`;
  },
  repair(id) {
    const r = db.repair[id]; if (!r || (isUstad() && r.workerId !== myId())) { PAGE = 'repairs'; FILTER = 'open'; return PAGES.repairs(); }
    const ust = isUstad(), own = isOwner(), cl = closed(r), c = C(r.custId), b = B(id), t = repTotal(r), paid = ust ? 0 : repPaid(r), pays = ust ? [] : list('payment').filter(p => p.repairId === id).sort(byDate), wEnd = r.status === 'given' && num(r.wdays) ? addDays(r.doneDate, num(r.wdays)) : '';
    const step = cl ? '' : r.status === 'got' ? btn('rst:work', '🛠️ ' + T('Start repair')) : r.status === 'work' ? btn('rst:ready', '✓ ' + T('Mobile is ready'), 'green') + btn('rwait', '⏳ ' + T('Part needed / wait'), 'ghost') + btn('rno', '✕ ' + T('Cannot be repaired'), 'ghost') : r.status === 'wait' ? btn('rst:work', '🛠️ ' + T(r.waitFor === 'part' ? 'Part came, start again' : 'Start again')) + btn('rwait', '✏️ ' + T('Change'), 'ghost') : (ust ? '' : btn(r.status === 'ready' ? 'rgive' : 'rback', '🤝 ' + T('Give to customer'), 'green')) + btn('rst:work', '↩ ' + T('Repair again'), 'ghost');
    const lock = !cl && r.lockT ? `<div class="lockBox"><span>🔒 ${T(LOCKS[r.lockT])}</span>${r.lockT === 'pat' ? patSvg(r.lock) : `<b>${esc(r.lock || '-')}</b>`}</div>` : '';
    const buy = i => i.itemId ? '' : own ? buyOf(r, i) : num(i.buy);
    return `<div class="card"><h2><span>${esc(rname(r))}</span>${ust || (cl && !own) ? '' : btn('redit', T('Edit'), 'sm ghost')}</h2>${rtag(r)}${r.warr === 'yes' ? ` <span class="tag t-ready">${T('Under warranty')}</span>` : ''}
      <div class="fault">🔧 ${esc(faultOf(r) || '-')}</div>${lock}
      ${kv([!ust && ['Customer', c.name], !ust && ['Phone', c.phone], ['IMEI / Serial no.', r.sn], ['Came with', r.acc], ['Condition when taken', r.cond], ['Taken in on', niceDay(r.date)], !cl && r.due && ['Give on', niceDay(r.due), isLate(r) ? 'rd' : ''], r.status === 'wait' && ['Waiting for', [waitTxt(r), r.waitNote].filter(Boolean).join(': ')], ['Why it cannot be repaired', r.status === 'no' || r.status === 'back' ? r.cant : ''], cl && ['Given on', niceDay(r.doneDate)], ['Reason', r.reason], wEnd && ['Repair warranty till', niceDay(wEnd), wEnd >= dayKey() ? 'g' : 'mu'], r.saleId && !ust && ['Sold on bill', '#' + (S(r.saleId).no || '')], r.oldId && ['Repaired before', '#' + (R(r.oldId).no || '')], ['Note', r.note], ['Note from ustad', r.unote]])}
      <div class="btns">${step}</div>${ust && !cl ? `<div class="btns">${btn('unote', '📝 ' + T('Write a note'), 'ghost')}</div>` : ''}</div>
    ${ust ? '' : card('👨‍🔧 ' + T('Ustad'), r.workerId ? row(own ? `data-x="worker:${r.workerId}"` : '', esc(W(r.workerId).name || '-'), [], '') + (cl && !own ? '' : `<div class="btns">${btn('assign:' + id, '🔁 ' + T('Give to another ustad'), 'ghost')}</div>`) : cl ? empty('Not given to any ustad') : `<button class="btn full" data-x="assign:${id}">👨‍🔧 ${T('Give to an ustad')}</button>`)}
    ${r.risk === 'yes' ? card('⚠️ ' + T('Dead risk'), `<p class="risk">${esc(r.riskText || '')}</p>${r.riskOk ? `<div class="okd">✅ ${T('Customer agreed on the link')}<small>${timeTxt(r.riskOk)}</small></div>` : `<div class="okd no">⏳ ${T('Customer has not agreed yet')}</div>${ust ? '' : `<div class="btns">${btn('rwa:risk', '💬 ' + T('Send approval message'), 'wa')}</div>`}`}`) : ''}
    ${ust || cl ? '' : card('💬 ' + T('Message to customer'), `<div class="btns tb1">${toGive(r) ? btn('rwa:' + r.status, '💬 ' + T(r.status === 'ready' ? 'Mobile is ready' : 'Come and take it back'), 'wa') : btn('rwa:est', '💬 ' + T('Expected bill and link'), 'wa')}${toGive(r) ? '' : btn('rdue', '📅 ' + T('Extend date'), 'ghost')}${btn('rlink', '🔗 ' + T('See customer link'), 'ghost')}</div>${(r.dues || []).map(d => row('', `📅 ${niceDay(d.old).slice(0, -5)} → ${niceDay(d.due).slice(0, -5)}`, [esc(d.why || '')], `<small>${timeTxt(d.at)}</small>`)).join('')}`)}
    ${card('🔩 ' + T('Parts used'), (r.parts || []).map(i => row(cl && !own ? '' : `data-x="rpart:${i.id}"`, esc(i.itemId ? I(i.itemId).name || '-' : i.name), [fmtQ(i.qty) + ' · ' + T(i.itemId ? 'From shop stock' : 'From market')], buy(i) ? `<b>${money(buy(i))}</b>` : '')).join('') || empty('No parts written yet'), cl ? '' : btn('rpart:new', '＋ ' + T('Add part'), 'sm'))}
    ${ust ? '' : card('🧾 ' + T(cl ? 'Bill' : 'Expected bill'), `${r.warr === 'yes' ? `<p class="hint">${T('This job is under warranty, so the customer pays nothing.')}</p>` : (b.lines || []).map(l => tot2(l.t, money(l.amt))).join('') + (num(b.disc) ? tot('Discount', neg(b.disc)) : '')}${tot('Total', money(t), '', 1)}${pays.map(payRow).join('')}${paid ? tot(cl ? 'Received' : 'Advance', money(paid), 'g') : ''}${t - paid > 0 ? tot('Left to pay', money(t - paid), 'rd') : t - paid < 0 && (cl || t) ? tot('To return', money(paid - t), 'rd') : ''}
      <div class="btns">${(cl && !own) || r.warr === 'yes' ? '' : btn('rlab', '✏️ ' + T('Change bill'), 'ghost')}${btn('rpay', '＋ ' + T('Receive payment'), 'green')}</div><div class="btns">${btn('rslip', '🎫 ' + T('Receipt'), 'ghost')}${cl || toGive(r) ? btn('rbill', '🧾 ' + T('View bill'), 'ghost') : ''}<button class="btn ghost" data-x="cust:${r.custId}">👤 ${T('Customer account')}</button></div>`)}
    ${own ? (() => { const k = repCost(r), pf = t - k.all; return card('📈 ' + T('Profit on this job'), `${tot('Parts from stock', neg(k.p))}${k.m ? tot('Parts from market', neg(k.m)) : ''}${k.x ? tot('Other cost', neg(k.x)) : ''}${k.s ? tot('Ustad share', neg(k.s)) : ''}${tot(pf < 0 ? 'Loss' : 'Profit', money(Math.abs(pf)), pf < 0 ? 'rd' : 'g', 1)}`, btn('rcost', T('Edit'), 'sm ghost')); })() : ''}
    ${(r.log || []).length ? card('🕘 ' + T('History'), (r.log || []).slice().reverse().map(l => row('', T(l.t) + (l.x ? ': ' + esc(l.x) : ''), [timeTxt(l.at) + (l.by ? ' · ' + esc(l.by) : '')], '')).join('')) : ''}
    ${ust ? '' : `<div class="btns">${!cl && r.status !== 'no' ? btn('rback', '↩ ' + T('Return without repair'), 'ghost') : r.status === 'given' ? btn('ragain', '🔁 ' + T('Came back again'), 'ghost') : ''}${cl && own ? btn('ropen', T('Open this job again'), 'ghost') : ''}${own ? btn('rdel', T('Delete'), 'red') : ''}</div>`}`;
  },
  sales() {
    const os = list('sale').filter(o => (!FILTER || (FILTER === 'credit' ? owes(o) : o.status === 'cancelled')) && saleHit(o)).sort((a, b) => byDate(a, b)), t = os.filter(o => done(o) && o.date === dayKey());
    return `<div class="btns tb0"><button class="btn" data-x="go:sell">＋ ${T('New Sale')}</button></div>${searchBox('Bill no., name, item or serial')}${chips([['', 'All'], ['credit', 'Credit'], ['cancelled', 'Cancelled']])}${t.length && !FILTER ? `<div class="stats">${stat(1, 'Bills today', t.length)}${stat(2, 'Sale today', money(sum(t, o => o.total)))}</div>` : ''}<div class="card">${os.slice(0, 150).map(saleRow).join('') || empty()}${seeAll(os.length, 150)}</div>`;
  },
  sale(id) {
    const o = db.sale[id]; if (!o) { PAGE = 'sales'; FILTER = ''; return PAGES.sales(); }
    const c = C(o.custId), can = o.status === 'cancelled', own = isOwner(), pays = list('payment').filter(p => p.saleId === id).sort(byDate), paid = paidOf(o), rt = list('ret').filter(x => x.saleId === id).sort(byDate), net = netOf(o), left = net - paid, cost = own && !can ? (cx().sale[id] || 0) - sum(rt, x => cx().ret[x.id]) : 0;
    const wt = i => num(i.wty) ? (e => `<span class="${e >= dayKey() ? 'g' : 'rd'}">${T(e >= dayKey() ? 'Warranty till' : 'Warranty ended')} ${niceDay(e)}</span>`)(plusMonths(o.date, num(i.wty))) : '';
    return `<div class="card"><h2><span>${esc(cname(o))}</span>${can || rt.length || !own ? '' : btn('sedit', T('Edit'), 'sm ghost')}</h2>${can ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : ''}
      ${kv([['Phone', c.phone], ['Date', niceDay(o.date)], ['Note', o.note], ['Reason', o.reason], ['Written by', o.by]])}
      <div class="btns">${btn('sbill', '🧾 ' + T('View bill'))}${o.custId ? `<button class="btn ghost" data-x="cust:${o.custId}">👤 ${T('Customer account')}</button>` : ''}</div></div>
    ${card(T('Items'), `${o.items.map(i => row('', esc(I(i.itemId).name || '-'), [fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)) + ' × ' + fmt(i.rate), i.sn ? T('Serial no.') + ': ' + esc(i.sn) : '', wt(i)], `<b>${money(amtOf(i))}</b>`)).join('')}${num(o.disc) ? tot('Discount', neg(o.disc)) : ''}${tot('Total', money(o.total), '', 1)}`)}
    ${rt.length ? card('↩ ' + T('Returned items'), rt.map(x => row(own ? `data-x="ret:${x.id}"` : '', esc(listTxt(x.items)), [niceDay(x.date) + ' · ' + T(x.good === 'no' ? 'Faulty' : 'Back in stock'), esc(x.note || '')], `<b class="rd">-${money(x.amount)}</b>`)).join('')) : ''}
    ${can ? '' : card(T('Payments'), `${pays.map(payRow).join('') || empty()}${tot('Received on this bill', money(paid), 'g')}${left > 0 ? tot('Left on this bill', money(left), 'rd') : left < 0 ? tot('To return', money(-left), 'rd') : ''}`, o.custId ? btn('spay1', '＋ ' + T('Receive payment'), 'sm') : '')}
    ${own && !can ? card('📈 ' + T('Profit on this bill'), `${tot('Cost of goods', neg(cost))}${tot(net - cost < 0 ? 'Loss' : 'Profit', money(Math.abs(net - cost)), net - cost < 0 ? 'rd' : 'g', 1)}`) : ''}
    ${own && !can ? `<div class="btns">${btn('sret', '↩ ' + T('Return items'), 'ghost')}${btn('scancel', T('Cancel bill'), 'red')}</div>` : ''}`;
  },
  stock() {
    if (!items(null, 1).length) return startStock();
    const own = isOwner(), a = items(p => p.type === STAB && hit([p.name, p.code])), off = items(p => !live(p) && p.type === STAB, 1), val = own ? sum(items(), p => Math.max(0, stockOf(p.id)) * (cx().avg[p.id] || 0)) : 0;
    return `<div class="btns tb0">${btn('newIn', '📦 ' + T('Stock In'))}${own ? btn('newItem', '＋ ' + T('Add item'), 'ghost') : ''}</div>
    ${own ? `<div class="stats">${stat(2, 'Stock value', money(val))}${stat(4, 'Low items', items(lowP).length)}</div>` : ''}
    <div class="chips">${Object.entries(ITYPES).map(([k, l]) => `<button data-tab="${k}" class="${STAB === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>${searchBox()}
    <div class="card">${a.slice(0, 300).map(itemRow).join('') || empty()}</div>${off.length ? card(T('Not in use now'), off.map(itemRow).join('')) : ''}`;
  },
  item(id) {
    const p = db.item[id]; if (!p) { PAGE = 'stock'; return PAGES.stock(); }
    const own = isOwner(), u = unitOf(p), ev = [], from = addDays(dayKey(), -90), add = (o, t, q, x, s) => { if (o.date >= from && q) ev.push({ date: o.date, at: o.at, t, q, x, s }); }, inn = a => sum((a || []).filter(i => i.itemId === id), i => i.qty);
    list('stockin').forEach(o => add(o, 'Came', inn(o.items), 'in:' + o.id, SP(o.suppId).name));
    list('sale').forEach(o => { if (done(o)) add(o, 'Sold', -inn(o.items), 'sale:' + o.id, cname(o) + ' #' + o.no); });
    list('ret').forEach(o => { if (o.good !== 'no') add(o, 'Returned', inn(o.items), 'sale:' + o.saleId, ''); });
    list('repair').forEach(r => (r.parts || []).forEach(i => { if (i.itemId === id) add({ date: i.date || r.date, at: r.at }, 'Used in repair', -num(i.qty), 'repair:' + r.id, rname(r) + ' #' + r.no); }));
    list('adjust').forEach(o => { if (o.itemId === id) add(o, 'Count corrected', num(o.qty), own ? 'adj:' + o.id : '', o.note); });
    ev.sort(byDate); const av = own ? cx().avg[id] || 0 : 0;
    return `<div class="card"><h2><span>${esc(p.name)}</span>${own ? btn('iedit', T('Edit'), 'sm ghost') : ''}</h2>${tot('In stock', fmtQ(stockOf(id)) + ' ' + u, lowP(p) || stockOf(id) < 0 ? 'rd' : 'g', 1)}
      ${kv([['Type', T(ITYPES[p.type])], p.type === 'acc' && ['Sale rate', money(p.rate)], num(p.wty) && ['Warranty', p.wty + ' ' + T('months')], own && av && ['Average cost', money(av)], own && av && p.type === 'acc' && ['Profit on one', money(num(p.rate) - av), num(p.rate) < av ? 'rd' : 'g'], num(p.low) && ['Warn when less than', fmtQ(p.low) + ' ' + u]])}
      <div class="btns">${btn('newIn:' + id, '📦 ' + T('Stock In'))}${own ? btn('icount', '⚖️ ' + T('Correct the count'), 'ghost') : ''}</div></div>
    ${card(T('History') + ' <small class="mu">· ' + T('90 days') + '</small>', ev.slice(0, 80).map(e => row(e.x ? `data-x="${e.x}"` : '', T(e.t), [niceDay(e.date), esc(e.s || '')], `<b class="${e.q < 0 ? 'rd' : 'g'}">${e.q > 0 ? '+' : ''}${fmtQ(e.q)}</b>`)).join('') || empty())}`;
  },
  stockins() {
    const a = list('stockin').filter(o => hit([SP(o.suppId).name, listTxt(o.items), o.note])).sort(byDate);
    return `<button class="btn full tb0" data-x="newIn">＋ ${T('Stock In')}</button>${searchBox()}<div class="card">${a.slice(0, 150).map(inRow).join('') || empty()}${seeAll(a.length, 150)}</div>`;
  },
  customers() {
    const cs = list('customer').filter(c => hit([c.name, c.phone, c.address])).sort(byName);
    return `<div class="btns tb0">${btn('newCust', '＋ ' + T('Add customer'))}${btn('go:dues', '💰 ' + T('Money Due'), 'ghost')}</div>${searchBox()}<div class="card">${cs.slice(0, 200).map(custRow).join('') || empty()}${seeAll(cs.length, 200)}</div>`;
  },
  dues() {
    const cs = list('customer').filter(c => custBal(c.id) > 0 && hit([c.name, c.phone])).sort((a, b) => custBal(b.id) - custBal(a.id));
    return `<div class="stats">${stat(4, 'To take', money(sum(cs, c => custBal(c.id))))}${stat(2, 'Customers', cs.length)}</div>${searchBox()}<div class="card">${cs.map(custRow).join('') || empty('Nobody owes you')}</div>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) { PAGE = 'customers'; return PAGES.customers(); }
    const b = custBal(id), f = k => list(k).filter(o => o.custId === id), rs = f('repair').sort(byNo), os = f('sale').sort(byDate), ps = f('payment').sort(byDate);
    return `<div class="card"><h2><span>${esc(c.name)}</span>${btn('cedit', T('Edit'), 'sm ghost')}</h2>${tot(b < 0 ? 'Advance' : 'Balance', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}${kv([['Phone', c.phone], ['Address', c.address], num(c.open) && ['Old balance', money(c.open)], ['Note', c.note]])}
      <div class="btns">${btn('cpay', '＋ ' + T('Receive payment'), 'green')}${btn('newRepair:' + id, '📲 ' + T('Take a mobile'))}${saleOn() ? btn('sellto:' + id, '🧾 ' + T('New Sale'), 'ghost') : ''}${btn('cstat', '📄 ' + T('Account paper'), 'ghost')}${b > 0 ? btn('cwa', '💬 ' + T('Send balance'), 'wa') : ''}</div></div>
    ${rs.length ? card('🛠️ ' + T('Repairing'), rs.slice(0, 40).map(repRow).join('')) : ''}${os.length ? card('🧾 ' + T('Sales'), os.slice(0, 40).map(saleRow).join('') + seeAll(os.length, 40)) : ''}${card('💵 ' + T('Payments'), ps.slice(0, 40).map(payRow).join('') || empty())}`;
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
    return `<div class="stats">${stat(4, 'To pay ustads', money(sum(a.map(w => wkBal(w.id)).filter(b => b > 0), b => b)))}${stat(1, 'Mobiles with ustads', list('repair').filter(r => inShop(r) && r.workerId).length)}</div><div class="btns tb0">${btn('newWorker', '＋ ' + T('Add ustad'))}${btn('go:logins', '🔑 ' + T('Logins'), 'ghost')}</div><div class="card">${a.map(w => { const b = wkBal(w.id), l = load(w.id); return row(`data-x="worker:${w.id}"`, '👨‍🔧 ' + esc(w.name), [live(w) ? `${T('Mobiles with ustad')}: ${l.all}${l.late ? ` · <span class="rd">${T('Late')}: ${l.late}</span>` : ''}` : T('Left work')], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  worker(id) {
    const w = db.worker[id]; if (!w) { PAGE = 'workers'; return PAGES.workers(); }
    const k = K('w_' + id), b = wkBal(id), m = o => o.workerId === id && monthOf(o.date) === MON, sh = asOf(k.share, dayKey()), per = asOf(k.per, dayKey()), rs = list('repair').filter(r => r.workerId === id && closed(r) && monthOf(r.doneDate) === MON).sort((x, y) => String(y.doneDate).localeCompare(x.doneDate)), er = list('wearn').filter(m).sort(byDate), ps = list('wpay').filter(m).sort(byDate), now = list('repair').filter(r => r.workerId === id && inShop(r)).sort(byNo), bk = cameBack(id, MON);
    return `<div class="card"><h2><span>${esc(w.name)}</span>${btn('wedit', T('Edit'), 'sm ghost')}</h2>${tot(b < 0 ? 'Advance' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}${kv([['Phone', w.phone], num(k.salary) && ['Monthly salary', money(k.salary)], per && ['For each mobile', money(per)], sh && ['Share of profit', sh + '%'], num(k.open) && ['Old balance', money(k.open)]])}
      <div class="btns">${btn('wpay', '💵 ' + T('Pay ustad'), 'green')}${btn('wearn', '＋ ' + T('Salary or wage'))}${btn('wwa', '💬 ' + T('Send account'), 'wa')}</div><div class="btns">${btn('wview', '👁️ ' + T("See this ustad's screen"), 'ghost')}${btn('go:logins', '🔑 ' + T('Logins'), 'ghost')}</div></div>
    ${now.length ? card('🛠️ ' + T('Mobiles with ustad') + ` (${now.length})`, now.slice(0, 40).map(repRow).join('')) : ''}${monthNav()}
    <div class="stats">${stat(2, 'Earned', money(wkEarn(id, MON)))}${stat(3, 'Paid', money(wkPaid(id, MON)))}${stat(1, 'Mobiles done', rs.filter(r => r.status === 'given').length)}${stat(4, 'Came back again', bk)}</div>
    ${rs.length ? card('✅ ' + T('Finished'), rs.map(r => row(`data-x="repair:${r.id}"`, `#${r.no} ${esc(rname(r))}`, [niceDay(r.doneDate) + ' · ' + T('Bill') + ' ' + money(repTotal(r)), r.status === 'back' ? T(ST.back) : esc(faultOf(r))], `<b>${money(shareOf(r))}</b>`)).join('')) : ''}
    ${er.length ? card(T('Salary or wage'), er.map(o => row(`data-x="wearnE:${o.id}"`, T(EARN[o.type] || 'Salary'), [niceDay(o.date), esc(o.note || '')], `<b class="${num(o.amount) < 0 ? 'rd' : ''}">${money(o.amount)}</b>`)).join('')) : ''}${card('💵 ' + T('Payments'), ps.map(p => row(`data-x="wpayE:${p.id}"`, niceDay(p.date), [T(p.method || 'Cash'), esc(p.note || '')], `<b>${money(p.amount)}</b>`)).join('') || empty())}`;
  },
  logins() {
    const x = STAFF, sel = m => `<select data-login="${esc(m.user_id)}" aria-label="${T('Work')}">${opts([['', T('Not chosen')], ['*', T('Counter (takes and gives mobiles)')], ...workerOpts(x.map[m.user_id]).map(([v, l]) => [v, '👨‍🔧 ' + l])], x.map[m.user_id])}</select>`;
    return `<div class="card"><h2><span>🔑 ${T('Logins')}</span>${DEMO ? '' : btn('newLogin', '＋ ' + T('New login'), 'sm')}</h2><p class="hint">${T('An ustad sees only the mobiles given to him: no customer number, no bill, no profit. Counter takes mobiles, gives them back and takes money, but does not see profit.')}</p>
      ${DEMO ? `<p class="hint">${T('Logins cannot be made in the demo. To see what an ustad sees, open the ustad and press the eye button.')}</p>` : !x ? empty('Loading...') : x.err ? empty(x.err) : x.mem.map(m => `<div class="lg"><b>${esc(m.full_name || m.username)}</b><small>${T('Username')}: ${esc(m.username)}${m.is_active ? '' : ' · ' + T('Off')}</small>${sel(m)}<div class="btns">${btn('loginPw:' + m.user_id, T('New password'), 'sm ghost')}${btn((m.is_active ? 'loginOff:' : 'loginOn:') + m.user_id, T(m.is_active ? 'Turn off' : 'Turn on'), 'sm ' + (m.is_active ? 'red' : 'green'))}</div></div>`).join('') || empty('No login yet')}</div>`;
  },
  expenses() {
    const a = list('expense').filter(e => monthOf(e.date) === MON).sort(byDate);
    return `${monthNav()}<div class="stats">${stat(4, 'Total', money(sum(a, e => e.amount)))}</div><button class="btn full tb0" data-x="newExp">＋ ${T('Add expense')}</button><div class="card">${a.map(expRow).join('') || empty()}</div>`;
  },
  reports() {
    const m = d => monthOf(d) === MON, x = cx(), sl = list('sale').filter(o => done(o) && m(o.date)), rt = list('ret').filter(o => m(o.date)), rp = list('repair').filter(r => closed(r) && m(r.doneDate)), rc = rp.map(repCost), f = k => sum(list(k).filter(o => m(o.date)), o => o.amount);
    const sales = sum(sl, o => o.total), back = sum(rt, o => o.amount), gc = sum(sl, o => x.sale[o.id]) - sum(rt, o => x.ret[o.id]), gp = sales - back - gc, rr = sum(rp, repTotal), rpf = rr - sum(rc, k => k.all), adj = sum(list('adjust').filter(o => m(o.date)), o => x.adj[o.id]), ex = f('expense'), we = f('wearn'), net = gp + rpf + adj - ex - we;
    const by = {}, mo = {}, wk = {}, up = (o, k, q, p) => { const y = o[k] = o[k] || { q: 0, p: 0 }; y.q += q; y.p += p; }; sl.forEach(o => { const sub = sum(o.items, amtOf); o.items.forEach((i, n) => up(by, i.itemId, num(i.qty), amtOf(i) - (sub ? amtOf(i) / sub * num(o.disc) : 0) - (x.line[o.id + '|' + n] || 0))); });
    rp.forEach((r, n) => { const pf = repTotal(r) - rc[n].all; up(mo, rname(r), 1, pf); if (r.workerId) up(wk, r.workerId, r.status === 'given' ? 1 : 0, pf); });
    const mk = sum(list('repair').flatMap(r => (r.parts || []).filter(i => !i.itemId && m(i.date || r.date)).map(i => buyOf(r, i))), v => v), buy = sum(list('stockin').filter(o => m(o.date) && !o.suppId), inTotal) + f('spay') + mk, pay = f('payment'), wp = f('wpay'), top = (o, n) => Object.entries(o).sort((a, b) => b[1].p - a[1].p).slice(0, n), pr = v => `<b class="${v < 0 ? 'rd' : 'g'}">${money(v)}</b>`, left = pay - buy - wp - ex;
    return `${monthNav()}<div class="card">${tot(net < 0 ? 'Loss' : 'Net profit', money(Math.abs(net)), net < 0 ? 'rd' : 'g', 1)}</div>
    ${card('🛠️ ' + T('Repairing') + ` (${rp.length})`, `${tot('Repair bills', money(rr))}${tot('Parts from stock', neg(sum(rc, k => k.p)))}${tot('Parts from market', neg(sum(rc, k => k.m)))}${sum(rc, k => k.x) ? tot('Other cost', neg(sum(rc, k => k.x))) : ''}${tot('Ustad share', neg(sum(rc, k => k.s)))}${tot('Profit', money(rpf), rpf < 0 ? 'rd' : 'g', 1)}`)}
    ${Object.keys(wk).length ? card('👨‍🔧 ' + T('Work of each ustad'), top(wk, 30).map(([i, k]) => { const b = cameBack(i, MON); return row(`data-x="worker:${i}"`, esc(W(i).name || '-'), [T('Mobiles done') + ': ' + k.q + (b ? ` · <span class="rd">${T('Came back again')}: ${b}</span>` : '')], pr(k.p), `<small>${T('Shop profit')}</small>`); }).join('')) : ''}
    ${saleOn() ? card('🧾 ' + T('Accessories sold'), `${tot('Sales', money(sales))}${back ? tot('Returned items', neg(back)) : ''}${tot('Cost of goods', neg(gc))}${tot('Profit', money(gp), gp < 0 ? 'rd' : 'g', 1)}`) : ''}
    ${card(T('Shop costs'), `${tot('Expenses', neg(ex))}${tot('Salary or wage', neg(we))}${adj ? tot('Stock count difference', money(adj)) : ''}`)}
    ${card('💵 ' + T('Cash this month'), `${tot('Received from customers', money(pay), 'g')}${tot('Paid for stock and parts', neg(buy))}${tot('Paid to ustads', neg(wp))}${tot('Expenses', neg(ex))}${tot('Cash left', money(left), left < 0 ? 'rd' : 'g', 1)}`)}
    ${rp.length ? card(T('Best repairs'), top(mo, 8).map(([i, k]) => row('', esc(i), [k.q + ' ' + T('jobs')], pr(k.p))).join('')) : ''}${sl.length ? card(T('Best accessories'), top(by, 8).map(([i, k]) => row(`data-x="item:${i}"`, esc(I(i).name || '-'), [T('Sold') + ' ' + fmtQ(k.q)], pr(k.p))).join('')) : ''}`;
  },
  settings() {
    const s = Object.assign({}, db.setting, { riskNote: riskText() }), yn = [['yes', T('Yes')], ['no', T('No')]];
    return `<div class="card"><form id="setFrm" novalidate>${[{ k: 'name', l: 'Shop name' }, { k: 'phone', l: 'Phone', type: 'tel' }, { k: 'address', l: 'Address' }, { k: 'things', l: 'Other things you repair (write with a comma between)', ph: T('Printer') + ', ' + T('Camera') }, { k: 'days', l: 'Repair is ready in (days)', type: 'number' }, { k: 'repWarr', l: 'Repair warranty (days)', type: 'number' }, { k: 'riskNote', l: 'Dead risk message', type: 'textarea' }, { k: 'slipNote', l: 'Note on receipt', type: 'textarea' }, { k: 'billNote', l: 'Note at the end of bill', type: 'textarea' }, { k: 'paper', l: 'Bill paper', type: 'select', opts: [['A4', 'A4'], ['80', '80 mm']] }, ...(HIDE.hide_sale ? [] : [{ k: 'sale', l: 'We sell accessories', type: 'select', opts: yn }])].map(x => fieldHtml(x, s)).join('')}<button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  }
};
const RISK = { en: 'There is a risk that your mobile may go dead during repair. If, God forbid, this happens, the shop will not be responsible.', ur: 'Repairing ke dauran aap ke mobile ke dead hone ka khatra hai. Khuda na khwasta aisa ho jaye to dukan zimmedar nahi hogi.' };
RISK.ur = QshRoman(RISK.ur); RISK.pk = QshUrdu(RISK.ur);
const riskText = () => db.setting.riskNote || RISK[LANG];
const tot2 = (l, v) => `<div class="tot"><span>${esc(l)}</span><b>${v}</b></div>`;

/* ---------- Bikri ka bill ---------- */
function newSale() { return { id: '', items: [], tab: 'acc', custId: '', name: '', phone: '', disc: '', pay: 'cash', method: 'Cash', paid: '', date: dayKey(), note: '' }; }
PAGES.sell = () => {
  const ed = !!SL.id, a = items(p => (!SL.tab || p.type === SL.tab) && hit([p.name, p.code]));
  return `<div class="card">${searchBox()}
    <div class="chips">${[...Object.entries(ITYPES).reverse(), ['', 'All']].map(([k, l]) => `<button data-stab="${k}" class="${SL.tab === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>
    <div class="pg">${a.slice(0, 30).map(p => `<button data-pick="${p.id}" class="${SL.items.some(i => i.itemId === p.id) ? 'on' : ''}"><b>${esc(p.name)}</b><small>${money(p.rate)} · ${fmtQ(stockOf(p.id))}</small></button>`).join('')}</div>${a.length ? a.length > 30 ? `<p class="hint">${T('Search to find more items')}</p>` : '' : empty()}</div>
  ${SL.items.length ? `<div class="card"><h2>${T('Items')}</h2>${SL.items.map((i, n) => `<div class="item"><div class="ih"><b>${esc(I(i.itemId).name || '-')}</b><button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button></div>
    <div class="three"><div class="fld"><label for="q${n}">${T('Quantity')}</label><input id="q${n}" data-i="${n}" data-k="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.qty)}"></div><div class="fld"><label for="r${n}">${T('Rate')}</label><input id="r${n}" data-i="${n}" data-k="rate" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.rate)}"></div><div class="fld"><label for="w${n}">${T('Warranty (months)')}</label><input id="w${n}" data-i="${n}" data-k="wty" type="number" inputmode="numeric" min="0" value="${esc(i.wty ?? '')}"></div></div>
    ${num(i.wty) || i.sn ? `<div class="fld"><input data-i="${n}" data-k="sn" value="${esc(i.sn || '')}" placeholder="${T('Serial no. (if any)')}" aria-label="${T('Serial no.')}"></div>` : ''}<div class="amt" id="amt${n}"></div></div>`).join('')}</div>` : `<p class="hint" style="text-align:center;margin-bottom:12px">${T('Press what the customer is buying')}</p>`}
  <div class="card">${tot('Total', '<span id="slTot"></span>', '', 1)}
    <div class="fld"><label for="fName">${T(SL.pay === 'cash' ? 'Customer (not needed for cash)' : 'Customer name')}</label><input id="fName" autocomplete="off" value="${esc(SL.name)}"></div><div class="sug" id="sug"></div>
    ${SL.name && !SL.custId || SL.pay === 'credit' && !SL.custId ? `<div class="fld"><label for="slPhone">${T('WhatsApp number')}</label><input id="slPhone" type="tel" value="${esc(SL.phone)}" placeholder="03XX XXXXXXX"></div>` : ''}
    ${ed ? `<p class="hint">${T('Change payments from the bill page.')}</p>` : `<div class="seg big2"><button data-pm="cash" class="P ${SL.pay === 'cash' ? 'on' : ''}">${T('Paid now')}</button><button data-pm="credit" class="P ${SL.pay === 'credit' ? 'on' : ''}">${T('Credit')}</button></div>`}
    <div class="two"><div class="fld"><label for="slDate">${T('Date')}</label><input id="slDate" type="date" value="${SL.date}"></div><div class="fld"><label for="slDisc">${T('Discount')}</label><input id="slDisc" type="number" inputmode="decimal" min="0" value="${esc(SL.disc)}"></div></div>
    ${ed ? '' : `<div class="two">${SL.pay === 'cash' ? '' : `<div class="fld"><label for="slPaid">${T('Some amount received')}</label><input id="slPaid" type="number" inputmode="decimal" min="0" value="${esc(SL.paid)}"></div>`}<div class="fld"><label for="slMethod">${T('Method')}</label><select id="slMethod">${opts(tOpts(METHODS), SL.method)}</select></div></div>`}
    <div class="fld"><label for="slNote">${T('Note')}</label><input id="slNote" value="${esc(SL.note)}"></div><button class="btn full" id="slSave">✓ ${T('Save bill')}</button></div>`;
};
function wireSell() {
  const box = $('main'), all = (q, f) => box.querySelectorAll(q).forEach(f), keep = () => { const y = scrollY; render(); scrollTo(0, y); };
  const draw = () => { SL.items.forEach((i, n) => { $('amt' + n).textContent = money(amtOf(i)); }); $('slTot').textContent = money(sum(SL.items, amtOf) - num(SL.disc)); };
  all('[data-stab]', b => b.onclick = () => { SL.tab = b.dataset.stab; keep(); });
  all('[data-pick]', b => b.onclick = () => { const p = I(b.dataset.pick), had = SL.items.find(i => i.itemId === p.id); if (had) had.qty = num(had.qty) + 1; else SL.items.push({ itemId: p.id, qty: 1, rate: num(p.rate) || '', wty: num(p.wty) || '', sn: '' }); keep(); });
  all('[data-irem]', b => b.onclick = () => { SL.items.splice(+b.dataset.irem, 1); keep(); });
  all('[data-i]', el => { el.oninput = () => { SL.items[+el.dataset.i][el.dataset.k] = el.value; draw(); }; });
  all('[data-pm]', b => b.onclick = () => { SL.pay = b.dataset.pm; keep(); });
  $('fName').oninput = () => { SL.name = $('fName').value; SL.custId = ''; suggest(SL.name, SL.name, c => { SL.custId = c.id; SL.name = c.name; keep(); }); };
  $('fName').onchange = () => { if (SL.name && !SL.custId && !$('slPhone')) setTimeout(() => { if (PAGE === 'sell' && !SL.custId && !(document.activeElement && document.activeElement.tagName === 'INPUT')) keep(); }, 250); };
  [['slPhone', 'phone'], ['slDisc', 'disc'], ['slPaid', 'paid'], ['slNote', 'note'], ['slDate', 'date'], ['slMethod', 'method']].forEach(([e, k]) => { const el = $(e); if (el) el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { SL[k] = el.value; draw(); }; });
  $('slSave').onclick = saveSale; draw();
}
/* Stock se zyada ho to poochho. need = [{itemId, qty}], had = pehle se nikla hua (edit par) */
function enough(need, had) {
  if (isUstad()) return true; // ustad ko stock ki ginti nahi aati
  const nd = {}; need.forEach(i => { if (i.itemId) nd[i.itemId] = (nd[i.itemId] || 0) + num(i.qty); }); (had || []).forEach(i => { if (i.itemId in nd) nd[i.itemId] -= num(i.qty); });
  const sh = Object.keys(nd).filter(p => nd[p] > 0 && nd[p] > stockOf(p) + 0.0001);
  return !sh.length || confirm(T('This is more than the stock. Save anyway?') + '\n' + sh.map(p => I(p).name + ': ' + fmtQ(stockOf(p)) + ' ' + unitOf(I(p))).join('\n'));
}
function saveSale() {
  const had = SL.id ? db.sale[SL.id] : null, its = SL.items.filter(i => num(i.qty) > 0).map(i => ({ itemId: i.itemId, qty: num(i.qty), rate: num(i.rate), wty: num(i.wty) || '', sn: String(i.sn || '').trim() })), name = SL.name.trim(), disc = num(SL.disc), tt = sum(its, amtOf) - disc;
  if (!its.length) return toast('Press what the customer is buying'); if (its.some(i => i.rate <= 0)) return toast('Rate is missing');
  if (disc < 0 || num(SL.paid) < 0) return toast('Amount cannot be negative'); if (tt < 0) return toast('Discount is more than the total');
  if (!name && (had ? tt > paidOf(had) : SL.pay !== 'cash')) { $('fName').focus(); return toast('Write the customer name'); }
  const paid = had ? 0 : SL.pay === 'cash' ? tt : num(SL.paid); if (paid > tt && !confirm(T('Received amount is more than the bill. Save anyway?'))) return;
  if (!enough(its, had && done(had) ? had.items : [])) return;
  const cid = SL.custId || (name ? custFor(name, SL.phone) : ''); if (cid === null) return;
  const o = put('sale', Object.assign({}, had || { no: nextNo('sale') }, { status: 'done', custId: cid, date: SL.date || dayKey(), items: its, disc, total: tt, note: SL.note.trim() }));
  if (had) list('payment').filter(p => p.saleId === o.id && (p.custId || '') !== cid).forEach(p => put('payment', Object.assign(p, { custId: cid })));
  if (paid) put('payment', { custId: cid, saleId: o.id, amount: paid, method: SL.method, date: o.date, note: '' });
  SL = newSale(); toast('Saved'); PAGE = 'sale'; go('sale', o.id);
}
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
function suggest(nm, ph, pick) {
  const n = String(nm).trim().toLowerCase(), p = normPh(ph), cs = n.length < 2 && p.length < 4 ? [] : list('customer').filter(c => (n.length > 1 && String(c.name).toLowerCase().includes(n)) || (p.length > 3 && normPh(c.phone).includes(p))).slice(0, 4);
  $('sug').innerHTML = cs.map(c => `<button type="button" data-sug="${c.id}">👤 <b>${esc(c.name)}</b> ${esc(c.phone || '')} ${custBal(c.id) > 0 ? '· ' + T('Balance') + ' ' + money(custBal(c.id)) : ''}</button>`).join('');
  $('sug').querySelectorAll('button').forEach(b => b.onclick = () => pick(C(b.dataset.sug)));
}
/* Naam / number se customer: pehle se ho to wohi, warna naya */
function custFor(name, phone) {
  const ph = normPh(phone), all = list('customer'), low = name.toLowerCase(), same = all.filter(c => ph && normPh(c.phone) === ph), ex = same.find(c => c.name.trim().toLowerCase() === low) || (!ph && all.find(c => c.name.trim().toLowerCase() === low));
  if (ex) return ex.id;
  if (same[0] && confirm(T('This number is already saved for') + ': ' + same[0].name + '. ' + T('Use that customer?'))) return same[0].id;
  return put('customer', { name, phone: String(phone || '').trim(), address: '', open: 0, note: '' }).id;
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
function starterForm() {
  openForm(T('Add my first items'), [{ html: `<p class="hint">${T('Write how many you have. Leave empty what you do not have. Names can be changed later.')}</p>` }, ...STARTER.map(([n, t], i) => ({ k: 's' + i, l: n, sfx: ' · ' + T(ITYPES[t]), type: 'number' }))], {}, v => {
    const a = STARTER.map((x, i) => [x, num(v['s' + i])]).filter(x => x[1] > 0); if (!a.length) { toast('Write the quantity'); return false; }
    a.forEach(([[name, type], openQty]) => put('item', { name: T(name), type, unit: 'pcs', rate: '', wty: '', openQty, low: '', active: 'yes' })); PAGE = 'stock'; STAB = a[0][0][1];
  });
}
function itemForm(p) {
  const k = p ? K(p.id) : {};
  openForm(T(p ? 'Edit' : 'Add item'), [{ k: 'name', l: 'Name', req: true, ph: 'Samsung A12 LCD' }, { row: [{ k: 'type', l: 'Type', type: 'select', opts: mOpts(ITYPES) }, { k: 'unit', l: 'Unit', type: 'select', opts: mOpts(UNITS) }] }, { row: [{ k: 'openQty', l: p ? 'Stock at start' : 'Stock in hand', type: 'number' }, { k: 'openRate', l: 'Buying rate (if known)', type: 'number' }] }, { row: [{ k: 'rate', l: 'Sale rate', type: 'number' }, { k: 'wty', l: 'Warranty (months)', type: 'number' }] }, { row: [{ k: 'low', l: 'Warn when less than', type: 'number' }, p ? onOff('In use') : { k: 'code', l: 'Code (if any)' }] }],
    p ? Object.assign({}, p, { openRate: k.openRate }) : { type: STAB, unit: 'pcs' }, v => {
      const r = v.openRate; delete v.openRate; if (!(num(v.rate) > 0) && v.type === 'acc') { $('f_rate').focus(); toast('Rate is missing'); return false; }
      const n = put('item', Object.assign({ active: 'yes' }, p || {}, v)); setCost(n.id, { openRate: r }); if (!p) { PAGE = 'stock'; STAB = v.type; }
    }, p ? () => { const h = (kd, f) => list(kd).some(o => (o[f] || []).some(i => i.itemId === p.id)); if (h('sale', 'items') || h('ret', 'items') || h('repair', 'parts') || h('stockin', 'items') || list('adjust').some(o => o.itemId === p.id)) return noDel(); del('item', p.id); delCost(p.id); PAGE = 'stock'; } : null);
}
function countForm(id) {
  const p = I(id), have = stockOf(id);
  openForm(T('Correct the count') + ' · ' + p.name, [{ html: tot('In stock', fmtQ(have) + ' ' + unitOf(p)) }, { row: [{ k: 'now', l: 'How many are there really?', type: 'number', req: true, zero: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }, { k: 'note', l: 'Reason', ph: '' }], { date: dayKey() }, v => { const d = r3(v.now - have); if (d) put('adjust', { itemId: id, qty: d, date: v.date, note: v.note }); });
}
/* Kai cheezon ki list (parts / aamad) ka chhota editor: arr = [{itemId, qty, rate?}] */
function linesEd(box, arr, f, o = {}) {
  const draw = () => {
    box.innerHTML = arr.map((i, n) => `<div class="ln ${o.rate ? 'r3' : ''}"><select data-n="${n}" data-k="itemId" aria-label="${T('Item')}">${opts(itemOpts(f).concat(i.itemId && !items(f).some(p => p.id === i.itemId) ? [[i.itemId, I(i.itemId).name || '-']] : []), i.itemId, T('Select'))}</select><input data-n="${n}" data-k="qty" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.qty)}" placeholder="${T('Qty')}" aria-label="${T('Quantity')}">${o.rate ? `<input data-n="${n}" data-k="rate" type="number" inputmode="decimal" min="0" step="any" value="${esc(i.rate ?? '')}" placeholder="${T('Rate')}" aria-label="${T('Rate')}">` : ''}<button type="button" class="x" data-del="${n}" aria-label="${T('Delete')}">✕</button></div>`).join('') + `<button type="button" class="lnk" data-more>＋ ${T('Add one more')}</button>`;
    box.querySelectorAll('[data-k]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const i = arr[+el.dataset.n]; i[el.dataset.k] = el.value; if (el.dataset.k === 'itemId') { if (o.rate) i.rate = Math.round((cx().avg[i.itemId] || 0) * 100) / 100 || ''; draw(); } else if (o.on) o.on(); });
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { arr.splice(+b.dataset.del, 1); draw(); }); box.querySelector('[data-more]').onclick = () => { arr.push({ itemId: '', qty: '' }); draw(); };
    if (o.on) o.on();
  };
  draw(); return draw;
}
function cleanLines(arr) { // ek cheez do dafa ho to jama; adhoori line par rok
  const a = arr.filter(i => i.itemId || num(i.qty)); if (a.some(i => !i.itemId || !(num(i.qty) > 0))) { toast('Choose the item and write the quantity'); return null; }
  const m = new Map(); a.forEach(i => { const h = m.get(i.itemId); if (h) h.qty = r3(h.qty + num(i.qty)); else m.set(i.itemId, Object.assign({}, i, { qty: r3(i.qty) })); }); return [...m.values()];
}
const hidden = box => ({ html: `<div class="fld"><label>${T(box[1])}</label><div id="${box[0]}"></div></div>` });
function stockinForm(arg, o) {
  const own = isOwner(), supp = String(arg || '').startsWith('~') ? arg.slice(1) : '', rt = o ? K('in_' + o.id).rates || {} : {}, arr = o ? o.items.map(i => ({ itemId: i.itemId, qty: i.qty, rate: rt[i.itemId] ?? '' })) : [{ itemId: supp ? '' : arg || '', qty: '', rate: supp || !arg || !own ? '' : r2(cx().avg[arg]) || '' }];
  if (!items().length) return toast('First add your items in Stock');
  openForm(T(o ? 'Edit' : 'Stock In'), [hidden(['lines', own ? 'What came? (quantity and buying rate)' : 'What came?']), { html: '<div id="inSum"></div>' }, { row: [{ k: 'suppId', l: 'Supplier', type: 'select', opts: list('supplier').sort(byName).map(s => [s.id, s.name]), blank: 'Market', onchange: () => sm() }, { k: 'date', l: 'Date', type: 'date', req: true }] }, ...(own && !o ? [{ html: `<div id="inPay">${fieldHtml({ k: 'paid', l: 'Paid now', type: 'number' }, {})}</div>` }] : []), { k: 'note', l: 'Note' }],
    o || { date: dayKey(), suppId: supp }, v => {
      const a = cleanLines(arr); if (!a) return false; if (!a.length) { toast('Choose the item and write the quantity'); return false; }
      const paid = own && !o && v.suppId ? num($('f_paid').value) : 0; if (paid < 0 || a.some(i => num(i.rate) < 0)) { toast('Amount cannot be negative'); return false; }
      const n = put('stockin', Object.assign({}, o || {}, v, { items: a.map(i => ({ itemId: i.itemId, qty: i.qty })) }));
      if (own) { const r = {}; a.forEach(i => { if (num(i.rate)) r[i.itemId] = num(i.rate); }); put('cost', { id: 'in_' + n.id, rates: r }); } if (paid) put('spay', { suppId: v.suppId, amount: paid, method: 'Cash', date: v.date, note: '' });
    }, o && own ? () => { del('stockin', o.id); delCost('in_' + o.id); } : null);
  const sm = () => { if (own) $('inSum').innerHTML = tot('Total', money(sum(arr, i => num(i.qty) * num(i.rate)))); if ($('inPay')) $('inPay').style.display = $('f_suppId').value ? '' : 'none'; };
  linesEd($('lines'), arr, null, { rate: own, on: sm });
}
function customerForm(c) {
  openForm(T(c ? 'Edit' : 'Add customer'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'open', l: 'Old balance', type: 'number' }] }, { k: 'address', l: 'Address' }, { k: 'note', l: 'Note' }], c || {}, v => {
    const ph = normPh(v.phone), same = ph && list('customer').find(x => normPh(x.phone) === ph && (!c || x.id !== c.id)); if (same && !confirm(T('This number is already saved for') + ': ' + same.name + '. ' + T('Save anyway?'))) return false; put('customer', Object.assign({}, c || {}, v));
  }, c && isOwner() ? () => { if (['sale', 'repair', 'payment', 'ret'].some(k => list(k).some(o => o.custId === c.id))) return noDel(); del('customer', c.id); PAGE = 'customers'; FILTER = 'all'; } : null);
}
function supplierForm(s) {
  openForm(T(s ? 'Edit' : 'Add supplier'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'open', l: 'Old balance to pay', type: 'number' }] }, { k: 'address', l: 'Address' }, { k: 'note', l: 'Note' }], s ? Object.assign({}, s, { open: K('s_' + s.id).open }) : {}, v => { const op = v.open; delete v.open; const n = put('supplier', Object.assign({}, s || {}, v)); setCost('s_' + n.id, { open: op }); },
    s ? () => { if (['stockin', 'spay'].some(k => list(k).some(o => o.suppId === s.id))) return noDel(); del('supplier', s.id); delCost('s_' + s.id); PAGE = 'suppliers'; } : null);
}
const outForm = (title, kind, base, o) => openForm(title, [payF('Amount', true), { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], o || { date: dayKey() }, v => { put(kind, Object.assign({}, o || {}, base, v)); }, o ? () => del(kind, o.id) : null);
function workerForm(w) {
  const k = w ? K('w_' + w.id) : {}, now = a => asOf(a, dayKey()) || '';
  openForm(T(w ? 'Edit' : 'Add ustad'), [{ k: 'name', l: 'Name', req: true, ph: 'Ustad Kashif' }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'open', l: 'Old balance to pay', type: 'number' }] }, { html: `<p class="hint" style="margin-bottom:10px">${T('How is the ustad paid? Write only what you give, leave the others empty.')}</p>` }, { row: [{ k: 'salary', l: 'Monthly salary', type: 'number' }, { k: 'per', l: 'For each mobile (Rs)', type: 'number' }] }, { row: [{ k: 'share', l: 'Share of profit %', type: 'number' }, ...(w ? [onOff('Working now')] : [])] }], w ? Object.assign({}, w, { open: k.open, salary: k.salary, per: now(k.per), share: now(k.share) }) : {}, v => {
    if (num(v.share) > 100) { toast('Share cannot be more than 100'); return false; } const c = { open: v.open, salary: v.salary, per: dated(k.per, v.per), share: dated(k.share, v.share) };['open', 'salary', 'per', 'share'].forEach(x => delete v[x]); const n = put('worker', Object.assign({ active: 'yes' }, w || {}, v)); setCost('w_' + n.id, c);
  }, w ? () => { if (['repair', 'wearn', 'wpay'].some(x => list(x).some(o => o.workerId === w.id))) return noDel(); del('worker', w.id); delCost('w_' + w.id); PAGE = 'workers'; } : null);
}
function earnForm(id, o) {
  openForm(T('Salary or wage') + ' · ' + W(id).name, [{ row: [{ k: 'type', l: 'Type', type: 'select', opts: mOpts(EARN) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], o ? Object.assign({}, o, { amount: Math.abs(o.amount) }) : { type: 'salary', amount: K('w_' + id).salary || '', date: dayKey() }, v => {
    if (!o && v.type === 'salary' && list('wearn').some(x => x.workerId === id && x.type === 'salary' && monthOf(x.date) === monthOf(v.date)) && !confirm(T('Salary of this month is already written. Write again?'))) return false; if (v.type === 'cut') v.amount = -v.amount; put('wearn', Object.assign({}, o || {}, v, { workerId: id }));
  }, o ? () => del('wearn', o.id) : null);
}
function expenseForm(e) { openForm(T(e ? 'Edit' : 'Add expense'), [{ row: [{ k: 'type', l: 'Type', type: 'select', opts: tOpts(EXP) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], e || { date: dayKey() }, v => { put('expense', Object.assign({}, e || {}, v)); }, e ? () => del('expense', e.id) : null); }


/* ---------- Repairing ---------- */
const setRep = (r, v, t, x) => put('repair', Object.assign({}, R(r.id).id ? R(r.id) : r, v, t ? { log: pushLog(R(r.id), t, x) } : {}));
const setBill = (id, v) => put('bill', Object.assign({ lines: [], disc: '' }, B(id), v, { id }));
/* Pattern ka taala: 1..9 nuqte, "1-4-7-8-9" */
const PXY = n => [20 + (n - 1) % 3 * 30, 20 + Math.floor((n - 1) / 3) * 30];
function patSvg(v) {
  const a = String(v || '').split('-').map(Number).filter(n => n > 0 && n < 10), ln = a.map(n => PXY(n).join(',')).join(' ');
  return `<svg class="pat" viewBox="0 0 100 100" role="img" aria-label="${esc(v)}">${ln ? `<polyline points="${ln}"/>` : ''}${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const [x, y] = PXY(n), i = a.indexOf(n); return `<g data-dot="${n}"><circle class="hitc" cx="${x}" cy="${y}" r="15"/><circle cx="${x}" cy="${y}" r="${i < 0 ? 4 : 9}" class="${i < 0 ? '' : i ? 'on' : 'on st'}"/>${i < 0 ? '' : `<text x="${x}" y="${y + 3.4}">${i + 1}</text>`}</g>`; }).join('')}</svg>`;
}
/* Kharabi aur us ka andazan kharcha: yehi customer ka andazan bill */
function billEd(box, arr, on) {
  const draw = () => {
    box.innerHTML = arr.map((l, n) => `<div class="ln"><input data-n="${n}" data-k="t" list="faults" value="${esc(l.t)}" placeholder="${T('Problem or work')}" aria-label="${T('Problem or work')}"><input data-n="${n}" data-k="amt" type="number" inputmode="decimal" min="0" value="${esc(l.amt)}" placeholder="Rs" aria-label="${T('Amount')}"><button type="button" class="x" data-del="${n}" aria-label="${T('Delete')}">✕</button></div>`).join('') + `<button type="button" class="lnk" data-more>＋ ${T('Add one more')}</button><datalist id="faults">${[...new Set([...FAULTS.map(T), ...list('bill').flatMap(b => (b.lines || []).map(l => l.t))])].slice(0, 60).map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
    box.querySelectorAll('[data-k]').forEach(el => el.oninput = () => { arr[+el.dataset.n][el.dataset.k] = el.value; on && on(); });
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { arr.splice(+b.dataset.del, 1); if (!arr.length) arr.push({ t: '', amt: '' }); draw(); on && on(); }); box.querySelector('[data-more]').onclick = () => { arr.push({ t: '', amt: '' }); draw(); box.querySelectorAll('[data-k=t]')[arr.length - 1].focus(); };
  };
  if (!arr.length) arr.push({ t: '', amt: '' }); draw(); return draw;
}
const cleanBill = arr => arr.map(l => ({ t: String(l.t || '').trim(), amt: num(l.amt) })).filter(l => l.t || l.amt);
const thingOpts = v => [...new Set([...THINGS.map(T), ...String(db.setting.things || '').split(',').map(x => x.trim()), v].filter(Boolean))].map(x => [x, x]);
function repairForm(r, pre) {
  Cloud.sync(); // taake token number taaza ho (do counter)
  pre = pre || {}; let cid = r ? r.custId : pre.custId || ''; const c = C(cid), sold = r && r.riskOk, arr = r ? JSON.parse(JSON.stringify(B(r.id).lines || [])) : (pre.lines || []).slice(), sm = () => { $('bSum').innerHTML = tot(r && closed(r) ? 'Total' : 'Expected bill', money(sum(arr, l => l.amt)), '', 1); };
  openForm(T(r ? 'Edit' : 'Take a mobile'), [{ row: [{ k: 'cname', l: 'Customer name', req: true }, { k: 'cphone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }] }, { html: '<div class="sug" id="sug"></div>' },
    { row: [{ k: 'thing', l: 'What is it?', type: 'select', opts: thingOpts(r && r.thing || pre.thing) }, { k: 'brand', l: 'Company / model', req: true, ph: 'Samsung A12' }] }, hidden(['lines', 'Problem and expected cost']), { html: '<div id="bSum" style="margin-bottom:8px"></div>' },
    { row: [r ? { k: 'date', l: 'Taken in on', type: 'date', req: true } : { k: 'adv', l: 'Advance', type: 'number' }, { k: 'due', l: 'Give on', type: 'date' }] }, { row: [{ k: 'workerId', l: 'Give to ustad', type: 'select', opts: workerOpts(r && r.workerId).map(([v, l]) => [v, l + ' (' + load(v).all + ')']), blank: 'Later' }, { k: 'warr', l: 'Warranty', type: 'select', opts: [['no', T('No, customer pays')], ['yes', T('Yes, free repair')]] }] },
    { html: `<div class="fld"><label for="f_risk">⚠️ ${T('Can the mobile go dead during repair?')}</label><select id="f_risk" ${sold ? 'disabled' : ''}>${opts([['no', T('No')], ['yes', T('Yes, take approval from customer')]], r ? r.risk : 'no')}</select></div><div class="fld" id="rkBox"><textarea id="f_riskText" aria-label="${T('Dead risk message')}" ${sold ? 'disabled' : ''}>${esc(r && r.riskText || riskText())}</textarea></div>` },
    { row: [{ k: 'lockT', l: 'Mobile lock', type: 'select', opts: mOpts(LOCKS), onchange: () => lk() }, { k: 'lock', l: 'PIN / password' }] }, { html: '<div id="patBox" class="patBox"></div>' },
    { k: 'acc', l: 'Came with' }, { html: `<div class="chips" id="came">${CAME.map(x => `<button type="button" data-came="${esc(T(x))}">＋ ${T(x)}</button>`).join('')}</div>` },
    { row: [{ k: 'sn', l: 'IMEI / Serial no.' }, { k: 'cond', l: 'Condition (scratches, broken)' }] }, { k: 'note', l: 'Note for ustad' }],
    r ? Object.assign({}, r, { cname: c.name, cphone: c.phone }) : Object.assign({ cname: c.name || '', cphone: c.phone || '', thing: T('Mobile'), warr: 'no', due: addDays(dayKey(), num(db.setting.days) || 0) }, pre), v => {
      const lines = cleanBill(arr), nm = v.cname.trim(); if (!lines.length) { $('lines').querySelector('input').focus(); toast('Write the problem'); return false; } if (lines.some(l => l.amt < 0)) { toast('Amount cannot be negative'); return false; }
      if (!cid) cid = custFor(nm, v.cphone); else if (v.cphone && v.cphone !== C(cid).phone) put('customer', Object.assign({}, C(cid), { phone: v.cphone }));
      const adv = num(v.adv), old = r && r.custId;['cname', 'cphone', 'adv'].forEach(x => delete v[x]); if (!sold) { v.risk = $('f_risk').value; v.riskText = v.risk === 'yes' ? $('f_riskText').value.trim() || riskText() : ''; } if (!v.lockT) v.lock = '';
      v.fault = lines.map(l => l.t).filter(Boolean).join(', '); v.custId = cid; let n;
      if (r) { const w = v.workerId !== (r.workerId || ''); n = setRep(r, v, w ? 'Given to ustad' : '', w ? W(v.workerId).name || '-' : ''); setBill(r.id, { lines }); }
      else {
        const id = uid(); n = put('repair', Object.assign({ id, no: nextNo('repair'), status: 'got', date: dayKey(), parts: [], dues: [], saleId: '', oldId: pre.oldId || '' }, v, { log: [{ id: uid(), at: Date.now(), by: HUB.user || '', t: 'Taken in', x: '' }].concat(v.workerId ? [{ id: uid(), at: Date.now() + 1, by: HUB.user || '', t: 'Given to ustad', x: W(v.workerId).name || '' }] : []) }));
        setBill(id, { lines, tok: token(), est: sum(lines, l => l.amt) }); if (adv) put('payment', { custId: cid, saleId: '', repairId: id, amount: adv, method: 'Cash', date: n.date, note: '' });
      }
      if (old && old !== cid) list('payment').filter(p => p.repairId === n.id).forEach(p => put('payment', Object.assign(p, { custId: cid })));
      if (!r) { PAGE = 'repair'; ARG = n.id; scrollTo(0, 0); setTimeout(() => sentSheet(n.id), 60); }
    });
  const rk = () => { $('rkBox').style.display = $('f_risk').value === 'yes' ? '' : 'none'; }; $('f_risk').onchange = rk; rk();
  const lk = () => { const t = $('f_lockT').value; $('f_lock').closest('.fld').style.visibility = t === 'pin' ? '' : 'hidden'; $('patBox').innerHTML = t === 'pat' ? patSvg($('f_lock').value) + `<button type="button" class="lnk" id="patX">${T('Clear')}</button>` : ''; if (t === 'pat') $('patX').onclick = () => { $('f_lock').value = ''; lk(); }; };
  $('patBox').onclick = e => { const d = e.target.closest('[data-dot]'); if (!d) return; const a = $('f_lock').value.split('-').filter(x => /^[1-9]$/.test(x)); if (!a.includes(d.dataset.dot)) a.push(d.dataset.dot); $('f_lock').value = a.join('-'); lk(); };
  $('f_lockT').onchange = () => { $('f_lock').value = ''; lk(); }; lk();
  $('came').onclick = e => { const b = e.target.closest('[data-came]'); if (!b) return; const a = $('f_acc').value.split(',').map(x => x.trim()).filter(Boolean), x = b.dataset.came; $('f_acc').value = (a.includes(x) ? a.filter(y => y !== x) : a.concat(x)).join(', '); };
  billEd($('lines'), arr, sm); sm();
  $('f_brand').setAttribute('list', 'models'); $('frm').insertAdjacentHTML('beforeend', `<datalist id="models">${[...new Set(list('repair').map(x => x.brand).filter(Boolean))].slice(0, 200).map(x => `<option value="${esc(x)}">`).join('')}</datalist>`);
  const pick = x => { cid = x.id; $('f_cname').value = x.name; $('f_cphone').value = x.phone || ''; $('sug').innerHTML = ''; };
  $('f_cname').oninput = $('f_cphone').oninput = e => { if (e.target.id === 'f_cname') cid = ''; if (!cid) suggest($('f_cname').value, $('f_cphone').value, pick); };
}
/* Mobile lete hi: andazan bill + link customer ko, raseed print */
function sentSheet(id) {
  const r = R(id), c = C(r.custId);
  openSheet(`✅ ${T('Token')} #${r.no}`, `<div class="card nb"><b>${esc(rname(r))}</b> · ${esc(c.name || '')}${tot('Expected bill', money(repTotal(r)), '', 1)}</div>${c.phone ? `<button class="btn full wa" data-x="rwa:est">💬 ${T(r.risk === 'yes' ? 'Send bill, link and approval on WhatsApp' : 'Send bill and link on WhatsApp')}</button>` : ''}
    <div class="btns">${btn('rslip', '🎫 ' + T('Receipt'), 'ghost')}${btn('rlink', '🔗 ' + T('See customer link'), 'ghost')}${r.workerId ? '' : btn('assign:' + id, '👨‍🔧 ' + T('Give to an ustad'), 'ghost')}</div>`);
}
function assignSheet(id) {
  const r = R(id), ws = list('worker').filter(w => live(w) && w.id !== r.workerId).sort((a, b) => load(a.id).busy - load(b.id).busy || byName(a, b));
  if (!list('worker').length) return isOwner() ? workerForm(null) : toast('Ask the owner to add ustads');
  openSheet(`#${r.no} ${rname(r)}`, `<p class="hint">${esc(faultOf(r))}</p>${ws.map(w => { const l = load(w.id); return `<button class="lopt ust" data-x="rto:${id}|${w.id}"><b>👨‍🔧 ${esc(w.name)}</b><small>${T('Working on')}: ${l.busy}${l.late ? ` · <span class="rd">${T('Late')}: ${l.late}</span>` : ''}</small></button>`; }).join('') || empty()}`);
}
function partForm(r, id) {
  const i = id === 'new' ? null : (r.parts || []).find(x => x.id === id), own = isOwner(), sh = v => { $('f_name').closest('.fld').style.display = $('f_buy').closest('.fld').style.display = v ? 'none' : ''; };
  openForm(T(i ? 'Edit' : 'Add part'), [{ k: 'itemId', l: 'Part', type: 'select', opts: isUstad() ? items(p => p.type === 'part').map(p => [p.id, p.name]) : itemOpts(p => p.type === 'part' || (i && p.id === i.itemId)), blank: 'From market (not in shop stock)', onchange: sh }, { k: 'name', l: 'Part name', ph: 'Samsung A12 LCD' }, { row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'buy', l: 'What did it cost? (total)', type: 'number' }] }], i ? Object.assign({}, i, { buy: buyOf(r, i) || i.buy }) : { qty: 1 }, v => {
    if (!v.itemId && !v.name) { toast('Choose a part or write its name'); return false; } if (v.itemId) { v.name = ''; v.buy = ''; if (!enough([v], i ? [i] : [])) return false; }
    const l = { id: i ? i.id : uid(), itemId: v.itemId, name: v.name, qty: num(v.qty), date: i ? i.date : dayKey(), by: i ? i.by : HUB.user || '', buy: own ? (i && i.buy) || '' : v.buy }; // malik ka likha kharcha counter / ustad ko nazar nahi aata
    if (own) setCost('rp_' + r.id, { buy: Object.assign({}, K('rp_' + r.id).buy, { [l.id]: v.buy }) });
    const cur = R(r.id), ps = cur.parts || []; setRep(cur, { parts: i ? ps.map(x => x.id === i.id ? l : x) : ps.concat(l) }, i ? '' : 'Part used', l.itemId ? I(l.itemId).name : l.name);
  }, i ? () => { setRep(r, { parts: r.parts.filter(x => x.id !== i.id) }, 'Part removed', i.itemId ? I(i.itemId).name : i.name); } : null);
  sh(i ? i.itemId : '');
}
function billForm(r) {
  const arr = JSON.parse(JSON.stringify(B(r.id).lines || [])), sm = () => { $('bSum').innerHTML = tot('Total', money(sum(arr, l => l.amt) - num($('f_disc').value)), '', 1); };
  openForm(T('Change bill'), [hidden(['lines', 'Work and amount']), { k: 'disc', l: 'Discount', type: 'number', onchange: () => sm() }, { html: '<div id="bSum"></div>' }], B(r.id), v => {
    const lines = cleanBill(arr); if (lines.some(l => l.amt < 0)) { toast('Amount cannot be negative'); return false; } if (sum(lines, l => l.amt) - num(v.disc) < 0) { toast('Discount is more than the total'); return false; }
    setBill(r.id, { lines, disc: v.disc }); const f = lines.map(l => l.t).filter(Boolean).join(', '); if (r.status !== 'back' && f && f !== r.fault) setRep(r, { fault: f });
  }); billEd($('lines'), arr, sm); sm();
}
function waitForm(r) {
  openForm(T('Part needed / wait'), [{ k: 'waitFor', l: 'Waiting for', type: 'select', opts: mOpts(WAITS) }, { k: 'waitNote', l: 'Which part? (only the shop sees this)', ph: 'Samsung A12 LCD' }, { html: `<p class="hint" style="margin-bottom:10px">${T('On the link, the customer sees only: spare part is coming, or being tested.')}</p>` }], r.status === 'wait' ? r : { waitFor: 'part' }, v => { setRep(r, Object.assign({ status: 'wait' }, v), WAITS[v.waitFor], v.waitNote); });
}
const noForm = r => openForm(T('Cannot be repaired'), [{ k: 'cant', l: 'Reason (customer will see this)', req: true, ph: T('Board is burnt') }], {}, v => { setRep(r, { status: 'no', cant: v.cant, readyDate: dayKey() }, 'Cannot be repaired', v.cant); });
/* Tareekh barhana: malik (aur counter); customer ke link par nayi tareekh aur wajah */
function dueForm(r) {
  const base = r.due && r.due > dayKey() ? r.due : dayKey();
  openForm(T('Extend date'), [{ html: `${tot('Give on', niceDay(r.due), isLate(r) ? 'rd' : '')}<div class="chips">${[1, 2, 3, 5, 7].map(n => `<button type="button" data-plus="${addDays(base, n)}">+${n} ${T(n === 1 ? 'day' : 'days')}</button>`).join('')}</div>` }, { k: 'due', l: 'New date', type: 'date', req: true }, { k: 'why', l: 'Reason (customer will see this)' }, { html: `<datalist id="whys">${['Spare part is coming', 'More work was found', 'Mobile is being tested'].map(x => `<option value="${T(x)}">`).join('')}</datalist>` }], { due: addDays(base, 1) }, v => {
    setRep(r, { due: v.due, dues: (R(r.id).dues || []).concat({ id: uid(), old: r.due || '', due: v.due, why: v.why, at: Date.now() }) }, 'Date extended', niceDay(v.due) + (v.why ? ', ' + v.why : ''));
    setTimeout(() => openSheet(T('Date extended'), `<p>📅 <b>${niceDay(v.due)}</b></p><button class="btn full wa" data-x="rwa:due">💬 ${T('Tell customer on WhatsApp')}</button>`), 60);
  });
  $('f_why').setAttribute('list', 'whys'); $('frm').querySelectorAll('[data-plus]').forEach(b => b.onclick = () => { $('f_due').value = b.dataset.plus; $('frm').querySelectorAll('[data-plus]').forEach(x => x.classList.toggle('on', x === b)); });
}
function giveForm(r) {
  const t = repTotal(r), left = t - repPaid(r); if (!t && r.warr !== 'yes' && !confirm(T('No charges are written on this job. Give it anyway?'))) return;
  openForm(T('Give to customer') + ' · ' + T('Left to pay') + ' ' + money(Math.max(0, left)), [...(left > 0 ? [payF('Received now')] : []), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'wdays', l: 'Repair warranty (days)', type: 'number' }] }], { date: dayKey(), amount: left > 0 ? left : '', wdays: db.setting.repWarr }, v => {
    if (num(v.amount) > left && left > 0) { toast('Amount is more than the bill'); return false; } setRep(r, { status: 'given', doneDate: v.date, wdays: v.wdays, lock: '', lockT: '' }, 'Given back'); // kaam khatam: taala mita do
    if (num(v.amount)) put('payment', { custId: r.custId, saleId: '', repairId: r.id, amount: num(v.amount), method: v.method, date: v.date, note: '' });
    setTimeout(() => showDoc(repDoc(R(r.id))), 60);
  });
}
function backForm(r) {
  const paid = repPaid(r);
  openForm(T('Return without repair'), [{ k: 'reason', l: 'Reason', req: true }, { row: [{ k: 'fee', l: 'Checking fee', type: 'number' }, { k: 'date', l: 'Date', type: 'date', req: true }] }, ...((r.parts || []).length ? [{ k: 'keep', l: 'Parts written on this job', type: 'select', opts: [['back', T('Not used, back to stock')], ['used', T('Used or damaged, keep the cost')]] }] : [])], { date: dayKey(), reason: r.cant || '' }, v => {
    setBill(r.id, { lines: num(v.fee) ? [{ t: T('Checking fee'), amt: num(v.fee) }] : [], disc: '' });
    setRep(r, Object.assign({ status: 'back', reason: v.reason, doneDate: v.date, lock: '', lockT: '' }, v.keep === 'back' ? { parts: [] } : {}), 'Returned without repair', v.reason);
    const p = paid - repTotal(R(r.id)); if (p > 0) setTimeout(() => { paymentForm(r.custId, { repairId: r.id, left: p }); $('f_dir').value = 'out'; }, 60); else if (p < 0) setTimeout(() => paymentForm(r.custId, { repairId: r.id, left: -p }), 60);
  });
}
function costForm(r) { const k = K('rp_' + r.id); openForm(T('Profit on this job'), [{ k: 'ext', l: 'Other cost (outside work)', type: 'number' }, ...(r.workerId ? [{ k: 'pay', l: 'Ustad share (empty = as set)', type: 'number' }] : [])], k, v => setCost('rp_' + r.id, v)); }
function noteForm(r) { openForm(T('Write a note'), [{ k: 'unote', l: 'Note for owner', type: 'textarea' }], r, v => { setRep(r, v); }); }

/* ---------- Customer ko WhatsApp aur us ka link (status.html, bina login) ---------- */
const token = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(36).padStart(2, '0')).join('');
function linkOf(r) { let t = B(r.id).tok; if (!t) t = setBill(r.id, { tok: token() }).tok; return new URL('status.html?t=' + t + ({ ur: '&u=1', pk: '&u=2' }[LANG] || ''), location.href).href; }
/* Demo: data online nahi hota, is liye link isi phone par khule (status.js wahi parhta hai) */
function demoLink(r) {
  if (!DEMO) return; const b = B(r.id), k = 'qsh_mrs_demo_links', m = lsJ(k, {}); m[b.tok] = Object.assign({ at: Date.now() }, { shop: shop(), phone: db.setting.phone, no: r.no, thing: r.thing, brand: r.brand, fault: r.fault, date: r.date, due: r.due, dues: r.dues || [], status: r.status, waitFor: r.waitFor || '', cant: r.cant || r.reason || '', warr: r.warr, lines: r.warr === 'yes' ? [] : b.lines || [], disc: num(b.disc), paid: repPaid(r), risk: r.risk, riskText: r.riskText, riskOk: r.riskOk || '', readyDate: r.readyDate || '', doneDate: r.doneDate || '', wdays: r.wdays || '' });
  lsS(k, Object.fromEntries(Object.entries(m).sort((x, y) => y[1].at - x[1].at).slice(0, 30)));
}
function demoOk() { if (!DEMO) return; const m = lsJ('qsh_mrs_demo_links', {}); let n = 0; list('bill').forEach(b => { const x = b.tok && m[b.tok], r = R(b.id); if (x && x.riskOk && r.id && !r.riskOk) { put('repair', Object.assign({}, r, { riskOk: x.riskOk })); n++; } }); if (n) render(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) demoOk(); }); addEventListener('focus', () => demoOk());
function custMsg(r, a) {
  const c = C(r.custId), left = repTotal(r) - repPaid(r), link = linkOf(r), L = [hello(c.name).trimEnd(), `${T('Token')} *#${r.no}* · ${rname(r)}`, ''], add = (...x) => L.push(...x), live = () => add('', '🔗 ' + T('See the live status of your mobile here:'), link);
  const risk = () => { if (r.risk === 'yes' && !r.riskOk) add('', '⚠️ *' + T('Dead risk') + '*', r.riskText, '👉 ' + T('If you agree, open the link and press "I agree".')); };
  if (a === 'est') { add(T('We have received your mobile.'), '', '*' + T('Expected bill') + '*'); if (r.warr === 'yes') add(T('Under warranty') + ': ' + T('Free')); else { (B(r.id).lines || []).forEach(l => add(`• ${l.t}: ${money(l.amt)}`)); if (num(B(r.id).disc)) add(`${T('Discount')}: -${money(B(r.id).disc)}`); add(`*${T('Total')}: ${money(repTotal(r))}*`); if (repPaid(r)) add(`${T('Advance')}: ${money(repPaid(r))}`); } if (r.due) add('', `📅 ${T('Give on')}: *${niceDay(r.due)}*`); risk(); live(); }
  if (a === 'risk') { risk(); live(); }
  if (a === 'due') { const d = (r.dues || []).slice(-1)[0] || {}; add(T('Your mobile will take some more time.'), `📅 ${T('New date')}: *${niceDay(r.due)}*`); if (d.why) add(`${T('Reason')}: ${d.why}`); live(); }
  if (a === 'ready') { add('✅ ' + T('Your mobile is ready. Please come and take it.')); if (left > 0) add(`${T('Left to pay')}: *${money(left)}*`); live(); }
  if (a === 'no') { add(T('Sorry, your mobile could not be repaired. Please come and take it.')); if (r.cant) add(`${T('Reason')}: ${r.cant}`); live(); }
  return L.join('\n');
}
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


/* ---------- Bill, raseed, hisaab ka kaghaz: print (A4 / 80 mm), WhatsApp tasveer, WhatsApp paigham ----------
   doc = { title, no, date, c, who, head, num, rows (print), lines (tasveer / 80 mm / paigham), sums, note, qr, qrT } */
let DOC = null;
const shop = () => db.setting.name || T('Mobile Repairing Shop');
const docHead = () => ['#', T('Item'), T('Quantity'), T('Rate'), T('Amount')];
const balSums = (sums, id) => { const b = id ? custBal(id) : 0; if (b) sums.push([T(b < 0 ? 'Advance' : 'Full account balance'), money(Math.abs(b)), 1]); return sums; };
function billDoc(o) {
  const paid = paidOf(o), sums = [], rt = ix().sr[o.id] || 0, x = i => [i.sn ? T('Serial no.') + ': ' + i.sn : '', num(i.wty) ? T('Warranty till') + ' ' + niceDay(plusMonths(o.date, num(i.wty))) : ''].filter(Boolean);
  if (num(o.disc)) sums.push([T('Discount'), '-' + money(o.disc)]); sums.push([T('Total'), money(o.total), 1]); if (rt) sums.push([T('Returned items'), '-' + money(rt)]); sums.push([T('Received'), money(paid)]); balSums(sums, o.custId);
  return { file: 'bill-' + o.no, title: T('BILL'), no: '#' + o.no, date: niceDay(o.date), c: o.custId ? C(o.custId) : { name: T('Cash customer') }, head: docHead(), rows: o.items.map((i, n) => [n + 1, `<b>${esc(I(i.itemId).name || '-')}</b>${x(i).map(s => '<br><small>' + esc(s) + '</small>').join('')}`, fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)), fmt(i.rate), amtOf(i).toLocaleString('en-PK')]), lines: o.items.map((i, n) => ({ t: (n + 1) + '. ' + (I(i.itemId).name || '-'), s: [fmtQ(i.qty) + ' ' + unitOf(I(i.itemId)) + ' × ' + fmt(i.rate), ...x(i)], a: money(amtOf(i)) })), sums, note: db.setting.billNote };
}
const repLines = (r, free) => (B(r.id).lines || []).map((l, n) => ({ n: n + 1, t: l.t || T('Repair'), a: free ? 0 : num(l.amt) }));
const repBody = (r, facts, free) => { const L = repLines(r, free), f = facts.filter(x => x[1]); return { head: ['#', T('Work'), T('Amount')], num: 2, rows: [['', `<b>${esc(rname(r))}</b><br>${f.map(([l, v]) => `${esc(l)}: <b>${esc(v)}</b>`).join('<br>')}`, ''], ...L.map(l => [l.n, esc(l.t), l.a.toLocaleString('en-PK')])], lines: [{ t: rname(r), s: f.map(([l, v]) => l + ': ' + v), a: '' }, ...L.map(l => ({ t: l.n + '. ' + l.t, s: [], a: free ? '' : money(l.a) }))] }; };
/* Raseed: mobile jama karwate waqt. Taale ka number raseed par NAHI (raseed kisi ke haath lag sakti hai). */
function slipDoc(r) {
  const free = r.warr === 'yes', adv = repPaid(r), t = repTotal(r), sums = free ? [[T('Under warranty'), T('Free'), 1]] : []; if (num(B(r.id).disc) && !free) sums.push([T('Discount'), '-' + money(B(r.id).disc)]); if (!free) sums.push([T('Expected bill'), money(t), 1]); if (adv) sums.push([T('Advance'), money(adv)], [T('Left to pay'), money(Math.max(0, t - adv))]); demoLink(r);
  return Object.assign({ file: 'token-' + r.no, title: T('RECEIPT'), no: T('Token') + ' #' + r.no, date: niceDay(r.date), c: C(r.custId), sums, qr: linkOf(r), qrT: T('Scan to see the live status of your mobile'), note: [r.risk === 'yes' ? '⚠️ ' + r.riskText + (r.riskOk ? ' (' + T('Customer agreed on the link') + ', ' + timeTxt(r.riskOk) + ')' : '') : '', db.setting.slipNote || T('Please bring this receipt when you come to take your mobile.')].filter(Boolean).join('\n') }, repBody(r, [[T('IMEI / Serial no.'), r.sn], [T('Came with'), r.acc], [T('Condition when taken'), r.cond], [T('Give on'), r.due ? niceDay(r.due) : '']], free));
}
function repDoc(r) {
  const free = r.warr === 'yes', t = repTotal(r), paid = repPaid(r), sums = [];
  if (num(B(r.id).disc) && !free) sums.push([T('Discount'), '-' + money(B(r.id).disc)]); if (free) sums.push([T('Under warranty'), T('Free')]); sums.push([T('Total'), money(t), 1], [T('Received'), money(paid)]); if (closed(r)) balSums(sums, r.custId); else if (t > paid) sums.push([T('Left to pay'), money(t - paid), 1]);
  if (r.status === 'given' && num(r.wdays)) sums.push([T('Repair warranty till'), niceDay(addDays(r.doneDate, num(r.wdays)))]);
  return Object.assign({ file: 'repair-' + r.no, title: T('REPAIR BILL'), no: '#' + r.no, date: niceDay(closed(r) ? r.doneDate : dayKey()), c: C(r.custId), sums, note: db.setting.billNote }, repBody(r, [[T('IMEI / Serial no.'), r.sn], [T('Taken in on'), niceDay(r.date)], [T('Reason'), r.status === 'back' ? r.reason : '']], free));
}
/* Customer ka hisaab: bill, repair, wapas maal aur payments tareekh se */
function custDoc(id, from, to) {
  const c = C(id), f = k => list(k).filter(o => o.custId === id), ev = [...f('sale').filter(done).map(o => [o.date, 1, T('Bill') + ' #' + o.no + ': ' + listTxt(o.items), num(o.total), 0]), ...f('repair').filter(closed).map(r => [r.doneDate, 1, T('Repair') + ' #' + r.no + ': ' + rname(r), repTotal(r), 0]), ...f('ret').map(o => [o.date, 2, T('Returned items') + ': ' + listTxt(o.items), -num(o.amount), 0]), ...f('payment').map(p => [p.date, 3, T(num(p.amount) < 0 ? 'Returned to customer' : 'Payment received'), 0, num(p.amount)])].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
  let bal = num(c.open) + sum(ev.filter(e => e[0] < from), e => e[3] - e[4]); const old = bal, inn = ev.filter(e => e[0] >= from && e[0] <= to), rows = [['', T('Old balance'), '', '', money(old)]], lines = [];
  inn.forEach(e => { bal += e[3] - e[4]; rows.push([niceDay(e[0]), esc(e[2]), e[3] ? money(e[3]) : '', e[4] ? money(e[4]) : '', money(bal)]); lines.push({ t: niceDay(e[0]).slice(0, -5) + ' · ' + e[2], s: [], a: e[3] ? money(e[3]) : money(-e[4]) }); });
  return { file: 'account-' + from, title: T('ACCOUNT'), no: perTxt(from, to), date: niceDay(dayKey()), c, head: [T('Date'), T('Details'), T('Amount'), T('Received'), T('Balance')], num: 2, compact: 1, rows, lines, sums: [[T(old < 0 ? 'Old advance' : 'Old balance'), money(Math.abs(old))], [T('Bills'), money(sum(inn, e => e[3]))], [T('Received'), money(sum(inn, e => e[4]))], [T(bal < 0 ? 'Advance' : 'Balance to pay'), money(Math.abs(bal)), 1]], note: db.setting.billNote };
}
const qrOf = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q; }, qrSvg = t => qrOf(t).createSvgTag({ cellSize: 4, margin: 0, scalable: true });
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
  const s = db.setting, nc = d.num || 2; DOC = d; $('billPage').className = 'billPage' + (small() ? ' p80' : '');
  $('billPage').innerHTML = small() ? `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(s.phone)}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(d.c.phone) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.qr ? `<div class="qrb">${qrSvg(d.qr)}<small>${esc(d.qrT)}</small></div>` : ''}${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`
    : `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${d.who || T('Customer')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
    <table class="bt"><tr>${d.head.map((h, i) => `<th class="${i >= nc ? 'n' : ''}">${h}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= nc ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${esc(v)}</td></tr>`).join('')}</table></div>
    ${d.qr ? `<div class="qrb">${qrSvg(d.qr)}<small>${esc(d.qrT)}</small></div>` : ''}${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${d.who || T('Customer')}</div><div>${esc(shop())}</div></div>`;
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
    if (dr) { x.fillStyle = '#0B2545'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#FF7A1A'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#e5e7eb'; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', '#FFD2B0'); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += d.compact ? 34 : 44; F(d.compact ? 24 : 28, !d.compact); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += d.compact ? 14 : 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = '#E9F7F8'; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', '#0B2545'); tx(v, W0 - Q - 16, y + 42, 'right', '#0B2545'); y += 68; }
      else { F(26); const lw = x.measureText(l).width + 30; tx(l, Q + 16, y + 32); wrap(x, v, W0 - Q * 2 - 32 - lw).forEach((t, k) => { if (k) y += 36; tx(t, W0 - Q - 16, y + 32, 'right'); }); y += 46; }
    });
    if (d.qr) { y += 20; const q = qrOf(d.qr), n = q.getModuleCount(), z = Math.floor(230 / n); if (dr) { x.fillStyle = '#0B2545'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(Q + j * z, y + i * z, z, z); } F(26, 1); let v = y + 60; wrap(x, d.qrT, W0 - Q * 2 - n * z - 40).forEach(l => { tx(l, Q + n * z + 36, v); v += 38; }); y += n * z + 6; }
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
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${d.who || T('Customer')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '') + (d.qr ? '\n\n' + d.qrT + '\n' + d.qr : '');
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');


/* ---------- Clicks: data-x="kaam:cheez" ---------- */
const ACT = {
  go, repair: a => go('repair', a), sale: a => go('sale', a), item: a => go('item', a), cust: a => go('customer', a), supp: a => go('supplier', a), worker: a => go('worker', a), sellto: a => go('sell', a),
  newRepair: a => repairForm(null, a ? { custId: a } : null), newIn: a => stockinForm(a), newCust: () => customerForm(null), payAny: () => paymentForm('', null), starter: starterForm,
  in: a => stockinForm('', db.stockin[a]), pay: a => { const p = db.payment[a]; if (p.retId) return toast('Change this from the returned items'); paymentForm(p.custId, { saleId: p.saleId, repairId: p.repairId }, p); },
  // repairing
  redit: () => repairForm(R(ARG)), assign: assignSheet, rto: a => { const [id, w] = a.split('|'); setRep(R(id), { workerId: w }, 'Given to ustad', W(w).name); toast('Saved'); render(); },
  rst: a => { setRep(R(ARG), Object.assign({ status: a }, a === 'ready' ? { readyDate: dayKey() } : {}), a === 'ready' ? 'Mobile is ready' : 'In repair'); toast('Saved'); render(); if (a === 'ready' && !isUstad() && C(R(ARG).custId).phone) openSheet(T('Mobile is ready'), `<button class="btn full wa" data-x="rwa:ready">💬 ${T('Tell customer on WhatsApp')}</button>`); },
  rwait: () => waitForm(R(ARG)), rno: () => noForm(R(ARG)), unote: () => noteForm(R(ARG)), rpart: a => partForm(R(ARG), a),
  rgive: () => giveForm(R(ARG)), rback: () => backForm(R(ARG)), rlab: () => billForm(R(ARG)), rslip: () => showDoc(slipDoc(R(ARG))), rbill: () => showDoc(repDoc(R(ARG))),
  rpay: () => { const r = R(ARG); paymentForm(r.custId, { repairId: r.id, left: Math.max(0, repTotal(r) - repPaid(r)) || '' }); },
  rwa: a => { const r = R(ARG), m = custMsg(r, a); demoLink(r); wa(C(r.custId).phone, m); }, rlink: () => { const r = R(ARG), l = linkOf(r); demoLink(r); window.open(l, '_blank'); },
  ragain: () => { const r = R(ARG), ok = num(r.wdays) && addDays(r.doneDate, num(r.wdays)) >= dayKey(); repairForm(null, { custId: r.custId, thing: r.thing, brand: r.brand, sn: r.sn, oldId: r.id, warr: ok ? 'yes' : 'no', workerId: live(W(r.workerId)) ? r.workerId : '', lines: ok ? [{ t: r.fault, amt: '' }] : [] }); },
  ust: a => { go('repairs'); UST = a; render(); },
};
const OWN = { // sirf malik
  spay1: () => { const o = S(ARG); paymentForm(o.custId, { saleId: o.id, left: Math.max(0, netOf(o) - paidOf(o)) || '' }); },
  newItem: () => itemForm(null), iedit: () => itemForm(I(ARG)), icount: () => countForm(ARG), adj: a => { if (confirm(T('Are you sure? This will be deleted.'))) { del('adjust', a); toast('Deleted'); render(); } },
  rcost: () => costForm(R(ARG)), rdue: () => dueForm(R(ARG)), ropen: () => { setRep(R(ARG), { status: 'ready', doneDate: '' }, 'Opened again'); toast('Saved'); render(); },
  rdel: () => { const r = R(ARG); if (list('payment').some(p => p.repairId === r.id)) return toast('First delete its payments'); if (!confirm(T('Are you sure? This will be deleted.'))) return; del('repair', r.id); if (db.bill[r.id]) del('bill', r.id); delCost('rp_' + r.id); toast('Deleted'); go('repairs'); },
  sedit: () => { const o = S(ARG); SL = Object.assign(newSale(), { id: o.id, items: JSON.parse(JSON.stringify(o.items)), custId: o.custId, name: o.custId ? C(o.custId).name : '', disc: o.disc || '', date: o.date, note: o.note || '', pay: 'credit', tab: '' }); PAGE = 'sell'; QRY = ''; render(); scrollTo(0, 0); },
  sret: () => retForm(S(ARG)), ret: a => { const o = db.ret[a]; if (!confirm(T('Delete this return? The items will count as sold again.'))) return; list('payment').filter(p => p.retId === a).forEach(p => del('payment', p.id)); del('ret', o.id); toast('Deleted'); render(); },
  scancel: () => { const o = S(ARG); openForm(T('Cancel bill') + ' #' + o.no, [{ k: 'reason', l: 'Reason', req: true }, { html: `<p class="hint">${T('Its payments will also be removed. Stock will go back.')}</p>` }], {}, v => { list('payment').filter(p => p.saleId === o.id).forEach(p => del('payment', p.id)); list('ret').filter(p => p.saleId === o.id).forEach(p => del('ret', p.id)); put('sale', Object.assign({}, o, { status: 'cancelled', reason: v.reason })); }); },
  newSupp: () => supplierForm(null), fedit: () => supplierForm(SP(ARG)), fpay: () => outForm(T('Pay supplier') + ' · ' + SP(ARG).name, 'spay', { suppId: ARG }), spayE: a => outForm(T('Edit'), 'spay', {}, db.spay[a]),
  newWorker: () => workerForm(null), wedit: () => workerForm(W(ARG)), wpay: () => outForm(T('Pay ustad') + ' · ' + W(ARG).name, 'wpay', { workerId: ARG }), wpayE: a => outForm(T('Edit'), 'wpay', {}, db.wpay[a]), wearn: () => earnForm(ARG), wearnE: a => earnForm(db.wearn[a].workerId, db.wearn[a]),
  wwa: () => { const b = wkBal(ARG); wa(W(ARG).phone, hello(W(ARG).name) + `*${T('ACCOUNT')} · ${niceMonth(MON)}*\n${T('Earned')}: ${money(wkEarn(ARG, MON))}\n${T('Paid')}: ${money(wkPaid(ARG, MON))}\n*${T(b < 0 ? 'Advance' : 'Total left to pay')}: ${money(Math.abs(b))}*`); },
  wview: () => { VIEW = ARG; PAGE = 'home'; ARG = null; render(); scrollTo(0, 0); },
  newLogin: () => loginForm(), loginPw: a => openForm(T('New password'), [{ k: 'pw', l: 'New password (6 or more)', req: true }], {}, v => { hubDo({ action: 'reset_password', user_id: a, password: v.pw }); }), loginOff: a => hubDo({ action: 'set_active', user_id: a, active: false }), loginOn: a => hubDo({ action: 'set_active', user_id: a, active: true }),
  newExp: () => expenseForm(null), exp: a => expenseForm(db.expense[a]),
};
ACT.spay1 = OWN.spay1; delete OWN.spay1; // baqaya wasool staff bhi kar sakta hai
Object.assign(ACT, { sbill: () => showDoc(billDoc(S(ARG))), cedit: () => customerForm(C(ARG)), cpay: () => paymentForm(ARG, null), cstat: () => { const id = ARG; periodSheet(T('Account paper'), (a, b) => showDoc(custDoc(id, a, b))); }, cwa: () => wa(C(ARG).phone, hello(C(ARG).name) + T('Your balance is') + ': *' + money(custBal(ARG)) + '*\n' + T('Thank you')) });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-x],[data-go],[data-filter],[data-mon],[data-tab]'); if (!el || !(el.closest('#main') || el.closest('#shBody'))) return;
  const d = el.dataset;
  if (d.x) { const i = d.x.indexOf(':'), f = i < 0 ? d.x : d.x.slice(0, i), a = i < 0 ? '' : d.x.slice(i + 1); if (el.closest('#shBody')) closeSheet(); if (f in ACT) return ACT[f](a); if (f in OWN && isOwner()) return OWN[f](a); return; }
  if (d.go) { if (d.go === 'ready' || d.go === 'today') { go('repairs'); FILTER = d.go; return render(); } return go(d.go); }
  if (d.filter !== undefined) { FILTER = d.filter; return render(); }
  if (d.tab) { STAB = d.tab; return render(); }
  if (d.mon) { MON = addMonth(MON, +d.mon); return render(); }
});
$('main').addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id !== 'setFrm') return;
  const v = {}; Object.keys(defSetting()).forEach(k => { const el = $('f_' + k); if (el) v[k] = el.type === 'number' ? Math.max(0, num(el.value)) : el.value.trim(); }); if (Object.values(RISK).includes(v.riskNote)) v.riskNote = ''; Object.assign(db.setting, v); putSetting(); toast('Saved'); render();
});
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else if (m === 'newRepair') repairForm(null); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir pichli screen, phir Dashboard. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
$('viewBack').onclick = () => { const id = VIEW; VIEW = ''; go('worker', id); };
addEventListener('popstate', () => {
  armBack();
  for (const id of ['langPop', 'sheet', 'billWrap']) if ($(id).classList.contains('show')) return $(id).classList.remove('show');
  if ($('drawer').classList.contains('show')) return menu(false);
  if (PAGE === 'sell' && SL.id) return go('sale', SL.id);
  if (PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') return go('home');
  if (VIEW) $('viewBack').click();
});


/* ---------- Demo: farzi dukan, sirf phone par ---------- */
function seedDemo() {
  SEEDING = true; db = blank(); const t = dayKey(), add = (k, o) => put(k, Object.assign({ by: 'demo' }, o)), rnd = (() => { let s = 23; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), D = n => addDays(t, -n), ur = LANG !== 'en', L = LX, pick = a => a[Math.floor(rnd() * a.length)], ago = (d, h) => Date.now() - d * 864e5 - h * 36e5;
  db.setting = Object.assign(defSetting(), { name: 'Smart Mobile Repairing', phone: '0300 0000000', address: 'Main Bazaar, Gujranwala', billNote: L('Thank you! Bring this bill for warranty.', 'Shukriya! Warranty ke liye ye bill saath layein.'), slipNote: L('Please take your mobile within 30 days. Keep this receipt safe.', 'Apna mobile 30 din ke andar le jayein. Ye raseed sambhal kar rakhein.') });
  const it = (id, name, type, rate, openQty, openRate, low, wty) => { add('item', { id, name, type, unit: 'pcs', rate, wty: wty || '', openQty, low, active: 'yes' }); add('cost', { id, openRate }); };
  it('p1', 'Samsung A12 LCD', 'part', '', 8, 2600, 3); it('p2', 'Infinix Hot 30 LCD', 'part', '', 7, 2900, 2); it('p3', 'Redmi Note 10 LCD', 'part', '', 6, 3800, 2); it('p4', 'iPhone XR battery', 'part', '', 7, 2400, 2); it('p5', 'Samsung battery 5000 mAh', 'part', '', 14, 850, 5); it('p6', 'Type C charging jack', 'part', '', 40, 90, 12); it('p7', 'Micro USB jack', 'part', '', 30, 45, 10); it('p8', 'Speaker', 'part', '', 22, 120, 8); it('p9', 'Mic', 'part', '', 25, 60, 8);
  it('a1', 'Glass protector', 'acc', 300, 160, 70, 30); it('a2', 'Silicone cover', 'acc', 450, 90, 160, 25); it('a3', 'Fast charger 25W', 'acc', 1400, 30, 750, 8, 6); it('a4', 'Type C data cable', 'acc', 450, 50, 180, 12, 1); it('a5', 'Handsfree', 'acc', 350, 45, 140, 10); it('a6', 'Bluetooth earbuds', 'acc', 2800, 12, 1650, 4, 3);
  [['s1', 'Hall Road Parts', '0301 0000001', 12000], ['s2', 'City Accessories', '0302 0000002', 0]].forEach(([id, name, phone, open]) => { add('supplier', { id, name, phone, address: '', note: '' }); add('cost', { id: 's_' + id, open }); });
  const from = rate => rate ? [{ from: '2000-01-01', rate }] : [];
  [['w1', 'Ustad Kashif', '0304 0000001', '', 0, 40], ['w2', 'Ustad Bilal', '0304 0000002', '', 400, 0], ['w3', 'Ustad Hamza', '0304 0000003', 30000, 0, 0]].forEach(([id, name, phone, salary, per, share]) => { add('worker', { id, name, phone, active: 'yes' }); add('cost', { id: 'w_' + id, open: 0, salary, per: from(per), share: from(share) }); });
  ['Ahmed Raza', 'Sajid Mehmood', 'Bilal Hussain', 'Farhan Ali', 'Usman Ghani', 'Naveed Akhtar', 'Imran Sheikh', 'Tariq Mahmood', 'Zeeshan Haider', 'Kamran Yousaf', 'Adeel Aslam', 'Hassan Tariq'].forEach((name, n) => add('customer', { id: 'c' + n, name, phone: '0310 00000' + pad(n), address: '', open: { 4: 2500, 8: 1200, 11: 3000 }[n] || 0, note: '' }));
  const inn = (id, s, i, a, paid) => { add('stockin', { id, suppId: s, items: a.map(([itemId, qty]) => ({ itemId, qty })), date: D(i), note: '' }); add('cost', { id: 'in_' + id, rates: Object.fromEntries(a.map(([p, , r]) => [p, r])) }); if (paid) add('spay', { suppId: s, amount: paid, method: 'Cash', date: D(i), note: '' }); };
  inn('i1', 's1', 34, [['p1', 6, 2650], ['p3', 4, 3850], ['p5', 10, 870]], 30000); inn('i2', 's2', 27, [['a1', 100, 72], ['a2', 40, 165], ['a4', 30, 185]], 16000); inn('i3', 's1', 13, [['p1', 5, 2700], ['p2', 5, 2950], ['p6', 30, 95]], 20000); inn('i4', 's2', 6, [['a3', 10, 760], ['a6', 5, 1680]], 9000);
  // [cheez, model, kharabi, stock ka part, bazar ka [part, kharcha], bill]
  const SC = L('Screen change', 'Screen tabdeel'), BT = L('Battery change', 'Battery tabdeel'), CH = L('Not charging', 'Charge nahi hota'), M = L('Mobile', 'Mobile'), J = [
    [M, 'Samsung A12', [[SC, 4500]], 'p1'], [M, 'Infinix Hot 30', [[SC, 4800]], 'p2'], [M, 'Oppo A57', [[CH, 900]], 'p6'], [M, 'iPhone 11', [[SC, 14500]], '', ['iPhone 11 LCD', 9800]], [M, 'Redmi Note 10', [[SC, 6200]], 'p3'], [M, 'Vivo Y20', [[BT, 1900]], 'p5'], [M, 'iPhone XR', [[BT, 4800]], 'p4'], [M, 'Tecno Spark 10', [[L('Software', 'Software'), 1200]], ''], [M, 'Samsung A32', [[L('Speaker not working', 'Speaker kharab'), 1100]], 'p8'], [M, 'Realme C25', [[L('Water damage', 'Pani gir gaya'), 3500]], '', ['Power IC', 700]], [L('Tablet', 'Tablet'), 'Samsung Tab A7', [[CH, 1500]], 'p6'], [L('Laptop', 'Laptop'), 'HP ProBook', [[L('Keyboard change', 'Keyboard tabdeel'), 4200]], '', ['HP keyboard', 2300]], [M, 'Samsung A12', [[L('Mic not working', 'Mic kharab'), 900]], 'p9']];
  let rn = 100; const rep = (i, k, c, w, status, more, extra) => {
    const [thing, brand, ls, pt, mk] = J[k % J.length], id = 'r' + (++rn), lines = ls.map(([t, amt]) => ({ t, amt })), fin = ['ready', 'given'].includes(status), free = more && more.warr === 'yes', wn = W(w).name, by = db.setting.name, log = [{ id: id + 'a', at: ago(i, 6), by, t: 'Taken in', x: '' }]; if (w) log.push({ id: id + 'b', at: ago(i, 5), by, t: 'Given to ustad', x: wn }); if (w && status !== 'got') log.push({ id: id + 'c', at: ago(i, 3), by: wn, t: 'In repair', x: '' });
    if (fin) log.push({ id: id + 'd', at: ago(Math.max(0, i - 1), 2), by: wn, t: 'Mobile is ready', x: '' }); if (status === 'given') log.push({ id: id + 'e', at: ago(Math.max(0, i - 2), 1), by, t: 'Given back', x: '' });
    const parts = fin || status === 'work' ? (pt ? [{ id: id + 'p', itemId: pt, name: '', qty: 1, buy: '', date: D(i), by: wn }] : mk ? [{ id: id + 'p', itemId: '', name: mk[0], qty: 1, buy: '', date: D(i), by: wn }] : []) : [];
    const r = add('repair', Object.assign({ id, no: rn, status, custId: 'c' + c, workerId: w, date: D(i), thing, brand, fault: lines.map(l => l.t).join(', '), sn: '35' + String(7000000000000 + rn * 7919137).slice(0, 13), lockT: '', lock: '', acc: rnd() < .5 ? 'SIM' : '', cond: '', risk: 'no', riskText: '', due: addDays(D(i), 2), dues: [], warr: 'no', parts, note: '', saleId: '', oldId: '', log }, fin ? { readyDate: D(Math.max(0, i - 1)) } : {}, status === 'given' ? { doneDate: D(Math.max(0, i - 2)), wdays: 7 } : {}, more || {}));
    add('bill', { id, lines: free ? lines.map(l => ({ t: l.t, amt: 0 })) : lines, disc: (extra && extra.disc) || '', tok: 'demo' + rn + 'mobilerepairingshopdemo', est: sum(lines, l => l.amt) }); if (mk && parts.length) add('cost', { id: 'rp_' + id, buy: { [id + 'p']: mk[1] } });
    if (status === 'given' && repTotal(r)) add('payment', { custId: r.custId, saleId: '', repairId: id, amount: (extra && extra.paid) || repTotal(r), method: rn % 4 ? 'Cash' : 'EasyPaisa', date: r.doneDate, note: '' }); if (extra && extra.adv) add('payment', { custId: r.custId, saleId: '', repairId: id, amount: extra.adv, method: 'Cash', date: r.date, note: '' }); return r;
  };
  for (let i = 44, k = 0; i > 4; i--, k++) { rep(i, k, k % 12, ['w1', 'w2', 'w1', 'w3'][k % 4], 'given'); if (i % 4 === 0) rep(i, k + 5, (k + 3) % 12, ['w2', 'w3'][k % 2], 'given', null, i === 8 ? { paid: 1000 } : null); }
  const riskT = RISK[LANG];
  rep(8, 9, 4, 'w1', 'back', { doneDate: D(5), reason: L('Board is burnt', 'Board jal gaya hai'), cant: L('Board is burnt', 'Board jal gaya hai'), risk: 'yes', riskText: riskT, riskOk: ago(8, 5) }); B('r' + rn).lines = [{ t: L('Checking fee', 'Check karne ki fees'), amt: 300 }]; add('payment', { custId: 'c4', saleId: '', repairId: 'r' + rn, amount: 300, method: 'Cash', date: D(5), note: '' });
  rep(18, 6, 10, 'w3', 'ready', { readyDate: D(16) }); rep(3, 0, 1, 'w1', 'ready', null, { adv: 1000 }); rep(2, 8, 7, 'w2', 'ready');
  rep(4, 3, 3, 'w1', 'wait', { waitFor: 'part', waitNote: 'iPhone 11 LCD', due: addDays(t, 1), dues: [{ id: 'd1', old: D(2), due: addDays(t, 1), why: L('Spare part is coming', 'Spare part aa raha hai'), at: ago(1, 4) }], lockT: 'pin', lock: '258036' }, { adv: 5000 });
  rep(1, 9, 2, 'w1', 'work', { risk: 'yes', riskText: riskT, riskOk: ago(1, 5), lockT: 'pat', lock: '1-4-7-8-9', cond: L('Back glass is broken', 'Peeche ka sheesha toota hua'), due: t }); rep(4, 11, 5, 'w3', 'work', { due: D(1) }); rep(1, 4, 8, 'w2', 'work', { due: t }); rep(1, 10, 9, 'w2', 'got', { due: addDays(t, 1) }); rep(0, 1, 6, 'w1', 'got', { lockT: 'pin', lock: '1122' }, { adv: 1500 });
  rep(0, 5, 0, '', 'got'); rep(0, 2, 11, '', 'got', { risk: 'yes', riskText: riskT }); const old = list('repair').find(r => r.status === 'given' && r.workerId === 'w2' && r.date === D(8)) || R('r139'); rep(1, 12, 5, 'w2', 'got', { warr: 'yes', oldId: old.id, custId: old.custId, brand: old.brand, fault: old.fault });
  let no = 1000; const sell = (i, a, c, paid) => { const its = a.map(([p, q]) => ({ itemId: p, qty: q, rate: num(I(p).rate), wty: I(p).wty || '', sn: '' })), total = sum(its, amtOf), o = add('sale', { no: ++no, status: 'done', custId: c || '', date: D(i), items: its, disc: 0, total, note: '' }); if (paid) add('payment', { custId: c || '', saleId: o.id, amount: paid === true ? total : paid, method: 'Cash', date: D(i), note: '' }); };
  for (let i = 44; i >= 0; i--) { sell(i, [['a1', 1 + Math.floor(rnd() * 3)], ['a2', 1]], '', true); if (i % 2) sell(i, [[pick(['a3', 'a4', 'a5']), 1]], '', true); if (i % 11 === 3) sell(i, [['a6', 1]], pick(['c2', 'c6', 'c9']), i > 12 ? true : 1000); }
  [['Shop rent', 22000, 24], ['Electricity', 7800, 13], ['Transport', 900, 8], ['Food & tea', 1200, 3], ['Tools and machines', 4500, 17]].forEach(([type, amount, i]) => add('expense', { type, amount, date: D(i), note: '' }));
  add('wearn', { workerId: 'w3', type: 'salary', amount: 30000, date: D(15), note: '' }); [['w3', 22000, 14], ['w1', 4000, 20], ['w1', 7000, 7], ['w2', 3000, 12], ['w2', 1500, 4]].forEach(([workerId, amount, i]) => add('wpay', { workerId, amount, method: 'Cash', date: D(i), note: '' }));
  add('adjust', { itemId: 'a1', qty: -4, date: D(9), note: L('Broken', 'Toot gaye') });
  db.sync.dirty = {}; db.sync.base = {}; SEEDING = false; VER++; Store.write();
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
function hubMsg(title, text, retry) { $('pbT').textContent = T(title); $('pbM').textContent = T(text); $('pbRetry').style.display = retry ? '' : 'none'; $('payBlock').classList.add('show'); }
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
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.full_name || ctx.username || '', job: ctx.role === 'staff' ? '' : 'owner', worker: '' }; HIDE = features || {}; DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid + '_' + uidv; // har login ki apni copy: staff ko malik wala data phone par na mile
  if (DEMO) { await demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar" data-t>DEMO: sample data, saved only on this phone</div>'); demoButton(ctx.business.name); }
  else { await loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  if (HUB.role !== 'owner') { const me = lsJ(LS + 'me_' + uidv, null); if (me) { HUB.job = me.job || ''; HUB.worker = me.worker || ''; } }
  $('dUser').textContent = ctx.business.name || '';
  render(); $('hubWait').classList.remove('show'); armBack(); if (!DEMO) Cloud.start();
}
/* Ustad / counter ke login: hub-admin (create_user) + setting row 'staff' { map: { user_id: '*' (counter) | ustad ki id } }. Na chuna = kuch nazar nahi aata. */
async function hubFn(body) { const { data, error } = await sb.functions.invoke('hub-admin', { body }); let m = data && data.error; if (error) { m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } } if (m) throw new Error(m); return data; }
async function staffMap() { const { data, error } = await sb.from(TBL).select('data').eq('business_id', HUB.bid).eq('kind', 'setting').eq('id', 'staff').maybeSingle(); if (error) throw error; return (data && data.data && data.data.map) || {}; }
async function loadStaff() {
  if (DEMO || !sb) return;
  try { const [a, map] = await Promise.all([hubFn({ action: 'list_staff' }), staffMap()]); STAFF = { mem: (a.members || []).filter(m => m.role === 'staff'), map }; } catch (e) { STAFF = { err: navigator.onLine ? e.message : 'Internet is needed for this page', mem: [], map: {} }; }
  if (PAGE === 'logins') render();
}
async function setLogin(id, v) {
  const map = await staffMap(); if (v) map[id] = v; else delete map[id];
  const { error } = await sb.from(TBL).upsert({ business_id: HUB.bid, kind: 'setting', id: 'staff', data: { map }, deleted: false }, { onConflict: 'business_id,kind,id' }); if (error) throw error;
}
async function hubDo(body) { try { await hubFn(body); toast('Saved'); } catch (e) { alert(e.message); } loadStaff(); }
document.addEventListener('change', async e => { const s = e.target.closest('[data-login]'); if (!s) return; try { await setLogin(s.dataset.login, s.value); toast('Saved'); } catch (x) { alert(x.message); } loadStaff(); });
function loginForm() {
  openForm(T('New login'), [{ k: 'who', l: 'Whose login?', type: 'select', opts: [...workerOpts().map(([v, l]) => [v, '👨‍🔧 ' + l]), ['*', T('Counter (takes and gives mobiles)')]] }, { k: 'user', l: 'Username (small English letters)', req: true, ph: 'kashif' }, { k: 'pw', l: 'Password (6 or more)', req: true }], {}, v => {
    const b = $('frm').querySelector('[type=submit]'); b.disabled = true;
    hubFn({ action: 'create_user', role: 'staff', full_name: v.who === '*' ? 'Counter' : W(v.who).name, username: v.user, password: v.pw }).then(d => setLogin(d.user_id, v.who)).then(() => { closeSheet(); toast('Saved'); loadStaff(); }).catch(x => { b.disabled = false; alert(x.message); }); return false;
  }); $('f_user').setAttribute('autocapitalize', 'none');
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
if (!window.MR_TEST) hubBoot();
