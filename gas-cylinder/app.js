/* Gas Cylinder (Qureshi Software Hub module, hub code gc, table gas_cylinder_records). 23 Dec 2026.
   LPG ki dukan ke liye: bare cylinder se gas bharna (kg / Rs), cylinder ka bill (bhara diya, khali aaya), delivery order,
   permanent customer (apna rate, mahine ka hisaab), khali cylinder aur security deposit, supplier se khareed, munafa,
   aur ON/OFF: gaariyan, drivers, trip (setting.fleet) aur gas bharna (setting.fill).
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'gc', TBL = 'gas_cylinder_records', LS = 'qsh_gas_cylinder_';
const KINDS = ['customer', 'product', 'cost', 'sale', 'payment', 'deposit', 'empty', 'opening', 'adjust', 'load', 'purchase', 'supplier', 'spay', 'expense', 'vehicle', 'driver', 'trip', 'dpay'];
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
  'New order': 'Naya order', 'New orders': 'Naye order', 'New order received': 'Naya order aaya hai', 'No new order. Send the order link to a permanent customer from the customer page.': 'Koi naya order nahi. Pakke customer ko us ki screen se order link bhejein.', 'Order link': 'Order link', 'Deliver later': 'Baad mein pohanchana hai', 'Reject': 'Mana karein', 'Reject this order?': 'Ye order mana kar dein?', 'Send on WhatsApp': 'WhatsApp par bhejein', 'Copy link': 'Link copy karein', 'Copied': 'Copy ho gaya', 'New link': 'Naya link', 'The old link will stop working. Make a new link?': 'Purana link band ho jayega. Naya link banayein?',
  'The customer opens this link without any login, writes how many cylinders are needed and sends the order. It shows no balance or account.': 'Customer ye link baghair login ke kholta hai, kitne cylinder chahiye likhta hai aur order bhej deta hai. Is par baqaya ya khata nazar nahi aata.', 'Now you can send your gas order from this link': 'Ab aap apna gas ka order is link se bhej sakte hain', 'Write how many cylinders you need and send the order.': 'Kitne cylinder chahiye likhein aur order bhej dein.',
  'Buy new cylinders': 'Naye cylinder khareedna', 'New cylinders came': 'Naye cylinder kaise aaye', 'With gas': 'Gas ke saath', 'Without gas (empty)': 'Baghair gas (khali)', 'Buying rate of gas': 'Gas ka khareed rate', 'Profit this month': 'Is mahine ka munafa', 'Loss this month': 'Is mahine ka nuqsan', 'Gas left for filling': 'Bharne wali baqi gas', 'With them since': 'Kab se un ke paas',
  'Expenses today': 'Aaj ka kharcha', 'Profit today': 'Aaj ka munafa', 'Loss today': 'Aaj ka nuqsan', 'Company': 'Company', 'full cylinders to get from company': 'bhare cylinder company se lene hain', 'empty cylinders to give to company': 'khali cylinder company ko dene hain', 'To get from company': 'Company se lene hain', 'To give to company': 'Company ko dene hain', 'At company': 'Company ke paas', 'Cylinders pending with company': 'Company ke saath baqi cylinder', 'After this entry': 'Is entry ke baad', 'Standard sizes': 'Standard size', 'Other size': 'Koi aur size', 'This name is already added.': 'Ye naam pehle se add hai.', 'This bill was fully paid. Change the received amount too?': 'Is bill ke poore paise mil chuke the. Mili hui raqam bhi badal dein?', 'New': 'Naya', 'What do you want to do?': 'Kya karna hai?', 'Payments received': 'Mili hui raqam', 'All cylinders': 'Saare cylinder', 'Daily work': 'Roz ka kaam', 'Accounts': 'Hisaab', 'Buy gas (company)': 'Gas khareedi (company)', 'Stock details': 'Stock ki tafseel',
  'Recovery': 'Recovery', 'Promise': 'Wada', 'Late or due today': 'Aaj ya guzra wada', 'Promise date': 'Wade ki tareekh', 'Promised': 'Wada', 'Promised to pay today': 'Aaj paise dene ka wada', 'Promise is late': 'Wada guzar gaya', 'cylinders not paid': 'cylinder ke paise baqi', 'days old': 'din purana', 'Unpaid cylinders': 'Baqi paise wale cylinder', 'Oldest bill date': 'Sab se purane bill ki tareekh', 'Please pay soon': 'Meherbani kar ke jald ada karein', 'You promised to pay on': 'Aap ne is tareekh ka wada kiya tha', 'Remove': 'Hata dein', 'Call': 'Call', 'Reminder': 'Yaad-dehani', 'Receive': 'Wusooli', 'Customer will pay on': 'Customer kis din dega', 'Old payment received now': 'Purane paise jo abhi mile', 'Oldest bill': 'Sab se purana bill', 'Full old balance': 'Poora purana baqaya', 'Old payment received': 'Purane paise mile', 'This is more than the old balance. Save anyway?': 'Ye purane baqaye se zyada hai. Phir bhi save karein?', 'Daily Wages': 'Roz ki Dihari', 'Pay all': 'Sab ko dein', 'Pay': 'Dein', 'Worker': 'Mazdoor / driver', 'Workers': 'Kaam karne wale', 'Add worker': 'Banda add karein', 'Work': 'Kaam', 'Wage of one day': 'Ek din ki dihari', 'Daily wage': 'Dihari', 'Labour': 'Mazdoor', 'Driver daily wage': 'Driver ki dihari', 'Labour daily wage': 'Mazdoor ki dihari', 'Other daily wage': 'Doosri dihari', 'Wages of today are not written yet': 'Aaj ki dihari abhi nahi likhi', 'Wages this month': 'Is mahine ki dihari', 'First add your driver and labour with their daily wage.': 'Pehle apna driver aur mazdoor un ki dihari ke saath add karein.', 'Paid today': 'Aaj diye', 'Paid on this day': 'Is din diye', 'Security deposit for cylinders': 'Cylinder ki security raqam', 'A4, 2 bills on one page': 'A4, ek safhe par 2 bill', 'Thermal 2 inch (58 mm)': 'Thermal 2 inch (58 mm)', 'Thermal 3 inch (80 mm)': 'Thermal 3 inch (80 mm)', 'Customer copy': 'Customer ki copy', 'Shop copy': 'Dukan ki copy', 'Paper size': 'Kaghaz ka size', 'Bluetooth printer': 'Bluetooth printer', 'Connecting to printer...': 'Printer se jor rahe hain...', 'Printed': 'Print ho gaya', 'Printer not selected': 'Printer nahi chuna', 'Print failed. Check that the printer is ON.': 'Print nahi hua. Dekhein printer ON hai.', 'This browser cannot print by Bluetooth. Use the Print button.': 'Is browser mein Bluetooth print nahi chalta. Print button istemal karein.',
  'Account is off': 'Account band hai', 'Add customer': 'Customer add karein', 'Add cylinder': 'Cylinder add karein', 'Add driver': 'Driver add karein', 'Add expense': 'Kharcha likhein',
  'Add item': 'Cheez add karein', 'Add salary of': 'Tankhwah likhein:', 'Add supplier': 'Supplier add karein', 'Add vehicle': 'Gaari add karein', 'Address': 'Pata', 'Advance': 'Advance',
  'Advance with driver': 'Driver par advance', 'All': 'Sab', 'Amount': 'Raqam', 'Amount cannot be negative': 'Raqam minus mein nahi ho sakti',
  'Amount is more than the balance. Save anyway?': 'Raqam baqaye se zyada hai. Phir bhi save karein?',
  'App settings did not load. Turn on internet and open again.': 'App ki settings nahi aayin. Internet chala kar dobara kholein.', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Area': 'Ilaqa',
  'Ask the owner to set the gas rate': 'Malik se kahein ke gas ka rate likhein', 'Assalam o Alaikum': 'Assalam o Alaikum', 'Average buying rate': 'Ausat khareed rate', 'Back': 'Wapas', 'Balance': 'Baqaya',
  'Balance at start of month': 'Mahine ke shuru ka baqaya', 'Balance to pay': 'Dena baqi', 'Bank transfer': 'Bank transfer', 'Bill': 'Bill', 'BILL': 'BILL', 'Bill on this trip': 'Is chakkar ka bill',
  'Bill paper size': 'Bill ke kaghaz ka size', 'Billed': 'Bill bana', 'Bills': 'Bill', 'Bills of this month': 'Is mahine ke bill', 'Bought this month': 'Is mahine khareeda', 'Business name': 'Dukan ka naam',
  'Buy gas': 'Gas khareedi', 'Buying cost': 'Khareed ka kharcha', 'Buying cost of this gas': 'Is gas ki khareed', 'Buying price of an empty cylinder': 'Khali cylinder ki khareed qeemat',
  'Buying rate': 'Khareed rate', 'Buying rate is missing, so profit is not correct': 'Khareed rate nahi likha, is liye munafa sahi nahi', 'By kg': 'Kg se', 'By rupees': 'Rupay se', 'Came back': 'Wapas aa gayi',
  'Came from supplier': 'Supplier se aaye', 'Cancel bill': 'Bill cancel karein', 'Cancelled': 'Cancel', 'Cash': 'Naqad', 'Cash customer': 'Naqad customer',
  'Cash received on this trip': 'Is chakkar mein mili naqdi', 'Change Rates': 'Rate badlein', 'Change payments from the bill page.': 'Payment bill wali screen se badlein.',
  'Check your internet': 'Internet dekhein', 'Cheque': 'Cheque', 'Choose the supplier': 'Supplier chunein', 'Clear': 'Hisaab saaf',
  'Contact Qureshi Software Hub to get this module.': 'Ye module lene ke liye Qureshi Software Hub se rabta karein.', 'Correct count': 'Ginti theek karein', 'Correct gas weight': 'Gas ka wazan theek karein',
  'Count corrected': 'Ginti theek ki', 'Credit': 'Udhaar', 'Credit given': 'Udhaar diya', 'Customer': 'Customer', 'Customer (not needed for cash)': 'Customer (naqad par zaroori nahi)',
  'Customer account': 'Customer ka khata', 'Customer is also buying the cylinder': 'Customer cylinder bhi khareed raha hai', 'Customer name': 'Customer ka naam', 'Customers': 'Customers', 'Cylinder': 'Cylinder',
  'Cylinder also sold': 'Cylinder bhi becha', 'Cylinder count': 'Cylinder ki ginti', 'Cylinder repair': 'Cylinder ki marammat', 'Cylinder sold': 'Cylinder becha', 'Cylinders delivered': 'Cylinder pohanchaye',
  'Cylinders do not match. A bill may be missing.': 'Cylinder ki ginti nahi mil rahi. Shayad koi bill reh gaya hai.', 'Cylinders sold are more than cylinders given': 'Beche hue cylinder diye hue se zyada hain',
  'Cylinders sold today': 'Aaj cylinder biky', 'Cylinders with customer': 'Customer ke paas cylinder', 'DEMO: sample data, saved only on this phone': 'DEMO: ye sirf namoona hai, data sirf is phone mein',
  'DELIVERY ORDER': 'DELIVERY ORDER', 'Dashboard': 'Dashboard', 'Date': 'Tareekh', 'Delete': 'Mitayein', 'Deleted': 'Mit gaya', 'Deliver on': 'Kis din dena hai', 'Delivered': 'De diya',
  'Delivery charges': 'Pohanchane ka kiraya', 'Delivery order': 'Delivery order', 'Deposit returned': 'Security wapas ki', 'Deposit taken': 'Security li', 'Details': 'Tafseel',
  'Diesel / petrol': 'Diesel / petrol', 'Difference': 'Farq', 'Discount': 'Riayat', 'Discount is more than the total': 'Riayat kul raqam se zyada hai', 'Distance': 'Fasla', 'Driver': 'Driver',
  'Driver food': 'Driver ka khana', 'Driver salary': 'Driver ki tankhwah', 'Drivers': 'Drivers', 'Driving licence ending': 'Driving licence khatam hone wala', 'Driving licence ends': 'Driving licence kab tak',
  'Driving licence number': 'Driving licence number', 'EasyPaisa': 'EasyPaisa', 'Edit': 'Badlein', 'Edit bill': 'Bill badlein', 'Electricity': 'Bijli', 'Empty': 'Khali', 'Empty at start': 'Shuru mein khali',
  'Empty brought back': 'Khali wapas laye', 'Empty collected on bills': 'Khali jo customer se mile', 'Empty cylinders': 'Khali cylinder', 'Empty cylinders due': 'Khali cylinder lene hain',
  'Empty due': 'Khali lena', 'Empty given': 'Khali diye', 'Empty in the shop now': 'Abhi dukan mein khali', 'Empty received': 'Khali aaye', 'Expense type': 'Kharche ki qism', 'Expenses': 'Kharche',
  'Expenses this month': 'Is mahine ka kharcha', 'Fill Gas': 'Gas bharein', 'Fill required fields': 'Zaroori khaane bharein', 'Filled today': 'Aaj bhari', 'First add a customer': 'Pehle customer add karein',
  'First add a cylinder in Stock': 'Pehle Stock mein cylinder add karein', 'First add a vehicle and a driver': 'Pehle gaari aur driver add karein',
  'First add your cylinder sizes and rates': 'Pehle apne cylinder ke size aur rate likhein', 'Food & tea': 'Khana aur chai', 'Freight': 'Kiraya', 'From the shop': 'Dukan se',
  'Fuel cost per km': 'Fi km diesel / petrol', 'Full': 'Bhare', 'Full account balance': 'Poore khate ka baqaya', 'Full amount': 'Poori raqam', 'Full at start': 'Shuru mein bhare', 'Full back': 'Bhare wapas',
  'Full brought back': 'Bhare wapas laye', 'Full cylinders': 'Bhare cylinder', 'Full given': 'Bhare diye', 'Full in the shop now': 'Abhi dukan mein bhare', 'Full loaded': 'Bhare laade',
  'Full month': 'Poora mahina', 'Full received': 'Bhare aaye', 'Gas filled': 'Gas bhari', 'Gas filled today': 'Aaj gas bhari', 'Gas filling by kg': 'Kg se gas bharna', 'Gas for filling': 'Bharne wali gas',
  'Gas for filling is less than this. Did you open a new cylinder? Save anyway?': 'Bharne wali gas is se kam hai. Kya naya cylinder khola hai? Phir bhi save karein?',
  'Gas in the filling cylinder now (kg)': 'Bharne wale cylinder mein abhi gas (kg)', 'Gas left now (kg)': 'Abhi kitni gas baqi hai (kg)', 'Gas or stock found extra': 'Gas ya stock zyada nikla',
  'Gas or stock found short': 'Gas ya stock kam nikla', 'Gas weight': 'Gas ka wazan', 'Gas weight (kg)': 'Gas ka wazan (kg)', 'History': 'Record', 'Home': 'Ghar', 'Hotel / restaurant': 'Hotel / restaurant',
  'In the shop': 'Dukan par', 'In the shop now': 'Abhi dukan mein', 'In use': 'Chal rahi hai', 'Internet is needed the first time.': 'Pehli dafa internet zaroori hai.', 'Item': 'Cheez', 'Items': 'Cheezein',
  'Its payments and deposit will also be removed. Stock will go back.': 'Is ki payment aur security bhi hat jayegi. Stock wapas aa jayega.', 'JazzCash': 'JazzCash', 'Language': 'Zaban',
  'Leave without saving?': 'Save kiye baghair wapas jayein?', 'Left': 'Baqi', 'Left work': 'Kaam chhor diya', 'Loaded': 'Laade', 'Loader rickshaw': 'Loader rickshaw', 'Loading...': 'Khul raha hai...',
  'Logout': 'Logout', 'Loss': 'Nuqsan', 'MONTHLY ACCOUNT': 'MAHINE KA HISAAB', 'Make a bill now': 'Abhi bill banayein', 'May need gas now': 'Shayad gas chahiye ho',
  'Meter reading at end (km)': 'Wapsi par meter (km)', 'Meter reading at end is less than at start': 'Wapsi ka meter shuru se kam hai', 'Meter reading at start (km)': 'Shuru mein meter (km)',
  'Daily wages of driver and labour': 'Driver aur mazdoor ki roz ki dihari', 'Method': 'Tareeqa', 'Module is off': 'Module band hai', 'Module not available': 'Ye module nahi mila', 'Money': 'Raqam', 
  'Money in and out': 'Paisa aaya aur gaya', 'Money with driver': 'Driver ke paas paisa', 'Monthly account': 'Mahine ka hisaab', 'Monthly salary': 'Mahine ki tankhwah', 'Motorcycle': 'Motorcycle',
  'Name': 'Naam', 'Net loss': 'Asal nuqsan', 'Net profit': 'Asal munafa', 'New Bill': 'Naya Bill', 'New cylinders are more than full cylinders received': 'Naye cylinder bhare aane walon se zyada hain',
  'New cylinders bought': 'Naye cylinder khareede', 'New cylinders bought too': 'Naye cylinder bhi khareede', 'No': 'Nahi', 'Not fixed': 'Koi pakki nahi', 'Not for a vehicle': 'Kisi gaari ka nahi',
  'Not in use': 'Band khari', 'Not paid yet (credit)': 'Abhi paise nahi diye (udhaar)', 'Note': 'Note', 'Note on bill': 'Bill ke neeche note', 'Nothing (credit)': 'Kuch nahi (udhaar)',
  'Nothing here': 'Abhi kuch nahi', 'OFF': 'OFF', 'ON': 'ON', 'Oil change': 'Oil badalna', 'Old balance': 'Purana baqaya', 'Old balance to pay': 'Purana dena baqi', 'One day': 'Ek din',
  'Open a big cylinder': 'Bara cylinder kholein', 'Open for filling': 'Bharne ke liye kholein', 'Opened for filling': 'Bharne ke liye khola', 'Other': 'Doosra',
  'Our cylinders already with customer': 'Customer ke paas pehle se hamare cylinder', 'Our cylinders with supplier': 'Supplier ke paas hamare cylinder',
  'Our empty cylinders with you': 'Aap ke paas hamare khali cylinder', 'Out now': 'Bahar hai', 'Own vehicles and drivers': 'Apni gaariyan aur drivers', 'Paid': 'Diye', 'Paid now': 'Abhi kitne diye',
  'Paid to drivers': 'Drivers ko diye', 'Paid to suppliers': 'Suppliers ko diye', 'Pay driver': 'Driver ko dein', 'Pay supplier': 'Supplier ko dein',
  'Payment made with it will also be deleted.': 'Is ke saath di hui payment bhi mit jayegi.', 'Payment type': 'Payment ki qism', 'Payments': 'Payments', 'Permanent customer': 'Pakka customer', 'Phone': 'Phone',
  'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', 'Pickup': 'Pickup', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein',
  'Please contact Qureshi Software Hub.': 'Qureshi Software Hub se rabta karein.', 'Price of 1 cylinder': '1 cylinder ki qeemat', 'Print': 'Print', 'Profit': 'Munafa', 'Profit Report': 'Munafa Report',
  'Profit of this trip': 'Is chakkar ka munafa', 'Profit on this bill': 'Is bill ka munafa', 'Purchase': 'Khareed', 'Purchases': 'Khareedari', 'Quantity': 'Tadaad', 'Rate': 'Rate',
  'Rate is missing': 'Rate nahi likha', 'Rate of 1 kg': '1 kg ka rate', 'Reason': 'Wajah', 'Receive payment': 'Payment li', 'Received': 'Mile',
  'Received amount is more than the bill. Save anyway?': 'Mili hui raqam bill se zyada hai. Phir bhi save karein?', 'Received now': 'Abhi kitne mile', 'Received on this bill': 'Is bill par mile',
  'Received online': 'Online mile', 'Received today': 'Aaj ki wasooli', 'Returned to customer': 'Customer ko wapas diye', 'Running low': 'Kam reh gaya', 'Salary': 'Tankhwah',
  'Salary and payments': 'Tankhwah aur payments', 'Sale': 'Bikri', 'Sale rate': 'Bechne ka rate', 'Save': 'Save karein', 'Save bill': 'Bill save karein', 'Save delivery order': 'Delivery order save karein',
  'Saved': 'Save ho gaya', 'Search': 'Talash karein', 'Security deposit': 'Security raqam', 'Security deposit taken': 'Security raqam li', 'Security deposit taken for cylinder': 'Cylinder ki security raqam li',
  'Select': 'Chunein', 'Send reminder on WhatsApp': 'WhatsApp par yaad dilayein', 'Send vehicle on delivery': 'Gaari delivery par bhejein', 'Set all by weight': 'Wazan se sab ka rate',
  'Set gas rate': 'Gas ka rate likhein', 'Set the rate of 1 kg gas and how much gas is in the filling cylinder now.': '1 kg gas ka rate likhein aur ye ke bharne wale cylinder mein abhi kitni gas hai.',
  'Settings': 'Settings', 'Shop': 'Dukan', 'Shop rate': 'Dukan ka rate', 'Shop rent': 'Dukan ka kiraya', 'Should be left': 'Bachne chahiye', 'Sold': 'Biky', 'Special rate': 'Khaas rate',
  'Special rates of permanent customers go up or down by the same amount.': 'Pakke customers ke khaas rate bhi utne hi barh ya kam ho jate hain.', 'Staff salary': 'Staff ki tankhwah', 'Stock': 'Stock',
  'Stock at start': 'Shuru ka stock', 'Stock in hand': 'Abhi maujood', 'Stove, pipe, regulator': 'Chulha, pipe, regulator', 'Supplier': 'Supplier', 'Supplier account': 'Supplier ka khata',
  'Supplier bill number': 'Supplier ka bill number', 'Supplier cylinders with us': 'Hamare paas supplier ke cylinder', 'Suppliers': 'Suppliers', 'Thank you': 'Shukriya',
  'This customer has fewer cylinders in the record. Save anyway?': 'Record mein is customer ke paas is se kam cylinder hain. Phir bhi save karein?',
  'This fills the rate of every cylinder from its weight. You can change any rate before saving.': 'Is se har cylinder ka rate us ke wazan se khud aa jata hai. Save se pehle koi bhi rate badal sakte hain.',
  'This has records, so it cannot be deleted.': 'Is ka record maujood hai, is liye nahi mit sakta.', 'This is more than the deposit': 'Ye jama security se zyada hai',
  'This is more than the empty cylinders in the shop. Save anyway?': 'Dukan mein itne khali cylinder nahi hain. Phir bhi save karein?',
  'This is more than the stock. Save anyway?': 'Ye stock se zyada hai. Phir bhi save karein?', 'This number is already saved for': 'Ye number pehle se is naam par hai', 'To deliver': 'Pohanchane hain',
  'To pay': 'Dena hai', 'To pay suppliers': 'Suppliers ko dena', 'To receive': 'Lene hain', 'Today': 'Aaj', 'Today rate of 1 kg gas': 'Aaj 1 kg gas ka rate', 'Total': 'Kul', 'Total gas (kg)': 'Kul gas (kg)',
  'Trip': 'Chakkar', 'Trip expenses': 'Chakkar ke kharche', 'Trips': 'Chakkar', 'Truck': 'Truck', 'Try again': 'Dobara koshish karein',
  'Turn ON only if you deliver on your own vehicles. Records stay safe when it is OFF.': 'Sirf tab ON karein jab aap apni gaari par delivery dete hon. OFF karne se record mehfooz rehta hai.', 'Type': 'Qism',
  'Tyre': 'Tyre', 'Use that customer?': 'Wohi customer rakhein?', 'Usually takes gas every': 'Aam taur par gas lete hain har', 'Vehicle': 'Gaari', 'Vehicle came back': 'Gaari wapas aa gayi',
  'Vehicle name and number': 'Gaari ka naam aur number', 'Vehicle repair': 'Gaari ki marammat', 'Vehicles': 'Gaariyan', 'Vehicles & Drivers': 'Gaariyan aur Drivers', 'Vehicles out now': 'Abhi bahar gaariyan',
  'View bill': 'Bill dekhein', 'Warn when less than': 'Is se kam ho to batao', 'Weight (kg)': 'Wazan (kg)', 'What was sold': 'Kya bika', 'WhatsApp number': 'WhatsApp number',
  'WhatsApp number is missing': 'WhatsApp number nahi likha', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham', 'With customers': 'Customers ke paas',
  'With supplier': 'Supplier ke paas', 'Working now': 'Abhi kaam par hai', 'Write how many': 'Tadaad likhein', 'Write how many cylinders were loaded': 'Likhein kitne cylinder laade',
  'Write rupees or kg': 'Rupay ya kg likhein', 'Write the customer name': 'Customer ka naam likhein', 'Write the customer name for credit': 'Udhaar ke liye customer ka naam likhein',
  'Write the customer name, a cylinder is still with them': 'Customer ka naam likhein, cylinder abhi un ke paas hai', 'Written by': 'Kis ne likha', 'Yes': 'Haan',
  'Your account is off. Please contact Qureshi Software Hub.': 'Aap ka account band hai. Qureshi Software Hub se rabta karein.', 'Your balance is': 'Aap ka baqaya hai', 'days': 'din',
  'days since last time': 'din pehle li thi', 'kg': 'kg', 'pcs': 'adad', '⭐ Permanent': '⭐ Pakke', '📦 Deliver later (order)': '📦 Baad mein pohanchana hai (order)',
  '☁️ All entries are safe online': '☁️ Sab entries online mehfooz hain', '☁️ Waiting to send online': '☁️ Online bhejni baqi'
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
const CY = '<img class="cyl" src="cylinder.svg" alt="">'; // drum wale emoji ki jagah asli LPG cylinder ki tasveer
const METHODS = ['Cash', 'Bank transfer', 'EasyPaisa', 'JazzCash', 'Cheque'];
const EXP = ['Diesel / petrol', 'Vehicle repair', 'Oil change', 'Tyre', 'Driver food', 'Shop rent', 'Electricity', 'Staff salary', 'Cylinder repair', 'Food & tea', 'Driver daily wage', 'Labour daily wage', 'Other daily wage', 'Other'];
const VEH_EXP = ['Diesel / petrol', 'Vehicle repair', 'Oil change', 'Tyre', 'Driver food', 'Other'];
const VTYPES = ['Loader rickshaw', 'Pickup', 'Truck', 'Motorcycle', 'Other'];
const CTYPES = { home: 'Home', hotel: 'Hotel / restaurant', shop: 'Shop', other: 'Other' };
const tOpts = a => a.map(x => [x, T(x)]), mOpts = o => Object.entries(o).map(([k, l]) => [k, T(l)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function defSetting() { return { name: '', phone: '', address: '', billNote: '', paper: 'A4', fill: 'yes', deposit: 'yes', wages: 'yes', items: 'no' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Roz ki bohat entries hoti hain, is liye localStorage (5 MB) ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_gas_cylinder', 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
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
const canFill = () => !HIDE.hide_fill; // Super Admin
const depOn = () => !HIDE.hide_deposit && db.setting.deposit !== 'no', wageOn = () => !HIDE.hide_wages && db.setting.wages !== 'no'; // security raqam, roz ki dihari
const fleetOn = () => !!HIDE.on_fleet, fillOn = () => canFill() && db.setting.fill !== 'no'; // gaariyan: sirf Super Admin (on_fleet); baaqi malik ki Settings
const itemOn = () => db.setting.items === 'yes'; // chulha, pipe, regulator: shuru mein OFF (Irum 25 Dec)
const C = id => db.customer[id] || {}, P = id => db.product[id] || {}, S = id => db.sale[id] || {}, V = id => db.vehicle[id] || {}, D = id => db.driver[id] || {}, SP = id => db.supplier[id] || {}, K = id => db.cost[id] || {};

/* ---------- Hisaab ----------
   Bhare = shuru + aaye - bill mein diye - gas bharne ke liye khole. Khali = shuru + customer se aaye + khole - plant ko diye.
   Bill ki line: qty bhare diye, back khali aaye, body = kitne cylinder bhi bech diye. Customer ke paas = diye - khali aaye - beche.
   Bharne wali gas ek product hai (id 'gas', kg): cylinder khola to us ke kg barhte hain, bhara to ghat'te hain. */
const GAS = 'gas';
const r3 = n => Math.round(num(n) * 1000) / 1000;
const cyls = () => list('product').filter(p => p.type === 'cyl').sort((a, b) => num(b.kg) - num(a.kg) || byName(a, b));
const items = () => itemOn() ? list('product').filter(p => p.type === 'item').sort(byName) : [];
const reqs = () => list('sale').filter(o => o.status === 'req').sort((a, b) => num(a.at) - num(b.at)); // order link se aaye, abhi bill nahi bana
const gasP = () => P(GAS);
const unitOf = p => T(p.type === 'gas' ? 'kg' : 'pcs');
const amtOf = i => Math.round(num(i.qty) * num(i.rate)) + Math.round(num(i.body) * num(i.bodyRate));
const subOf = o => sum(o.items || [], amtOf);
const totalOf = o => subOf(o) + num(o.extra) - num(o.disc);
const done = o => o.status === 'done';
const byNo = (a, b) => num(b.no) - num(a.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at), byName = (a, b) => String(a.name).localeCompare(b.name);
let IX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, full: {}, emp: {}, held: {}, csale: {}, cpay: {}, spaid: {}, dep: {}, sup: {}, supE: {}, supPaid: {}, dr: {}, days: {} }, add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + num(v); };
  const hold = (c, p, n) => { if (c && num(n)) { const h = x.held[c] = x.held[c] || {}; h[p] = (h[p] || 0) + num(n); } };
  list('product').forEach(p => { add(x.full, p.id, p.openFull); add(x.emp, p.id, p.openEmpty); });
  list('customer').forEach(c => Object.entries(c.openEmp || {}).forEach(([p, n]) => hold(c.id, p, n)));
  list('sale').forEach(o => {
    if (!done(o)) return; add(x.csale, o.custId, o.total); if (o.custId) (x.days[o.custId] = x.days[o.custId] || new Set()).add(o.date);
    (o.items || []).forEach(i => { add(x.full, i.prodId, -i.qty); if (P(i.prodId).type === 'cyl') { add(x.emp, i.prodId, i.back); hold(o.custId, i.prodId, num(i.qty) - num(i.back) - num(i.body)); } });
  });
  list('empty').forEach(e => { add(x.emp, e.prodId, e.qty); hold(e.custId, e.prodId, -e.qty); });
  list('opening').forEach(o => { add(x.full, o.prodId, -o.qty); add(x.emp, o.prodId, o.qty); add(x.full, GAS, o.kg); });
  list('adjust').forEach(a => { add(x.full, a.prodId, a.full); add(x.emp, a.prodId, a.empty); });
  list('load').forEach(l => (l.lines || []).forEach(i => { add(x.full, i.prodId, i.qty); add(x.emp, i.prodId, -num(i.out)); }));
  list('payment').forEach(p => { add(x.cpay, p.custId, p.amount); add(x.spaid, p.saleId, p.amount); });
  list('deposit').forEach(d => add(x.dep, d.custId, d.amount));
  list('purchase').forEach(p => { add(x.sup, p.suppId, p.total); (p.lines || []).forEach(i => { if (P(i.prodId).type === 'cyl') { const h = x.supE[p.suppId] = x.supE[p.suppId] || {}; h[i.prodId] = (h[i.prodId] || 0) + num(i.out) + num(i.body) - num(i.qty); } }); });
  list('spay').forEach(p => add(x.supPaid, p.suppId, p.amount));
  list('dpay').forEach(p => add(x.dr, p.driverId, p.type === 'salary' ? p.amount : -p.amount));
  return IX = x;
}
const fullOf = id => r3(ix().full[id]), empOf = id => r3(ix().emp[id]);
const custBal = id => num(C(id).open) + (ix().csale[id] || 0) - (ix().cpay[id] || 0);
const heldOf = id => Object.entries(ix().held[id] || {}).filter(([, n]) => r3(n) !== 0);
const heldN = id => sum(heldOf(id), h => h[1]);
const heldTxt = id => heldOf(id).map(([p, n]) => fmt(n) + ' × ' + (P(p).name || '-')).join(', ');
const heldAll = p => sum(Object.values(ix().held), h => h[p]);
const paidOf = o => ix().spaid[o.id] || 0;
const suppBal = id => num(SP(id).open) + (ix().sup[id] || 0) - (ix().supPaid[id] || 0);
const suppCyl = p => sum(Object.values(ix().supE), h => h[p]);
const pendTxt = n => fmt(Math.abs(n)) + ' ' + T(n > 0 ? 'full cylinders to get from company' : 'empty cylinders to give to company'); // n = supE: + un ke zimme, - hamare zimme
const pendRows = id => Object.entries(ix().supE[id] || {}).filter(([, n]) => r3(n) !== 0);
/* Cylinder kab se: naye bill se peeche jate hue jahan un ke paas wali ginti poori ho */
let HX = null;
function heldSince(id) {
  if (!HX || HX.v !== VER) { HX = { v: VER, by: {} }; list('sale').forEach(o => { if (done(o) && o.custId) (HX.by[o.custId] = HX.by[o.custId] || []).push(o); }); Object.values(HX.by).forEach(a => a.sort(byDate)); }
  let from = '';
  heldOf(id).forEach(([p, n]) => { for (const o of HX.by[id] || []) { n -= sum(o.items, i => i.prodId === p ? num(i.qty) - num(i.body) : 0); if (n <= 0) { if (!from || o.date < from) from = o.date; break; } } });
  return from;
}
const suppGo = () => { const a = list('supplier'); return a.length === 1 ? 'supplier:' + a[0].id : 'suppliers'; };
const drvBal = id => num(K('d_' + id).open) + (ix().dr[id] || 0); // + dena hai, - us par advance
/* Baqaya kis kis bill ka hai: pehle bill ki apni payment, phir khule paise sab se purane bill par */
let DX = null;
function dx() {
  if (DX && DX.v === VER) return DX;
  const x = { v: VER, sale: {}, cust: {} }, by = {}; list('sale').forEach(o => { if (done(o) && o.custId) (by[o.custId] = by[o.custId] || []).push(o); });
  Object.entries(by).forEach(([id, os]) => {
    let rem = custBal(id); const un = [];
    os.sort(byDate).forEach(o => { const a = Math.min(rem, num(o.total) - paidOf(o)); if (a > 0) { x.sale[o.id] = a; un.unshift({ o, a }); rem -= a; } });
    x.cust[id] = un;
  });
  return DX = x;
}
const dueOf = o => !done(o) ? 0 : o.custId ? dx().sale[o.id] || 0 : Math.max(0, num(o.total) - paidOf(o));
const daysAgo = d => Math.max(0, Math.round((new Date(dayKey()) - new Date(d)) / 864e5));
function owes(id) { // kitne cylinder ke paise baqi, kab se, wada
  const un = dx().cust[id] || [], date = un.length ? un[0].o.date : '', pr = C(id).promise;
  return { un, date, n: sum(un, u => sum(u.o.items, i => P(i.prodId).type === 'cyl' ? i.qty : 0)), days: date ? daysAgo(date) : 0, promise: pr && pr.date && custBal(id) > 0 && (!date || pr.on >= date) ? pr.date : '' };
}
const owesTxt = w => [w.n ? fmt(w.n) + ' ' + T('cylinders not paid') : '', w.date ? w.days + ' ' + T('days old') : ''].filter(Boolean).join(' · ');
const rateFor = (p, c) => { const s = c && C(c).rates && C(c).rates[p]; return num(s) || num(P(p).rate) || ''; };
function nextNo(kind) { let m = kind === 'trip' ? 0 : 1000; list(kind).forEach(o => { if (num(o.no) > m) m = num(o.no); }); return m + 1; }
/* Khareed rate (sirf malik): har product ka chalta ausat, tareekh ke hisaab se. Purani entry badle to munafa khud theek. */
let CX = null;
function cx() {
  if (CX && CX.v === VER) return CX;
  const x = { v: VER, avg: {}, sale: {}, body: {}, loss: [], miss: {} }, st = {}, ev = [];
  const first = {}; list('purchase').sort((a, b) => byDate(b, a)).forEach(p => { p.lines.forEach(i => { if (!first[i.prodId] && num(i.qty) && num(i.rate)) first[i.prodId] = num(i.rate); if (num(i.bodyRate)) x.body[i.prodId] = num(i.bodyRate); }); });
  const s = id => st[id] = st[id] || { q: num(P(id).openFull), a: num(K(id).openRate) || first[id] || (id === GAS ? perKg(first) : 0) };
  const inn = (id, q, amt) => { const z = s(id), q0 = Math.max(0, z.q); if (q > 0) z.a = (q0 * z.a + amt) / (q0 + q); z.q += q; };
  list('purchase').forEach(p => ev.push([p.date, 1, p.at, () => { const sub = sum(p.lines, i => num(i.qty) * num(i.rate)), k = sub ? 1 + num(p.extra) / sub : 1; p.lines.forEach(i => { if (num(i.qty)) inn(i.prodId, num(i.qty), num(i.qty) * num(i.rate) * k); }); }]));
  list('opening').forEach(o => ev.push([o.date, 2, o.at, () => { const z = s(o.prodId), v = num(o.qty) * z.a; z.q -= num(o.qty); inn(GAS, num(o.kg), v); }]));
  list('sale').forEach(o => { if (done(o)) ev.push([o.date, 3, o.at, () => { let c = 0; o.items.forEach(i => { const z = s(i.prodId); z.q -= num(i.qty); if (!z.a && num(i.qty)) x.miss[i.prodId] = 1; c += num(i.qty) * z.a + num(i.body) * (num(K(i.prodId).body) || x.body[i.prodId] || 0); }); x.sale[o.id] = c; }]); });
  list('adjust').forEach(a => ev.push([a.date, 4, a.at, () => { const z = s(a.prodId); z.q += num(a.full); if (num(a.full)) x.loss.push({ date: a.date, amount: -num(a.full) * z.a }); }]));
  ev.sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1] || num(a[2]) - num(b[2])).forEach(e => e[3]());
  list('product').forEach(p => x.avg[p.id] = s(p.id).a);
  return CX = x;
}
function perKg(first) { const c = cyls().find(p => num(p.kg) && (num(K(p.id).openRate) || first[p.id])); return c ? (num(K(c.id).openRate) || first[c.id]) / num(c.kg) : 0; }
/* Gas khatam hone ka andaza: pichli 6 dafa ka ausat waqfa */
function refillDue() {
  const t = dayKey(), out = [], pend = new Set(list('sale').filter(o => o.status === 'order' || o.status === 'req').map(o => o.custId)), gap = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  Object.entries(ix().days).forEach(([id, set]) => {
    if (set.size < 3 || pend.has(id) || !db.customer[id]) return; const d = [...set].sort().slice(-6), g = Math.max(1, Math.round(gap(d[0], d[d.length - 1]) / (d.length - 1))), last = d[d.length - 1], ago = gap(last, t);
    if (ago >= g && ago <= g * 3) out.push({ id, g, ago, late: ago - g });
  });
  return out.sort((a, b) => b.late - a.late);
}
/* ---------- Cloud sync ---------- */
const Cloud = (() => {
  let ready = false, busy = false, tm = null, fresh = 0;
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
        const o = Object.assign({}, r.data, { id: r.id }); if (o.status === 'req' && !db[r.kind][r.id]) fresh++;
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
      const ch = await pull(); S.first = true; VER++; Store.write(); if (ch && !inForm() && !document.querySelector('.ovl.show') && !(PAGE === 'fill' && FL.val)) render(); if (fresh) toast('New order received'); fresh = 0;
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
const stat = (n, l, v, goTo) => `<${goTo ? `button data-${goTo[0] === '#' ? 'jump' : 'go'}="${goTo.replace('#', '')}"` : 'div'} class="stat s${n}"><span>${T(l)}</span><b>${v}</b></${goTo ? 'button' : 'div'}>`;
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
let PAGE = 'home', ARG = null, FILTER = 'all', QRY = '', MON = dayKey().slice(0, 7), DAY = dayKey(), RMODE = 'day', DR = null, FL = { by: 'rs', val: '', name: '', custId: '', credit: false };
const TITLES = { home: 'Dashboard', req: 'New orders', fill: 'Fill Gas', sales: 'Bills', sale: 'Bill', stock: 'Stock', product: 'Stock', rates: 'Change Rates', customers: 'Customers', customer: 'Customer', day: 'Today', dues: 'Recovery', wages: 'Daily Wages', purchases: 'Purchases', purchase: 'Purchase', suppliers: 'Suppliers', supplier: 'Supplier', expenses: 'Expenses', reports: 'Profit Report', settings: 'Settings', fleet: 'Vehicles & Drivers', vehicle: 'Vehicle', driver: 'Driver', trip: 'Trip' };
const PARENT = { day: 'home', req: 'home', sale: 'sales', product: 'stock', rates: 'stock', customer: 'customers', dues: 'customers', wages: 'expenses', purchase: 'purchases', supplier: 'suppliers', vehicle: 'fleet', driver: 'fleet', trip: 'fleet', form: 'new', pform: 'purchases' };
const OWNER_PAGES = ['purchases', 'purchase', 'pform', 'suppliers', 'supplier', 'rates', 'expenses', 'wages', 'reports', 'settings', 'vehicle', 'driver'];
const FLEET_PAGES = ['fleet', 'vehicle', 'driver', 'trip'];
const inForm = () => PAGE === 'form' || PAGE === 'pform';
function leaveForm() { if (!inForm() || !DR || !DR._dirty) return true; if (!confirm(T('Leave without saving?'))) return false; DR = null; return true; }
function go(p, arg, more) {
  if (!leaveForm()) return false;
  if ((OWNER_PAGES.includes(p) || (p === 'day' && arg === 'spent')) && !isOwner()) p = 'home';
  if (FLEET_PAGES.includes(p) && !fleetOn()) p = 'home';
  if (p === 'wages' && !wageOn()) p = 'expenses';
  if (p === 'fill' && !fillOn()) p = 'sales';
  if (p === 'new') { if (!cyls().length && !items().length) { toast('First add a cylinder in Stock'); p = 'stock'; } else { DR = newDraft(arg, more); p = 'form'; } arg = null; }
  if (p === 'pform') { if (!cyls().length && !items().length) { toast('First add a cylinder in Stock'); p = 'stock'; } else DR = newPurchase(arg, more && more.nw); arg = null; }
  if (p !== PAGE) { QRY = ''; FILTER = { sales: 'all', dues: 'money', fleet: 'trips' }[p] || 'all'; }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (!KEY) return;
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  document.querySelectorAll('.fleetOnly').forEach(b => b.style.display = fleetOn() ? '' : 'none');
  document.querySelectorAll('.wageOnly').forEach(b => b.style.display = wageOn() && isOwner() ? '' : 'none');
  document.querySelectorAll('.fillOnly').forEach(b => b.style.display = fillOn() ? '' : 'none');
  document.querySelectorAll('.noFill').forEach(b => b.style.display = fillOn() ? 'none' : '');
  $('bizName').textContent = $('dName').textContent = shop();
  const html = PAGES[PAGE](ARG);
  $('pgTitle').textContent = PAGE === 'form' ? T(DR.status === 'order' && DR.id ? 'Delivery order' : !S(DR.id).no ? 'New Bill' : 'Edit bill') : PAGE === 'pform' ? T(DR.nw ? 'Buy new cylinders' : 'Purchase') : PAGE === 'dues' && FILTER === 'cyl' ? T('With customers') : PAGE === 'sale' && S(ARG).no ? T(S(ARG).status === 'order' ? 'Delivery order' : 'Bill') + ' #' + S(ARG).no : PAGE === 'trip' && (db.trip[ARG] || {}).no ? T('Trip') + ' #' + db.trip[ARG].no : PAGE === 'day' ? T({ received: 'Payments received', spent: 'Expenses' }[ARG] || 'What was sold') : T(TITLES[PAGE]);
  $('main').innerHTML = html; applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  if (PAGE === 'form') wireForm(); if (PAGE === 'pform') wirePurchase(); if (PAGE === 'fill') wireFill();
}
const searchBox = () => `<input class="search" id="qry" placeholder="${T('Search')}..." value="${esc(QRY)}">`;
const hit = a => !QRY.trim() || a.join(' ').toLowerCase().includes(QRY.trim().toLowerCase());
const chips = F => `<div class="chips">${F.map(([k, l]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}</button>`).join('')}</div>`;
const monthNav = () => `<div class="mn"><button data-mon="-1" aria-label="‹">‹</button><b>${niceMonth(MON)}</b><button data-mon="1" aria-label="›">›</button></div>`;
const dayNav = () => `<div class="mn"><button data-day="-1" aria-label="‹">‹</button><b>${DAY === dayKey() ? T('Today') + ' · ' : ''}${niceDay(DAY)}</b><button data-day="1" aria-label="›">›</button></div>`;
const tot = (l, v, c = '', big) => `<div class="tot ${big ? 'gt' : ''}"><span>${T(l)}</span><b class="${c}">${v}</b></div>`;
const cname = o => o.custId ? C(o.custId).name || '-' : o.cname || T('Cash customer');
const lineTxt = i => P(i.prodId).type === 'gas' ? T('Gas filled') + ' ' + fmtQ(i.qty) + ' ' + T('kg') : fmtQ(i.qty) + ' × ' + (P(i.prodId).name || i.name || '-');
function saleRow(o) {
  const cr = dueOf(o) > 0, back = sum(o.items, i => P(i.prodId).type === 'cyl' ? num(i.qty) - num(i.back) - num(i.body) : 0);
  return row(`data-sale="${o.id}"`, PAGE === 'customer' ? esc(o.items.map(lineTxt).join(', ')) : esc(cname(o)), [PAGE === 'customer' ? '' : esc((o.items || []).map(lineTxt).join(', ')), `#${o.no} · ${niceDay(o.date)}${o.tripId && fleetOn() ? ' · 🚚' : ''}`], `<b>${money(o.total)}</b>`,
    [o.status === 'order' ? `<span class="tag t-booked">${T('To deliver')}</span>` : o.status === 'cancelled' ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : '', cr ? `<span class="tag t-late">${T('Credit')}</span>` : '', done(o) && back > 0 ? `<span class="tag t-quote">${T('Empty due')} ${back}</span>` : ''].filter(Boolean).join(' '));
}
const payRow = p => row(`data-pay="${p.id}"`, niceDay(p.date), [T(num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' · ' + T(p.method || 'Cash') + (p.saleId && PAGE !== 'sale' ? ' · #' + (S(p.saleId).no || '') : ''), esc(p.note || '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`);
const custRow = c => { const b = custBal(c.id), h = heldTxt(c.id); return row(`data-cust="${c.id}"`, esc(c.name) + (c.regular === 'yes' ? ' ⭐' : ''), [esc([T(CTYPES[c.type] || 'Home'), c.phone].filter(Boolean).join(' · ')), h ? CY + ' ' + esc(h) : ''], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'Balance' : 'Advance')}</small>` : ''); };
const callA = c => c.phone ? `<a href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}" aria-label="${T('Call')}">📞</a>` : '';
const cylRow = c => { const d = heldSince(c.id); return `<div class="rec">${row(`data-cust="${c.id}"`, esc(c.name), [d ? T('With them since') + ': ' + niceDay(d) + ' (' + daysAgo(d) + ' ' + T('days') + ')' : ''], heldOf(c.id).map(([p, n]) => `<b>${fmt(n)} × ${esc(P(p).name || '-')}</b>`).join('<br>'))}<div class="recB"><button data-rwac="${c.id}" class="wa">💬 ${T('Reminder')}</button><button data-rempty="${c.id}">↩️ ${T('Empty received')}</button>${callA(c)}</div></div>`; };
const promTag = w => w.promise ? `<span class="tag ${w.promise < dayKey() ? 't-late' : 't-booked'}">${T(w.promise < dayKey() ? 'Promise is late' : 'Promised')}: ${niceDay(w.promise)}</span>` : '';
const recRow = (c, w) => `<div class="rec">${row(`data-cust="${c.id}"`, esc(c.name), [owesTxt(w), promTag(w)], `<b class="rd">${money(custBal(c.id))}</b>`)}<div class="recB"><button data-rwa="${c.id}" class="wa">💬 ${T('Reminder')}</button><button data-rprom="${c.id}">📅 ${T('Promise')}</button><button data-rpay="${c.id}">💵 ${T('Receive')}</button>${callA(c)}</div></div>`;
const pendHtml = id => pendRows(id).map(([p, n]) => `<div class="pend">${CY} ${esc(P(p).name || '-')}: ${pendTxt(n)}</div>`).join('');
const expRow = e => row(`data-exp="${e.id}"`, esc(T(e.type)), [niceDay(e.date) + (e.vehicleId && PAGE !== 'vehicle' ? ' · ' + esc(V(e.vehicleId).name || '') : ''), esc(e.note || '')], `<b>${money(e.amount)}</b>`);
const purRow = p => row(`data-purchase="${p.id}"`, esc(PAGE === 'supplier' ? niceDay(p.date) : SP(p.suppId).name || '-'), [esc(p.lines.filter(i => num(i.qty) || num(i.body)).map(i => fmtQ(num(i.qty) || i.body) + ' × ' + P(i.prodId).name).join(', ')), PAGE === 'supplier' ? '' : niceDay(p.date)], `<b>${money(p.total)}</b>`);
const tripRow = t => row(`data-trip="${t.id}"`, `#${t.no} ${esc(V(t.vehicleId).name || '-')}`, [esc([D(t.driverId).name, t.area].filter(Boolean).join(' · ')), niceDay(t.date)], `<b>${sum(Object.values(t.out || {}), n => n)} ${CY}</b>`, `<span class="tag ${t.status === 'back' ? 't-ready' : 't-working'}">${T(t.status === 'back' ? 'Came back' : 'Out now')}</span>`);
const lowP = p => num(p.low) > 0 && fullOf(p.id) <= num(p.low);

function pnl(inR) {
  const L = k => list(k).filter(a => inR(a.date)), x = cx(), ss = L('sale').filter(done), rev = sum(ss, o => o.total), cost = sum(ss, o => x.sale[o.id]), loss = sum(x.loss.filter(l => inR(l.date)), l => l.amount), ex = L('expense'), exT = sum(ex, e => e.amount), sal = sum(L('dpay').filter(p => p.type === 'salary'), p => p.amount);
  return { ss, rev, cost, loss, ex, exT, sal, net: rev - cost - loss - exT - sal };
}
const OPEN = {}; // Dashboard ki lists band rehti hain, kholne par hi tafseel
const fold = (k, title, body) => `<details class="card fold" data-fold="${k}"${OPEN[k] ? ' open' : ''}><summary>${title}</summary>${body}</details>`;
const PAGES = {
  home() {
    const t = dayKey(), ss = list('sale'), today = ss.filter(o => done(o) && o.date === t), orders = ss.filter(o => o.status === 'order').sort((a, b) => String(a.due || a.date).localeCompare(b.due || b.date) || byNo(b, a));
    const due = refillDue(), low = [...cyls(), ...items(), ...(fillOn() && db.product[GAS] ? [gasP()] : [])].filter(lowP), out = fleetOn() ? list('trip').filter(x => x.status === 'out').sort(byDate) : [];
    const lic = fleetOn() ? list('driver').filter(d => d.active !== 'no' && d.licExp && d.licExp <= addDays(t, 30)) : [];
    const own = isOwner(), pl = own ? pnl(d => d === t) : {}, pm = own ? pnl(d => monthOf(d) === monthOf(t)) : {}, rq = reqs(), pn = own ? sum(cyls(), p => suppCyl(p.id)) : 0;
    const prom = list('customer').filter(c => c.promise && c.promise.date <= t).map(c => ({ c, w: owes(c.id) })).filter(x => x.w.promise), ws = isOwner() && wageOn() ? workers().filter(w => w.active !== 'no') : [], noWage = ws.length && !list('expense').some(e => e.wid && e.date === t);
    const filled = sum(today.flatMap(o => o.items).filter(i => i.prodId === GAS), i => i.qty), cylN = sum(today.flatMap(o => o.items).filter(i => P(i.prodId).type === 'cyl'), i => i.qty);
    return `<div id="syncNote" class="sync" style="display:none"></div>
    ${rq.length || list('customer').some(c => c.tok) ? `<button class="stat wide ordr${rq.length ? ' on' : ''}" data-go="req"><span>🔔 ${T(rq.length === 1 ? 'New order' : 'New orders')}</span><b>${rq.length}</b></button>` : ''}
    ${cyls().length ? `<div class="stat wide"><button class="wt" data-go="stock"><span><span>${CY} ${T('Stock')}</span><i>›</i></span></button><div class="wd">${[['Full', sum(cyls(), p => fullOf(p.id)), 'stock'], ['Empty', sum(cyls(), p => empOf(p.id)), 'stock'], ['With customers', sum(cyls(), p => heldAll(p.id)), 'dues:cyl'], ...(own ? [[pn < 0 ? 'To give to company' : 'To get from company', Math.abs(pn), suppGo()]] : [])].map(([l, n, g]) => `<button data-go="${g}"><b>${fmt(n)}</b><small>${T(l)}</small></button>`).join('')}</div></div>` : `<div class="card"><div class="empty">${T('First add your cylinder sizes and rates')}</div>${own ? `<button class="btn full" id="addProd">＋ ${T('Add cylinder')}</button>` : ''}</div>`}
    <div class="stats">${stat(1, 'Cylinders sold today', fmt(cylN), 'day:sold')}${stat(1, 'Received today', money(sum(list('payment').filter(p => p.date === t), p => p.amount)), 'day:received')}${stat(1, 'To receive', money(sum(list('customer'), c => Math.max(0, custBal(c.id)))), 'dues')}${stat(1, 'Empty cylinders due', fmt(sum(list('customer'), c => Math.max(0, heldN(c.id)))), 'dues:cyl')}${fillOn() ? stat(1, 'Gas filled today', fmtQ(filled) + ' ' + T('kg'), 'fill') + stat(1, 'Gas left for filling', fmtQ(fullOf(GAS)) + ' ' + T('kg'), 'stock') : ''}${own ? stat(1, 'Expenses today', money(pl.exT), 'day:spent') + stat(1, pl.net < 0 ? 'Loss today' : 'Profit today', money(Math.abs(pl.net)), 'reports') + stat(1, 'To pay suppliers', money(sum(list('supplier'), x => Math.max(0, suppBal(x.id)))), suppGo()) + stat(1, pm.net < 0 ? 'Loss this month' : 'Profit this month', money(Math.abs(pm.net)), 'reports:month') : ''}</div>
    ${own && list('supplier').some(x => pendRows(x.id).length) ? fold('comp', `🏭 ${T('Cylinders pending with company')}`, list('supplier').filter(x => pendRows(x.id).length).map(x => row(`data-supp="${x.id}"`, esc(x.name), pendRows(x.id).map(([p, n]) => `<span class="or">${esc(P(p).name || '-')}: ${pendTxt(n)}</span>`), '›')).join('')) : ''}
    ${prom.length ? fold('prom', `📅 ${T('Promised to pay today')} (${prom.length})`, prom.slice(0, 6).map(x => recRow(x.c, x.w)).join('')) : ''}
    ${noWage ? `<div class="card"><h2>👷 ${T('Wages of today are not written yet')}<button class="btn sm" data-go="wages">${T('Daily Wages')}</button></h2></div>` : ''}
    ${orders.length ? fold('ord', `📦 ${T('To deliver')} (${orders.length})`, orders.slice(0, 8).map(saleRow).join('')) : ''}
    ${out.length ? fold('out', `🚚 ${T('Vehicles out now')} (${out.length})`, out.map(tripRow).join('')) : ''}
    ${due.length ? fold('due', `⏰ ${T('May need gas now')} (${due.length})`, due.slice(0, 6).map(d => row(`data-cust="${d.id}"`, esc(C(d.id).name), [T('Usually takes gas every') + ' ' + d.g + ' ' + T('days')], `<b>${d.ago}</b>`, `<small>${T('days since last time')}</small>`)).join('')) : ''}
    ${low.length ? fold('low', `⚠️ ${T('Running low')} (${low.length})`, low.map(p => row(`data-prod="${p.id}"`, esc(pName(p)), [], `<b class="rd">${fmtQ(fullOf(p.id))} ${unitOf(p)}</b>`)).join('')) : ''}
    ${lic.length ? fold('lic', `🪪 ${T('Driving licence ending')}`, lic.map(d => row(isOwner() ? `data-driver="${d.id}"` : '', esc(d.name), [], `<b class="${d.licExp < t ? 'rd' : ''}">${niceDay(d.licExp)}</b>`)).join('')) : ''}`;
  },
  req() { // Order link se aaye order: yahan khol kar bill, delivery order, ya mana
    return reqs().map(o => { const c = C(o.custId), h = heldTxt(c.id); return `<div class="card"><h2><span>🔔 ${esc(c.name || '-')}</span></h2>${o.items.map(i => { const r = rateFor(i.prodId, o.custId); return row('', `${fmt(i.qty)} × ${esc(P(i.prodId).name || '-')}`, [money(r)], `<b>${money(num(i.qty) * num(r))}</b>`); }).join('')}
      ${kv([['Deliver on', niceDay(o.due)], ['Phone', c.phone], ['Address', c.address], h && ['Cylinders with customer', h], ['Note', o.note]])}
      <div class="btns"><button class="btn green" data-rqbill="${o.id}">🧾 ${T('Make a bill now')}</button><button class="btn" data-rqord="${o.id}">📦 ${T('Deliver later')}</button><button class="btn ghost" data-cust="${o.custId}">👤 ${T('Customer account')}</button>${c.phone ? `<a class="btn ghost" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">📞 ${T('Call')}</a>` : ''}<button class="btn red" data-rqno="${o.id}">${T('Reject')}</button></div></div>`; }).join('') || `<div class="card">${empty('No new order. Send the order link to a permanent customer from the customer page.')}</div>`;
  },
  day(kind) { // Dashboard ke box ki tafseel
    const nm = k => esc(k ? C(k).name || '-' : T('Cash customer'));
    if (kind === 'received') { const ps = list('payment').filter(p => p.date === DAY).sort(byDate); return `${dayNav()}<div class="card"><h2>💵 ${T('Payments received')}<b>${money(sum(ps, p => p.amount))}</b></h2>${METHODS.map(m => [m, sum(ps.filter(p => (p.method || 'Cash') === m), p => p.amount)]).filter(x => x[1]).map(([m, n]) => tot(m, money(n))).join('')}</div><div class="card">${ps.map(p => row(p.saleId && db.sale[p.saleId] ? `data-sale="${p.saleId}"` : p.custId ? `data-cust="${p.custId}"` : '', p.custId || !db.sale[p.saleId] ? nm(p.custId) : esc(cname(S(p.saleId))), [T(p.method || 'Cash') + (S(p.saleId).no ? ' · ' + T('Bill') + ' #' + S(p.saleId).no : '')], `<b class="${num(p.amount) < 0 ? 'rd' : 'g'}">${money(p.amount)}</b>`)).join('') || empty()}</div>`; }
    if (kind === 'spent') { const es = list('expense').filter(e => e.date === DAY).sort(byDate); return `${dayNav()}<div class="card"><h2>💸 ${T('Expenses')}: ${money(sum(es, e => e.amount))}<button class="btn sm" id="addExp">＋ ${T('Add expense')}</button></h2>${es.map(expRow).join('') || empty()}</div>`; }
    const os = list('sale').filter(o => done(o) && !o.fill && o.date === DAY).sort(byNo), q = {}; os.forEach(o => o.items.forEach(i => { const k = q[i.prodId] = q[i.prodId] || { q: 0, a: 0 }; k.q += num(i.qty); k.a += amtOf(i); }));
    return `${dayNav()}<div class="card"><h2><span>${CY} ${T('What was sold')}</span><b>${money(sum(os, o => o.total))}</b></h2>${Object.entries(q).map(([p, k]) => row(`data-prod="${p}"`, esc(pName(P(p)) || '-'), [], `<b>${fmtQ(k.q)} ${unitOf(P(p))}</b>`, `<small>${money(k.a)}</small>`)).join('') || empty()}</div><div class="card"><h2>${T('Bills')} (${os.length})</h2>${os.map(saleRow).join('') || empty()}</div>`;
  },
  fill() {
    if (!db.product[GAS]) return `<div class="card"><h2>🔥 ${T('Fill Gas')}</h2><p>${T('Set the rate of 1 kg gas and how much gas is in the filling cylinder now.')}</p>${isOwner() ? `<button class="btn full" id="gasSet">${T('Set gas rate')}</button>` : `<div class="empty">${T('Ask the owner to set the gas rate')}</div>`}</div>`;
    const t = dayKey(), fs = list('sale').filter(o => o.fill && o.date === t && o.status !== 'cancelled').sort(byDate), left = fullOf(GAS);
    return `<div class="card"><div class="gasTop"><div><small>${T('Gas for filling')}</small><b class="${left <= num(gasP().low) ? 'rd' : 'g'}">${fmtQ(left)} ${T('kg')}</b></div><div><small>${T('Rate of 1 kg')}</small><b>${money(rateFor(GAS, FL.custId))}</b></div></div><button class="btn ghost full" id="gOpen">${CY} ${T('Open a big cylinder')}</button></div>
    <div class="card"><div class="seg big2"><button data-by="rs" class="P ${FL.by === 'rs' ? 'on' : ''}">${T('By rupees')}</button><button data-by="kg" class="P ${FL.by === 'kg' ? 'on' : ''}">${T('By kg')}</button></div>
      <input id="fVal" class="fVal" type="number" inputmode="decimal" min="0" step="any" value="${esc(FL.val)}" placeholder="0" aria-label="${T(FL.by === 'rs' ? 'By rupees' : 'By kg')}">
      <div class="chips cc">${(FL.by === 'rs' ? [200, 300, 500, 1000, 1500, 2000] : [1, 2, 3, 5, 6, 10]).map(n => `<button data-amt="${n}">${FL.by === 'rs' ? money(n) : n + ' ' + T('kg')}</button>`).join('')}</div>
      <div class="fRes" id="fRes"></div>
      <div class="fld"><label for="fName">${T('Customer (not needed for cash)')}</label><input id="fName" autocomplete="off" value="${esc(FL.name)}"></div><div class="sug" id="sug"></div>
      <label class="chk"><input type="checkbox" id="fCredit" ${FL.credit ? 'checked' : ''}> ${T('Not paid yet (credit)')}</label>
      <button class="btn full" id="fSave">✓ ${T('Save')}</button></div>
    <div class="card"><h2>${T('Filled today')}<b>${fmtQ(sum(fs, o => sum(o.items, i => i.qty)))} ${T('kg')} · ${money(sum(fs, o => o.total))}</b></h2>${fs.slice(0, 40).map(saleRow).join('') || empty()}</div>`;
  },
  sales() {
    const os = list('sale').filter(o => (FILTER === 'all' ? done(o) || o.status === 'order' : FILTER === 'order' ? o.status === 'order' : FILTER === 'cyl' ? done(o) && !o.fill : FILTER === 'fill' ? done(o) && o.fill : FILTER === 'credit' ? dueOf(o) > 0 : o.status === 'cancelled') && hit([o.no, cname(o), C(o.custId).phone || '', niceDay(o.date)])).sort((a, b) => byNo(a, b));
    return `${searchBox()}${chips([['all', 'All'], ['order', 'To deliver'], ['cyl', 'Cylinder'], ...(fillOn() ? [['fill', 'Gas filled']] : []), ['credit', 'Credit'], ['cancelled', 'Cancelled']])}<div class="card">${os.slice(0, 150).map(saleRow).join('') || empty()}</div>`;
  },
  sale(id) {
    const o = db.sale[id]; if (!o) { PAGE = 'sales'; return PAGES.sales(); } if (['req', 'rejected'].includes(o.status)) { PAGE = 'req'; return PAGES.req(); }
    const c = C(o.custId), ord = o.status === 'order', dn = done(o), own = isOwner(), pays = list('payment').filter(p => p.saleId === id).sort(byDate), dep = list('deposit').filter(p => p.saleId === id), old = sum(list('payment').filter(p => p.withSale === id), p => p.amount), paid = paidOf(o), cost = own && dn ? cx().sale[id] || 0 : 0;
    return `<div class="card"><h2><span>${esc(cname(o))}</span></h2>
      ${ord ? `<span class="tag t-booked">${T('To deliver')}</span>` : o.status === 'cancelled' ? `<span class="tag t-cancelled">${T('Cancelled')}</span>` : ''}
      ${kv([['Phone', c.phone], ['Address', c.address], ['Date', niceDay(o.date)], ord && ['Deliver on', niceDay(o.due)], o.tripId && fleetOn() && ['Trip', '#' + ((db.trip[o.tripId] || {}).no || '') + ' ' + (V((db.trip[o.tripId] || {}).vehicleId).name || '')], ['Note', o.note], ['Reason', o.reason], ['Written by', o.by]])}
      <div class="btns">${ord ? `<button class="btn green" id="sDeliver">✓ ${T('Delivered')}</button>` : ''}<button class="btn" id="sBill">🧾 ${T('View bill')}</button>${o.status !== 'cancelled' ? `<button class="btn ghost" id="sEdit">✏️ ${T('Edit bill')}</button>` : ''}${o.custId ? `<button class="btn ghost" data-cust="${o.custId}">👤 ${T('Customer account')}</button>` : ''}</div></div>
    <div class="card"><h2>${T('Items')}</h2>${o.items.map(i => row('', esc(P(i.prodId).type === 'gas' ? T('Gas filled') : P(i.prodId).name || i.name), [fmtQ(i.qty) + ' ' + unitOf(P(i.prodId)) + ' × ' + fmt(i.rate), P(i.prodId).type === 'cyl' && !ord ? T('Empty received') + ': ' + fmt(i.back) : '', num(i.body) ? T('Cylinder also sold') + ': ' + fmt(i.body) + ' × ' + fmt(i.bodyRate) : ''], `<b>${money(amtOf(i))}</b>`)).join('')}
      ${num(o.extra) ? tot('Delivery charges', money(o.extra)) : ''}${num(o.disc) ? tot('Discount', '-' + money(o.disc)) : ''}${tot('Total', money(o.total), '', 1)}</div>
    ${o.status === 'cancelled' ? '' : `<div class="card"><h2>${T('Payments')}${dn && o.custId ? `<button class="btn sm" id="sPay">＋ ${T('Receive payment')}</button>` : ''}</h2>${pays.map(payRow).join('') || empty()}${dep.map(depRow).join('')}${tot('Received on this bill', money(paid), 'g')}${old ? tot('Old payment received', money(old), 'g') : ''}${o.custId ? tot(custBal(o.custId) < 0 ? 'Advance' : 'Full account balance', money(Math.abs(custBal(o.custId))), custBal(o.custId) > 0 ? 'rd' : 'g') : ''}</div>`}
    ${own && dn ? `<div class="card"><h2>📈 ${T('Profit on this bill')}</h2>${tot('Total', money(o.total))}${tot('Buying cost', '-' + money(cost))}${tot(o.total - cost < 0 ? 'Loss' : 'Profit', money(Math.abs(o.total - cost)), o.total - cost < 0 ? 'rd' : 'g', 1)}</div>` : ''}
    ${own && o.status !== 'cancelled' ? `<div class="btns"><button class="btn red" id="sCancel">${T('Cancel bill')}</button></div>` : ''}`;
  },
  stock() {
    const own = isOwner(), its = items();
    return `${own ? `<div class="btns tb0"><button class="btn" data-go="pform">＋ ${T('Buy gas')}</button><button class="btn ghost" data-go="rates">💲 ${T('Change Rates')}</button></div>` : ''}
    ${fillOn() ? `<div class="card click" ${db.product[GAS] ? `data-prod="${GAS}"` : ''}><h2>🔥 ${T('Gas for filling')}${db.product[GAS] ? `<b class="${lowP(gasP()) ? 'rd' : 'g'}">${fmtQ(fullOf(GAS))} ${T('kg')}</b>` : own ? `<button class="btn sm" id="gasSet">${T('Set gas rate')}</button>` : ''}</h2>${db.product[GAS] ? `<button class="btn ghost full" id="gOpen">${CY} ${T('Open a big cylinder')}</button>` : ''}</div>` : ''}
    ${cyls().length > 1 ? `<div class="card"><h2>${T('All cylinders')}</h2><div class="cnt">${[['Full', sum(cyls(), p => fullOf(p.id))], ['Empty', sum(cyls(), p => empOf(p.id))], ['With customers', sum(cyls(), p => heldAll(p.id))]].map(([l, n]) => `<div><b>${fmt(n)}</b><small>${T(l)}</small></div>`).join('')}</div></div>` : ''}
    ${cyls().map(p => { const f = fullOf(p.id), e = empOf(p.id), h = heldAll(p.id), s = own ? suppCyl(p.id) : 0; return `<div class="card click" data-prod="${p.id}"><h2><span>${CY} ${esc(p.name)}</span><span class="mu">${money(p.rate)}</span></h2><div class="cnt"><div><b class="${lowP(p) || f < 0 ? 'rd' : 'g'}">${fmt(f)}</b><small>${T('Full')}</small></div><div><b class="${e < 0 ? 'rd' : ''}">${fmt(e)}</b><small>${T('Empty')}</small></div><div><b>${fmt(h)}</b><small>${T('With customers')}</small></div>${own ? `<div><b class="${s ? 'or' : ''}">${fmt(Math.abs(s))}</b><small>${T(s > 0 ? 'To get from company' : s < 0 ? 'To give to company' : 'At company')}</small></div><div><b>${fmt(f + e + h + s)}</b><small>${T('Total')}</small></div>` : ''}</div></div>`; }).join('')}
    ${own ? `<button class="btn ghost full" id="addProd" style="margin-bottom:12px">＋ ${T('Add cylinder')}</button>` : ''}
    ${itemOn() ? `<div class="card"><h2>${T('Stove, pipe, regulator')} (${its.length})${own ? `<button class="btn sm" id="addItem">＋ ${T('Add item')}</button>` : ''}</h2>${its.map(p => row(`data-prod="${p.id}"`, esc(p.name), [money(p.rate)], `<b class="${lowP(p) || fullOf(p.id) < 0 ? 'rd' : ''}">${fmt(fullOf(p.id))} ${unitOf(p)}</b>`)).join('') || empty()}</div>` : ''}`;
  },
  product(id) {
    const p = db.product[id]; if (!p) { PAGE = 'stock'; return PAGES.stock(); }
    const own = isOwner(), cy = p.type === 'cyl', ev = [], u = unitOf(p);
    list('load').forEach(l => l.lines.forEach(i => { if (i.prodId === id) ev.push({ date: l.date, at: l.at, t: 'Came from supplier', f: num(i.qty), e: -num(i.out) }); }));
    const day = {}; list('sale').forEach(o => { if (done(o)) o.items.forEach(i => { if (i.prodId === id) { const k = day[o.date] = day[o.date] || { date: o.date, at: o.at, t: 'Sold', f: 0, e: 0 }; k.f -= num(i.qty); k.e += num(i.back); } }); }); ev.push(...Object.values(day));
    list('empty').forEach(e => { if (e.prodId === id) ev.push({ date: e.date, at: e.at, t: 'Empty received', s: C(e.custId).name, f: 0, e: num(e.qty), d: `data-empty="${e.id}"` }); });
    list('opening').forEach(o => { if (o.prodId === id) ev.push({ date: o.date, at: o.at, t: 'Opened for filling', f: -num(o.qty), e: num(o.qty), d: `data-opening="${o.id}"` }); if (id === GAS) ev.push({ date: o.date, at: o.at, t: 'Opened for filling', s: fmt(o.qty) + ' × ' + P(o.prodId).name, f: num(o.kg), e: 0, d: `data-opening="${o.id}"` }); });
    list('adjust').forEach(a => { if (a.prodId === id) ev.push({ date: a.date, at: a.at, t: 'Count corrected', s: a.note, f: num(a.full), e: num(a.empty), d: `data-adjust="${a.id}"` }); });
    ev.sort(byDate); const sg = n => (n > 0 ? '+' : '') + fmtQ(n);
    return `<div class="card"><h2>${esc(pName(p))}${own ? `<button class="btn sm ghost" id="pEdit">${T('Edit')}</button>` : ''}</h2><div class="cnt"><div><b class="${lowP(p) ? 'rd' : 'g'}">${fmtQ(fullOf(id))}</b><small>${cy ? T('Full') : u}</small></div>${cy ? `<div><b>${fmt(empOf(id))}</b><small>${T('Empty')}</small></div><div><b>${fmt(heldAll(id))}</b><small>${T('With customers')}</small></div>` : ''}</div>
      ${kv([['Sale rate', money(p.rate)], own && cx().avg[id] && ['Average buying rate', money(cx().avg[id])], cy && num(p.kg) && ['Gas weight', fmtQ(p.kg) + ' ' + T('kg')], num(p.low) && ['Warn when less than', fmtQ(p.low) + ' ' + u]])}
      <div class="btns">${id === GAS || (cy && fillOn() && db.product[GAS]) ? `<button class="btn" id="gOpen">${CY} ${T('Open for filling')}</button>` : ''}${own ? `<button class="btn ghost" id="pFix">${T(id === GAS ? 'Correct gas weight' : 'Correct count')}</button>` : ''}</div></div>
    <div class="card"><h2>${T('History')}</h2>${ev.slice(0, 80).map(e => row(own && e.d || '', T(e.t), [niceDay(e.date), esc(e.s || '')], `<b class="${e.f < 0 ? 'rd' : 'g'}">${e.f ? sg(e.f) + (cy ? ' ' + T('Full') : ' ' + u) : ''}</b>`, cy && e.e ? `<small>${sg(e.e)} ${T('Empty')}</small>` : '')).join('') || empty()}</div>`;
  },
  rates() {
    return `<div class="card"><form id="rateFrm" novalidate><div class="fld"><label for="rKg">${T('Today rate of 1 kg gas')}</label><div class="ftin2"><input id="rKg" type="number" inputmode="decimal" min="0" step="any" value="${esc(gasP().rate || '')}"><button type="button" class="btn sm" id="rAll">${T('Set all by weight')}</button></div></div><p class="hint">${T('This fills the rate of every cylinder from its weight. You can change any rate before saving.')}</p>
      ${[...cyls(), ...items()].map(p => `<div class="fld rr"><label for="r_${p.id}">${esc(p.name)}</label><input id="r_${p.id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(p.rate)}"></div>`).join('')}
      <p class="hint">${T('Special rates of permanent customers go up or down by the same amount.')}</p><button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  },
  customers() {
    const cs = list('customer').filter(c => (FILTER === 'all' || (FILTER === 'regular' ? c.regular === 'yes' : (c.type || 'home') === FILTER)) && hit([c.name, c.phone, c.address])).sort(byName);
    return `${searchBox()}${chips([['all', 'All'], ['regular', '⭐ Permanent'], ...Object.entries(CTYPES)])}<div class="card"><h2>${T('Customers')} (${cs.length})<button class="btn sm" id="addCust">＋ ${T('Add customer')}</button></h2>${cs.slice(0, 300).map(custRow).join('') || empty()}</div>`;
  },
  dues() {
    const cy = FILTER === 'cyl', t = dayKey(), cs = list('customer').filter(c => (cy ? heldN(c.id) : custBal(c.id)) > 0 && hit([c.name, c.phone, c.address])).map(c => ({ c, w: owes(c.id) })).filter(x => FILTER !== 'late' || (x.w.promise && x.w.promise <= t));
    cs.sort((a, b) => cy ? heldN(b.c.id) - heldN(a.c.id) : b.w.days - a.w.days || custBal(b.c.id) - custBal(a.c.id));
    return `<div class="stats">${stat(2, 'To receive', money(sum(list('customer'), c => Math.max(0, custBal(c.id)))), 'dues:money')}${stat(1, 'Empty cylinders due', fmt(sum(list('customer'), c => Math.max(0, heldN(c.id)))), 'dues:cyl')}</div>${searchBox()}${chips([['money', 'Money'], ['late', 'Late or due today'], ['cyl', 'Empty cylinders']])}<div class="card">${cs.slice(0, 300).map(x => cy ? cylRow(x.c) : recRow(x.c, x.w)).join('') || empty()}</div>`;
  },
  customer(id) {
    const c = db.customer[id]; if (!c) { PAGE = 'customers'; return PAGES.customers(); }
    const b = custBal(id), h = heldOf(id), dep = ix().dep[id] || 0, ss = list('sale').filter(o => o.custId === id && !['req', 'rejected'].includes(o.status)).sort(byDate), ps = list('payment').filter(p => p.custId === id).sort(byDate), es = list('empty').filter(e => e.custId === id).sort(byDate), ds = list('deposit').filter(e => e.custId === id).sort(byDate);
    const w = owes(id), sr = Object.entries(c.rates || {}).filter(([p, r]) => num(r) && db.product[p]).map(([p, r]) => pName(P(p)) + ' ' + money(r)).join(', ');
    return `<div class="card"><h2>${esc(c.name)}${c.regular === 'yes' ? ' ⭐' : ''}<button class="btn sm ghost" id="cEdit">${T('Edit')}</button></h2>${kv([['Type', T(CTYPES[c.type] || 'Home')], ['Phone', c.phone], ['Address', c.address], ['Special rate', sr], ['Note', c.note], num(c.open) && ['Old balance', money(c.open)], b > 0 && w.n && ['Unpaid cylinders', fmt(w.n)], b > 0 && w.date && ['Oldest bill date', niceDay(w.date) + ' (' + w.days + ' ' + T('days') + ')']])}${promTag(w)}
      <div class="btns"><button class="btn" data-newfor="${id}">＋ ${T('New Bill')}</button><button class="btn green" id="cPay">${T('Receive payment')}</button><button class="btn ghost" id="cEmpty">↩️ ${T('Empty received')}</button>${depOn() ? `<button class="btn ghost" id="cDep">🔒 ${T('Security deposit')}</button>` : ''}${b > 0 ? `<button class="btn ghost" data-rprom="${id}">📅 ${T('Promise date')}</button>` : ''}${isOwner() ? `<button class="btn ghost" id="cRates">💲 ${T('Special rate')}</button>` : ''}${c.regular === 'yes' ? `<button class="btn ghost" id="cLink">🔗 ${T('Order link')}</button>` : ''}<button class="btn ghost" id="cStat">📄 ${T('Monthly account')}</button>${b > 0 || h.length ? `<button class="btn wa" id="cWa">💬 ${T('Send reminder on WhatsApp')}</button>` : ''}</div></div>
    <div class="stats">${stat(2, b < 0 ? 'Advance' : 'Balance', money(Math.abs(b)), '#cBills')}${stat(1, 'Cylinders with customer', fmt(heldN(id)), h.length ? '#cHeld' : '#cBills')}${depOn() || dep ? stat(4, 'Security deposit', money(dep), ds.length ? '#cDeps' : '') : ''}</div>
    ${h.length ? `<div class="card" id="cHeld"><h2><span>${CY} ${T('Cylinders with customer')}</span></h2>${h.map(([p, n]) => row('', esc(P(p).name || '-'), [], `<b class="${n < 0 ? 'g' : 'rd'}">${fmt(n)}</b>`)).join('')}</div>` : ''}
    <div class="card" id="cBills"><h2>${T('Bills')} (${ss.length})</h2>${ss.slice(0, 40).map(saleRow).join('') || empty()}</div>
    <div class="card"><h2>${T('Payments')}</h2>${ps.slice(0, 40).map(payRow).join('') || empty()}</div>
    ${es.length ? `<div class="card"><h2>${T('Empty received')}</h2>${es.slice(0, 40).map(e => row(`data-empty="${e.id}"`, esc(P(e.prodId).name || '-'), [niceDay(e.date), esc(e.note || '')], `<b>${fmt(e.qty)}</b>`)).join('')}</div>` : ''}
    ${ds.length ? `<div class="card" id="cDeps"><h2>${T('Security deposit')}</h2>${ds.map(depRow).join('')}</div>` : ''}`;
  },
  purchases() {
    const ps = list('purchase').filter(p => monthOf(p.date) === MON).sort(byDate), ss = list('supplier');
    return `<div class="btns tb0"><button class="btn" data-go="pform">＋ ${T('Buy gas')}</button><button class="btn ghost" id="nwPur">${CY} ${T('Buy new cylinders')}</button><button class="btn ghost" data-go="suppliers">🏭 ${T('Suppliers')}</button></div><div class="stats">${stat(2, 'To pay suppliers', money(sum(ss, s => Math.max(0, suppBal(s.id)))), 'suppliers')}${stat(1, 'Bought this month', money(sum(ps, p => p.total)), '#pList')}</div>${monthNav()}<div class="card" id="pList">${ps.map(purRow).join('') || empty()}</div>`;
  },
  purchase(id) {
    const p = db.purchase[id]; if (!p) { PAGE = 'purchases'; return PAGES.purchases(); }
    return `<div class="card"><h2>${esc(SP(p.suppId).name || '-')}<button class="btn sm ghost" id="uEdit">${T('Edit')}</button></h2>${kv([['Date', niceDay(p.date)], ['Supplier bill number', p.billNo], ['Note', p.note]])}</div>
    <div class="card"><h2>${T('Items')}</h2>${p.lines.map(i => row('', esc(P(i.prodId).name || '-'), [num(i.qty) ? T('Full received') + ': ' + fmtQ(i.qty) + ' × ' + fmt(i.rate) : T('Without gas (empty)'), P(i.prodId).type === 'cyl' && num(i.out) >= 0 ? T('Empty given') + ': ' + fmt(i.out) : '', num(i.body) ? T('New cylinders bought') + ': ' + fmt(i.body) + ' × ' + fmt(i.bodyRate) : ''], `<b>${money(amtOf(i))}</b>`)).join('')}${num(p.extra) ? tot('Freight', money(p.extra)) : ''}${tot('Total', money(p.total), '', 1)}${pendHtml(p.suppId)}</div>
    <div class="btns"><button class="btn ghost" data-supp="${p.suppId}">🏭 ${T('Supplier account')}</button><button class="btn red" id="uDel">${T('Delete')}</button></div>`;
  },
  suppliers() {
    const ss = list('supplier').filter(s => hit([s.name, s.phone])).sort(byName);
    return `${searchBox()}<div class="card"><h2>${T('Suppliers')} (${ss.length})<button class="btn sm" id="addSupp">＋ ${T('Add supplier')}</button></h2>${ss.map(s => { const b = suppBal(s.id); return row(`data-supp="${s.id}"`, esc(s.name), [esc(s.phone || ''), ...pendRows(s.id).map(([p, n]) => esc(P(p).name || '-') + ': ' + pendTxt(n))], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : `<small class="g">${T('Clear')}</small>`, b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  supplier(id) {
    const s = db.supplier[id]; if (!s) { PAGE = 'suppliers'; return PAGES.suppliers(); }
    const b = suppBal(id), ps = list('purchase').filter(p => p.suppId === id).sort(byDate), pp = list('spay').filter(p => p.suppId === id).sort(byDate);
    return `<div class="card"><h2>${esc(s.name)}<button class="btn sm ghost" id="fEdit">${T('Edit')}</button></h2>${kv([['Phone', s.phone], ['Address', s.address], num(s.open) && ['Old balance', money(s.open)]])}${tot(b < 0 ? 'Advance' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}
      ${pendHtml(id)}<div class="btns"><button class="btn" data-newpur="${id}">＋ ${T('Buy gas')}</button><button class="btn green" id="fPay">${T('Pay supplier')}</button></div></div>
    <div class="card"><h2>${T('Purchases')}</h2>${ps.slice(0, 60).map(purRow).join('') || empty()}</div><div class="card"><h2>${T('Payments')}</h2>${pp.slice(0, 60).map(p => row(`data-spay="${p.id}"`, niceDay(p.date), [T(p.method || 'Cash') + (p.note ? ' · ' + esc(p.note) : '')], `<b>${money(p.amount)}</b>`)).join('') || empty()}</div>`;
  },
  expenses() {
    const es = list('expense').filter(e => monthOf(e.date) === MON).sort(byDate);
    return `${monthNav()}<div class="card"><h2>${T('Total')}: ${money(sum(es, e => e.amount))}<button class="btn sm" id="addExp">＋ ${T('Add expense')}</button></h2>${wageOn() ? `<button class="btn ghost full" data-go="wages">👷 ${T('Daily Wages')}</button>` : ''}${es.map(expRow).join('') || empty()}</div>`;
  },
  wages() {
    const ws = workers(), day = ws.filter(w => w.active !== 'no'), mon = dayKey(new Date(DAY + 'T12:00')).slice(0, 7), pd = (w, d) => list('expense').find(e => e.wid === w.id && e.date === d), left = day.filter(w => !pd(w, DAY)), ms = w => sum(list('expense').filter(e => e.wid === w.id && monthOf(e.date) === mon), e => e.amount);
    return `${dayNav()}${ws.length ? `<div class="card"><h2>👷 ${T(DAY === dayKey() ? 'Paid today' : 'Paid on this day')}: ${money(sum(list('expense').filter(e => e.wid && e.date === DAY), e => e.amount))}</h2>${ws.filter(w => w.active !== 'no' || pd(w, DAY)).map(w => { const e = pd(w, DAY); return e ? row(`data-exp="${e.id}"`, esc(w.name), [T(w.job), esc(e.note !== w.name ? e.note || '' : '')], `<b class="g">✓ ${money(e.amount)}</b>`) : row('', esc(w.name), [T(w.job)], `<button class="btn sm green" data-wpay="${w.id}">${T('Pay')} ${money(w.amount)}</button>`); }).join('')}${left.length > 1 ? `<button class="btn green full" id="wAll" style="margin-top:10px">${T('Pay all')} · ${money(sum(left, w => w.amount))}</button>` : ''}</div>` : `<div class="card"><p>${T('First add your driver and labour with their daily wage.')}</p></div>`}
    <div class="card"><h2>${T('Workers')} (${day.length})<button class="btn sm" id="addWrk">＋ ${T('Add worker')}</button></h2>${ws.map(w => row(`data-wrk="${w.id}"`, esc(w.name), [T(w.job) + ' · ' + money(w.amount), w.active === 'no' ? T('Left work') : ''], `<b>${money(ms(w))}</b>`, `<small>${niceMonth(mon)}</small>`)).join('') || empty()}</div>`;
  },
  reports() {
    const dy = RMODE === 'day', inR = d => dy ? d === DAY : monthOf(d) === MON, L = k => list(k).filter(a => inR(a.date)), x = cx();
    const { ss, rev, cost, loss, ex, exT, sal, net } = pnl(inR);
    const by = {}; ss.forEach(o => o.items.forEach(i => { const k = by[i.prodId] = by[i.prodId] || { q: 0, a: 0 }; k.q += num(i.qty); k.a += amtOf(i); }));
    const byE = {}; ex.forEach(e => byE[e.type] = (byE[e.type] || 0) + num(e.amount));
    const pay = L('payment'), byM = {}; pay.forEach(p => byM[p.method || 'Cash'] = (byM[p.method || 'Cash'] || 0) + num(p.amount));
    const dep = sum(L('deposit'), d => d.amount), sp = sum(L('spay'), p => p.amount), dp = sum(L('dpay').filter(p => p.type !== 'salary'), p => p.amount), rc = sum(pay, p => p.amount), miss = Object.keys(x.miss).map(p => pName(P(p)));
    const m = v => (v < 0 ? '-' : '') + money(Math.abs(v)), neg = v => v ? '-' + money(v) : money(0);
    return `<div class="seg big2"><button class="P ${dy ? 'on' : ''}" data-rm="day">${T('One day')}</button><button class="P ${dy ? '' : 'on'}" data-rm="month">${T('Full month')}</button></div>${dy ? dayNav() : monthNav()}
    ${miss.length ? `<div class="sync warn">${T('Buying rate is missing, so profit is not correct')}: ${esc(miss.join(', '))}</div>` : ''}
    <div class="card"><h2>📈 ${T('Profit')}</h2>${tot('Sale', money(rev))}${tot('Buying cost of this gas', neg(cost))}${loss ? tot(loss > 0 ? 'Gas or stock found short' : 'Gas or stock found extra', m(-loss)) : ''}${tot('Expenses', neg(exT))}${sal ? tot('Driver salary', neg(sal)) : ''}${tot(net < 0 ? 'Net loss' : 'Net profit', money(Math.abs(net)), net < 0 ? 'rd' : 'g', 1)}</div>
    <div class="card"><h2><span>${CY} ${T('What was sold')}</span></h2>${Object.entries(by).sort((a, b) => b[1].a - a[1].a).map(([p, k]) => row(`data-prod="${p}"`, esc(p === GAS ? T('Gas filled') : P(p).name || '-'), [], `<b>${fmtQ(k.q)} ${unitOf(P(p))}</b>`, `<small>${money(k.a)}</small>`)).join('') || empty()}</div>
    <div class="card"><h2>💵 ${T('Money in and out')}</h2>${METHODS.filter(k => byM[k]).map(k => `<div class="tot"><span>${T('Received')} · ${T(k)}</span><b class="g">${m(byM[k])}</b></div>`).join('')}${dep ? tot('Security deposit', m(dep), dep > 0 ? 'g' : 'rd') : ''}${tot('Paid to suppliers', neg(sp))}${tot('Expenses', neg(exT))}${dp ? tot('Paid to drivers', neg(dp)) : ''}${tot('Left', m(rc + dep - sp - exT - dp), rc + dep - sp - exT - dp < 0 ? 'rd' : 'g', 1)}</div>
    ${ex.length ? `<div class="card"><h2>💸 ${T('Expenses')}</h2>${Object.entries(byE).sort((a, b) => b[1] - a[1]).map(([k, v]) => tot(k, money(v))).join('')}</div>` : ''}`;
  },
  settings() {
    const s = db.setting, yn = [['yes', T('ON')], ['no', T('OFF')]];
    return `<div class="card"><form id="setFrm" novalidate>${fieldHtml({ k: 'name', l: 'Business name' }, s)}${fieldHtml({ k: 'phone', l: 'Phone', type: 'tel' }, s)}${fieldHtml({ k: 'address', l: 'Address' }, s)}${fieldHtml({ k: 'billNote', l: 'Note on bill', type: 'textarea' }, s)}
      ${fieldHtml({ k: 'paper', l: 'Bill paper size', type: 'select', opts: PAPERS() }, s)}
      ${HIDE.hide_deposit ? '' : fieldHtml({ k: 'deposit', l: 'Security deposit for cylinders', type: 'select', opts: yn }, s)}${HIDE.hide_wages ? '' : fieldHtml({ k: 'wages', l: 'Daily wages of driver and labour', type: 'select', opts: yn }, s)}
      ${canFill() ? fieldHtml({ k: 'fill', l: 'Gas filling by kg', type: 'select', opts: yn }, s) : ''}${fieldHtml({ k: 'items', l: 'Stove, pipe, regulator', type: 'select', opts: yn }, s)}
      <button class="btn full" type="submit">${T('Save')}</button></form></div>`;
  },
  fleet() {
    const own = isOwner(), vs = list('vehicle').sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b)), ds = list('driver').sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b));
    if (FILTER === 'vehicles') return `${chips([['trips', 'Trips'], ['vehicles', 'Vehicles'], ['drivers', 'Drivers']])}<div class="card"><h2>${T('Vehicles')} (${vs.length})${own ? `<button class="btn sm" id="addVeh">＋ ${T('Add vehicle')}</button>` : ''}</h2>${vs.map(v => row(own ? `data-veh="${v.id}"` : '', esc(v.name), [T(v.type) + (v.active === 'no' ? ' · ' + T('Not in use') : '')], own ? `<b>${money(sum(list('expense').filter(e => e.vehicleId === v.id && monthOf(e.date) === dayKey().slice(0, 7)), e => e.amount))}</b>` : '', own ? `<small>${T('Expenses this month')}</small>` : '')).join('') || empty()}</div>`;
    if (FILTER === 'drivers') return `${chips([['trips', 'Trips'], ['vehicles', 'Vehicles'], ['drivers', 'Drivers']])}<div class="card"><h2>${T('Drivers')} (${ds.length})${own ? `<button class="btn sm" id="addDrv">＋ ${T('Add driver')}</button>` : ''}</h2>${ds.map(d => { const b = own ? drvBal(d.id) : 0; return row(own ? `data-driver="${d.id}"` : '', esc(d.name), [esc([d.phone, V(d.vehicleId).name].filter(Boolean).join(' · ')), d.active === 'no' ? T('Left work') : ''], b ? `<b class="${b > 0 ? 'rd' : 'g'}">${money(Math.abs(b))}</b>` : '', b ? `<small>${T(b > 0 ? 'To pay' : 'Advance')}</small>` : ''); }).join('') || empty()}</div>`;
    const ts = list('trip').filter(t => t.status === 'out' || monthOf(t.date) === MON).sort((a, b) => (a.status === 'back') - (b.status === 'back') || byDate(a, b));
    return `${chips([['trips', 'Trips'], ['vehicles', 'Vehicles'], ['drivers', 'Drivers']])}<button class="btn full" id="addTrip" style="margin-bottom:12px">🚚 ${T('Send vehicle on delivery')}</button>${monthNav()}<div class="card">${ts.map(tripRow).join('') || empty()}</div>`;
  },
  trip(id) {
    const t = db.trip[id]; if (!t) { PAGE = 'fleet'; return PAGES.fleet(); }
    const own = isOwner(), x = tripCalc(t), back = t.status === 'back', km = num(t.kmIn) - num(t.kmOut), ex = own ? list('expense').filter(e => e.tripId === id) : [];
    return `<div class="card"><h2>${esc(V(t.vehicleId).name || '-')}<button class="btn sm ghost" id="tEdit">${T('Edit')}</button></h2><span class="tag ${back ? 't-ready' : 't-working'}">${T(back ? 'Came back' : 'Out now')}</span>${kv([['Driver', D(t.driverId).name], ['Phone', D(t.driverId).phone], ['Area', t.area], ['Date', niceDay(t.date)], back && km > 0 && ['Distance', fmt(km) + ' km'], ['Note', t.note]])}
      <div class="btns">${back ? '' : `<button class="btn" data-newtrip="${id}">🧾 ${T('Bill on this trip')}</button><button class="btn green" id="tBack">✓ ${T('Vehicle came back')}</button>`}</div></div>
    <div class="card"><h2><span>${CY} ${T('Cylinder count')}</span></h2><div class="scroll"><table class="tb"><tr><th></th><th class="n">${T('Loaded')}</th><th class="n">${T('Billed')}</th><th class="n">${T(back ? 'Full back' : 'Should be left')}</th><th class="n">${T('Difference')}</th></tr>${x.rows.map(r => `<tr><td><b>${esc(P(r.p).name || '-')}</b></td><td class="n">${r.out}</td><td class="n">${r.sold}</td><td class="n">${back ? r.full : r.out - r.sold}</td><td class="n ${back && r.dif ? 'rd' : 'g'}"><b>${back ? (r.dif ? r.dif : '✓') : '-'}</b></td></tr>`).join('')}</table></div>
      ${tot('Empty collected on bills', fmt(x.emp))}${back ? tot('Empty brought back', fmt(x.empB), x.empB < x.emp ? 'rd' : 'g') : ''}
      ${back && x.rows.some(r => r.dif) ? `<p class="hint rd">${T('Cylinders do not match. A bill may be missing.')}</p>` : ''}</div>
    <div class="card"><h2>💵 ${T('Money with driver')}</h2>${tot('Cash received on this trip', money(x.cash), 'g')}${x.other ? tot('Received online', money(x.other)) : ''}${tot('Credit given', money(Math.max(0, x.credit)), x.credit > 0 ? 'rd' : '')}${own ? tot('Trip expenses', money(sum(ex, e => e.amount))) : ''}${own ? tot('Profit of this trip', money(x.total - sum(x.ss, o => cx().sale[o.id]) - sum(ex, e => e.amount)), '', 1) : ''}</div>
    <div class="card"><h2>${T('Bills')} (${x.ss.length})</h2>${x.ss.map(saleRow).join('') || empty()}</div>
    ${own ? `<div class="card"><h2>${T('Trip expenses')}<button class="btn sm" id="tExp">＋ ${T('Add expense')}</button></h2>${ex.map(expRow).join('') || empty()}</div>` : ''}`;
  },
  vehicle(id) {
    const v = db.vehicle[id]; if (!v) { PAGE = 'fleet'; return PAGES.fleet(); }
    const ts = list('trip').filter(t => t.vehicleId === id && monthOf(t.date) === MON).sort(byDate), es = list('expense').filter(e => e.vehicleId === id && monthOf(e.date) === MON).sort(byDate), km = sum(ts, t => t.status === 'back' ? Math.max(0, num(t.kmIn) - num(t.kmOut)) : 0), fuel = sum(es.filter(e => e.type === 'Diesel / petrol'), e => e.amount);
    return `<div class="card"><h2>${esc(v.name)}<button class="btn sm ghost" id="vEdit">${T('Edit')}</button></h2>${kv([['Type', T(v.type)], ['Note', v.note]])}<div class="btns"><button class="btn" id="vExp">＋ ${T('Add expense')}</button></div></div>${monthNav()}
    <div class="stats">${stat(1, 'Trips', ts.length)}${stat(4, 'Cylinders delivered', fmt(sum(ts, t => sum(tripCalc(t).rows, r => r.sold))))}${stat(2, 'Expenses', money(sum(es, e => e.amount)))}${stat(3, 'Distance', fmt(km) + ' km')}</div>
    ${km && fuel ? `<div class="card">${tot('Fuel cost per km', money(fuel / km))}</div>` : ''}<div class="card"><h2>${T('Expenses')}</h2>${es.map(expRow).join('') || empty()}</div><div class="card"><h2>${T('Trips')}</h2>${ts.map(tripRow).join('') || empty()}</div>`;
  },
  driver(id) {
    const d = db.driver[id]; if (!d) { PAGE = 'fleet'; return PAGES.fleet(); }
    const k = K('d_' + id), b = drvBal(id), ts = list('trip').filter(t => t.driverId === id && monthOf(t.date) === MON).sort(byDate), ps = list('dpay').filter(p => p.driverId === id && monthOf(p.date) === MON).sort(byDate), has = db.dpay[MON + '_' + id];
    return `<div class="card"><h2>${esc(d.name)}<button class="btn sm ghost" id="dEdit">${T('Edit')}</button></h2>${kv([['Phone', d.phone], ['Vehicle', V(d.vehicleId).name], ['Monthly salary', num(k.salary) ? money(k.salary) : ''], ['Driving licence number', d.licNo], d.licExp && ['Driving licence ends', niceDay(d.licExp)]])}${tot(b < 0 ? 'Advance with driver' : 'To pay', money(Math.abs(b)), b > 0 ? 'rd' : 'g', 1)}
      <div class="btns"><button class="btn green" id="dPay">${T('Pay driver')}</button>${num(k.salary) && !has ? `<button class="btn ghost" id="dSal">＋ ${T('Add salary of')} ${niceMonth(MON)}</button>` : ''}</div></div>${monthNav()}
    <div class="stats">${stat(1, 'Trips', ts.length)}${stat(4, 'Cylinders delivered', fmt(sum(ts, t => sum(tripCalc(t).rows, r => r.sold))))}</div>
    <div class="card"><h2>${T('Salary and payments')}</h2>${ps.map(p => row(`data-dpay="${p.id}"`, T(p.type === 'salary' ? 'Salary' : 'Paid'), [niceDay(p.date), esc(p.note || '')], `<b class="${p.type === 'salary' ? 'rd' : 'g'}">${money(p.amount)}</b>`)).join('') || empty()}</div><div class="card"><h2>${T('Trips')}</h2>${ts.map(tripRow).join('') || empty()}</div>`;
  }
};
const pName = p => p.type === 'gas' ? T('Gas for filling') : p.name;
const depRow = d => row(`data-dep="${d.id}"`, T(num(d.amount) < 0 ? 'Deposit returned' : 'Deposit taken'), [niceDay(d.date), esc(d.note || '')], `<b class="${num(d.amount) < 0 ? 'rd' : 'g'}">${money(Math.abs(d.amount))}</b>`);
function tripCalc(t) {
  const ss = list('sale').filter(o => o.tripId === t.id && done(o)), its = ss.flatMap(o => o.items).filter(i => P(i.prodId).type === 'cyl'), sold = {}; its.forEach(i => sold[i.prodId] = (sold[i.prodId] || 0) + num(i.qty));
  const ps = [...new Set([...Object.keys(t.out || {}).filter(p => num(t.out[p])), ...Object.keys(sold)])], pay = list('payment').filter(p => p.tripId === t.id), dep = list('deposit').filter(p => p.tripId === t.id), total = sum(ss, o => o.total), cash = sum(pay.filter(p => (p.method || 'Cash') === 'Cash'), p => p.amount) + sum(dep, d => d.amount), all = sum(pay, p => p.amount);
  return { ss, total, cash, other: all - sum(pay.filter(p => (p.method || 'Cash') === 'Cash'), p => p.amount), credit: total - sum(ss, paidOf), emp: sum(its, i => i.back) + sum(list('empty').filter(e => e.tripId === t.id), e => e.qty), empB: sum(Object.values(t.backEmpty || {}), n => n), rows: ps.map(p => { const out = num((t.out || {})[p]), full = num((t.backFull || {})[p]), s = sold[p] || 0; return { p, out, full, sold: s, dif: out - full - s }; }) };
}

/* ---------- Bill ka form ---------- */
const newItem = p => ({ prodId: p || '', qty: 1, rate: p ? rateFor(p, DR && DR.custId) : '', back: p && P(p).type === 'cyl' ? 1 : '', body: '', bodyRate: '' });
const tripsOut = cur => list('trip').filter(t => t.status === 'out' || t.id === cur).sort(byDate);
function newDraft(custId, more) {
  const c = C(custId), first = (cyls()[0] || items()[0]).id, last = list('sale').filter(o => o.custId === custId && custId && done(o) && !o.fill).sort(byDate)[0];
  DR = { status: 'done', custId: c.id || '', cname: c.name || '', cphone: c.phone || '', caddr: c.address || '', date: dayKey(), due: dayKey(), items: [], extra: '', disc: '', note: '', auto: c.regular !== 'yes', paid: '', method: 'Cash', dep: '', prev: '', tripId: '' };
  Object.assign(DR, more || {}); const pr = last ? last.items.map(i => i.prodId).filter(p => db.product[p] && (P(p).type !== 'item' || itemOn())) : []; DR.items = (pr.length ? [...new Set(pr)] : [first]).map(newItem); return DR;
}
function editDraft(o, deliver) { const c = C(o.custId), d = Object.assign(JSON.parse(JSON.stringify(o)), { cname: o.custId ? c.name : o.cname || '', cphone: c.phone || '', caddr: c.address || '', auto: c.regular !== 'yes', paid: '', method: 'Cash', dep: '', prev: '' }); if (deliver) Object.assign(d, { status: 'done', date: dayKey(), was: 'order', _dirty: true }); return d; }
function reqDraft(o, status) { // order link wala order -> bill ya delivery order (wahi entry, id nahi badalti)
  newDraft(o.custId); Object.assign(DR, { id: o.id, status, was: 'order', due: o.due < dayKey() ? dayKey() : o.due, note: o.note || '' });
  const its = o.items.filter(i => db.product[i.prodId]).map(i => Object.assign(newItem(i.prodId), { qty: i.qty, back: status === 'done' ? i.qty : '' })); if (its.length) DR.items = its;
  PAGE = 'form'; ARG = null; render(); scrollTo(0, 0);
}
function editBill(o) { DR = editDraft(o); PAGE = 'form'; ARG = null; render(); scrollTo(0, 0); }
const askPay = d => d.status === 'done' && (!d.id || d.was === 'order');
const prodOpts = () => [...cyls(), ...(db.product[GAS] && (fillOn() || (DR && DR.items && DR.items.some(i => i.prodId === GAS))) ? [gasP()] : []), ...list('product').filter(p => p.type === 'item' && (itemOn() || (DR && DR.items && DR.items.some(i => i.prodId === p.id)))).sort(byName)].map(p => [p.id, pName(p)]);
function itemForm(i, n) {
  const p = P(i.prodId), cy = p.type === 'cyl', f = (k, l) => `<div class="fld"><label for="i${n}${k}">${T(l)}</label><input id="i${n}${k}" type="number" inputmode="decimal" min="0" step="any" data-i="${n}" data-k="${k}" value="${esc(i[k])}"></div>`;
  return `<div class="item"><div class="ih"><b>${T('Item')} ${n + 1}</b>${DR.items.length > 1 ? `<button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button>` : ''}</div>
    <div class="fld"><select data-i="${n}" data-k="prodId" aria-label="${T('Item')}">${opts(prodOpts(), i.prodId, i.prodId ? undefined : T('Select'))}</select></div>
    <div class="${cy && DR.status === 'done' ? 'three' : 'two'}">${f('qty', cy ? 'Full given' : p.type === 'gas' ? 'Weight (kg)' : 'Quantity')}${f('rate', 'Rate')}${cy && DR.status === 'done' ? f('back', 'Empty received') : ''}</div>
    ${cy ? (num(i.body) || i.sb ? `<div class="two">${f('body', 'Cylinder also sold')}${f('bodyRate', 'Price of 1 cylinder')}</div>` : `<button class="lnk" data-sb="${n}">＋ ${T('Customer is also buying the cylinder')}</button>`) : ''}
    <div class="amt" id="amt${n}"></div></div>`;
}
PAGES.form = () => {
  const o = DR, c = C(o.custId), tr = fleetOn() ? tripsOut(o.tripId) : [], ord = o.status === 'order', h = o.custId ? heldTxt(o.custId) : '', b = o.custId ? custBal(o.custId) : 0;
  return `<div class="card"><div class="fld"><label for="d_cname">${T('Customer name')}</label><input id="d_cname" autocomplete="off" value="${esc(o.cname)}" placeholder="${T('Cash customer')}"></div><div class="sug" id="sug"></div>
      ${c.id && (b || h) ? `<p class="hint">${b ? T(b > 0 ? 'Balance' : 'Advance') + ': <b>' + money(Math.abs(b)) + '</b> ' : ''}${h ? CY + ' ' + esc(h) : ''}</p>` : ''}
      <div class="two"><div class="fld"><label for="d_cphone">${T('WhatsApp number')}</label><input id="d_cphone" type="tel" value="${esc(o.cphone)}" placeholder="03XX XXXXXXX"></div><div class="fld"><label for="d_date">${T(ord ? 'Deliver on' : 'Date')}</label><input id="d_date" type="date" value="${esc(ord ? o.due : o.date)}"></div></div>
      ${ord || !c.id && o.cname ? `<div class="fld"><label for="d_caddr">${T('Address')}</label><input id="d_caddr" value="${esc(o.caddr)}"></div>` : ''}
      ${tr.length && !ord ? `<div class="fld"><label for="d_tripId">🚚 ${T('Trip')}</label><select id="d_tripId">${opts(tr.map(t => [t.id, '#' + t.no + ' ' + (V(t.vehicleId).name || '') + ' · ' + (D(t.driverId).name || '')]), o.tripId, T('From the shop'))}</select></div>` : ''}</div>
    <div class="card"><h2>${T('Items')}</h2>${o.items.map(itemForm).join('')}<button class="btn ghost full" id="dAdd">＋ ${T('Add item')}</button></div>
    <div class="card"><div class="two"><div class="fld"><label for="d_extra">${T('Delivery charges')}</label><input id="d_extra" type="number" inputmode="decimal" min="0" value="${esc(o.extra)}"></div><div class="fld"><label for="d_disc">${T('Discount')}</label><input id="d_disc" type="number" inputmode="decimal" min="0" value="${esc(o.disc)}"></div></div>
      ${tot('Total', '<span id="dTot"></span>', '', 1)}
      ${askPay(o) && c.id && b > 0 ? `<div class="old" id="oldBox"><b>${T('Old balance')}: ${money(b)}</b><small>${owesTxt(owes(c.id))}</small><div class="fld"><label for="d_prev">${T('Old payment received now')}</label><input id="d_prev" type="number" inputmode="decimal" min="0" value="${esc(o.prev)}"></div><div class="chips">${owes(c.id).un.length > 1 ? `<button data-prev="${owes(c.id).un[0].a}">${T('Oldest bill')} · ${money(owes(c.id).un[0].a)}</button>` : ''}<button data-prev="${b}">${T('Full old balance')} · ${money(b)}</button></div></div>` : ''}
      ${askPay(o) ? `<div class="two"><div class="fld"><label for="d_paid">${T('Received now')}</label><input id="d_paid" type="number" inputmode="decimal" min="0" value="${esc(o.paid)}"></div><div class="fld"><label for="d_method">${T('Method')}</label><select id="d_method">${opts(tOpts(METHODS), o.method)}</select></div></div><div class="chips"><button id="dFull">${T('Full amount')}</button><button id="dNone">${T('Nothing (credit)')}</button></div>
      ${depOn() ? `<div class="fld"><label for="d_dep">${T('Security deposit taken for cylinder')}</label><input id="d_dep" type="number" inputmode="decimal" min="0" value="${esc(o.dep)}"></div>` : ''}` : ord ? '' : `<p class="hint">${T('Change payments from the bill page.')}</p>`}
      <div class="fld"><label for="d_note">${T('Note')}</label><input id="d_note" value="${esc(o.note)}"></div>
      <button class="btn full" id="dSave">${T(ord ? 'Save delivery order' : 'Save bill')}</button>${!o.id ? `<button class="btn ghost full" id="dMode" style="margin-top:8px">${T(ord ? 'Make a bill now' : '📦 Deliver later (order)')}</button>` : ''}</div>`;
};
function drawTotals() { DR.items.forEach((i, n) => { $('amt' + n).textContent = money(amtOf(i)); }); const t = totalOf(DR); $('dTot').textContent = money(t); if (askPay(DR) && DR.auto) { DR.paid = t; $('d_paid').value = t; } }
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
function wireForm() {
  const box = $('main'), set = (k, v) => { DR[k] = v; DR._dirty = true; };
  ['cname', 'cphone', 'caddr', 'extra', 'disc', 'note', 'paid', 'dep', 'prev'].forEach(k => { const el = $('d_' + k); if (el) el.oninput = () => { set(k, el.value); if (k === 'paid') DR.auto = false; if (k === 'cname' || k === 'cphone') { DR.custId = ''; DR.prev = ''; if ($('oldBox')) $('oldBox').remove(); suggest(DR.cname, DR.cphone, pickCust); } if (k === 'extra' || k === 'disc') drawTotals(); }; });
  $('d_date').onchange = () => set(DR.status === 'order' ? 'due' : 'date', $('d_date').value || dayKey());
  ['method', 'tripId'].forEach(k => { const el = $('d_' + k); if (el) el.onchange = () => set(k, el.value); });
  box.querySelectorAll('[data-i]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => {
    const i = DR.items[+el.dataset.i], k = el.dataset.k, was = num(i.qty); i[k] = el.value; DR._dirty = true;
    if (k === 'prodId') { DR.items[+el.dataset.i] = Object.assign(newItem(el.value), { qty: i.qty, back: P(el.value).type === 'cyl' ? i.qty : '' }); return render(); }
    if (k === 'qty' && P(i.prodId).type === 'cyl' && DR.status === 'done' && num(i.back) === Math.max(0, was - num(i.body))) { i.back = Math.max(0, num(i.qty) - num(i.body)); const b = $('i' + el.dataset.i + 'back'); if (b) b.value = i.back; }
    if (k === 'body') { i.back = Math.max(0, num(i.qty) - num(i.body)); const b = $('i' + el.dataset.i + 'back'); if (b) b.value = i.back; }
    drawTotals();
  });
  box.querySelectorAll('[data-irem]').forEach(b => b.onclick = () => { DR.items.splice(+b.dataset.irem, 1); DR._dirty = true; render(); });
  box.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { const i = DR.items[+b.dataset.sb]; i.sb = 1; i.body = num(i.qty); i.back = 0; DR._dirty = true; render(); });
  $('dAdd').onclick = () => { const used = DR.items.map(i => i.prodId), nx = prodOpts().find(([p]) => !used.includes(p)); DR.items.push(newItem((nx || prodOpts()[0])[0])); DR._dirty = true; render(); };
  if ($('dFull')) { $('dFull').onclick = () => { DR.auto = true; drawTotals(); }; $('dNone').onclick = () => { DR.auto = false; DR.paid = 0; $('d_paid').value = 0; }; }
  box.querySelectorAll('[data-prev]').forEach(b => b.onclick = () => { set('prev', b.dataset.prev); $('d_prev').value = b.dataset.prev; });
  if ($('dMode')) $('dMode').onclick = () => { DR.status = DR.status === 'order' ? 'done' : 'order'; DR._dirty = true; render(); };
  $('dSave').onclick = saveDraft; drawTotals();
}
function suggest(nm, ph, pick) {
  const n = String(nm).trim().toLowerCase(), p = normPh(ph), cs = n.length < 2 && p.length < 4 ? [] : list('customer').filter(c => (n.length > 1 && String(c.name).toLowerCase().includes(n)) || (p.length > 3 && normPh(c.phone).includes(p))).slice(0, 4);
  $('sug').innerHTML = cs.map(c => `<button data-sug="${c.id}">👤 <b>${esc(c.name)}</b> ${esc(c.phone || '')} ${custBal(c.id) > 0 ? '· ' + T('Balance') + ' ' + money(custBal(c.id)) : ''}</button>`).join('');
  $('sug').querySelectorAll('button').forEach(b => b.onclick = () => pick(C(b.dataset.sug)));
}
function pickCust(c) { Object.assign(DR, { custId: c.id, prev: '', cname: c.name, cphone: c.phone || '', caddr: c.address || '', auto: c.regular !== 'yes', _dirty: true }); if (!DR.auto) DR.paid = ''; DR.items.forEach(i => i.rate = rateFor(i.prodId, c.id) || i.rate); render(); }
/* Naam/number se customer: pehle se ho to wohi, warna naya */
function custFor(name, phone, addr) {
  const ph = normPh(phone), all = list('customer'), low = name.toLowerCase(), same = all.filter(c => ph && normPh(c.phone) === ph), ex = same.find(c => c.name.trim().toLowerCase() === low) || (!ph && all.find(c => c.name.trim().toLowerCase() === low));
  if (ex) return ex.id;
  if (same[0] && confirm(T('This number is already saved for') + ': ' + same[0].name + '. ' + T('Use that customer?'))) return same[0].id;
  return put('customer', { name, phone: phone.trim(), address: (addr || '').trim(), type: 'home', regular: 'no', open: 0 }).id;
}
function saveDraft() {
  const d = DR, name = d.cname.trim(), its = d.items.filter(i => i.prodId && num(i.qty) > 0).map(i => ({ prodId: i.prodId, qty: num(i.qty), rate: num(i.rate), back: P(i.prodId).type === 'cyl' && d.status === 'done' ? num(i.back) : 0, body: num(i.body), bodyRate: num(i.bodyRate) }));
  if (!its.length) return toast('Write how many');
  if (its.some(i => !(i.rate > 0))) return toast('Rate is missing');
  if (its.some(i => i.back < 0 || i.body < 0 || i.bodyRate < 0) || num(d.extra) < 0 || num(d.disc) < 0 || num(d.paid) < 0 || num(d.dep) < 0 || num(d.prev) < 0) return toast('Amount cannot be negative');
  if (its.some(i => i.body > i.qty)) return toast('Cylinders sold are more than cylinders given');
  const tmp = Object.assign({}, d, { items: its }), total = totalOf(tmp), paid = askPay(d) ? num(d.paid) : 0, dep = askPay(d) ? num(d.dep) : 0, prev = askPay(d) && d.custId ? num(d.prev) : 0; if (total < 0) return toast('Discount is more than the total');
  const was = d.id && !askPay(d) ? paidOf(d) : 0, full = was > 0 && was === num(db.sale[d.id].total); // poora paid bill badla to mili raqam bhi badle
  const need = m => { $('d_cname').focus(); toast(m); };
  if (!name) {
    if (d.status === 'order') return need('Write the customer name');
    if (its.some(i => P(i.prodId).type === 'cyl' && i.qty !== i.back + i.body) || dep) return need('Write the customer name, a cylinder is still with them');
    if (askPay(d) ? paid < total : !full && total > was) return need('Write the customer name for credit');
  }
  if (paid > total && !confirm(T('Received amount is more than the bill. Save anyway?'))) return;
  if (prev > custBal(d.custId) && prev && !confirm(T('This is more than the old balance. Save anyway?'))) return;
  if (d.status === 'done') { // pehle se done bill ki apni miqdar wapas gin kar
    const old = d.id && db.sale[d.id].status === 'done' ? db.sale[d.id].items : [], nd = {}; its.forEach(i => nd[i.prodId] = (nd[i.prodId] || 0) + i.qty); old.forEach(i => { if (i.prodId in nd) nd[i.prodId] -= num(i.qty); });
    const sh = Object.keys(nd).filter(p => nd[p] > 0 && nd[p] > fullOf(p)); if (sh.length && !confirm(T('This is more than the stock. Save anyway?') + '\n' + sh.map(p => pName(P(p)) + ': ' + fmtQ(fullOf(p))).join('\n'))) return;
  }
  const fixPay = full && total !== was && (!name || confirm(T('This bill was fully paid. Change the received amount too?')));
  const cid = d.custId || (name ? custFor(name, d.cphone, d.caddr) : ''), old = d.id ? db.sale[d.id] : null;
  if (cid && d.custId && normPh(d.cphone) && !C(cid).phone) put('customer', Object.assign(C(cid), { phone: d.cphone.trim() }));
  const o = Object.assign({}, old || {}, { no: old && old.no || nextNo('sale'), status: d.status, custId: cid, date: d.date || dayKey(), items: its, extra: num(d.extra), disc: num(d.disc), total, note: d.note.trim(), tripId: d.status === 'done' ? d.tripId || '' : '' }); if (d.status === 'order') o.due = d.due || dayKey();
  if (old && old.fill) o.fill = its.every(i => i.prodId === GAS);
  put('sale', o);
  if (old && !askPay(d)) ['payment', 'deposit'].forEach(k => list(k).filter(p => (p.saleId === o.id || p.withSale === o.id) && (p.custId !== cid || (p.tripId || '') !== o.tripId)).forEach(p => put(k, Object.assign(p, { custId: cid, tripId: o.tripId }))));
  if (fixPay) { let left = total - was; list('payment').filter(p => p.saleId === o.id).sort((a, b) => num(b.amount) - num(a.amount)).forEach(p => { if (!left) return; const n = num(p.amount) + left; if (n > 0) { left = 0; put('payment', Object.assign(p, { amount: n })); } else { left = n; del('payment', p.id); } }); }
  if (paid) put('payment', { custId: cid, saleId: o.id, amount: paid, method: d.method, date: o.date, tripId: o.tripId, note: '' });
  if (prev) put('payment', { custId: cid, saleId: '', withSale: o.id, amount: prev, method: d.method, date: o.date, tripId: o.tripId, note: '' });
  if (dep) put('deposit', { custId: cid, saleId: o.id, amount: dep, date: o.date, tripId: o.tripId, note: '' });
  DR = null; toast('Saved'); PAGE = 'sale'; go('sale', o.id);
}

/* ---------- Gas bharna: Rs ya kg ---------- */
function fillCalc() { const rate = num(rateFor(GAS, FL.custId)), v = Math.max(0, num(FL.val)); return FL.by === 'rs' ? { rate, amt: Math.round(v), kg: rate ? r3(v / rate) : 0 } : { rate, amt: Math.round(v * rate), kg: r3(v) }; }
function wireFill() {
  if (!$('fVal')) return;
  const draw = () => { const x = fillCalc(); $('fRes').innerHTML = x.amt ? `<b>${fmtQ(x.kg)} ${T('kg')}</b><span>=</span><b>${money(x.amt)}</b>` : `<span>${T('Write rupees or kg')}</span>`; };
  $('fVal').oninput = () => { FL.val = $('fVal').value; draw(); };
  document.querySelectorAll('[data-amt]').forEach(b => b.onclick = () => { FL.val = b.dataset.amt; $('fVal').value = FL.val; draw(); });
  document.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { if (FL.by === b.dataset.by) return; const x = fillCalc(); FL.by = b.dataset.by; FL.val = x.amt ? (FL.by === 'rs' ? x.amt : x.kg) : ''; render(); });
  $('fName').oninput = () => { FL.name = $('fName').value; const had = FL.custId; FL.custId = ''; if (had) draw(); suggest(FL.name, FL.name, c => { FL.custId = c.id; FL.name = c.name; render(); }); };
  $('fCredit').onchange = () => { FL.credit = $('fCredit').checked; };
  $('fSave').onclick = () => {
    const x = fillCalc(), name = FL.name.trim(); if (!x.rate) return toast('Rate is missing'); if (!(x.kg > 0)) { $('fVal').focus(); return toast('Write rupees or kg'); }
    if (FL.credit && !name) { $('fName').focus(); return toast('Write the customer name for credit'); }
    if (x.kg > fullOf(GAS) && !confirm(T('Gas for filling is less than this. Did you open a new cylinder? Save anyway?'))) return;
    const cid = FL.custId || (name ? custFor(name, '', '') : ''), t = dayKey();
    // Rs mein likha ho to bill bilkul utne ka: farq discount/extra mein nahi, rate x kg gol ho kar wohi aata hai
    const o = put('sale', { no: nextNo('sale'), status: 'done', fill: true, custId: cid, date: t, items: [{ prodId: GAS, qty: x.kg, rate: x.rate, back: 0, body: 0, bodyRate: 0 }], extra: 0, disc: 0, total: x.amt, note: '', tripId: '' });
    if (!FL.credit) put('payment', { custId: cid, saleId: o.id, amount: x.amt, method: 'Cash', date: t, tripId: '', note: '' });
    FL = { by: FL.by, val: '', name: '', custId: '', credit: false }; toast('Saved'); render(); scrollTo(0, 0);
  };
  draw();
}

/* ---------- Khareed ka form ---------- */
/* Aam khareed: har size ki ek line (jo khali ho wo save nahi hoti). nw = "Naye cylinder khareedna": naye cylinder aur doosri cheezein (Irum 25 Dec).
   em = baghair gas ke naye cylinder: save mein out minus, yani khali cylinder barhte hain aur company ke saath hisaab nahi badalta. */
const newLine = p => ({ prodId: p || '', qty: '', rate: p ? Math.round(cx().avg[p]) || '' : '', out: '', body: '', bodyRate: '', em: '' });
const purLine = i => i.em && P(i.prodId).type === 'cyl' ? { prodId: i.prodId, qty: 0, rate: 0, out: -num(i.body), body: num(i.body), bodyRate: num(i.bodyRate) } : { prodId: i.prodId, qty: num(i.qty), rate: num(i.rate), out: num(i.out), body: num(i.body), bodyRate: num(i.bodyRate) };
function editPurchase(p) {
  const d = JSON.parse(JSON.stringify(p)), ids = d.lines.map(i => i.prodId); d.lines.forEach(i => i.em = num(i.out) < 0 ? '1' : '');
  d.nw = d.lines.some(i => num(i.body) || P(i.prodId).type !== 'cyl') || new Set(ids).size < ids.length; if (!d.nw) cyls().forEach(c => { if (!ids.includes(c.id)) d.lines.push(newLine(c.id)); });
  DR = d; PAGE = 'pform'; render(); scrollTo(0, 0);
}
function newPurchase(suppId, nw) { const ss = list('supplier'); return { suppId: suppId || (ss.length === 1 ? ss[0].id : ''), date: dayKey(), billNo: '', nw: !!nw, lines: nw || !cyls().length ? [newLine((cyls()[0] || items()[0]).id)] : cyls().map(p => newLine(p.id)), extra: '', paid: '', method: 'Cash', note: '' }; }
PAGES.pform = () => {
  const o = DR, nw = o.nw, po = [...cyls(), ...list('product').filter(p => p.type === 'item' && (itemOn() || o.lines.some(i => i.prodId === p.id))).sort(byName)].map(p => [p.id, p.name]);
  return `<div class="card"><div class="fld"><label for="u_suppId">${T('Supplier')} *</label><select id="u_suppId">${opts(list('supplier').sort(byName).map(s => [s.id, s.name]), o.suppId, T('Select'))}</select></div><button class="lnk" id="uSupp">＋ ${T('Add supplier')}</button>
      <div class="two"><div class="fld"><label for="u_date">${T('Date')}</label><input id="u_date" type="date" value="${esc(o.date)}"></div><div class="fld"><label for="u_billNo">${T('Supplier bill number')}</label><input id="u_billNo" value="${esc(o.billNo)}"></div></div></div>
    <div class="card"><h2>${T('Items')}</h2>${o.lines.map((i, n) => { const cy = P(i.prodId).type === 'cyl', f = (k, l) => `<div class="fld"><label for="l${n}${k}">${T(l)}</label><input id="l${n}${k}" type="number" inputmode="decimal" min="0" step="any" data-i="${n}" data-k="${k}" value="${esc(i[k])}"></div>`; return `<div class="item"><div class="ih"><b>${nw ? T('Item') + ' ' + (n + 1) : CY + ' ' + esc(P(i.prodId).name)}</b>${nw && o.lines.length > 1 ? `<button class="x" data-irem="${n}" aria-label="${T('Delete')}">✕</button>` : ''}</div>${nw ? `<div class="fld"><select data-i="${n}" data-k="prodId" aria-label="${T('Item')}">${opts(po, i.prodId)}</select></div>` : ''}
      ${!cy ? `<div class="two">${f('qty', 'Quantity')}${f('rate', 'Buying rate')}</div>` : !nw ? `<div class="three">${f('qty', 'Full received')}${f('rate', 'Buying rate')}${f('out', 'Empty given')}</div>`
        : `<div class="fld"><label for="l${n}em">${T('New cylinders came')}</label><select id="l${n}em" data-i="${n}" data-k="em">${opts([['', T('With gas')], ['1', T('Without gas (empty)')]], i.em || '')}</select></div>${i.em ? '' : `<div class="two">${f('qty', 'Full received')}${f('rate', 'Buying rate of gas')}</div>`}<div class="two">${f('body', 'New cylinders bought')}${f('bodyRate', 'Price of 1 cylinder')}</div>${!i.em && num(i.out) ? f('out', 'Empty given') : ''}`}<div class="pend" id="pend${n}"></div><div class="amt" id="amt${n}"></div></div>`; }).join('')}${nw ? `<button class="btn ghost full" id="uAdd">＋ ${T('Add item')}</button>` : ''}</div>
    <div class="card"><div class="fld"><label for="u_extra">${T('Freight')}</label><input id="u_extra" type="number" inputmode="decimal" min="0" value="${esc(o.extra)}"></div>${tot('Total', '<span id="dTot"></span>', '', 1)}
      ${o.id ? '' : `<div class="two"><div class="fld"><label for="u_paid">${T('Paid now')}</label><input id="u_paid" type="number" inputmode="decimal" min="0" value="${esc(o.paid)}"></div><div class="fld"><label for="u_method">${T('Method')}</label><select id="u_method">${opts(tOpts(METHODS), o.method)}</select></div></div>`}
      <div class="fld"><label for="u_note">${T('Note')}</label><input id="u_note" value="${esc(o.note)}"></div><button class="btn full" id="uSave">${T('Save')}</button></div>`;
};
const purTotal = o => sum(o.lines, amtOf) + num(o.extra);
function wirePurchase() {
  const box = $('main'), draw = () => { const L = DR.lines.map(purLine); L.forEach((i, n) => { $('amt' + n).textContent = money(amtOf(i)); const old = DR.id ? sum((db.purchase[DR.id] || {}).lines || [], x => x.prodId === i.prodId && db.purchase[DR.id].suppId === DR.suppId ? num(x.out) + num(x.body) - num(x.qty) : 0) : 0, x = P(i.prodId).type === 'cyl' && DR.suppId ? r3(num((ix().supE[DR.suppId] || {})[i.prodId]) - old + sum(L.filter(l => l.prodId === i.prodId), l => num(l.out) + num(l.body) - num(l.qty))) : 0; $('pend' + n).textContent = x ? T('After this entry') + ': ' + pendTxt(x) : ''; }); $('dTot').textContent = money(purTotal({ lines: L, extra: DR.extra })); };
  ['suppId', 'date', 'billNo', 'extra', 'paid', 'method', 'note'].forEach(k => { const el = $('u_' + k); if (el) el.oninput = el.onchange = () => { DR[k] = el.value; DR._dirty = true; if (k === 'extra' || k === 'suppId') draw(); }; });
  box.querySelectorAll('[data-i]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const n = +el.dataset.i, i = DR.lines[n], k = el.dataset.k, was = num(i.qty); DR._dirty = true; if (k === 'em') { i.em = el.value; i.body = i.body || i.qty; return render(); } if (k === 'qty' && DR.nw && P(i.prodId).type === 'cyl' && num(i.body) === was) { i.body = el.value; $('l' + n + 'body').value = el.value; } if (k === 'prodId') { DR.lines[n] = Object.assign(newLine(el.value), P(el.value).type === 'cyl' ? { qty: i.qty, out: i.out, em: i.em, body: i.body, bodyRate: i.bodyRate } : { qty: i.qty }); return render(); } i[k] = el.value; draw(); });
  box.querySelectorAll('[data-irem]').forEach(b => b.onclick = () => { DR.lines.splice(+b.dataset.irem, 1); DR._dirty = true; render(); });
  if ($('uAdd')) $('uAdd').onclick = () => { const used = DR.lines.map(i => i.prodId), all = [...cyls(), ...items()], nx = all.find(p => !used.includes(p.id)) || all[0]; DR.lines.push(newLine(nx.id)); DR._dirty = true; render(); };
  $('uSupp').onclick = () => supplierForm(null, id => { DR.suppId = id; DR._dirty = true; });
  $('uSave').onclick = () => {
    const d = DR, bad = d.lines.some(i => ['qty', 'rate', 'out', 'body', 'bodyRate'].some(k => !(i.em && k === 'out') && num(i[k]) < 0)), ls = d.lines.map(purLine).filter(i => i.qty || i.out || i.body);
    if (!d.suppId) { $('u_suppId').focus(); return toast('Choose the supplier'); } if (!ls.length) return toast('Write how many');
    if (ls.some(i => (i.qty && !(i.rate > 0)) || (i.out < 0 && !(i.bodyRate > 0)))) return toast('Rate is missing'); if (bad || num(d.extra) < 0 || num(d.paid) < 0) return toast('Amount cannot be negative');
    if (ls.some(i => i.out >= 0 && i.body > i.qty)) return toast('New cylinders are more than full cylinders received');
    const wasOut = {}; ((db.purchase[d.id] || {}).lines || []).forEach(i => wasOut[i.prodId] = (wasOut[i.prodId] || 0) + num(i.out)); const out = {}; ls.forEach(i => out[i.prodId] = (out[i.prodId] || 0) + i.out);
    if (Object.keys(out).some(p => out[p] - (wasOut[p] || 0) > Math.max(0, empOf(p))) && !confirm(T('This is more than the empty cylinders in the shop. Save anyway?'))) return;
    const o = put('purchase', Object.assign({}, d.id ? db.purchase[d.id] : {}, { suppId: d.suppId, date: d.date || dayKey(), billNo: d.billNo.trim(), lines: ls, extra: num(d.extra), note: d.note.trim(), total: purTotal({ lines: ls, extra: d.extra }) }));
    putLoad(o); if (!d.id && num(d.paid)) put('spay', { suppId: o.suppId, purchId: o.id, amount: num(d.paid), method: d.method, date: o.date, note: '' });
    DR = null; toast('Saved'); PAGE = 'purchase'; go('purchase', o.id);
  };
  draw();
}
/* load = khareed ki sirf ginti (rate nahi): staff ke phone par stock sahi rahe magar khareed rate na dikhe */
function putLoad(o) { put('load', { id: o.id, date: o.date, lines: o.lines.map(i => ({ prodId: i.prodId, qty: i.qty, out: i.out })) }); }

/* ---------- Chhote form ---------- */
const payF = (l, req) => ({ row: [{ k: 'amount', l, type: 'number', req }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] });
const tripF = cur => fleetOn() && tripsOut(cur).length ? [{ k: 'tripId', l: 'Trip', type: 'select', opts: tripsOut(cur).map(t => [t.id, '#' + t.no + ' ' + (V(t.vehicleId).name || '')]), blank: 'In the shop' }] : [];
const custOpts = score => list('customer').sort((a, b) => (score(b) > 0) - (score(a) > 0) || byName(a, b)).map(c => [c.id, c.name + (score(c) > 0 ? ' (' + (score === balS ? money(score(c)) : heldTxt(c.id)) + ')' : '')]);
const balS = c => custBal(c.id), heldS = c => heldN(c.id);
const used = (k, id, kinds) => kinds.some(x => list(x).some(a => a[k] === id));
const noDel = () => { toast('This has records, so it cannot be deleted.'); return false; };
function paymentForm(custId, saleId, p) {
  if (!custId && !p && !list('customer').length) return toast('First add a customer');
  const bal = custId ? custBal(custId) : 0, dir = p && num(p.amount) < 0 ? 'out' : 'in';
  openForm(T(p ? 'Edit' : 'Receive payment') + (custId ? ' · ' + T(bal < 0 ? 'Advance' : 'Balance') + ' ' + money(Math.abs(bal)) : ''), [...(custId || p ? [] : [{ k: 'custId', l: 'Customer', type: 'select', opts: custOpts(balS), blank: 'Select', req: true }]), payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'dir', l: 'Payment type', type: 'select', opts: [['in', T('Received')], ['out', T('Returned to customer')]] }] }, ...tripF(p && p.tripId), { k: 'note', l: 'Note' }],
    p ? Object.assign({}, p, { amount: Math.abs(p.amount), dir }) : { date: dayKey(), dir: bal < 0 ? 'out' : 'in' }, v => {
      const cid = custId || v.custId || '', amt = v.dir === 'out' ? -v.amount : v.amount, was = p ? num(p.amount) : 0;
      if (cid && v.dir === 'in' && amt - was > Math.max(0, custBal(cid)) && !confirm(T('Amount is more than the balance. Save anyway?'))) return false;
      put('payment', Object.assign({ saleId: saleId || '' }, p || {}, { custId: cid, amount: amt, method: v.method, date: v.date, note: v.note, tripId: v.tripId ?? (p ? p.tripId : '') ?? '' }));
    }, p && isOwner() ? () => del('payment', p.id) : null);
}
function emptyForm(custId, e) {
  if (!cyls().length) return toast('First add a cylinder in Stock'); if (!custId && !list('customer').length) return toast('First add a customer');
  const h = custId ? heldOf(custId).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0] : null;
  openForm(T('Empty received') + (custId ? ' · ' + C(custId).name : ''), [...(custId ? [] : [{ k: 'custId', l: 'Customer', type: 'select', opts: custOpts(heldS), blank: 'Select', req: true, onchange: id => { const x = heldOf(id).filter(y => y[1] > 0)[0]; if (x) { $('f_prodId').value = x[0]; $('f_qty').value = x[1]; } } }]), { row: [{ k: 'prodId', l: 'Cylinder', type: 'select', opts: cyls().map(p => [p.id, p.name]) }, { k: 'qty', l: 'Quantity', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, ...tripF(e && e.tripId), { k: 'note', l: 'Note' }],
    e || { date: dayKey(), prodId: h ? h[0] : cyls()[0].id, qty: h ? h[1] : '' }, v => {
      const cid = custId || v.custId, had = e && e.prodId === v.prodId ? num(e.qty) : 0, hv = num((ix().held[cid] || {})[v.prodId]) + had;
      if (v.qty > hv && !confirm(T('This customer has fewer cylinders in the record. Save anyway?'))) return false; put('empty', Object.assign({}, e || {}, v, { custId: cid }));
    }, e && isOwner() ? () => del('empty', e.id) : null);
}
function depositForm(custId, d) {
  const have = ix().dep[custId] || 0;
  openForm(T('Security deposit') + ' · ' + money(have), [{ row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'dir', l: 'Type', type: 'select', opts: [['in', T('Deposit taken')], ['out', T('Deposit returned')]] }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], d ? Object.assign({}, d, { amount: Math.abs(d.amount), dir: num(d.amount) < 0 ? 'out' : 'in' }) : { date: dayKey() }, v => {
    if (v.dir === 'out' && v.amount > have - (d ? num(d.amount) : 0)) { toast('This is more than the deposit'); return false; }
    put('deposit', Object.assign({ custId, saleId: '', tripId: '' }, d || {}, { amount: v.dir === 'out' ? -v.amount : v.amount, date: v.date, note: v.note }));
  }, d && isOwner() ? () => del('deposit', d.id) : null);
}
function openingForm(prodId) {
  const cs = cyls().filter(p => num(p.kg)); if (!cs.length) return toast('First add a cylinder in Stock');
  const calc = () => { $('f_kg').value = r3(num(P($('f_prodId').value).kg) * num($('f_qty').value)); }, p0 = prodId && prodId !== GAS ? prodId : (cs.find(p => fullOf(p.id) > 0) || cs[0]).id;
  openForm(T('Open a big cylinder'), [{ k: 'prodId', l: 'Cylinder', type: 'select', opts: cs.map(p => [p.id, p.name + ' (' + fmt(fullOf(p.id)) + ' ' + T('Full') + ')']), onchange: calc }, { row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true, onchange: calc }, { k: 'kg', l: 'Total gas (kg)', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }],
    { prodId: p0, qty: 1, kg: num(P(p0).kg), date: dayKey() }, v => { if (v.qty > fullOf(v.prodId) && !confirm(T('This is more than the stock. Save anyway?'))) return false; put('opening', v); });
}
function gasForm() {
  openForm(T('Gas for filling'), [{ k: 'rate', l: 'Rate of 1 kg', type: 'number', req: true }, ...(db.product[GAS] ? [] : [{ k: 'openFull', l: 'Gas in the filling cylinder now (kg)', type: 'number' }]), { k: 'low', l: 'Warn when less than', type: 'number' }], db.product[GAS] || { low: 10 }, v => { put('product', Object.assign({ id: GAS, type: 'gas', name: 'Gas for filling' }, db.product[GAS] || {}, v)); });
}
const SIZES = [45.4, 35, 15, 11.8, 10, 8, 6, 5, 4, 3, 2]; // Pakistan ke aam LPG size (kg)
function productForm(p, type) {
  if (p && p.type === 'gas') return gasForm(); const cy = (p ? p.type : type) === 'cyl', k = p ? K(p.id) : {};
  openForm(T(p ? 'Edit' : cy ? 'Add cylinder' : 'Add item'), [...(cy && !p ? [{ k: 'size', l: 'Standard sizes', type: 'select', opts: [...SIZES.map(n => [n, n + ' kg']), ['', T('Other size')]], onchange: v => { $('f_name').value = v ? v + ' kg' : ''; $('f_kg').value = v; if (!v) $('f_name').focus(); } }] : []), { k: 'name', l: 'Name', req: true, ph: cy ? '45.4 kg' : '' }, { row: [...(cy ? [{ k: 'kg', l: 'Gas weight (kg)', type: 'number', req: true }] : []), { k: 'rate', l: 'Sale rate', type: 'number', req: true }] }, { row: [{ k: 'openFull', l: p ? (cy ? 'Full at start' : 'Stock at start') : cy ? 'Full in the shop now' : 'Stock in hand', type: 'number' }, ...(cy ? [{ k: 'openEmpty', l: p ? 'Empty at start' : 'Empty in the shop now', type: 'number' }] : [])] }, { row: [{ k: 'openRate', l: 'Buying rate', type: 'number' }, { k: 'low', l: 'Warn when less than', type: 'number' }] }, ...(cy ? [{ k: 'body', l: 'Buying price of an empty cylinder', type: 'number' }] : [])],
    p ? Object.assign({}, p, { openRate: k.openRate, body: k.body }) : cy ? { size: 45.4, name: '45.4 kg', kg: 45.4 } : {}, v => {
      delete v.size; if (!p && list('product').some(x => x.type === (cy ? 'cyl' : 'item') && x.name.trim().toLowerCase() === v.name.toLowerCase())) { toast('This name is already added.'); return false; }
      const c = { openRate: v.openRate, body: v.body || '' }; delete v.openRate; delete v.body; const n = put('product', Object.assign({ type: cy ? 'cyl' : 'item' }, p || {}, v)); put('cost', Object.assign({}, K(n.id), c, { id: n.id }));
    }, p ? () => { const inL = (kd, f) => list(kd).some(o => (o[f] || []).some(i => i.prodId === p.id)); if (inL('sale', 'items') || inL('load', 'lines') || used('prodId', p.id, ['empty', 'opening', 'adjust'])) return noDel(); del('product', p.id); if (db.cost[p.id]) del('cost', p.id); PAGE = 'stock'; } : null);
}
function adjustForm(id) {
  const cy = P(id).type === 'cyl', f = fullOf(id), e = empOf(id);
  openForm(T(id === GAS ? 'Correct gas weight' : 'Correct count') + ' · ' + pName(P(id)), [{ row: [{ k: 'full', l: cy ? 'Full in the shop now' : id === GAS ? 'Gas left now (kg)' : 'Stock in hand', type: 'number', req: true, zero: true }, ...(cy ? [{ k: 'empty', l: 'Empty in the shop now', type: 'number', req: true, zero: true }] : [])] }, { k: 'note', l: 'Reason' }], { full: Math.max(0, f), empty: Math.max(0, e) }, v => { const a = r3(v.full - f), b = cy ? r3(v.empty - e) : 0; if (a || b) put('adjust', { prodId: id, full: a, empty: b, date: dayKey(), note: v.note }); });
}
function customerForm(c) {
  openForm(T(c ? 'Edit' : 'Add customer'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'type', l: 'Type', type: 'select', opts: mOpts(CTYPES) }] }, { k: 'address', l: 'Address' }, { row: [{ k: 'regular', l: 'Permanent customer', type: 'select', opts: [['no', T('No')], ['yes', T('Yes')]] }, { k: 'open', l: 'Old balance', type: 'number' }] }, ...cyls().map(p => ({ k: 'h_' + p.id, l: 'Our cylinders already with customer', sfx: ' · ' + p.name, type: 'number' })), { k: 'note', l: 'Note' }],
    c ? Object.assign({}, c, Object.fromEntries(Object.entries(c.openEmp || {}).map(([p, n]) => ['h_' + p, n]))) : {}, v => { const h = {}; Object.keys(v).filter(k => k.startsWith('h_')).forEach(k => { if (num(v[k])) h[k.slice(2)] = num(v[k]); delete v[k]; }); const n = put('customer', Object.assign({}, c || {}, v, { openEmp: h })); PAGE = 'customer'; ARG = n.id; },
    c && isOwner() ? () => { if (used('custId', c.id, ['sale', 'payment', 'empty', 'deposit'])) return noDel(); del('customer', c.id); PAGE = 'customers'; } : null);
}
function ratesForm(id) {
  const c = C(id), ps = [...cyls(), ...(db.product[GAS] && fillOn() ? [gasP()] : []), ...items()];
  openForm(T('Special rate') + ' · ' + c.name, ps.map(p => ({ k: 'r_' + p.id, l: '', sfx: pName(p) + ' (' + T('Shop rate') + ' ' + money(p.rate) + ')', type: 'number' })), Object.fromEntries(Object.entries(c.rates || {}).map(([p, r]) => ['r_' + p, r])), v => { const r = {}; Object.entries(v).forEach(([k, n]) => { if (num(n)) r[k.slice(2)] = num(n); }); put('customer', Object.assign(c, { rates: r })); });
}
function supplierForm(s, then) {
  openForm(T(s ? 'Edit' : 'Add supplier'), [{ k: 'name', l: 'Name', req: true }, { k: 'phone', l: 'Phone', type: 'tel' }, { k: 'address', l: 'Address' }, { k: 'open', l: 'Old balance to pay', type: 'number' }], s, v => { const n = put('supplier', Object.assign({}, s || {}, v)); if (then) then(n.id); }, s ? () => { if (used('suppId', s.id, ['purchase', 'spay'])) return noDel(); del('supplier', s.id); PAGE = 'suppliers'; } : null);
}
function spayForm(suppId, p) {
  const b = suppBal(suppId); openForm(SP(suppId).name + ' · ' + T(b < 0 ? 'Advance' : 'To pay') + ' ' + money(Math.abs(b)), [payF('Amount', true), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], p || { date: dayKey() }, v => { put('spay', Object.assign({}, p || {}, v, { suppId })); }, p ? () => del('spay', p.id) : null);
}
function expenseForm(e, pre) {
  const fl = fleetOn() || (e && e.vehicleId), veh = pre && pre.vehicleId, vs = list('vehicle').filter(v => v.active !== 'no' || (e && e.vehicleId === v.id)).map(v => [v.id, v.name]);
  openForm(T(e ? 'Edit' : 'Add expense'), [{ row: [{ k: 'type', l: 'Expense type', type: 'select', opts: tOpts(veh ? VEH_EXP : fl ? EXP : EXP.filter(x => !['Tyre', 'Oil change', 'Driver food'].includes(x) || (e && e.type === x))) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, ...(fl && !veh && vs.length ? [{ k: 'vehicleId', l: 'Vehicle', type: 'select', opts: vs, blank: 'Not for a vehicle' }] : []), { k: 'note', l: 'Note' }],
    e || Object.assign({ date: dayKey() }, pre || {}), v => { put('expense', Object.assign({}, pre || {}, e || {}, v)); }, e ? () => del('expense', e.id) : null);
}

/* Roz ki dihari: banda cost mein (sirf malik), har din ki dihari kharche mein (wid) */
const JOBS = { Driver: 'Driver daily wage', Labour: 'Labour daily wage', Other: 'Other daily wage' };
const workers = () => list('cost').filter(c => c.worker).sort((a, b) => (a.active === 'no') - (b.active === 'no') || byName(a, b));
function payWage(w, date) { if (!list('expense').some(e => e.wid === w.id && e.date === date)) put('expense', { type: JOBS[w.job], amount: num(w.amount), date, note: w.name, wid: w.id }); }
function workerForm(w) {
  openForm(T(w ? 'Edit' : 'Add worker'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'job', l: 'Work', type: 'select', opts: tOpts(Object.keys(JOBS)) }, { k: 'amount', l: 'Wage of one day', type: 'number', req: true }] }, ...(w ? [{ k: 'active', l: 'Working now', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }] : [])], w, v => { put('cost', Object.assign({ id: 'w_' + uid(), worker: 1, active: 'yes' }, w || {}, v)); }, w ? () => { if (used('wid', w.id, ['expense'])) return noDel(); del('cost', w.id); } : null);
}
function promiseForm(id) {
  const c = C(id), w = owes(id);
  openForm(c.name + ' · ' + money(custBal(id)), [{ k: 'date', l: 'Customer will pay on', type: 'date', req: true }], { date: w.promise || addDays(dayKey(), 1) }, v => { put('customer', Object.assign(c, { promise: { date: v.date, on: dayKey() } })); }, w.promise ? () => { put('customer', Object.assign(c, { promise: null })); } : null);
}
/* Pakke customer ka order link (order.html, SQL 036). Demo mein order isi phone par rehta hai: order.js localStorage mein rakhta hai, demoOrders utha leta hai */
const DEMO_SHOP = LS + 'demo_shop', DEMO_ORD = LS + 'demo_orders';
const newTok = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const orderUrl = id => new URL('order.html?o=' + (DEMO ? 'demo-' + id : C(id).tok) + (LANG === 'en' ? '' : '&l=' + LANG), location.href).href;
function linkSheet(id) {
  const c = C(id); if (!DEMO && !navigator.onLine) return toast('Check your internet');
  if (DEMO) lsS(DEMO_SHOP, { shop: shop(), phone: db.setting.phone, names: Object.fromEntries(list('customer').map(x => [x.id, x.name])), products: cyls().map(p => ({ id: p.id, name: p.name })) });
  else if (!c.tok) { put('customer', Object.assign(c, { tok: newTok() })); Cloud.sync(); }
  const u = orderUrl(id);
  openSheet(T('Order link') + ' · ' + c.name, `<p class="hint">${T('The customer opens this link without any login, writes how many cylinders are needed and sends the order. It shows no balance or account.')}</p><p><a class="olink" href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></p><div class="btns"><button class="btn wa" id="olWa">💬 ${T('Send on WhatsApp')}</button><button class="btn ghost" id="olCopy">📋 ${T('Copy link')}</button>${DEMO ? '' : `<button class="btn ghost" id="olNew">${T('New link')}</button>`}</div>`);
  $('olWa').onclick = () => wa(c.phone, hello(c.name) + T('Now you can send your gas order from this link') + ':\n' + u + '\n\n' + T('Write how many cylinders you need and send the order.'));
  $('olCopy').onclick = () => navigator.clipboard.writeText(u).then(() => toast('Copied')).catch(() => { getSelection().selectAllChildren(document.querySelector('.olink')); if (document.execCommand('copy')) toast('Copied'); });
  if ($('olNew')) $('olNew').onclick = () => { if (!confirm(T('The old link will stop working. Make a new link?'))) return; put('customer', Object.assign(C(id), { tok: newTok() })); Cloud.sync(); linkSheet(id); };
}
function demoOrders() {
  const a = DEMO ? lsJ(DEMO_ORD, []) : []; if (!a.length) return; localStorage.removeItem(DEMO_ORD);
  a.forEach(o => { const its = (o.items || []).filter(i => db.product[i.prodId]); if (its.length && db.customer[o.custId]) put('sale', { status: 'req', via: 'link', custId: o.custId, items: its, date: dayKey(), due: o.due, note: o.note || '' }); });
  if (!inForm() && !document.querySelector('.ovl.show')) render(); toast('New order received');
}
addEventListener('storage', e => { if (e.key === DEMO_ORD) demoOrders(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) demoOrders(); });
function remind(id, cyl) { // cyl = sirf khali cylinder ki yaad-dehani
  const b = cyl ? 0 : custBal(id), h = heldOf(id).filter(x => x[1] > 0), w = owes(id);
  wa(C(id).phone, hello(C(id).name) + (b > 0 ? T('Your balance is') + ': *' + money(b) + '*\n' + (w.n ? T('Unpaid cylinders') + ': ' + fmt(w.n) + '\n' : '') + (w.date ? T('Oldest bill date') + ': ' + niceDay(w.date) + '\n' : '') + (w.promise ? T('You promised to pay on') + ': ' + niceDay(w.promise) + '\n' : '') + T('Please pay soon') + '\n' : '') + (h.length ? T('Our empty cylinders with you') + ': *' + h.map(([p, n]) => fmt(n) + ' × ' + P(p).name).join(', ') + '*\n' : '') + T('Thank you'));
}

/* ---------- Gaariyan, drivers, trip (ON/OFF) ---------- */
const actF = l => ({ k: 'active', l, type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] });
function vehicleForm(v) { openForm(T(v ? 'Edit' : 'Add vehicle'), [{ k: 'name', l: 'Vehicle name and number', req: true, ph: 'Shehzore FDA-1234' }, { row: [{ k: 'type', l: 'Type', type: 'select', opts: tOpts(VTYPES) }, actF('In use')] }, { k: 'note', l: 'Note' }], v, o => { put('vehicle', Object.assign({}, v || {}, o)); }, v ? () => { if (used('vehicleId', v.id, ['trip', 'expense', 'driver'])) return noDel(); del('vehicle', v.id); PAGE = 'fleet'; } : null); }
function driverForm(d) {
  const k = d ? K('d_' + d.id) : {};
  openForm(T(d ? 'Edit' : 'Add driver'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'phone', l: 'Phone', type: 'tel' }, { k: 'vehicleId', l: 'Vehicle', type: 'select', opts: list('vehicle').map(v => [v.id, v.name]), blank: 'Not fixed' }] }, { row: [{ k: 'salary', l: 'Monthly salary', type: 'number' }, { k: 'open', l: 'Old balance to pay', type: 'number' }] }, { row: [{ k: 'licNo', l: 'Driving licence number' }, { k: 'licExp', l: 'Driving licence ends', type: 'date' }] }, actF('Working now')], d ? Object.assign({}, d, { salary: k.salary, open: k.open }) : {},
    v => { const c = { salary: v.salary, open: v.open }; delete v.salary; delete v.open; const n = put('driver', Object.assign({}, d || {}, v)); put('cost', Object.assign({}, c, { id: 'd_' + n.id })); }, d ? () => { if (used('driverId', d.id, ['trip', 'dpay'])) return noDel(); del('driver', d.id); if (db.cost['d_' + d.id]) del('cost', 'd_' + d.id); PAGE = 'fleet'; } : null);
}
function dpayForm(driverId, p) { openForm(D(driverId).name, [...(p && p.type === 'salary' ? [{ k: 'amount', l: 'Amount', type: 'number', req: true }] : [payF('Amount', true)]), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], p || { date: dayKey() }, v => { put('dpay', Object.assign({ type: 'paid', driverId }, p || {}, v)); }, p ? () => del('dpay', p.id) : null); }
function tripForm(t, back) {
  const vs = list('vehicle').filter(v => v.active !== 'no' || (t && t.vehicleId === v.id)), ds = list('driver').filter(d => d.active !== 'no' || (t && t.driverId === d.id)), cs = cyls(), x = t ? tripCalc(t) : null, isB = back || (t && t.status === 'back');
  if (!vs.length || !ds.length) return toast('First add a vehicle and a driver');
  const F = (pre, l) => cs.map(p => ({ k: pre + p.id, l, sfx: ' · ' + p.name, type: 'number' })), pack = (v, pre) => { const o = {}; cs.forEach(p => { if (num(v[pre + p.id])) o[p.id] = num(v[pre + p.id]); }); return o; }, spread = (o, pre) => Object.fromEntries(Object.entries(o || {}).map(([p, n]) => [pre + p, n]));
  const val = t ? Object.assign({}, t, spread(t.out, 'o_'), spread(t.backFull, 'b_'), spread(t.backEmpty, 'e_')) : { date: dayKey(), vehicleId: vs[0].id, driverId: (ds.find(d => d.vehicleId === vs[0].id) || ds[0]).id };
  if (back) { x.rows.forEach(r => val['b_' + r.p] = Math.max(0, r.out - r.sold)); x.ss.flatMap(o => o.items).forEach(i => { if (P(i.prodId).type === 'cyl') val['e_' + i.prodId] = num(val['e_' + i.prodId]) + num(i.back); }); list('empty').filter(e => e.tripId === t.id).forEach(e => val['e_' + e.prodId] = num(val['e_' + e.prodId]) + num(e.qty)); }
  const head = [{ row: [{ k: 'vehicleId', l: 'Vehicle', type: 'select', opts: vs.map(v => [v.id, v.name]), onchange: id => { const d = ds.find(y => y.vehicleId === id); if (d) $('f_driverId').value = d.id; } }, { k: 'driverId', l: 'Driver', type: 'select', opts: ds.map(d => [d.id, d.name]) }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'area', l: 'Area' }] }, ...F('o_', 'Full loaded'), { k: 'kmOut', l: 'Meter reading at start (km)', type: 'number' }];
  openForm(T(back ? 'Vehicle came back' : t ? 'Edit' : 'Send vehicle on delivery'), [...(back ? [] : head), ...(isB ? [...F('b_', 'Full brought back'), ...F('e_', 'Empty brought back'), { k: 'kmIn', l: 'Meter reading at end (km)', type: 'number' }] : []), { k: 'note', l: 'Note' }], val, v => {
    if (!back && !Object.keys(pack(v, 'o_')).length) { toast('Write how many cylinders were loaded'); return false; }
    if (isB && num(v.kmIn) && num(v.kmIn) < num(back ? t.kmOut : v.kmOut)) { toast('Meter reading at end is less than at start'); return false; }
    const o = Object.assign({}, t || { no: nextNo('trip'), status: 'out' }, { note: v.note }); if (!back) Object.assign(o, { vehicleId: v.vehicleId, driverId: v.driverId, date: v.date, area: v.area, out: pack(v, 'o_'), kmOut: v.kmOut }); if (isB) Object.assign(o, { status: 'back', backFull: pack(v, 'b_'), backEmpty: pack(v, 'e_'), kmIn: v.kmIn });
    put('trip', o); PAGE = 'trip'; ARG = o.id;
  }, t && !back && isOwner() ? () => { if (used('tripId', t.id, ['sale', 'payment', 'empty', 'expense'])) return noDel(); del('trip', t.id); PAGE = 'fleet'; } : null);
}

/* ---------- Bill aur mahine ka hisaab: print (A4 / A4 par 2 / 80 mm / 58 mm), WhatsApp tasveer, WhatsApp paigham ----------
   doc = { title, no, date, c, meta, head, rows (print), lines (tasveer / 80 mm / paigham), sums, note } */
let DOC = null;
const shop = () => db.setting.name || 'Gas Cylinder';
const cust = o => o.custId ? C(o.custId) : { name: o.cname || T('Cash customer') };
function billDoc(o) {
  const dn = done(o), sums = [], paid = paidOf(o), rows = [], lines = []; let n = 0;
  o.items.forEach(i => {
    const p = P(i.prodId), nm = p.type === 'gas' ? T('Gas filled') : p.name || i.name || '-', cy = p.type === 'cyl', q = num(i.qty) * num(i.rate), b = num(i.body) * num(i.bodyRate), s = cy && dn ? T('Empty received') + ': ' + fmt(i.back) : '';
    rows.push([++n, `<b>${esc(nm)}</b>`, cy && dn ? fmt(i.back) : '-', fmtQ(i.qty) + ' ' + unitOf(p), fmt(i.rate), Math.round(q).toLocaleString('en-PK')]); lines.push({ t: n + '. ' + nm, s: [fmtQ(i.qty) + ' ' + unitOf(p) + ' × ' + fmt(i.rate), s].filter(Boolean), a: money(q) });
    if (num(i.body)) { rows.push([++n, `<b>${T('Cylinder sold')}</b><br>${esc(nm)}`, '-', fmt(i.body), fmt(i.bodyRate), Math.round(b).toLocaleString('en-PK')]); lines.push({ t: n + '. ' + T('Cylinder sold') + ' ' + nm, s: [fmt(i.body) + ' × ' + fmt(i.bodyRate)], a: money(b) }); }
  });
  if (num(o.extra)) sums.push([T('Delivery charges'), money(o.extra)]); if (num(o.disc)) sums.push([T('Discount'), '-' + money(o.disc)]);
  sums.push([T('Total'), money(o.total), 1]);
  if (dn) { const old = sum(list('payment').filter(p => p.withSale === o.id), p => p.amount); sums.push([T('Received'), money(paid)]); if (old) sums.push([T('Old payment received'), money(old)]); if (o.custId) { const b = custBal(o.custId), h = heldTxt(o.custId); if (b) sums.push([T(b < 0 ? 'Advance' : 'Full account balance'), money(Math.abs(b)), 1]); if (h) sums.push([T('Cylinders with customer'), h]); const d = sum(list('deposit').filter(x => x.saleId === o.id), x => x.amount); if (d) sums.push([T('Security deposit taken'), money(d)]); } }
  return { sale: o.id, file: 'bill-' + o.no, title: T(o.status === 'order' ? 'DELIVERY ORDER' : 'BILL'), no: '#' + o.no, date: niceDay(o.status === 'order' ? o.due : o.date), c: cust(o), head: ['#', T('Item'), T('Empty received'), T('Quantity'), T('Rate'), T('Amount')], rows, lines, sums, note: db.setting.billNote };
}
function statDoc(id, m) {
  const c = C(id), S0 = list('sale').filter(o => o.custId === id && done(o)), P0 = list('payment').filter(p => p.custId === id), E0 = list('empty').filter(e => e.custId === id), before = a => monthOf(a.date) < m, inM = a => monthOf(a.date) === m;
  let bal = num(c.open) + sum(S0.filter(before), o => o.total) - sum(P0.filter(before), p => p.amount); const rows = [['', T('Balance at start of month'), '', '', money(bal)]], lines = [{ t: T('Balance at start of month'), s: [], a: money(bal) }];
  const ev = [...S0.filter(inM).map(o => ({ d: o.date, at: o.at, k: 0, o })), ...P0.filter(inM).map(p => ({ d: p.date, at: p.at, k: 1, p })), ...E0.filter(inM).map(e => ({ d: e.date, at: e.at, k: 2, e }))].sort((a, b) => a.d.localeCompare(b.d) || a.k - b.k || num(a.at) - num(b.at));
  ev.forEach(({ d, o, p, e }) => {
    if (o) { bal += num(o.total); const back = sum(o.items, i => i.back), s = o.items.map(lineTxt).join(', ') + (back ? ' · ' + T('Empty received') + ' ' + back : ''); rows.push([niceDay(d), `<b>${T('Bill')} #${o.no}</b><br>${esc(s)}`, money(o.total), '', money(bal)]); lines.push({ t: niceDay(d) + ' · ' + T('Bill') + ' #' + o.no, s: [s], a: money(o.total) }); }
    if (p) { bal -= num(p.amount); const l = T(num(p.amount) < 0 ? 'Returned to customer' : 'Received') + ' (' + T(p.method || 'Cash') + ')'; rows.push([niceDay(d), l, '', money(p.amount), money(bal)]); lines.push({ t: niceDay(d) + ' · ' + l, s: [], a: '-' + money(p.amount) }); }
    if (e) { const l = T('Empty received') + ': ' + fmt(e.qty) + ' × ' + (P(e.prodId).name || '-'); rows.push([niceDay(d), esc(l), '', '', money(bal)]); lines.push({ t: niceDay(d) + ' · ' + l, s: [], a: '' }); }
  });
  const sm = S0.filter(inM), sums = [[T('Bills of this month') + ' (' + sm.length + ')', money(sum(sm, o => o.total))], [T('Received'), money(sum(P0.filter(inM), p => p.amount))], [T(bal < 0 ? 'Advance' : 'Balance to pay'), money(Math.abs(bal)), 1]], h = heldTxt(id), dep = ix().dep[id];
  if (h) sums.push([T('Cylinders with customer'), h]); if (dep) sums.push([T('Security deposit'), money(dep)]);
  return { file: 'account-' + m, title: T('MONTHLY ACCOUNT'), no: niceMonth(m), date: niceDay(dayKey()), c, head: [T('Date'), T('Details'), T('Bill'), T('Received'), T('Balance')], num: 2, rows, lines, sums, note: db.setting.billNote };
}
const PAPERS = () => [['A4', 'A4'], ['A4x2', T('A4, 2 bills on one page')], ['58', T('Thermal 2 inch (58 mm)')], ['80', T('Thermal 3 inch (80 mm)')]];
const paper = () => lsJ(LS + 'paper', '') || db.setting.paper || 'A4'; // bill par chuna size isi phone / computer ka, warna Settings wala
const small = () => ['58', '80'].includes(paper()), two = d => paper() === 'A4x2' && !d.num; // mahine ka hisaab poore safhe par
const rcHtml = (d, s) => `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(s.phone)}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(d.c.phone) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`;
const a4Html = (d, s, nc) => `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${T('Customer')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
    <table class="bt"><tr>${d.head.map((h, i) => `<th class="${i >= nc ? 'n' : ''}">${h}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map((v, i) => `<td class="${i >= nc ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="bTot"><table>${d.sums.map(([l, v, g]) => `<tr class="${g ? 'gt' : ''}"><td>${l}</td><td class="n">${esc(v)}</td></tr>`).join('')}</table></div>
    ${d.note ? `<div class="bNote" style="white-space:pre-line">${esc(d.note)}</div>` : ''}<div class="bFoot"><div>${T('Customer')}</div><div>${esc(shop())}</div></div>`;
function showDoc(d) {
  const s = db.setting, w2 = two(d); DOC = d; $('billPage').className = 'billPage' + (small() ? ' p80' + (paper() === '58' ? ' p58' : '') : w2 ? ' a2' : ''); $('billPage').style.zoom = '';
  $('billPage').innerHTML = small() ? rcHtml(d, s) : w2 ? ['Customer copy', 'Shop copy'].map(l => `<div class="half"><div class="hIn"><small class="cpy">${T(l)}</small>${a4Html(d, s, 2)}</div></div>`).join('') : a4Html(d, s, d.num || 2);
  $('billSize').innerHTML = opts(PAPERS(), paper()); $('billEdit').style.display = d.sale && S(d.sale).status !== 'cancelled' ? '' : 'none'; $('billBt').style.display = small() ? '' : 'none';
  $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0;
  if (w2) document.querySelectorAll('.half').forEach(h => { const i = h.firstChild, z = (h.clientHeight - 4) / i.scrollHeight; if (z < 1) i.style.zoom = Math.max(.35, z * .98); }); // lamba bill aadhe safhe mein poora aaye
  fitBill(); armBack();
}
function fitBill() { const z = Math.min(1, (innerWidth - 12) / (paper() === '58' ? 220 : small() ? 303 : 794)); $('billPage').style.zoom = z < 1 ? z : ''; }
addEventListener('resize', () => { if ($('billWrap').classList.contains('show')) fitBill(); });
addEventListener('beforeprint', () => { $('billPage').style.zoom = ''; $('pgSize').textContent = `@media print{@page{size:${small() ? paper() + 'mm ' + Math.max(80, Math.ceil($('billPage').scrollHeight * 25.4 / 96) + 4) + 'mm' : 'A4'};margin:0}}`; }); addEventListener('afterprint', fitBill);
function wrap(x, t, w) { const out = []; let c = ''; String(t).split(/\s+/).forEach(p => { const q = c ? c + ' ' + p : p; if (c && x.measureText(q).width > w) { out.push(c); c = p; } else c = q; }); if (c) out.push(c); return out; }
/* Tasveer: phone par seedhi parhi jaye, is liye chaurai 900 aur bare harf */
function docCanvas(d) {
  const s = db.setting, W0 = 900, Q = 44, cv = document.createElement('canvas'), x = cv.getContext('2d'), F = (n, b) => x.font = (b ? 'bold ' : '') + n + 'px system-ui, Roboto, sans-serif';
  const paint = dr => {
    let y = 0; const tx = (t, X, Y, al, col) => { if (!dr) return; x.textAlign = al || 'left'; x.fillStyle = col || '#1f2937'; x.fillText(t, X, Y); };
    F(42, 1); const nm = wrap(x, shop(), W0 - Q * 2 - 320), sub = [s.address, s.phone].filter(Boolean), hh = Math.max(150, 40 + nm.length * 50 + sub.length * 32 + 16);
    if (dr) { x.fillStyle = '#13923a'; x.fillRect(0, 0, W0, hh); x.fillStyle = '#2db14a'; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = '#e2f6e7'; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', '#ffffff'); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += 44; F(28, 1); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = '#e9f8ec'; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', '#13923a'); tx(v, W0 - Q - 16, y + 42, 'right', '#13923a'); y += 68; }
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
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${T('Customer')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '');
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billEdit').onclick = () => { $('billWrap').classList.remove('show'); editBill(S(DOC.sale)); };
$('billPrint').onclick = () => window.print();
$('billSize').onchange = () => { lsS(LS + 'paper', $('billSize').value); showDoc(DOC); };
/* Bluetooth thermal printer (Bike app wala tareeqa): parchi ki tasveer bana kar seedhi printer ko. 58 mm = 384 nuqte, 80 mm = 576 */
function slipCanvas(d) {
  const s = db.setting, W = paper() === '58' ? 384 : 576, Q = 6, cv = document.createElement('canvas'), x = cv.getContext('2d'), F = (n, b) => x.font = (b ? 'bold ' : '') + n + 'px system-ui, Roboto, sans-serif';
  const paint = dr => {
    let y = 6; const mid = (t, n, b) => { F(n, b); wrap(x, t, W - Q * 2).forEach(l => { y += n + 6; if (dr) { x.textAlign = 'center'; x.fillText(l, W / 2, y); } }); }, line = () => { y += 12; if (dr) x.fillRect(Q, y, W - Q * 2, 2); y += 4; };
    const pair = (l, v, n, b) => { F(n, b); let vw = x.measureText(v).width; const own = vw > W * .55, ls = wrap(x, l, W - Q * 2 - (own ? 0 : vw + 12)), y0 = y + n + 6; ls.forEach(t => { y += n + 6; if (dr) { x.textAlign = 'left'; x.fillText(t, Q, y); } }); if (own) wrap(x, v, W - Q * 2).forEach(t => { y += n + 6; if (dr) { x.textAlign = 'right'; x.fillText(t, W - Q, y); } }); else if (dr && v) { x.textAlign = 'right'; x.fillText(v, W - Q, y0); } };
    mid(shop(), 32, 1); if (s.address) mid(s.address, 21); if (s.phone) mid(s.phone, 23, 1); mid(d.title + ' ' + d.no, 26, 1); mid(d.date, 22); line();
    pair(d.c.name || '-', '', 26, 1); if (d.c.phone) pair(d.c.phone, '', 22); if (d.c.address) pair(d.c.address, '', 22); line();
    d.lines.forEach(l => { pair(l.t, l.a, 24, 1); l.s.forEach(t => pair(t, '', 22)); y += 6; }); line();
    d.sums.forEach(([l, v, g]) => pair(l, String(v), g ? 26 : 23, g)); if (d.note) { line(); String(d.note).split('\n').forEach(t => mid(t, 21)); }
    return y + 16;
  };
  cv.width = W; cv.height = 10; const H = Math.ceil(paint(false)); cv.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000'; paint(true); return cv;
}
function slipBytes(cv) {
  const W = cv.width, H = cv.height, n = W / 8, px = cv.getContext('2d').getImageData(0, 0, W, H).data, out = [new Uint8Array([0x1b, 0x40])];
  for (let y0 = 0; y0 < H; y0 += 100) {
    const h = Math.min(100, H - y0), b = new Uint8Array(8 + n * h); b.set([0x1d, 0x76, 0x30, 0, n & 255, n >> 8, h & 255, h >> 8]);
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const i = ((y0 + y) * W + x) * 4; if (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11 < 140) b[8 + y * n + (x >> 3)] |= 0x80 >> (x & 7); }
    out.push(b);
  }
  out.push(new Uint8Array([0x1b, 0x64, 4])); return out;
}
const BT_SVC = ['000018f0-0000-1000-8000-00805f9b34fb', '0000ff00-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ffe0-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb'];
let btDev = null, btCh = null, btBusy = false;
async function btConnect() {
  if (btCh && btDev && btDev.gatt.connected) return;
  if (!btDev) btDev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BT_SVC });
  const g = await btDev.gatt.connect();
  for (const sv of await g.getPrimaryServices()) for (const c of await sv.getCharacteristics()) if (c.properties.write || c.properties.writeWithoutResponse) { btCh = c; return; }
  throw new Error('no port');
}
$('billBt').onclick = async () => {
  if (!navigator.bluetooth) return toast('This browser cannot print by Bluetooth. Use the Print button.'); if (btBusy) return; btBusy = true; toast('Connecting to printer...');
  try {
    await btConnect();
    for (const b of slipBytes(slipCanvas(DOC))) for (let i = 0; i < b.length; i += 100) { const c = b.slice(i, i + 100); if (btCh.properties.writeWithoutResponse) await btCh.writeValueWithoutResponse(c); else await btCh.writeValue(c); await new Promise(r => setTimeout(r, 25)); }
    toast('Printed');
  } catch (e) { btCh = null; if (!(e && e.name === 'NotFoundError')) btDev = null; toast(e && e.name === 'NotFoundError' ? 'Printer not selected' : 'Print failed. Check that the printer is ON.'); }
  btBusy = false;
};
$('billPic').onclick = () => sharePic(DOC);
$('billWa').onclick = () => wa(DOC.c.phone, docText(DOC));

/* ---------- Clicks ---------- */
const CLICK = '[data-sale],[data-cust],[data-prod],[data-purchase],[data-supp],[data-trip],[data-veh],[data-driver],[data-pay],[data-dep],[data-empty],[data-spay],[data-dpay],[data-exp],[data-opening],[data-adjust],[data-go],[data-jump],[data-filter],[data-mon],[data-day],[data-rm],[data-newfor],[data-newpur],[data-newtrip],[data-rwa],[data-rwac],[data-rempty],[data-rqbill],[data-rqord],[data-rqno],[data-rprom],[data-rpay],[data-wpay],[data-wrk],a[href],button[id]';
$('main').addEventListener('click', e => {
  const el = e.target.closest(CLICK); if (!el || inForm()) return;
  const d = el.dataset, own = isOwner(), o = PAGE === 'sale' ? db.sale[ARG] : null;
  if (el.tagName === 'A') return; if (d.rwa) return remind(d.rwa); if (d.rwac) return remind(d.rwac, 1); if (d.rempty) return emptyForm(d.rempty);
  if (d.rqbill || d.rqord) return reqDraft(db.sale[d.rqbill || d.rqord], d.rqbill ? 'done' : 'order'); if (d.rqno) { if (confirm(T('Reject this order?'))) { put('sale', Object.assign(db.sale[d.rqno], { status: 'rejected' })); toast('Saved'); render(); } return; } if (d.rprom) return promiseForm(d.rprom); if (d.rpay) return paymentForm(d.rpay, ''); if (d.wrk) return workerForm(db.cost[d.wrk]); if (d.wpay) { payWage(db.cost[d.wpay], DAY); toast('Saved'); return render(); }
  if (d.sale) return go('sale', d.sale); if (d.cust) return go('customer', d.cust); if (d.purchase) return go('purchase', d.purchase); if (d.supp) return go('supplier', d.supp); if (d.trip) return go('trip', d.trip);
  if (d.veh || d.driver) { MON = dayKey().slice(0, 7); return go(d.veh ? 'vehicle' : 'driver', d.veh || d.driver); }
  if (d.pay) { const p = db.payment[d.pay]; return paymentForm(p.custId, p.saleId, p); } if (d.dep) { const x = db.deposit[d.dep]; return depositForm(x.custId, x); } if (d.empty) { const x = db.empty[d.empty]; return emptyForm(x.custId, x); }
  if (d.spay) return spayForm(db.spay[d.spay].suppId, db.spay[d.spay]); if (d.dpay) return dpayForm(db.dpay[d.dpay].driverId, db.dpay[d.dpay]); if (d.exp) return expenseForm(db.expense[d.exp]);
  if (d.opening || d.adjust) { if (own && confirm(T('Are you sure? This will be deleted.'))) { d.opening ? del('opening', d.opening) : del('adjust', d.adjust); toast('Deleted'); render(); } return; }
  if (d.jump) { const t = $(d.jump); return t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  if (d.go) { const [p, a] = d.go.split(':'); if (['wages', 'day', 'reports'].includes(p)) DAY = dayKey(); if (p === 'reports') { RMODE = a || 'day'; MON = dayKey().slice(0, 7); } go(p, p === 'dues' || p === 'reports' ? null : a); if (p === 'dues' && a) { FILTER = a; render(); } return; }
  if (d.filter) { FILTER = d.filter; if (PAGE === 'fleet') MON = dayKey().slice(0, 7); return render(); }
  if (d.mon) { MON = addMonth(MON, +d.mon); return render(); }
  if (d.day) { const n = addDays(DAY, +d.day); if (n > dayKey()) return; DAY = n; return render(); }
  if (d.rm) { RMODE = d.rm; return render(); }
  if (d.newfor) return go('new', d.newfor); if (d.newpur) return go('pform', d.newpur); if (d.newtrip) return go('new', '', { tripId: d.newtrip });
  switch (el.id) {
    case 'sEdit': return editBill(o); case 'sDeliver': DR = editDraft(o, el.id === 'sDeliver'); if (el.id === 'sDeliver') DR.items.forEach(i => { if (P(i.prodId).type === 'cyl') i.back = Math.max(0, num(i.qty) - num(i.body)); }); PAGE = 'form'; render(); return scrollTo(0, 0);
    case 'sBill': return showDoc(billDoc(o)); case 'sPay': return paymentForm(o.custId, o.id);
    case 'sCancel': return openForm(T('Cancel bill') + ' #' + o.no, [{ k: 'reason', l: 'Reason', req: true }, { html: `<p class="hint">${T('Its payments and deposit will also be removed. Stock will go back.')}</p>` }], {}, v => { ['payment', 'deposit'].forEach(k => list(k).filter(p => p.saleId === o.id).forEach(p => del(k, p.id))); put('sale', Object.assign(o, { status: 'cancelled', reason: v.reason })); });
    case 'gasSet': return gasForm(); case 'gOpen': return openingForm(PAGE === 'product' ? ARG : ''); case 'addProd': return productForm(null, 'cyl'); case 'addItem': return productForm(null, 'item');
    case 'pEdit': return productForm(db.product[ARG]); case 'pFix': return adjustForm(ARG);
    case 'rAll': { const k = num($('rKg').value); if (!k) return toast('Rate is missing'); cyls().forEach(p => { if (num(p.kg)) $('r_' + p.id).value = Math.round(k * num(p.kg) / 10) * 10; }); return; }
    case 'addCust': return customerForm(null); case 'cEdit': return customerForm(db.customer[ARG]); case 'cPay': return paymentForm(ARG, ''); case 'cEmpty': return emptyForm(ARG); case 'cDep': return depositForm(ARG); case 'cRates': return ratesForm(ARG);
    case 'cStat': { const m0 = dayKey().slice(0, 7); openSheet(T('Monthly account'), [0, 1, 2, 3, 4, 5].map(i => `<button class="lopt" data-sm="${addMonth(m0, -i)}">${niceMonth(addMonth(m0, -i))}</button>`).join('')); const id = ARG; document.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { closeSheet(); showDoc(statDoc(id, b.dataset.sm)); }); return; }
    case 'cWa': return remind(ARG); case 'cLink': return linkSheet(ARG); case 'addWrk': return workerForm(null); case 'wAll': workers().filter(w => w.active !== 'no').forEach(w => payWage(w, DAY)); toast('Saved'); return render();
    case 'uEdit': return editPurchase(db.purchase[ARG]); case 'nwPur': return go('pform', '', { nw: 1 });
    case 'uDel': if (confirm(T('Are you sure? This will be deleted.') + ' ' + T('Payment made with it will also be deleted.'))) { list('spay').filter(p => p.purchId === ARG).forEach(p => del('spay', p.id)); del('load', ARG); del('purchase', ARG); toast('Deleted'); go('purchases'); } return;
    case 'addSupp': return supplierForm(null); case 'fEdit': return supplierForm(db.supplier[ARG]); case 'fPay': return spayForm(ARG);
    case 'addExp': return expenseForm(null);
    case 'addVeh': return vehicleForm(null); case 'vEdit': return vehicleForm(db.vehicle[ARG]); case 'vExp': return expenseForm(null, { vehicleId: ARG });
    case 'addDrv': return driverForm(null); case 'dEdit': return driverForm(db.driver[ARG]); case 'dPay': return dpayForm(ARG);
    case 'dSal': { const t = dayKey(), last = addDays(addMonth(MON, 1) + '-01', -1); put('dpay', { id: MON + '_' + ARG, type: 'salary', driverId: ARG, amount: num(K('d_' + ARG).salary), date: last > t && MON === t.slice(0, 7) ? t : last, note: niceMonth(MON) }); toast('Saved'); return render(); }
    case 'addTrip': return tripForm(null); case 'tEdit': return tripForm(db.trip[ARG]); case 'tBack': return tripForm(db.trip[ARG], true); case 'tExp': return expenseForm(null, { tripId: ARG, vehicleId: db.trip[ARG].vehicleId });
  }
});
$('main').addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.fold; if (k) OPEN[k] = e.target.open; }, true);
$('main').addEventListener('submit', e => {
  e.preventDefault(); const g = k => $(k).value.trim();
  if (e.target.id === 'setFrm') { const v = {}; ['name', 'phone', 'address', 'billNote', 'paper', 'deposit', 'wages', 'fill', 'items'].forEach(k => { if ($('f_' + k)) v[k] = g('f_' + k); }); Object.assign(db.setting, v); lsS(LS + 'paper', ''); putSetting(); toast('Saved'); render(); }
  if (e.target.id === 'rateFrm') {
    const nw = {}; [...cyls(), ...items()].forEach(p => nw[p.id] = num(g('r_' + p.id))); if (db.product[GAS]) nw[GAS] = num(g('rKg')); if (Object.values(nw).some(n => !(n > 0))) return toast('Rate is missing');
    const df = {}; Object.entries(nw).forEach(([id, r]) => { const p = P(id), x = r - num(p.rate); if (x) { df[id] = x; put('product', Object.assign(p, { rate: r })); } });
    list('customer').forEach(c => { const ks = Object.keys(c.rates || {}).filter(p => df[p]); if (ks.length) { ks.forEach(p => c.rates[p] = Math.max(1, num(c.rates[p]) + df[p])); put('customer', c); } }); toast('Saved'); go('stock');
  }
});
const QUICK = { bill: () => go('new'), pay: () => paymentForm('', ''), empty: () => emptyForm(''), order: () => { if (go('new') && PAGE === 'form') { DR.status = 'order'; render(); } }, cust: () => customerForm(null), exp: () => expenseForm(null), newcyl: () => go('pform', '', { nw: 1 }), supp: () => { const [p, a] = suppGo().split(':'); go(p, a); } };
function quick(k) { if (inForm() && !go('home')) return; QUICK[k] ? QUICK[k]() : (k === 'wages' && (DAY = dayKey()), go(k)); }
function plusMenu() {
  // Hamesha poore 9 box (Irum 25 Dec): switch OFF hon to neeche wale khud jagah bharte hain; malik ka nawan box Supplier
  const own = isOwner(), a = [['bill', '🧾', 'New Bill'], ['pay', '💵', 'Receive payment'], ['empty', '↩️', 'Empty received'], ['dues', '💰', 'Recovery'], ...(own ? [['pform', '🏭', 'Buy gas (company)'], ['exp', '💸', 'Add expense']] : []), ...(fillOn() ? [['fill', '🔥', 'Fill Gas']] : []), ...(own && wageOn() ? [['wages', '👷', 'Daily Wages']] : []), ['order', '📦', 'Delivery order'], ['cust', '👤', 'Add customer'], ['stock', CY, 'Stock'], ['sales', '📋', 'Bills'], ['req', '🔔', 'New orders']].slice(0, own ? 8 : 9); if (own) a.push(['supp', '🏢', 'Supplier']);
  openSheet(T('What do you want to do?'), `<div class="pm">${a.map(([k, i, l]) => `<button data-q="${k}"><i>${i}</i>${T(l)}</button>`).join('')}</div>`);
  $('shBody').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { closeSheet(); quick(b.dataset.q); });
}
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => b.dataset.p === 'new' ? plusMenu() : go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else if (QUICK[m]) quick(m); else { if (m === 'reports' || m === 'wages') DAY = dayKey(); if (['reports', 'expenses', 'purchases', 'fleet'].includes(m)) MON = dayKey().slice(0, 7); go(m); } });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/bill/menu band, phir pichli screen, phir Dashboard. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  armBack();
  for (const id of ['langPop', 'sheet', 'billWrap']) if ($(id).classList.contains('show')) return $(id).classList.remove('show');
  if ($('drawer').classList.contains('show')) return menu(false);
  if (PAGE === 'form') { const id = DR && DR.id; return id ? go('sale', id) : go('home'); }
  if (PAGE !== 'form' && PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: Madina Gas Traders (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 7; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); }, t = dayKey(); let clock = 0;
  const add = (k, o) => { put(k, o); o.at = ++clock; return o; };
  db = blank(); Object.assign(db.setting, { name: 'Madina Gas Traders', phone: '0300-1234567', address: 'Main Jaranwala Road, Faisalabad', billNote: 'Keep the cylinder upright and check the valve with soap water.' });
  [['p45', '45.4 kg', 45.4, 23800, 20900, 34000, 6], ['p11', '11.8 kg', 11.8, 6250, 5430, 9500, 12], ['p6', '6 kg', 6, 3250, 2760, 5200, 6]].forEach(([id, name, kg, rate, openRate, body, low]) => { add('product', { id, type: 'cyl', name, kg, rate, low, openFull: { p45: 14, p11: 40, p6: 18 }[id], openEmpty: { p45: 6, p11: 25, p6: 10 }[id] }); add('cost', { id, openRate, body }); });
  add('product', { id: GAS, type: 'gas', name: 'Gas for filling', rate: 550, openFull: 30, low: 10 }); add('cost', { id: GAS, openRate: 460 });
  const cs = [['Al-Madina Restaurant', 'hotel', 'yes', 'p45', 3], ['Karachi Biryani House', 'hotel', 'yes', 'p45', 4], ['Lahori Tikka Hotel', 'hotel', 'yes', 'p45', 3], ['Shan Bakers', 'hotel', 'yes', 'p45', 6], ['New Quetta Tea Hotel', 'hotel', 'yes', 'p11', 2], ['Bismillah General Store', 'shop', 'yes', 'p11', 5], ['Haji Muhammad Aslam', 'home', 'no', 'p11', 19], ['Rana Tariq Mehmood', 'home', 'no', 'p11', 22], ['Sheikh Imran', 'home', 'no', 'p11', 16], ['Ch. Nadeem Akhtar', 'home', 'no', 'p6', 12], ['Usman Ghani', 'home', 'no', 'p6', 14], ['Zahid Hussain', 'home', 'no', 'p11', 25], ['Muhammad Bilal', 'home', 'no', 'p11', 20], ['Syed Waqar Shah', 'home', 'no', 'p6', 11]];
  const areas = ['D Ground', 'Peoples Colony', 'Madina Town', 'Samanabad', 'Jaranwala Road', 'Gulistan Colony'];
  cs.forEach(([name, type, regular, p], i) => add('customer', { id: 'c' + i, name, type, regular, phone: '0300-' + (1110000 + i * 137), address: areas[i % 6] + ', Faisalabad', open: i === 3 ? 18000 : 0, rates: regular === 'yes' ? { [p]: P(p).rate - (p === 'p45' ? 500 : 150) } : {}, openEmp: regular === 'yes' ? { [p]: p === 'p45' ? 1 : 2 } : {} }));
  add('vehicle', { id: 'v1', name: 'Shehzore FDA-4521', type: 'Pickup', active: 'yes', note: '' }); add('vehicle', { id: 'v2', name: 'Loader FDR-882', type: 'Loader rickshaw', active: 'yes', note: '' });
  [['d1', 'Ghulam Rasool', 'v1', 38000, 340], ['d2', 'Kashif Ali', 'v2', 32000, 21]].forEach(([id, name, vehicleId, salary, ex], i) => { add('driver', { id, name, phone: '0301-' + (2220000 + i * 311), vehicleId, active: 'yes', licNo: 'FD-' + (55210 + i * 97), licExp: addDays(t, ex) }); add('cost', { id: 'd_' + id, salary, open: 0 }); });
  add('supplier', { id: 's1', name: 'Punjab LPG Plant', phone: '041-1234567', address: 'Sargodha Road', open: 0 });
  let no = 1000, tno = 0; const next = cs.map((c, i) => 58 - i % 8), km = { v1: 48210, v2: 15630 };
  const pay = (o, amount, method = 'Cash') => { if (amount > 0) add('payment', { custId: o.custId, saleId: o.id, amount, method, date: o.date, tripId: o.tripId || '', note: '' }); };
  for (let b = 60; b >= 0; b--) {
    const d = addDays(t, -b), wd = new Date(d + 'T12:00').getDay(), full = p => fullOf(p), it = (prodId, qty, rate, back) => ({ prodId, qty, rate, back: back ?? 0, body: 0, bodyRate: 0 });
    // Plant se gas: kam ho to (khali de kar bhare)
    if (full('p45') < 9 || full('p11') < 18) {
      const lines = [['p45', 18, 20900], ['p11', 40, 5430], ['p6', 14, 2760]].map(([p, top, rate]) => { const q = Math.max(0, Math.min(top, empOf(p))); return { prodId: p, qty: q, rate: rate + (b > 30 ? -120 : 0), out: q, body: 0, bodyRate: 0 }; }).filter(l => l.qty), o = { id: 'pu' + b, suppId: 's1', date: d, billNo: 'PL-' + (3300 - b), lines, extra: 2500, note: '' };
      if (lines.length) { o.total = purTotal(o); add('purchase', o); putLoad(o); add('spay', { suppId: 's1', purchId: o.id, amount: Math.round(o.total * (b < 6 ? .6 : 1) / 1000) * 1000, method: 'Bank transfer', date: d, note: '' }); }
    }
    if (wd !== 5 || b === 0) {
      const who = cs.map((c, i) => i).filter(i => b ? next[i] >= b : [0, 4, 5].includes(i)), trip = who.length ? { id: 't' + b, no: ++tno, date: d, vehicleId: b % 3 ? 'v1' : 'v2', driverId: b % 3 ? 'd1' : 'd2', area: areas[b % 6], out: {}, backFull: {}, backEmpty: {}, status: b === 0 ? 'out' : 'back', note: '', kmOut: 0, kmIn: '' } : null;
      who.forEach(i => {
        const [, , reg, p, gap] = cs[i]; next[i] = b - gap - rnd(2); const want = reg === 'yes' ? 1 + rnd(2) : 1, q = Math.min(want, full(p)); if (q <= 0) return;
        const o = { id: 'o' + (++no), no, status: 'done', custId: 'c' + i, date: d, items: [it(p, q, rateFor(p, 'c' + i), rnd(9) ? q : Math.max(0, q - 1))], extra: reg === 'yes' ? 0 : 100, disc: 0, note: '', tripId: trip.id }; o.total = totalOf(o); add('sale', o);
        trip.out[p] = (trip.out[p] || 0) + q; trip.backEmpty[p] = (trip.backEmpty[p] || 0) + o.items[0].back;
        if (reg !== 'yes') pay(o, rnd(8) ? o.total : Math.round(o.total / 2000) * 1000); else if (rnd(3) && b > (i < 3 ? 13 : 0)) pay(o, o.total, rnd(2) ? 'Cash' : 'EasyPaisa');
      });
      if (trip && Object.keys(trip.out).length) { const v = trip.vehicleId, run = 18 + rnd(25); trip.kmOut = km[v]; km[v] += run; if (b) trip.kmIn = km[v]; const ex = full('p11') > 3 ? 2 : 0; if (ex) { trip.out.p11 = (trip.out.p11 || 0) + ex; if (b) trip.backFull.p11 = ex; } add('trip', trip); if (b && b % 2 === 0) add('expense', { type: 'Diesel / petrol', amount: v === 'v1' ? 3000 + rnd(3) * 500 : 1200, date: d, vehicleId: v, tripId: trip.id, note: '' }); }
    }
    // Dukan par bharwane wale
    const n = b === 0 ? 11 : 9 + rnd(7);
    for (let k = 0; k < n; k++) {
      const amt = [300, 500, 500, 1000, 1000, 1500, 2000, 750][rnd(8)], kg = r3(amt / 550);
      if (fullOf(GAS) < 12) { const op = full('p45') > 2 ? 'p45' : full('p11') > 2 ? 'p11' : ''; if (op) add('opening', { prodId: op, qty: 1, kg: P(op).kg, date: d }); }
      if (fullOf(GAS) < kg) continue; const o = { id: 'o' + (++no), no, status: 'done', fill: true, custId: '', date: d, items: [it(GAS, kg, 550)], extra: 0, disc: 0, total: amt, note: '', tripId: '' }; add('sale', o); pay(o, amt);
    }
    if (wd === 1) cs.forEach((c, i) => { const bal = custBal('c' + i); if (c[2] === 'yes' && bal > 0 && b > (i < 3 ? 13 : 2)) add('payment', { custId: 'c' + i, saleId: '', amount: rnd(3) ? bal : Math.round(bal * .6 / 1000) * 1000, method: METHODS[rnd(3)], date: d, tripId: '', note: '' }); });
  }
  [['c9', 3000, 40], ['c10', 3000, 35], ['c6', 5000, 50]].forEach(([custId, amount, b]) => add('deposit', { custId, amount, date: addDays(t, -b), saleId: '', tripId: '', note: '' }));
  add('sale', { id: 'o' + (++no), no, status: 'order', custId: 'c8', date: t, due: t, items: [{ prodId: 'p11', qty: 1, rate: 6250, back: 0, body: 0, bodyRate: 0 }], extra: 100, disc: 0, total: 6350, note: '', tripId: '' });
  add('sale', { id: 'o' + (++no), no, status: 'order', custId: 'c1', date: t, due: addDays(t, 1), items: [{ prodId: 'p45', qty: 2, rate: 23300, back: 0, body: 0, bodyRate: 0 }], extra: 0, disc: 0, total: 46600, note: '', tripId: '' });
  add('sale', { id: 'rq1', status: 'req', via: 'link', custId: 'c2', date: t, due: t, items: [{ prodId: 'p45', qty: 2 }], note: 'Please send before 5 pm' });
  [1, 2].forEach(m => { const mm = addMonth(t.slice(0, 7), -m), e = addDays(addMonth(mm, 1) + '-01', -1); ['d1', 'd2'].forEach(d => { const s = K('d_' + d).salary; add('dpay', { id: mm + '_' + d, type: 'salary', driverId: d, amount: s, date: e, note: niceMonth(mm) }); add('dpay', { type: 'paid', driverId: d, amount: s, method: 'Cash', date: e, note: '' }); }); add('expense', { type: 'Shop rent', amount: 30000, date: addMonth(mm, 1) + '-01', note: '' }); add('expense', { type: 'Electricity', amount: 9500 + m * 400, date: mm + '-12', note: '' }); });
  add('dpay', { type: 'paid', driverId: 'd1', amount: 5000, method: 'Cash', date: t, note: '' }); add('expense', { type: 'Oil change', amount: 6500, date: addDays(t, -9), vehicleId: 'v1', note: '' });
  add('cost', { id: 'w_1', worker: 1, name: 'Allah Ditta', job: 'Labour', amount: 1200, active: 'yes' }); add('cost', { id: 'w_2', worker: 1, name: 'Naveed', job: 'Driver', amount: 1500, active: 'yes' });
  for (let b = 6; b > 0; b--) { const d = addDays(t, -b); if (new Date(d + 'T12:00').getDay() !== 5) ['w_1', 'w_2'].forEach(w => { payWage(db.cost[w], d); }); }
  list('customer').filter(c => custBal(c.id) > 0).sort((a, b) => custBal(b.id) - custBal(a.id)).slice(0, 2).forEach((c, i) => { c.promise = { date: addDays(t, i ? 3 : 0), on: t }; });
  if (!fleetOn()) { // gaariyan OFF: namoone mein bhi un ka koi nishan nahi
    ['vehicle', 'driver', 'trip', 'dpay'].forEach(k => db[k] = {}); ['sale', 'payment', 'deposit'].forEach(k => list(k).forEach(o => o.tripId = '')); list('expense').forEach(e => { if (e.vehicleId) delete db.expense[e.id]; }); ['d_d1', 'd_d2'].forEach(k => delete db.cost[k]);
  }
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
  render(); $('hubWait').classList.remove('show'); armBack(); demoOrders(); if (!DEMO) Cloud.start();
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
/* Demo mein Logout platform ki home par le jata hai (login rehta hai). Alag link (?app=gc) par wo home hi nahi, seedha app dobara khul jati thi: wahan asli logout (Irum 27 Dec) */
async function hubLogout() { if (!leaveForm()) return; menu(false); let only = null; try { only = sessionStorage.getItem('qsh_only'); } catch (e) { } if (!DEMO || only) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
if (!window.GC_TEST) hubBoot();
