/* Umrah Committee aur Bike Committee (Qureshi Software Hub modules, hub codes uc / bc). 24 Dec 2026.
   Do alag apps (alag folder, link, table, data); hisaab ka code yahi ek file hai, dono index.html isay kholte hain:
   window.COMMITTEE = 'umrah' | 'bike'.
   Mahana qist wali committee: members (har naam ka apna number), mahine ki qist, qur'a andazi (app se ya haath se), jeetne wale,
   Umrah / bike dene ka record, baqaya, WhatsApp raseed aur yaad-dihani, kharcha aur hisaab.
   Members, qist, mahine, har mahine ke naam, jeetne ke baad qist: sab committee ki settings se badalte hain.
   Offline-first: data phone par (IndexedDB), internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const APPS = {
  umrah: { code: 'uc', drawBy: 'hand', drawOnly: 'all', table: 'umrah_committee_records', store: 'umrah_committee', name: 'Umrah Committee', icon: '🕋', costL: 'Total cost', prize: 'Umrah', dark: '#0B3D2E', soft: '#e8f3ee', gold: '#D9B45B', pale: '#cfe6db',
    status: ['Waiting', 'Documents taken', 'Visa ready', 'Gone for Umrah', 'Completed', 'Cash given'], done: ['Completed', 'Cash given'],
    fields: [['who', 'Person who will go'], ['passport', 'Passport number'], ['expiry', 'Passport expiry', 'date'], ['agent', 'Travel agent'], ['goDate', 'Going date', 'date'], ['backDate', 'Return date', 'date']] },
  bike: { code: 'bc', drawBy: 'app', drawOnly: 'clear', table: 'bike_committee_records', store: 'bike_committee', name: 'Bike Committee', icon: '🏍️', costL: 'Total cost with registration', prize: 'Bike', dark: '#172554', soft: '#eaf0fd', gold: '#FB923C', pale: '#d5e0fa',
    status: ['Waiting', 'Bike ordered', 'Bike given', 'Cash given'], done: ['Bike given', 'Cash given'],
    fields: [['model', 'Bike model'], ['color', 'Colour'], ['engine', 'Engine number'], ['chassis', 'Chassis number'], ['regNo', 'Registration number'], ['regFee', 'Registration cost', 'number'], ['giveDate', 'Given on', 'date']] },
};
const APP = APPS[window.COMMITTEE] || APPS.umrah;
const CODE = APP.code, TBL = APP.table, LS = 'qsh_' + APP.store + '_';
const BIKE = APP === APPS.bike;
const KINDS = ['committee', 'member', 'payment', 'refund', 'draw', 'prize', 'cost', 'expense'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const fmt = n => Math.round(num(n)).toLocaleString('en-PK');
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
  'Cities': 'Shehr',
  'City': 'Shehr',
  'No city': 'Shehr nahi likha',
  'All cities': 'Saare shehr',
  'All committees': 'Saari committees',
  'still to give': 'dena baaqi',
  'No committee of your city is here yet. Ask the owner to choose your city.': 'Aap ke shehr ki koi committee abhi yahan nahi. Malik se kahein ke aap ka shehr chun lein.',
  'Cities, and which staff works in which city': 'Shehr, aur kaun sa staff kis shehr mein hai',
  'Add city': 'Shehr add karein',
  'No city yet': 'Abhi koi shehr nahi',
  'City is not written on these committees': 'In committees par shehr nahi likha',
  'Staff': 'Staff',
  'Add staff': 'Staff add karein',
  'Every staff member sees only the city you choose here. Until you choose, nothing is shown.': 'Har staff ko sirf wohi shehr nazar aata hai jo aap yahan chunein. Jab tak na chunein, kuch nazar nahi aata.',
  'Staff logins cannot be made in the demo.': 'Demo mein staff ke login nahi bante.',
  'Loading...': 'Khul raha hai...',
  'Off': 'Band',
  'Not chosen': 'Nahi chuna',
  'No staff yet': 'Abhi koi staff nahi',
  'City name': 'Shehr ka naam',
  'This city is already here': 'Ye shehr pehle se hai',
  'This city has a committee, so it cannot be deleted.': 'Is shehr mein committee hai, is liye delete nahi ho sakta.',
  'Internet is needed for this page': 'Is page ke liye internet chahiye',
  'Username': 'Username',
  'Password': 'Password',
  'Login created': 'Login ban gaya',
  'The login is made, but the city was not saved. Choose the city again.': 'Login ban gaya, magar shehr save nahi hua. Shehr dobara chunein.',
  'Choose': 'Chunein',
  'Member leader': 'Member leader',
  'Nothing, installments paid are less than': 'Kuch nahi, di hui qistein is se kam hain:',
  'Guarantee cheque': 'Zamanti ka cheque',
  'CNIC copy': 'Shanakhti card ki copy',
  'Not received': 'Nahi mila',
  'Umrah price now': 'Umrah ki abhi ki qeemat',
  'Bike price now': 'Bike ki abhi ki qeemat',
  'Price difference': 'Qeemat ka farq',
  'Member will pay': 'Member dega',
  'Give back to member': 'Member ko wapas',
  'Money back after leaving': 'Chhorne par raqam wapas',
  'installments or more': 'ya zyada qistein di hon',
  'Leaving member gets money back after how many installments (0 = always)': 'Chhorne wale ko raqam kitni qiston ke baad wapas (0 = hamesha)',
  'Guarantee cheque received': 'Zamanti ka cheque mila',
  'Cheque number': 'Cheque number',
  'CNIC copy received': 'Shanakhti card ki copy mili',
  'Price difference settled': 'Farq ka hisaab ho gaya',
  'Write the price only if it is more or less than the total of the committee.': 'Qeemat tab likhein jab committee ki kul raqam se zyada ya kam ho.',
  'No difference': 'Koi farq nahi',
  'Write the price first': 'Pehle qeemat likhein',
  'Yes': 'Haan',
  'No': 'Nahi',
  'Old record': 'Purana hisaab', 'To give back': 'Wapas deni hai', 'Is this committee already running?': 'Kya ye committee pehle se chal rahi hai?', 'Write the old months here: installments already paid, names already out, and old money left.': 'Purane mahine yahan likhein: di hui qistein, nikle hue naam aur purani baaqi raqam.', 'Write old record': 'Purana hisaab likhein', 'It is complete': 'Mukammal hai', 'Names out': 'Nikle hue naam', 'First add the members, then write their old record.': 'Pehle members add karein, phir un ka purana hisaab likhein.', 'Names already out': 'Jo naam nikal chuke hain', 'Write the member number in front of the month. The name will show by itself.': 'Mahine ke saamne member number likhein. Naam khud nazar aa jayega.', 'Number': 'Number', 'What did these members get': 'In members ko kya mila', 'For all members at once': 'Sab members ek saath', 'First mark the paid months for everyone. After that change only the members who have old money left.': 'Pehle sab ke ada mahine likh dein. Phir sirf un members ko badlein jin ki purani raqam baaqi hai.', 'Paid from month - to month': 'Kis mahine se kis mahine tak ada', 'One member': 'Ek member', 'months paid': 'mahine ada', 'To give back to members who left': 'Chhorne walon ko wapas deni hai', 'members left the committee. Now give their money back.': 'members ne committee chhori thi. Ab un ki raqam wapas dein.', 'Money to give back': 'Wapas deni raqam', 'Give it back in': 'Kab wapas deni hai', 'end of the committee': 'committee ka aakhir', 'The name will not be in the draw. Record stays safe. The money is given back when the committee ends.': "Naam qur'a andazi mein nahi aayega. Record mehfooz rahega. Raqam committee khatam hone par wapas milegi.", 'This month is number': 'Ye mahina number', 'Months already passed (new = 0)': 'Kitne mahine guzar chuke (nayi = 0)', 'From month': 'Kis mahine se', 'To month': 'Kis mahine tak', 'Old record of every member is already written': 'Har member ka purana hisaab likha ja chuka hai', 'Members whose own record is already written will not change.': 'Jin members ka hisaab alag se likha hai wo nahi badlega.', 'will be marked paid': 'ada likhe jayenge', 'Old money left from these months (Rs)': 'In mahinon ki baaqi raqam (Rs)', 'months left': 'mahine baaqi', 'month left': 'mahina baaqi', 'Nothing left': 'Kuch baaqi nahi', 'Money left is more than these installments': 'Baaqi raqam in qiston se zyada hai', 'Installments of these months': 'In mahinon ki qistein', 'name is already out in': 'naam nikal chuka hai', 'written two times': 'do dafa likha hai', 'Write the member number': 'Member number likhein',
  'A name has already come out in a month outside these months': 'In mahinon se bahar kisi mahine mein naam nikal chuka hai', 'A4': 'A4', '80 mm': '80 mm', 'ACCOUNT': 'HISAAB', 'Account closed': 'Hisaab saaf', 'Account paper': 'Hisaab ka kaghaz',
  'Add committee': 'Committee add karein', 'Add expense': 'Kharcha likhein', 'Add member': 'Member add karein', 'Add members': 'Members add karein', 'Add one by one, or paste the full list of names and phone numbers at once.': 'Ek ek kar ke add karein, ya naam aur phone ki poori list ek saath paste karein.',
  'Address': 'Pata', 'Advance': 'Advance', 'After the name comes out': 'Naam nikalne ke baad', 'After winning': 'Naam nikalne ke baad', 'All': 'Sab', 'All members': 'Saare members', 'All months are complete': 'Saare mahine poore ho gaye', 'All winners': 'Saare jeetne wale',
  'Amount': 'Raqam', 'Amount cannot be negative': 'Raqam manfi nahi ho sakti', 'App picks the name': 'App khud naam nikale', 'Are you sure? This will be deleted.': 'Pakka? Ye mit jayega.', 'Area': 'Ilaqa', 'Ask the owner to add the committee': 'Malik se kahein ke committee add karein',
  'Assalam o Alaikum': 'Assalam o Alaikum', 'At the end of the committee': 'Committee ke aakhir mein', 'At the end, members who did not win get': 'Aakhir mein jin ka naam nahi nikla unhein milega', 'Back': 'Wapas', 'Bank transfer': 'Bank transfer',
  'Bike': 'Bike', 'Bike Committee': 'Bike Committee', 'Bike details': 'Bike ki tafseel', 'Bike given': 'Bike de di', 'Bike model': 'Bike ka model', 'Bike ordered': 'Bike book ho gayi', 'Bike still to give': 'Bike deni baaqi',
  'CNIC': 'Shanakhti card', 'Cash': 'Naqad', 'Cash given': 'Naqad raqam de di', 'Change installment': 'Qist badlein', 'Chassis number': 'Chassis number', 'Check your internet': 'Internet check karein', 'Cheque': 'Cheque', 'Close': 'Band karein', 'Colour': 'Rang',
  'Committee': 'Committee', 'Committee name': 'Committee ka naam', 'Committees': 'Committees', 'Completed': 'Mukammal', 'Continue?': 'Aage barhein?', 'Cost paid on': 'Kharcha kis din hua', 'DEMO: sample data, saved only on this phone': 'DEMO: namoona data, sirf isi phone par',
  'Dashboard': 'Dashboard', 'Date': 'Tareekh', 'Delete': 'Mitayein', 'Deleted': 'Mit gaya', 'Details': 'Tafseel', 'Do the draw now': "Abhi qur'a andazi karein", 'Do the draw now?': "Abhi qur'a andazi karein?", 'Documents taken': 'Kaghzaat le liye', 'Draw date': "Qur'a andazi ki tareekh", 'Draw one more name': 'Ek aur naam nikalein',
  'EasyPaisa': 'EasyPaisa', 'Edit': 'Badlein', 'Engine number': 'Engine number', 'Every member has been settled.': 'Har member ka hisaab ho gaya.', 'Everyone has paid': 'Sab ne qist de di', 'Expense type': 'Kharche ki qism', 'Expenses': 'Kharche',
  'Father name': 'Walid ka naam', 'Fill required fields': 'Zaroori khaane bharein', 'First add your committee': 'Pehle apni committee add karein', 'First clear the Bike details of this member': 'Pehle is member ki bike ki tafseel mitayein', 'First clear the Umrah details of this member': 'Pehle is member ki Umrah ki tafseel mitayein', 'First month': 'Pehla mahina',
  'First write the committee: monthly installment, how many months and how many members. You can change everything later.': 'Pehle committee likhein: mahine ki qist, kitne mahine aur kitne members. Baad mein sab kuch badal sakte hain.', 'Food & tea': 'Khana aur chai', 'For months': 'Kis mahine ki', 'Forgiven': 'Maaf', 'From the start': 'Shuru se ab tak', 'From which month': 'Kis mahine se',
  'Give Bike': 'Bike dein', 'Give Umrah': 'Umrah karwayein', 'Give money back': 'Raqam wapas dein', 'Given': 'De diya', 'Given on': 'Kis din di', 'Going date': 'Jane ki tareekh', 'Gone for Umrah': 'Umrah par gaye', 'Has come': 'Aa gayi',
  'How many months': 'Kitne mahine', 'How many names does this person take': 'Ye shakhs kitne naam (hisse) le raha hai', 'How the money came': 'Raqam kaise aayi', 'In the real app a private link is sent to the member. This is what the member sees.': 'Asli app mein member ko us ka apna link jata hai. Member ko ye nazar aata hai.',
  'Installment': 'Qist', 'Installment of': 'Qist:', 'Installment, months, members and draw rules': "Qist, mahine, members aur qur'a andazi ke usool", 'Installments': 'Qistein', 'Installments after winning are forgiven.': 'Naam nikalne ke baad ki qistein maaf hain.', 'Installments from': 'Qist kab se', 'Installments from which month': 'Qist kis mahine se', 'Installments paid': 'Ada qistein', 'Installments received': 'Qistein wasool',
  'JazzCash': 'JazzCash', 'Keeps paying': 'Qist deta rahega', 'Language': 'Zubaan', 'Last date to pay': 'Qist ki aakhri tareekh', 'Late': 'Late', 'Late fine': 'Late jurmana', 'Late fine (separate from installment)': 'Late jurmana (qist se alag)', 'Late fine for one month': 'Ek mahine ka late jurmana', 'Late fine for one month (empty = no fine)': 'Ek mahine ka late jurmana (khali = jurmana nahi)', 'Late fine received': 'Late jurmana wasool', 'Latest payments': 'Nayi wasooliyan',
  'Balance': 'Baaqi', 'Left': 'Chhor gaya', 'Left in': 'Kab chhora', 'Left in hand': 'Haath mein bacha', 'Left till the end': 'Aakhir tak baaqi', 'Left to pay till today': 'Aaj tak ki baaqi', 'Link is not working': 'Link kaam nahi kar raha', 'Logout': 'Logout', 'Lucky Draw': "Qur'a Andazi",
  'MEMBERS': 'MEMBERS', 'Make active again': 'Dobara chalu karein', 'Member': 'Member', 'Member is leaving': 'Member chhor raha hai', 'Member keeps paying till the end': 'Member aakhir tak qist deta rahega', 'Member number': 'Member number', 'Members': 'Members', 'Members who have not won': 'Jin ka naam nahi nikla', 'Members who paid': 'Jin members ne di', 'Members who paid in full': 'Poori qist dene wale',
  'Method': 'Tareeqa', 'Mobile & internet': 'Mobile aur internet', 'Money given back': 'Wapas di hui raqam', 'Money in and out': 'Raqam aayi aur gayi', 'Money of the member with us': 'Member ki raqam hamare paas', 'Money spent on Bike': 'Bikes par kharch', 'Money spent on Umrah': 'Umrah par kharch', 'Month': 'Mahina', 'Monthly installment': 'Mahine ki qist', 'Months': 'Mahine', 'Months are not correct': 'Mahine theek nahi', 'Months before this will stay on the old installment.': 'Is se pehle ke mahine purani qist par hi rahenge.', 'Mubarak ho!': 'Mubarak ho!',
  'NOT PAID': 'BAAQI QISTEIN', 'Name': 'Naam', 'Name came out in': 'Naam nikla:', 'Name on the receipt': 'Raseed par naam', 'Names in the draw': "Qur'a andazi mein kaun", 'Names out every month': 'Har mahine kitne naam', 'Names out every month is not correct': 'Har mahine ke naam theek nahi', 'Names out this month': 'Is mahine nikle', 'New installment': 'Nayi qist',
  'No installment from which month': 'Kis mahine se qist nahi', 'No member found': 'Koi member nahi mila', 'No name found': 'Koi naam nahi mila', 'No name is left for the draw': "Qur'a andazi ke liye koi naam nahi bacha", 'No winner yet': 'Abhi koi naam nahi nikla', 'Not Paid': 'Baaqi Qistein', 'Not come': 'Nahi aayi', 'Not in the draw': "Qur'a andazi mein shamil nahi", 'Not paid': 'Baaqi', 'Not won yet': 'Naam nahi nikla', 'Note': 'Note', 'Note on receipt': 'Raseed par note', 'Nothing here': 'Yahan kuch nahi',
  'Office rent': 'Daftar ka kiraya', 'One member on each line: name and phone number': 'Har line mein ek member: naam aur phone number', 'One month': 'Ek mahina', 'Only members who have paid': 'Sirf jin ki qist saaf hai', 'Only the owner can do the draw.': "Qur'a andazi sirf malik kar sakta hai.", 'Open': 'Kholein', 'Open member': 'Member kholein', 'Open the draw': "Qur'a andazi kholein", 'Other': 'Doosra', 'Other numbers on this phone': 'Isi phone par doosre number',
  'Paid': 'Ada', 'Paid before': 'Pehle di hui raqam', 'Paid before this app': 'App se pehle di hui raqam', 'Paid till today': 'Aaj tak ki ada', 'Passport expiry': 'Passport ki miyaad', 'Passport number': 'Passport number', 'Paste full list': 'Poori list paste karein', 'Payments': 'Wasooliyan', 'Person who will go': 'Kaun jayega', 'Phone': 'Phone', 'Phone memory is full. Data was not saved.': 'Phone ki memory bhar gayi. Data save nahi hua.', 'Picked by the app': 'App ne nikala', 'Picture saved. Attach it in WhatsApp': 'Tasveer save ho gayi. WhatsApp mein laga dein', 'Please ask the committee office for a new link.': 'Committee ke daftar se naya link mangein.', 'Print': 'Print', 'Print list': 'List print', 'Printing': 'Printing',
  'RECEIPT': 'RASEED', 'Reason': 'Wajah', 'Receipt': 'Raseed', 'Receipt paper size': 'Raseed ka kaghaz', 'Receive installment': 'Qist wasool karein', 'Receive': 'Wasool', 'Received': 'Wasool', 'Received before this app': 'App se pehle wasool', 'Received by': 'Kis ne li', 'Received this month': 'Is mahine wasool', 'Registration cost': 'Registration ka kharcha', 'Registration cost is paid by': 'Registration ka kharcha kaun dega', 'Registration number': 'Registration number', 'Remove': 'Hatayein', 'Removed names': 'Hataye hue naam', 'Report': 'Hisaab', 'Rest is forgiven': 'Baaqi maaf', 'Rest of the installments are forgiven': 'Baaqi qistein maaf', 'Return date': 'Wapsi ki tareekh',
  'Save': 'Save karein', 'Saved': 'Save ho gaya', 'Search': 'Talash', 'Search name, number or phone': 'Naam, number ya phone likhein', 'See these members': 'Ye members dekhein', 'See your installments and the draw result any time on this link': "Apni qistein aur qur'a andazi ka nateeja kabhi bhi is link par dekhein", 'Send own link': 'Us ka apna link bhejein', 'Send reminder on WhatsApp': 'WhatsApp par yaad dilayein', 'Send result to the group': 'Nateeja group mein bhejein', 'Settings': 'Settings', 'Should come': 'Aani chahiye', 'Showing the latest': 'Taaza tareen',
  'Some members pay for this month in another month, so this can differ from the money received above.': 'Kuch log is mahine ki qist kisi aur mahine mein dete hain, is liye ye oopar wali wasooli se alag ho sakta hai.', 'Special installment': 'Khaas qist', 'Special installment (if different)': 'Khaas qist (agar alag ho)', 'Staff salary': 'Staff ki tankhwah', 'Start here': 'Yahan se shuru karein', 'Status': 'Haalat', 'Still to give': 'Dena baaqi', 'Still to receive': 'Wasooli baaqi', 'Still to receive till today': 'Aaj tak ki wasooli baaqi',
  'Tell the winner': 'Jeetne wale ko batayein', 'Thank you': 'Shukriya', 'The committee has not started yet.': 'Committee abhi shuru nahi hui.', 'The draw of this month is not done yet.': "Is mahine ki qur'a andazi abhi nahi hui.", 'The removed name and reason stay in the record. This member will be in the draw again.': "Hataya hua naam aur wajah record mein rahenge. Ye member dobara qur'a andazi mein aa jayega.", 'Their money back': 'Un ki raqam wapas',
  'This committee has members, so it cannot be deleted.': 'Is committee mein members hain, is liye mit nahi sakti.', 'This date has not come yet': 'Ye tareekh abhi nahi aayi', 'This has records, so it cannot be deleted.': 'Is ka record hai, is liye mit nahi sakta.', 'This is more than all the installments left. Save anyway?': 'Ye saari baaqi qiston se zyada hai. Phir bhi save karein?', 'This is more than the member paid': 'Ye member ki di hui raqam se zyada hai', 'This link is only for you.': 'Ye link sirf aap ke liye hai.', 'This member number is already used': 'Ye member number pehle se laga hua hai', 'This month has not come yet.': 'Ye mahina abhi nahi aaya.', 'Till the end of the committee': 'Committee ke aakhir tak',
  'To pay': 'Baaqi raqam', 'To pay till today': 'Aaj tak ki baaqi', 'Total': 'Kul', 'Total cost': 'Kul kharcha', 'Total cost with registration': 'Kul kharcha registration samet', 'Total members': 'Kul members', 'Total paid': 'Kul ada', 'Total received': 'Kul wasool', 'Total still to come': 'Kul aana baaqi', 'Travel': 'Safar', 'Travel agent': 'Travel agent',
  'Umrah': 'Umrah', 'Umrah Committee': 'Umrah Committee', 'Umrah details': 'Umrah ki tafseel', 'Umrah still to give': 'Umrah karwana baaqi', 
  'Visa ready': 'Visa tayyar', 'WINNERS': 'JEETNE WALE', 'Waiting': 'Intezar', 'We pick the slip, app only keeps the name': 'Parchi hum nikalenge, app mein sirf naam likhenge', 'WhatsApp number': 'WhatsApp number', 'WhatsApp number is missing': 'WhatsApp number nahi likha', 'WhatsApp picture': 'WhatsApp tasveer', 'WhatsApp text': 'WhatsApp paigham', 'Who does the draw': "Qur'a andazi kaun karega", 'Who received the money': 'Raqam kis ne li', 'Whose name came out?': 'Kis ka naam nikla?', 'Winners': 'Jeetne wale', 'Write the name by hand': 'Naam haath se likhein', 'Write this name as the winner of': 'Ye naam jeetne wala likh dein:', 'Written by hand': 'Haath se likha',
  'Your installment of': 'Aap ki qist', 'Your name has come out in the draw of': "Aap ka naam qur'a andazi mein nikal aaya:", 'Your record did not open. Please try again.': 'Aap ka hisaab nahi khula. Dobara koshish karein.', 'is not paid yet.': 'abhi jama nahi hui.', 'members': 'members', 'members are not in the draw because their installment is not paid': "members qur'a andazi mein nahi kyunke un ki qist baaqi hai",
  'members have not won. Now give Bike to each of them.': 'members ka naam nahi nikla. Ab in sab ko bike deni hai.', 'members have not won. Now give Umrah to each of them.': 'members ka naam nahi nikla. Ab in sab ko Umrah karwana hai.', 'members have not won. Their money is to be given back.': 'members ka naam nahi nikla. In ki raqam wapas karni hai.', 'members will be added. Continue?': 'members add honge. Aage barhein?', 'months': 'mahine', '2 months or more': '2 mahine ya zyada', 'names in the draw': "naam qur'a andazi mein", 'start': 'shuru',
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
const METHODS = ['Cash', 'Bank transfer', 'EasyPaisa', 'JazzCash', 'Cheque'];
const EXP = ['Office rent', 'Staff salary', 'Printing', 'Mobile & internet', 'Travel', 'Food & tea', 'Other'];
const tOpts = a => a.map(x => [x, T(x)]);

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HIDE = {}, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank(), VIEW = null; // VIEW: member ka apna link khula hai
function defSetting() { return { name: '', phone: '', address: '', billNote: '', paper: 'A4' }; }
function blank() { const d = { setting: defSetting(), sync: { dirty: {}, pullAt: null, first: false } }; KINDS.forEach(k => d[k] = {}); return d; }
/* Payments bohat hoti hain (200 members x 30 mahine), is liye localStorage ki jagah IndexedDB; wo na chale to localStorage. */
const Store = (() => {
  let conn = null, busy = false, again = false;
  const open = () => conn = conn || new Promise((ok, no) => { const r = indexedDB.open('qsh_' + APP.store, 1); r.onupgradeneeded = () => r.result.createObjectStore('data'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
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
const M = id => db.member[id] || {}, CM = id => db.committee[id] || {};
const byNum = (a, b) => num(a.no) - num(b.no), byDate = (a, b) => String(b.date).localeCompare(a.date) || num(b.at) - num(a.at);

/* ---------- Committee aur hisaab ----------
   committee = { name, start 'YYYY-MM', months, target, rates [{from, amount}], dueDay, drawDay, winners, afterWin keep|free, drawBy app|hand, drawOnly clear|all, endPlan prize|cash,
                 fine (late jurmana fi mahina, 0 = nahi), minBack (chhorne wale ko raqam itni qiston ke baad hi wapas, 0 = hamesha), bike: model, regBy member|committee }
   member    = { cid, no, name, phone, ..., from (kis mahine se qist), amount (khaas qist), before (app se pehle di hui raqam), state active|left|settled, leftMonth }
   draw id   = <committee>_<mahina>, winners [member id]: ek mahine ka ek hi record, do phone se do dafa nahi banta.
   Raqam sab se purani baaqi qist par pehle lagti hai (advance khud agle mahine par). */
const thisMonth = () => dayKey().slice(0, 7);
const committees = () => list('committee').sort((a, b) => String(b.start).localeCompare(a.start) || num(b.at) - num(a.at));
let CID = '';
/* ---------- Shehr (Super Admin ON: features.on_cities) ----------
   setting.cities = [{ id, name }], committee.city = shehr ki id. Staff ka shehr: setting row 'staff' { map: { user_id: shehr id | '*' } }; staff ko doosre shehr ka data server hi nahi deta.
   CSEL = chuna hua shehr ('' = saare, '-' = jis committee ka shehr nahi likha), ALLC = saari committees ka mila hua hisaab (Dashboard, Report) */
let CSEL = '', ALLC = true;
const CITY = () => HIDE.on_cities === true, cities = () => db.setting.cities || [];
const cityName = c => CITY() ? (cities().find(x => x.id === c.city) || {}).name || '' : '';
const cName = c => [c.name, cityName(c)].filter(Boolean).join(' · ');
const inSel = c => !CITY() || !CSEL || (CSEL === '-' ? !cityName(c) : c.city === CSEL);
const inCity = () => committees().filter(inSel);
function cityTabs() { if (!CITY()) return []; const a = committees(), o = cities().filter(x => isOwner() || a.some(c => c.city === x.id)).map(x => [x.id, x.name]); if (o.length && a.some(c => !cityName(c))) o.push(['-', T('No city')]); return o; }
const wide = () => CITY() && ALLC && ['home', 'reports'].includes(PAGE) && inCity().length > 1;
function cur() { const ok = id => db.committee[id] && inSel(db.committee[id]); if (!ok(CID)) { const s = lsJ(LS + 'cid_' + HUB.bid, ''); CID = ok(s) ? s : (inCity()[0] || {}).id || ''; } return CM(CID); }
function pickCity(id) { CSEL = id; ALLC = true; CID = ''; if (!cur().id && !['home', 'committees', 'cities', 'settings'].includes(PAGE)) PAGE = 'home'; if (PAGE === 'member') { PAGE = 'members'; ARG = null; } MON = thisMonth(); render(); }
const lastMonth = c => addMonth(c.start, Math.max(1, num(c.months)) - 1);
const monthsOf = c => Array.from({ length: Math.max(1, num(c.months)) }, (_, i) => addMonth(c.start, i));
const monthNo = (c, m) => { const [a, b] = c.start.split('-').map(Number), [x, y] = m.split('-').map(Number); return (x - a) * 12 + y - b + 1; };
const over = c => thisMonth() > lastMonth(c);
const clampM = (c, m) => m < c.start ? c.start : m > lastMonth(c) ? lastMonth(c) : m;
function rateAt(c, m) { const r = (c.rates || []).slice().sort((a, b) => a.from.localeCompare(b.from)), h = r.filter(x => x.from <= m); return num((h.length ? h[h.length - 1] : r[0] || {}).amount); }
let IX = null;
function ix() {
  if (IX && IX.v === VER) return IX;
  const x = { v: VER, pay: {}, ref: {}, win: {}, mem: {}, acct: {} };
  list('payment').forEach(p => (x.pay[p.memberId] = x.pay[p.memberId] || []).push(p));
  Object.values(x.pay).forEach(a => a.sort((p, q) => byDate(q, p)));
  list('refund').forEach(p => x.ref[p.memberId] = (x.ref[p.memberId] || 0) + num(p.amount));
  list('draw').forEach(d => (d.winners || []).forEach(id => { if (!x.win[id] || d.month < x.win[id].month) x.win[id] = d; }));
  list('member').forEach(m => (x.mem[m.cid] = x.mem[m.cid] || []).push(m)); Object.values(x.mem).forEach(a => a.sort(byNum));
  return IX = x;
}
const members = c => ix().mem[c.id] || [];
const active = c => members(c).filter(m => m.state === 'active');
const winOf = id => (ix().win[id] || {}).month || '';
const paysOf = id => ix().pay[id] || [];
function dues(m) {
  const c = CM(m.cid); if (!c.start) return []; const w = winOf(m.id);
  return monthsOf(c).filter(k => (!m.from || k >= m.from) && !(m.state !== 'active' && m.leftMonth && k >= m.leftMonth)).map(k => ({ m: k, amt: c.afterWin === 'free' && w && k > w ? 0 : num(m.amount) || rateAt(c, k), free: c.afterWin === 'free' && !!w && k > w }));
}
/* Ek member ka poora hisaab: months [{m, amt, got}], due = aaj tak ki baaqi, now = is mahine ki baaqi, adv = aage ki di hui raqam, net = committee ke paas us ki raqam */
function acct(m) {
  const x = ix(); if (x.acct[m.id]) return x.acct[m.id];
  const t = thisMonth(), paid = num(m.before) + sum(paysOf(m.id), p => p.amount), back = x.ref[m.id] || 0; let left = paid - back;
  const months = dues(m).map(d => { const got = Math.min(d.amt, Math.max(0, left)); left -= got; return Object.assign(d, { got }); }), on = m.state === 'active';
  return x.acct[m.id] = { months, paid, back, net: paid - back, due: on ? sum(months.filter(d => d.m <= t), d => d.amt - d.got) : 0, now: on ? sum(months.filter(d => d.m === t), d => d.amt - d.got) : 0, adv: on ? left + sum(months.filter(d => d.m > t), d => d.got) : 0, rest: on ? sum(months, d => d.amt - d.got) : 0, lateN: on ? months.filter(d => d.m < t && d.got < d.amt).length : 0 };
}
/* Is raqam se kaun se mahine ada hue */
function covers(p) {
  const m = M(p.memberId), a = paysOf(m.id); let s = num(m.before); for (const q of a) { if (q.id === p.id) break; s += num(q.amount); }
  const e = s + num(p.amount), out = []; let z = 0; dues(m).forEach(d => { const y = z + d.amt; if (d.amt && Math.min(e, y) > Math.max(s, z)) out.push(d.m); z = y; }); return out;
}
/* Late jurmana: qist se alag likha jata hai (payment.fine), qist ka hisaab us se nahi badalta */
const lateMonths = m => { const a = acct(m), c = CM(m.cid); return a.lateN + (a.now > 0 && +dayKey().slice(8) > num(c.dueDay || 31) ? 1 : 0); };
const fineOf = m => num(CM(m.cid).fine) * lateMonths(m);
const isLate = (c, m) => { const a = acct(m), t = thisMonth(); return a.lateN > 0 || (a.now > 0 && t >= c.start && +dayKey().slice(8) > num(c.dueDay || 31)); };
const drawId = (c, m) => c.id + '_' + m;
const drawOf = (c, m) => db.draw[drawId(c, m)];
const winnersOf = (c, m) => ((drawOf(c, m) || {}).winners || []);
const winList = c => list('draw').filter(d => d.cid === c.id).sort((a, b) => b.month.localeCompare(a.month)).flatMap(d => (d.winners || []).map(id => ({ id, month: d.month, date: d.date })));
/* Qur'a mein kaun shamil: abhi tak na jeeta, member chalu, us mahine tak shamil, aur (agar rakha ho) qist saaf */
const canWin = (c, m) => active(c).filter(x => !winOf(x.id) && !(db.prize[x.id] || {}).end && (!x.from || x.from <= m));
const clearTill = (x, m) => acct(x).months.every(d => d.m > m || d.got >= d.amt);
const inDraw = (c, m) => canWin(c, m).filter(x => c.drawOnly !== 'clear' || clearTill(x, m));
/* Barabar mauqa: phone ka mehfooz random, bina kisi jhukao ke */
function pickOne(a) { const lim = Math.floor(4294967296 / a.length) * a.length, u = new Uint32Array(1); do crypto.getRandomValues(u); while (u[0] >= lim); return a[u[0] % a.length]; }
function addWinner(c, m, id, how, n) {
  const d = drawOf(c, m) || { id: drawId(c, m), cid: c.id, month: m, winners: [], log: [] };
  return put('draw', Object.assign({}, d, { date: d.date || dayKey(), winners: [...d.winners, id], log: [...(d.log || []), { id, how, n, at: Date.now(), by: HUB.user }] }));
}
/* Chalti committee ka purana hisaab: before = chune hue mahinon ki qist - us waqt tak ki app mein likhi wasooliyan - baaqi raqam. oldBy bulk | one */
const oldPaid = (m, from, to) => sum(dues(m).filter(d => d.m >= from && d.m <= to), d => d.amt) - sum(paysOf(m.id).filter(p => monthOf(p.date) <= to), p => p.amount);
const oldFree = c => active(c).filter(m => !num(m.before) || m.oldBy === 'bulk');
const paidN = m => acct(m).months.filter(d => d.amt && d.got >= d.amt).length;
const canBack = m => acct(m).back > 0 || paidN(m) >= num(CM(m.cid).minBack);
const leftOwed = c => members(c).filter(m => m.state === 'left' && acct(m).net > 0 && canBack(m));
/* Umrah / bike ki aaj ki qeemat - committee ki kul qist: + ho to member dega, - ho to member ko wapas. Lete / dete waqt ki raqam prize.diff mein pakki ho jati hai */
const priceDiff = (m, z) => z && num(z.price) ? num(z.price) - sum(dues(m), d => d.amt) : 0;
const diffTxt = d => T(d > 0 ? 'Member will pay' : 'Give back to member') + ' ' + money(Math.abs(d));
const nextMemberNo = c => members(c).reduce((a, m) => Math.max(a, num(m.no)), 0) + 1;
const nextNo = () => list('payment').reduce((a, p) => Math.max(a, num(p.no)), 1000) + 1;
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
      // Pehle committee aur member, phir baaqi: staff ki qist tab hi qabool hoti hai jab us ka member server par ho
      const first = r => ['setting', 'committee', 'member'].includes(r.kind), parts = [];
      [rows.filter(first), rows.filter(r => !first(r))].forEach(a => { for (let i = 0; i < a.length; i += 300) parts.push(a.slice(i, i + 300)); });
      for (const part of parts) {
        const up = r => sb.from(TBL).upsert(r, { onConflict: 'business_id,kind,id' });
        const { error } = await up(part);
        // Ek kharab entry baaqi sab ko na roke; jo na jaye wo line mein rahe
        if (error) { let n = 0; for (const r of part) { const { error: e2 } = await up([r]); if (e2) { n++; bad[r.kind + '|' + r.id] = 1; console.log('push', r.kind, e2.message); } } if (n === part.length) throw error; }
      }
      Object.keys(snap).forEach(k => { if (!bad[k] && S.dirty[k] === snap[k]) { delete S.dirty[k]; if (S.gone) delete S.gone[k]; } });
      // Staff ka shehr (ya us shehr ki committees) badle to phone ki copy saaf kar ke dobara poori aaye
      let fresh = 0;
      if (!isOwner() && (CITY() || S.sig)) {
        let sig = ''; if (CITY()) { const { data, error } = await sb.rpc(TBL.replace('_records', '_my_cids')); if (error) throw error; sig = data ? JSON.stringify(data.slice().sort()) : '*'; }
        if (sig !== (S.sig || '')) { KINDS.forEach(k => Object.keys(db[k]).forEach(id => { if (!S.dirty[k + '|' + id]) delete db[k][id]; })); S.pullAt = null; S.sig = sig; fresh = 1; VER++; if (PAGE !== 'home' && !document.querySelector('.ovl.show')) { PAGE = 'home'; ARG = null; } }
      }
      const ch = await pull() + fresh; S.first = true; VER++; Store.write(); if (ch && !document.querySelector('.ovl.show') && !typing()) render();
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
let PAGE = 'home', ARG = null, FILTER = 'all', QRY = '', MON = thisMonth(), RMODE = 'month', OTAB = 'pay';
const TITLES = { home: 'Dashboard', members: 'Members', member: 'Member', dues: 'Not Paid', payments: 'Payments', draw: 'Lucky Draw', winners: 'Winners', old: 'Old record', committees: 'Committees', cities: 'Cities', expenses: 'Expenses', reports: 'Report', settings: 'Settings' };
const PARENT = { member: 'members', old: 'committees', cities: 'committees' };
const OWNER_PAGES = ['old', 'cities', 'committees', 'expenses', 'reports', 'settings'];
const leaveForm = () => true;
const C1 = () => ARG && PAGE === 'member' ? CM(M(ARG).cid) : cur();
function go(p, arg) {
  if (OWNER_PAGES.includes(p) && !isOwner()) p = 'home';
  if (!cur().id && !['home', 'committees', 'cities', 'settings'].includes(p)) { toast(isOwner() ? 'First add your committee' : 'Ask the owner to add the committee'); p = 'home'; }
  if (p !== PAGE) { QRY = ''; if (!(PAGE === 'member' && p === 'members')) FILTER = 'all'; MON = thisMonth(); }
  if (p === 'old' && PAGE !== 'old') OTAB = 'pay';
  if (p === 'cities' && !CITY()) p = 'home';
  if (p === 'cities') { STAFF = null; loadStaff(); }
  PAGE = p; ARG = arg ?? null; render(); scrollTo(0, 0); return true;
}
function render() {
  if (VIEW) return VIEW(); if (!KEY) return;
  cur(); if (PAGE === 'member' && !db.member[ARG]) { PAGE = 'members'; ARG = null; }
  const main = PARENT[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === main));
  $('bizName').textContent = $('dName').textContent = shop();
  $('pgTitle').textContent = T(TITLES[PAGE]);
  $('main').innerHTML = PAGES[PAGE](ARG); applyStatic(); Cloud.note();
  const s = $('qry'); if (s) s.oninput = () => { QRY = s.value; const c = s.selectionStart; render(); const n = $('qry'); n.focus(); n.setSelectionRange(c, c); };
  document.querySelectorAll('[data-wm]').forEach(i => i.oninput = () => { const x = oldWinner(i); $('wn_' + i.dataset.wm).textContent = x.t; $('wn_' + i.dataset.wm).className = x.ok ? 'g' : 'rd'; });
  document.querySelectorAll('[data-stc]').forEach(i => i.onchange = async () => { i.disabled = true; try { await setStaffCity(i.dataset.stc, i.value); toast('Saved'); } catch (e) { toast(navigator.onLine ? e.message : 'Internet is needed for this page'); } render(); });
  if ($('pickC')) $('pickC').onchange = () => { ALLC = $('pickC').value === '*'; if (!ALLC) { CID = $('pickC').value; lsS(LS + 'cid_' + HUB.bid, CID); } MON = thisMonth(); render(); };
}
const searchBox = () => `<input class="search" id="qry" placeholder="${T('Search name, number or phone')}" aria-label="${T('Search')}" value="${esc(QRY)}">`;
const hit = (m, q = QRY) => { q = q.trim().toLowerCase(); return !q || (/^\d{1,4}$/.test(q) ? String(m.no) === q || String(m.phone || '').includes(q) : [m.name, m.father, m.phone, m.area, m.cnic, m.leader].join(' ').toLowerCase().includes(q)); };
const cityBar = () => { const t = cityTabs(); return t.length > 1 ? `<div class="chips city">${[['', T('All cities')], ...t].map(([k, l]) => `<button data-city="${esc(k)}" class="${CSEL === k ? 'on' : ''}">${k && k !== '-' ? '📍 ' : ''}${esc(l)}</button>`).join('')}</div>` : ''; };
const chips = F => `<div class="chips">${F.map(([k, l, n]) => `<button data-filter="${k}" class="${FILTER === k ? 'on' : ''}">${T(l)}${n !== undefined ? ' (' + n + ')' : ''}</button>`).join('')}</div>`;
const monthNav = () => `<div class="mn"><button data-mon="-1" aria-label="‹">‹</button><b>${niceMonth(MON)}</b><button data-mon="1" aria-label="›">›</button></div>`;
const tot = (l, v, c = '', big) => `<div class="tot ${big ? 'gt' : ''}"><span>${T(l)}</span><b class="${c}">${v}</b></div>`;
const seeAll = (n, k) => n > k ? `<p class="hint">${T('Showing the latest')} ${k} / ${n}</p>` : '';
const which = () => {
  const a = inCity(), all = CITY() && ['home', 'reports'].includes(PAGE) && a.length > 1;
  return cityBar() +
    (a.length > 1 ? `<select class="search" id="pickC" aria-label="${T('Committee')}">${opts([...(all ? [['*', T('All committees')]] : []), ...a.map(c => [c.id, CSEL ? c.name : cName(c)])], wide() ? '*' : cur().id)}</select>` : '');
};
/* Shehr / committee ka mukhtasar hisaab */
function brief(cs) {
  const t = thisMonth(), A = cs.flatMap(active), ps = cs.flatMap(memPays), wl = cs.flatMap(winList);
  return { n: A.length, got: sum(ps.filter(p => monthOf(p.date) === t), p => p.amount), due: sum(A, m => acct(m).due), okN: A.filter(m => !acct(m).due).length, all: sum(ps, p => p.amount) + sum(cs.flatMap(members), m => m.before), won: wl.length, pend: wl.filter(x => !APP.done.includes((db.prize[x.id] || {}).status)).length };
}
const briefCard = (attr, title, cs) => { const b = brief(cs); return `<div class="card click" ${attr}><h2>${title}<span>›</span></h2>${tot('Members', String(b.n))}${tot('Received this month', money(b.got), 'g')}${tot('Still to receive', money(b.due), b.due ? 'rd' : '')}${tot('Winners', b.won + (b.pend ? ' (' + b.pend + ' ' + T('still to give') + ')' : ''))}</div>`; };
function wideHome() {
  const a = inCity(), b = brief(a), tabs = cityTabs();
  return `${which()}<div class="sync" id="syncNote"></div><div class="stats">${stat(3, 'Received this month', money(b.got))}${stat(4, 'Still to receive', money(b.due))}${stat(1, 'Members who paid', b.okN + ' / ' + b.n)}${stat(2, 'Total received', money(b.all))}</div>
    ${!CSEL && tabs.length > 1 ? tabs.map(([k, l]) => { const cs = a.filter(c => k === '-' ? !cityName(c) : c.city === k); return cs.length ? briefCard(`data-city="${esc(k)}"`, '📍 ' + esc(l), cs) : ''; }).join('') : a.map(c => briefCard(`data-comm="${c.id}"`, APP.icon + ' ' + esc(CSEL ? c.name : cName(c)), [c])).join('')}`;
}
const numTag = m => `<i class="no">${esc(m.no)}</i>`;
const nm = m => numTag(m) + esc(m.name || '-');
const tag = m => { const a = acct(m), w = winOf(m.id); return m.state !== 'active' ? `<span class="tag t-quote">${T(m.state === 'settled' ? 'Account closed' : 'Left')}</span>` : (w ? `<span class="tag t-win">🏆 ${niceMonth(w)}</span> ` : '') + (a.due > 0 ? `<span class="tag ${isLate(CM(m.cid), m) ? 't-late' : 't-booked'}">${T(isLate(CM(m.cid), m) ? 'Late' : 'Not paid')}</span>` : `<span class="tag t-ready">✓ ${T('Paid')}</span>`); };
const memRow = (m, cm) => { const a = acct(m); return row(`data-mem="${m.id}"`, nm(m), [cm === true ? esc(cName(CM(m.cid))) : '', esc([m.phone, m.area].filter(Boolean).join(' · '))], a.due ? `<b class="rd">${money(a.due)}</b>` : a.adv ? `<b class="g">${money(a.adv)}</b><small>${T('Advance')}</small>` : m.state === 'left' && a.net > 0 ? `<b class="rd">${money(a.net)}</b><small>${T('To give back')}</small>` : '', `<div>${tag(m)}</div>`); };
const payRow = p => row(`data-pay="${p.id}"`, PAGE === 'member' ? niceDay(p.date) : nm(M(p.memberId)), [`#${p.no} · ` + (PAGE === 'member' ? '' : niceDay(p.date) + ' · ') + T(p.method || 'Cash') + (p.by && p.by !== 'demo' ? ' · ' + esc(p.by) : ''), num(p.fine) ? T('Late fine') + ' ' + money(p.fine) : '', esc(p.note || '')], `<b class="g">${money(p.amount)}</b>`);
const memPays = c => list('payment').filter(p => M(p.memberId).cid === c.id);
const startCard = () => `<div class="card"><h2>${APP.icon} ${T('Start here')}</h2><p>${T('First write the committee: monthly installment, how many months and how many members. You can change everything later.')}</p>${isOwner() ? `<button class="btn full" id="addC">＋ ${T('Add committee')}</button>` : `<div class="empty">${T('Ask the owner to add the committee')}</div>`}</div>`;
const PAGES = {
  home() {
    if (wide()) return wideHome();
    const c = cur(); if (!c.id) return which() + `<div class="sync" id="syncNote"></div>` + (CITY() && !isOwner() ? `<div class="card"><p>${T('No committee of your city is here yet. Ask the owner to choose your city.')}</p></div>` : startCard());
    const t = thisMonth(), begun = t >= c.start, A = active(c), D = A.filter(m => acct(m).due > 0), ps = memPays(c), cm = clampM(c, t), w = winnersOf(c, cm), got = sum(ps.filter(p => monthOf(p.date) === t), p => p.amount), okN = A.length - D.length, wl = winList(c), pend = wl.filter(x => !APP.done.includes((db.prize[x.id] || {}).status)), k = Math.min(num(c.months), Math.max(0, monthNo(c, t)));
    return `${which()}<div class="sync" id="syncNote"></div>
    <div class="card top1"><h2>${APP.icon} ${esc(c.name)}<small class="mu">${T('Month')} ${k} / ${c.months}</small></h2><div class="bar"><i style="width:${Math.round(k / num(c.months) * 100)}%"></i></div>
      <div class="cnt"><div><b>${A.length}</b><small>${T('Members')}${num(c.target) ? ' / ' + c.target : ''}</small></div><div><b>${fmt(rateAt(c, cm))}</b><small>${T('Monthly installment')}</small></div><div><b>${wl.length}</b><small>${T('Winners')}</small></div></div></div>
    <div class="quick"><button id="qPay"><i>💵</i>${T('Receive installment')}</button><button data-go="dues"><i>🔔</i>${T('Not Paid')}</button><button data-go="draw"><i>🎯</i>${T('Lucky Draw')}</button><button data-go="winners"><i>🏆</i>${T('Winners')}</button></div>
    ${isOwner() && A.length && begun && c.start < t && !c.oldDone && (oldFree(c).some(m => !num(m.before) && acct(m).lateN) || monthsOf(c).some(k => k < t && !winnersOf(c, k).length)) ? `<div class="card win"><h2>🗓️ ${T('Is this committee already running?')}</h2><p>${T('Write the old months here: installments already paid, names already out, and old money left.')}</p><div class="btns"><button class="btn" data-go="old">${T('Write old record')}</button><button class="btn ghost" id="oldDone">${T('It is complete')}</button></div></div>` : ''}
    ${!A.length ? `<div class="card"><h2>👥 ${T('Add members')}</h2><p>${T('Add one by one, or paste the full list of names and phone numbers at once.')}</p><div class="btns"><button class="btn" id="addM">＋ ${T('Add member')}</button><button class="btn ghost" id="addMany">📋 ${T('Paste full list')}</button></div></div>` : ''}
    <div class="stats">${stat(3, 'Received this month', money(got), 'payments')}${stat(4, 'Still to receive', money(sum(D, m => acct(m).due)), 'dues')}${stat(1, 'Members who paid', okN + ' / ' + A.length, 'members')}${stat(2, 'Total received', money(sum(ps, p => p.amount) + sum(members(c), m => m.before)))}</div>
    ${over(c) ? endCard(c) : `<div class="card"><h2>🎯 ${T('Lucky Draw')} · ${niceMonth(cm)}</h2>${w.length ? w.map(id => winRow({ id, month: cm })).join('') : `<p>${T(begun ? 'The draw of this month is not done yet.' : 'The committee has not started yet.')}${begun && c.drawDay ? ' ' + T('Draw date') + ': <b>' + niceDay(t + '-' + pad(Math.min(28, num(c.drawDay)))) + '</b>' : ''}</p>${begun ? `<button class="btn full" data-go="draw">${T('Open the draw')}</button>` : ''}`}</div>`}
    ${pend.length ? `<div class="card click" data-go="winners"><h2>${APP.icon} ${T(APP.prize + ' still to give')}<b class="rd">${pend.length}</b></h2></div>` : ''}
    <div class="card"><h2>💵 ${T('Latest payments')}</h2>${ps.sort(byDate).slice(0, 6).map(payRow).join('') || empty()}</div>`;
  },
  members() {
    const c = cur(), all = members(c), F = { all: m => m.state === 'active', paid: m => m.state === 'active' && !acct(m).due, unpaid: m => acct(m).due > 0, won: m => winOf(m.id), wait: m => m.state === 'active' && !winOf(m.id), left: m => m.state !== 'active' }, n = k => all.filter(F[k]).length, a = all.filter(F[FILTER] || F.all).filter(m => hit(m));
    return `${which()}<div class="btns tb0"><button class="btn" id="addM">＋ ${T('Add member')}</button><button class="btn ghost" id="addMany">📋 ${T('Paste full list')}</button><button class="btn ghost" id="mList">🖨️ ${T('Print list')}</button></div>${searchBox()}
    ${chips([['all', 'All', n('all')], ['paid', 'Paid', n('paid')], ['unpaid', 'Not paid', n('unpaid')], ['won', 'Winners', n('won')], ['wait', 'Not won yet', n('wait')], ...(n('left') ? [['left', 'Left', n('left')]] : [])])}<div class="card">${a.map(memRow).join('') || empty()}</div>`;
  },
  member(id) {
    const m = M(id), c = CM(m.cid), a = acct(m), w = winOf(id), z = db.prize[id], on = m.state === 'active', own = isOwner(), t = thisMonth(), twin = m.phone ? members(c).filter(x => x.id !== id && normPh(x.phone) === normPh(m.phone)) : [], rs = list('refund').filter(r => r.memberId === id).sort(byDate), canGive = w || (z && z.end) || (over(c) && on && c.endPlan !== 'cash');
    return `<div class="card"><h2><span>${nm(m)}</span><button class="btn sm ghost" id="mEdit">${T('Edit')}</button></h2><div>${tag(m)}</div>${kv([['Father name', m.father], ['Phone', m.phone], ['CNIC', m.cnic], ['Area', m.area], ['Address', m.address], ['Member leader', m.leader], ['Special installment', num(m.amount) ? money(m.amount) : ''], ['Installments from', m.from && m.from > c.start ? niceMonth(m.from) : ''], m.state === 'left' && ['Left in', niceMonth(m.leftMonth)], m.state === 'left' && a.net > 0 && ['Money to give back', canBack(m) ? money(a.net) : T('Nothing, installments paid are less than') + ' ' + c.minBack], m.state === 'left' && a.net > 0 && canBack(m) && ['Give it back in', niceMonth(lastMonth(c)) + ' (' + T('end of the committee') + ')'], ['Note', m.note]])}
      ${twin.length ? `<p class="hint">${T('Other numbers on this phone')}: ${twin.map(x => `<button class="lnk" data-mem="${x.id}">${esc(x.no)} ${esc(x.name)}</button>`).join(', ')}</p>` : ''}
      <div class="btns">${on ? `<button class="btn green" id="mPay">💵 ${T('Receive installment')}</button>` : ''}<button class="btn ghost" id="mCard">📄 ${T('Account paper')}</button><button class="btn ghost" id="mLink">🔗 ${T('Send own link')}</button>${a.due > 0 ? `<button class="btn wa" data-remind="${id}">💬 ${T('Send reminder on WhatsApp')}</button>` : ''}</div></div>
    <div class="stats">${stat(3, 'Total paid', money(a.paid))}${on ? stat(a.due > 0 ? 4 : 1, a.due > 0 ? 'To pay till today' : 'Advance', money(a.due > 0 ? a.due : a.adv)) + stat(2, 'Left till the end', money(a.rest)) : stat(4, 'Money of the member with us', money(a.net))}</div>
    ${w || z ? `<div class="card win"><h2>🏆 ${w ? T('Name came out in') + ' ' + niceMonth(w) : T(APP.prize)}</h2>${kv([['Status', T((z || {}).status || 'Waiting')], ...APP.fields.map(([k, l, ty]) => [l, z && z[k] ? (ty === 'date' ? niceDay(z[k]) : ty === 'number' ? money(z[k]) + (k === 'regFee' && c.regBy === 'member' ? ' (' + T('Member') + ')' : '') : z[k]) : '']), w && c.afterWin !== 'free' && ['Guarantee cheque', z && z.cheque ? '✓ ' + (z.chequeNo || '') : T('Not received'), z && z.cheque ? 'g' : 'rd'], w && c.afterWin !== 'free' && ['CNIC copy', z && z.cnicCopy ? '✓' : T('Not received'), z && z.cnicCopy ? 'g' : 'rd'], z && num(z.price) && [APP.prize + ' price now', money(z.price)], z && (z.diffOk || priceDiff(m, z)) && ['Price difference', diffTxt(z.diffOk ? num(z.diff) : priceDiff(m, z)) + (z.diffOk ? ' ✓' : ''), z.diffOk ? 'g' : 'rd'], own && db.cost[id] && [APP.costL, money(db.cost[id].amount)], ['Note', (z || {}).note]])}${own ? `<div class="btns"><button class="btn sm" id="mPrize">${T(APP.prize + ' details')}</button></div>` : ''}</div>` : own && canGive ? `<div class="card"><button class="btn full" id="mPrize">${APP.icon} ${T('Give ' + APP.prize)}</button></div>` : ''}
    <div class="card"><h2>🗓️ ${T('Installments')}<small class="mu">${a.months.filter(d => d.amt && d.got >= d.amt).length} / ${a.months.filter(d => d.amt).length}</small></h2>${monthGrid(m)}${c.afterWin === 'free' && w ? `<p class="hint">${T('Installments after winning are forgiven.')}</p>` : ''}</div>
    <div class="card"><h2>💵 ${T('Payments')}</h2>${paysOf(id).slice().reverse().map(payRow).join('')}${num(m.before) ? row('', T('Paid before this app'), [], `<b class="g">${money(m.before)}</b>`) : ''}${!paysOf(id).length && !num(m.before) ? empty() : ''}</div>
    ${rs.length ? `<div class="card"><h2>↩️ ${T('Money given back')}</h2>${rs.map(r => row(own ? `data-ref="${r.id}"` : '', niceDay(r.date), [T(r.method || 'Cash'), esc(r.note || '')], `<b class="rd">${money(r.amount)}</b>`)).join('')}</div>` : ''}
    ${own ? `<div class="btns">${a.net > 0 ? `<button class="btn ghost" id="mRef">↩️ ${T('Give money back')}</button>` : ''}${on ? `<button class="btn red" id="mLeft">${T('Member is leaving')}</button>` : `<button class="btn ghost" id="mBackIn">${T('Make active again')}</button>`}</div>` : ''}`;
  },
  dues() {
    const c = cur(), all = active(c).filter(m => acct(m).due > 0), F = { all: () => true, late: m => isLate(c, m), two: m => acct(m).lateN + (acct(m).now > 0 ? 1 : 0) > 1 }, a = all.filter(F[FILTER] || F.all).filter(m => hit(m)).sort((x, y) => acct(y).due - acct(x).due || byNum(x, y));
    return `${which()}<div class="stats">${stat(4, 'Still to receive', money(sum(all, m => acct(m).due)))}${stat(2, 'Members', all.length)}</div>${searchBox()}${chips([['all', 'All', all.length], ['late', 'Late', all.filter(F.late).length], ['two', '2 months or more', all.filter(F.two).length]])}
    <div class="btns tb0"><button class="btn ghost" id="dList">🖨️ ${T('Print list')}</button></div>
    <div class="card">${a.map(m => `<div class="dr"><button class="dn" data-mem="${m.id}"><b>${nm(m)}</b><small>${esc(m.phone || '')}</small><span class="rd">${money(acct(m).due)}${acct(m).lateN ? ' · ' + (acct(m).lateN + (acct(m).now > 0 ? 1 : 0)) + ' ' + T('months') : ''}</span></button><button class="cb wa" data-remind="${m.id}" aria-label="${T('Send reminder on WhatsApp')}">💬</button><button class="cb yes" data-recv="${m.id}" aria-label="${T('Receive installment')}">💵</button></div>`).join('') || `<div class="empty">✓ ${T('Everyone has paid')}</div>`}</div>`;
  },
  payments() {
    const c = cur(), a = memPays(c).filter(p => monthOf(p.date) === MON && hit(M(p.memberId))).sort(byDate);
    return `${which()}${monthNav()}<div class="stats">${stat(3, 'Received', money(sum(a, p => p.amount)))}${stat(2, 'Payments', a.length)}</div>${searchBox()}<div class="card">${a.slice(0, 400).map(payRow).join('') || empty()}${seeAll(a.length, 400)}</div>`;
  },
  draw() {
    const c = cur(), t = thisMonth(); MON = clampM(c, MON); const m = MON, w = winnersOf(c, m), can = canWin(c, m), inn = inDraw(c, m), out = can.length - inn.length, need = Math.max(0, num(c.winners || 1) - w.length), own = isOwner(), ok = m <= t, d = drawOf(c, m), gone = (d && d.log || []).filter(l => l.how === 'removed');
    return `${which()}${monthNav()}<div class="card dw"><div class="dwT">${T('Month')} ${monthNo(c, m)} / ${c.months}</div>${w.length ? w.map((id, i) => { const l = (d.log || []).filter(x => x.id === id && x.how !== 'removed').pop() || {}; return `<div class="wb"><span>🏆</span><div><b>${nm(M(id))}</b><small>${T(l.how === 'hand' ? 'Written by hand' : 'Picked by the app')}${l.n ? ' · ' + l.n + ' ' + T('names in the draw') : ''}</small></div></div><div class="btns cc2"><button class="btn sm ghost" data-mem="${id}">${T('Open')}</button><button class="btn sm wa" data-cong="${id}">💬 ${T('Tell the winner')}</button>${own ? `<button class="btn sm red" data-unwin="${id}">${T('Remove')}</button>` : ''}</div>`; }).join('') : `<div class="big0">🎯</div>`}
      ${!ok ? `<p class="hint">${T('This month has not come yet.')}</p>` : `<div class="cnt"><div><b>${inn.length}</b><small>${T('names in the draw')}</small></div><div><b>${w.length} / ${c.winners || 1}</b><small>${T('Names out this month')}</small></div></div>
      ${out ? `<button class="lnk" id="dOut">⚠️ ${out} ${T('members are not in the draw because their installment is not paid')}</button>` : ''}
      ${!own ? `<p class="hint">${T('Only the owner can do the draw.')}</p>` : inn.length || can.length ? `${c.drawBy === 'hand' || !inn.length ? '' : `<button class="btn full ${need ? '' : 'ghost'}" id="doDraw">🎯 ${T(need ? 'Do the draw now' : 'Draw one more name')}</button>`}<button class="btn full ${c.drawBy === 'hand' ? '' : 'ghost'}" id="handDraw" style="margin-top:8px">✍️ ${T('Write the name by hand')}</button>` : `<div class="empty">${T('No name is left for the draw')}</div>`}`}
      ${w.length ? `<button class="btn full wa" id="shareWin" style="margin-top:8px">💬 ${T('Send result to the group')}</button>` : ''}</div>
    ${gone.length ? `<div class="card"><h2>${T('Removed names')}</h2>${gone.map(l => row('', nm(M(l.id)), [esc(l.why || ''), niceDay(dayKey(new Date(l.at))) + (l.by ? ' · ' + esc(l.by) : '')], '')).join('')}</div>` : ''}
    <div class="card"><h2>${T('All winners')}</h2>${winList(c).map(winRow).join('') || empty()}</div>`;
  },
  winners() {
    const c = cur(), wl = winList(c), end = members(c).filter(m => !winOf(m.id) && (db.prize[m.id] || {}).end).map(m => ({ id: m.id, month: '' })), all = [...wl, ...end], dn = x => APP.done.includes((db.prize[x.id] || {}).status), a = all.filter(x => FILTER === 'all' || (FILTER === 'given') === dn(x)).filter(x => hit(M(x.id)));
    return `${which()}${over(c) ? endCard(c) : ''}${searchBox()}${chips([['all', 'All', all.length], ['wait', 'Still to give', all.filter(x => !dn(x)).length], ['given', 'Given', all.filter(dn).length]])}${all.length ? `<div class="btns tb0"><button class="btn ghost" id="wList">🖨️ ${T('Print list')}</button></div>` : ''}<div class="card">${a.map(winRow).join('') || empty('No winner yet')}</div>`;
  },
  old() {
    const c = cur(), t = thisMonth(), all = active(c), ms = monthsOf(c).filter(k => k <= t), one = num(c.winners || 1);
    const head = `${which()}<div class="seg s3b"><button data-otab="pay" class="P ${OTAB === 'pay' ? 'on' : ''}">1. ${T('Installments')}</button><button data-otab="win" class="P ${OTAB === 'win' ? 'on' : ''}">2. ${T('Names out')}</button></div>`;
    if (!all.length) return head + `<div class="card"><p>${T('First add the members, then write their old record.')}</p><div class="btns"><button class="btn" id="addMany">📋 ${T('Paste full list')}</button><button class="btn ghost" id="addM">＋ ${T('Add member')}</button></div></div>`;
    if (OTAB === 'win') {
      const open = ms.some(k => winnersOf(c, k).length < one);
      return head + `<div class="card"><h2>🏆 ${T('Names already out')}</h2><p class="hint">${T('Write the member number in front of the month. The name will show by itself.')}</p>${ms.map(k => winnersOf(c, k).map(id => `<div class="ow"><span>${niceMonth(k)}</span><button class="lnk" data-mem="${id}">🏆 ${nm(M(id))}</button></div>`).join('') + Array.from({ length: Math.max(0, one - winnersOf(c, k).length) }, (_, i) => `<div class="ow"><span>${niceMonth(k)}</span><div><input data-wm="${k}_${i}" data-k="${k}" type="number" inputmode="numeric" min="1" placeholder="${T('Number')}" aria-label="${niceMonth(k)} ${T('Member number')}"><small id="wn_${k}_${i}"></small></div></div>`).join('')).join('')}
        ${open ? `<div class="fld" style="margin-top:12px"><label for="owSt">${T('What did these members get')}</label><select id="owSt">${opts([[APP.done[0], T(APP.done[0])], ['Waiting', T(APP.prize + ' still to give')]], APP.done[0])}</select></div><button class="btn full" id="oldWin">✓ ${T('Save')}</button>` : ''}</div>`;
    }
    const a = all.filter(m => hit(m));
    return head + `<div class="card"><h2>👥 ${T('For all members at once')}</h2><p class="hint">${T('First mark the paid months for everyone. After that change only the members who have old money left.')}</p><button class="btn full" id="oldAll" style="margin-top:10px">${T('Paid from month - to month')}</button></div>
    ${searchBox()}<div class="card"><h2>${T('One member')}</h2>${a.map(m => { const x = acct(m), n = x.months.filter(d => d.m <= t && d.amt); return row(`data-oldm="${m.id}"`, nm(m), [n.filter(d => d.got >= d.amt).length + ' / ' + n.length + ' ' + T('months paid')], x.due ? `<b class="rd">${money(x.due)}</b>` : `<b class="g">✓</b>`, x.due ? `<small>${T('Not paid')}</small>` : ''); }).join('') || empty()}</div>`;
  },
  committees() {
    return `${CITY() ? cityBar() + `<div class="card click" data-go="cities"><h2>📍 ${T('Cities')}<span>›</span></h2><p class="hint">${T('Cities, and which staff works in which city')}</p></div>` : ''}<div class="btns tb0"><button class="btn" id="addC">＋ ${T('Add committee')}</button></div>${inCity().map(c => { const A = active(c); return `<div class="card"><h2>${APP.icon} ${esc(c.name)}<button class="btn sm ghost" data-edc="${c.id}">${T('Edit')}</button></h2>${kv([CITY() && ['City', cityName(c) || T('No city')], ['Monthly installment', money(rateAt(c, clampM(c, thisMonth())))], ['Months', c.months + ' (' + niceMonth(c.start) + ' - ' + niceMonth(lastMonth(c)) + ')'], ['Members', A.length + (num(c.target) ? ' / ' + c.target : '')], ['Names out every month', c.winners || 1], ['After winning', T(c.afterWin === 'free' ? 'Rest is forgiven' : 'Keeps paying')], ['Last date to pay', c.dueDay], ['Draw date', c.drawDay], num(c.minBack) && ['Money back after leaving', c.minBack + ' ' + T('installments or more')], num(c.fine) && ['Late fine for one month', money(c.fine)], c.model && ['Bike model', c.model]])}
      ${(c.rates || []).length > 1 ? `<p class="hint">${c.rates.slice().sort((a, b) => a.from.localeCompare(b.from)).map(r => niceMonth(r.from) + ': ' + money(r.amount)).join(' · ')}</p>` : ''}<div class="btns"><button class="btn sm" data-rate="${c.id}">💲 ${T('Change installment')}</button><button class="btn sm ghost" data-old="${c.id}">🗓️ ${T('Old record')}</button></div></div>`; }).join('') || empty()}`;
  },
  expenses() {
    const c = cur(), es = list('expense').filter(e => e.cid === c.id && monthOf(e.date) === MON).sort(byDate);
    return `${which()}${monthNav()}<div class="card"><h2>${T('Total')}: ${money(sum(es, e => e.amount))}<button class="btn sm" id="addExp">＋ ${T('Add expense')}</button></h2>${es.map(e => row(`data-exp="${e.id}"`, esc(T(e.type)), [niceDay(e.date), esc(e.note || '')], `<b>${money(e.amount)}</b>`)).join('') || empty()}</div>`;
  },
  reports() {
    const cs = wide() ? inCity() : [cur()], al = RMODE === 'all', inR = d => al || monthOf(d) === MON, of = (k, g) => list(k).filter(x => g.some(c => c.id === (x.cid || M(x.memberId || x.id).cid)) && inR(x.date)), mine = k => of(k, cs), ps = mine('payment'), rf = mine('refund'), ct = mine('cost'), ex = mine('expense'), S = a => sum(a, x => x.amount), fn = sum(ps, p => p.fine), bf = al ? sum(cs.flatMap(members), m => m.before) : 0, df = sum(list('prize').filter(z => cs.some(c => c.id === z.cid) && z.diffOk && inR(z.diffDate)), z => z.diff), net = S(ps) + fn + bf + df - S(rf) - S(ct) - S(ex), grp = (a, f) => { const o = {}; a.forEach(x => o[f(x)] = (o[f(x)] || 0) + num(x.amount) + num(x.fine)); return Object.entries(o).sort((x, y) => y[1] - x[1]); }, neg = v => v ? '-' + money(v) : money(0);
    const A = cs.flatMap(active), lo = cs.flatMap(leftOwed), part = g => sum(of('payment', g), p => num(p.amount) + num(p.fine)) + (al ? sum(g.flatMap(members), m => m.before) : 0) + sum(list('prize').filter(z => g.some(c => c.id === z.cid) && z.diffOk && inR(z.diffDate)), z => z.diff) - S(of('refund', g)) - S(of('cost', g)) - S(of('expense', g)), rows = !wide() ? [] : !CSEL && cityTabs().length > 1 ? cityTabs().map(([k, l]) => [l, cs.filter(c => k === '-' ? !cityName(c) : c.city === k)]).filter(x => x[1].length) : cs.map(c => [c.name, [c]]), mm = A.map(m => acct(m).months.find(d => d.m === MON)).filter(d => d && d.amt), full = mm.filter(d => d.got >= d.amt).length;
    return `${which()}<div class="seg big2"><button class="P ${al ? '' : 'on'}" data-rm="month">${T('One month')}</button><button class="P ${al ? 'on' : ''}" data-rm="all">${T('From the start')}</button></div>${al ? '' : monthNav()}
    <div class="card"><h2>📈 ${T('Money in and out')}</h2>${tot('Installments received', money(S(ps)), 'g')}${fn ? tot('Late fine received', money(fn), 'g') : ''}${bf ? tot('Received before this app', money(bf), 'g') : ''}${df ? tot('Price difference', money(df), df > 0 ? 'g' : '') : ''}${tot('Money spent on ' + APP.prize, neg(S(ct)))}${S(rf) ? tot('Money given back', neg(S(rf))) : ''}${tot('Expenses', neg(S(ex)))}${tot('Left in hand', money(net), net < 0 ? 'rd' : 'g', 1)}</div>
    ${al ? `<div class="card"><h2>🔎 ${T('Till the end of the committee')}</h2>${tot('Still to receive till today', money(sum(A, m => acct(m).due)), 'rd')}${tot('Total still to come', money(sum(A, m => acct(m).rest)))}${lo.length ? tot('To give back to members who left', money(sum(lo, m => acct(m).net)), 'rd') : ''}${tot('Members who have not won', String(A.filter(m => !winOf(m.id)).length))}</div>` : `<div class="card"><h2>🗓️ ${T('Installment of')} ${niceMonth(MON)}</h2>${tot('Should come', money(sum(mm, d => d.amt)))}${tot('Has come', money(sum(mm, d => d.got)), 'g')}${tot('Not come', money(sum(mm, d => d.amt - d.got)), 'rd')}${tot('Members who paid in full', full + ' / ' + mm.length)}<p class="hint">${T('Some members pay for this month in another month, so this can differ from the money received above.')}</p></div>`}
    ${rows.length ? `<div class="card"><h2>📍 ${T('Left in hand')}</h2>${rows.map(([l, g]) => { const v = part(g); return `<div class="tot"><span>${esc(l)}</span><b class="${v < 0 ? 'rd' : 'g'}">${money(v)}</b></div>`; }).join('')}</div>` : ''}
    ${ps.length ? `<div class="card"><h2>💵 ${T('How the money came')}</h2>${grp(ps, p => p.method || 'Cash').map(([k, v]) => tot(k, money(v))).join('')}</div><div class="card"><h2>👤 ${T('Who received the money')}</h2>${grp(ps, p => p.by || '-').map(([k, v]) => `<div class="tot"><span>${esc(k)}</span><b>${money(v)}</b></div>`).join('')}</div>` : ''}`;
  },
  cities() {
    const cs = committees();
    return `<div class="card"><h2>📍 ${T('Cities')}<button class="btn sm" id="addCity">＋ ${T('Add city')}</button></h2>${cities().map(x => { const a = cs.filter(c => c.city === x.id); return row(`data-edcity="${esc(x.id)}"`, esc(x.name), [a.length + ' ' + T('Committees') + ' · ' + a.reduce((n, c) => n + active(c).length, 0) + ' ' + T('members')], '›'); }).join('') || empty('No city yet')}${cs.some(c => !cityName(c)) ? `<p class="hint">⚠️ ${T('City is not written on these committees')}: ${cs.filter(c => !cityName(c)).map(c => `<button class="lnk" data-edc="${c.id}">${esc(c.name)}</button>`).join(', ')}</p>` : ''}</div>
    <div class="card"><h2>👤 ${T('Staff')}${DEMO ? '' : `<button class="btn sm" id="addStaff">＋ ${T('Add staff')}</button>`}</h2><p class="hint">${T('Every staff member sees only the city you choose here. Until you choose, nothing is shown.')}</p>${DEMO ? `<p class="hint">${T('Staff logins cannot be made in the demo.')}</p>` : !STAFF ? empty('Loading...') : STAFF.err ? empty(STAFF.err) : STAFF.mem.map(m => `<div class="row"><div class="l"><b>${esc(m.full_name || m.username)}</b><small>${esc(m.username)}${m.is_active ? '' : ' · ' + T('Off')}</small></div><div class="r"><select data-stc="${esc(m.user_id)}" aria-label="${T('City')}">${opts([['', T('Not chosen')], ...cities().map(x => [x.id, x.name]), ['*', T('All cities')]], STAFF.map[m.user_id] || '')}</select></div></div>`).join('') || empty('No staff yet')}</div>`;
  },
  settings() {
    const s = db.setting;
    return `<div class="card"><form id="setFrm" novalidate>${fieldHtml({ k: 'name', l: 'Name on the receipt' }, s)}${fieldHtml({ k: 'phone', l: 'Phone', type: 'tel' }, s)}${fieldHtml({ k: 'address', l: 'Address' }, s)}${fieldHtml({ k: 'billNote', l: 'Note on receipt', type: 'textarea' }, s)}${fieldHtml({ k: 'paper', l: 'Receipt paper size', type: 'select', opts: [['A4', 'A4'], ['80', '80 mm']] }, s)}<button class="btn full" type="submit">${T('Save')}</button></form></div>
    <div class="card click" data-go="committees"><h2>${APP.icon} ${T('Committees')}<span>›</span></h2><p class="hint">${T('Installment, months, members and draw rules')}</p></div>`;
  }
};
function monthGrid(m) {
  const c = CM(m.cid), t = thisMonth(), w = winOf(m.id), on = m.state === 'active';
  return `<div class="mg">${acct(m).months.map(d => `<div class="${d.free ? 'fr' : d.got >= d.amt ? 'ok' : d.got ? 'hf' : on && (d.m < t || (d.m === t && isLate(c, m))) ? 'no' : d.m === t ? 'nw' : ''}${w === d.m ? ' wn' : ''}"><b>${w === d.m ? '🏆' : d.free ? '-' : d.got >= d.amt ? '✓' : d.got ? fmt(d.amt - d.got) : monthNo(c, d.m)}</b><small>${niceMonth(d.m).replace(' 20', ' ')}</small></div>`).join('')}</div>`;
}
function winRow(x) { const m = M(x.id), z = db.prize[x.id] || {}, st = z.status || 'Waiting'; return row(`data-mem="${x.id}"`, nm(m), [x.month ? niceMonth(x.month) : T('At the end of the committee'), acct(m).due ? `<span class="rd">${T('Not paid')}: ${money(acct(m).due)}</span>` : ''], `<span class="tag ${APP.done.includes(st) ? 't-ready' : 't-booked'}">${T(st)}</span>`); }
/* Muddat poori: jin ka naam nahi nikla un ka kya (committee ki setting) */
function endCard(c) { const a = active(c).filter(m => !winOf(m.id) && !(db.prize[m.id] || {}).end); return `<div class="card win"><h2>✅ ${T('All months are complete')}</h2>${a.length ? `<p>${a.length} ${T(c.endPlan === 'cash' ? 'members have not won. Their money is to be given back.' : 'members have not won. Now give ' + APP.prize + ' to each of them.')}</p><button class="btn full" id="seeRest">${T('See these members')}</button>` : leftOwed(c).length ? '' : `<p>${T('Every member has been settled.')}</p>`}${leftOwed(c).length ? `<p style="margin-top:10px">${leftOwed(c).length} ${T('members left the committee. Now give their money back.')} <b>${money(sum(leftOwed(c), m => acct(m).net))}</b></p><button class="btn full ghost" id="seeLeft">${T('See these members')}</button>` : ''}</div>`; }

/* ---------- Forms ---------- */
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^0092|^92/, '0');
const monOpts = (a, b) => { const o = []; for (let m = b; m >= a; m = addMonth(m, -1)) o.push([m, niceMonth(m)]); return o; };
const days = () => Array.from({ length: 28 }, (_, i) => [i + 1, i + 1]);
/* Member chunna: number, naam ya phone likh kar */
function picker(title, arr, cb) {
  openSheet(title, `<input class="search" id="pkQ" placeholder="${T('Search name, number or phone')}" autocomplete="off"><div id="pkL"></div>`);
  const draw = () => { const a = arr.filter(m => hit(m, $('pkQ').value)); $('pkL').innerHTML = a.slice(0, 50).map(m => memRow(m, new Set(arr.map(x => x.cid)).size > 1)).join('') || empty('No member found'); $('pkL').querySelectorAll('[data-mem]').forEach(r => r.onclick = () => { closeSheet(); cb(r.dataset.mem); }); };
  $('pkQ').oninput = draw; draw(); $('pkQ').focus();
}
function committeeForm(c) {
  const t = thisMonth(), s0 = c && c.start < addMonth(t, -48) ? c.start : addMonth(t, -48);
  openForm(T(c ? 'Edit' : 'Add committee'), [{ k: 'name', l: 'Committee name', req: true }, ...(!CITY() ? [] : cities().length ? [{ k: 'city', l: 'City', type: 'select', req: true, blank: 'Choose', opts: cities().map(x => [x.id, x.name]) }] : [{ k: 'newCity', l: 'City', req: true }]), { row: [...(c ? [] : [{ k: 'amount', l: 'Monthly installment', type: 'number', req: true }]), { k: 'months', l: 'How many months', type: 'number', req: true }, ...(c ? [{ k: 'target', l: 'Total members', type: 'number' }] : [])] }, { row: [{ k: 'start', l: 'First month', type: 'select', opts: monOpts(s0, addMonth(t, 12)) }, c ? { k: 'winners', l: 'Names out every month', type: 'number', req: true } : { k: 'target', l: 'Total members', type: 'number' }] }, ...(c ? [] : [{ row: [{ k: 'passed', l: 'Months already passed (new = 0)', type: 'number' }, { k: 'winners', l: 'Names out every month', type: 'number', req: true }] }, { html: '<p class="hint" id="stN"></p>' }]),
    { row: [{ k: 'dueDay', l: 'Last date to pay', type: 'select', opts: days() }, { k: 'drawDay', l: 'Draw date', type: 'select', opts: days() }] },
    { k: 'fine', l: 'Late fine for one month (empty = no fine)', type: 'number' },
    { k: 'afterWin', l: 'After the name comes out', type: 'select', opts: [['keep', T('Member keeps paying till the end')], ['free', T('Rest of the installments are forgiven')]] },
    { k: 'drawBy', l: 'Who does the draw', type: 'select', opts: [['app', T('App picks the name')], ['hand', T('We pick the slip, app only keeps the name')]] },
    { k: 'drawOnly', l: 'Names in the draw', type: 'select', opts: [['clear', T('Only members who have paid')], ['all', T('All members')]] },
    { k: 'endPlan', l: 'At the end, members who did not win get', type: 'select', opts: [['cash', T('Their money back')], ['prize', T(APP.prize)]] }, { k: 'minBack', l: 'Leaving member gets money back after how many installments (0 = always)', type: 'number' }, ...(BIKE ? [{ row: [{ k: 'model', l: 'Bike model' }, { k: 'regBy', l: 'Registration cost is paid by', type: 'select', opts: [['committee', T('Committee')], ['member', T('Member')]] }] }] : [])],
    c || { city: CSEL && CSEL !== '-' ? CSEL : '', name: T(APP.name), months: 30, start: t, winners: 1, target: '', dueDay: 10, drawDay: 10, passed: 0, endPlan: 'cash', minBack: 3, drawBy: APP.drawBy, drawOnly: APP.drawOnly }, v => {
      delete v.passed;
      if (v.months < 1 || v.months > 240 || v.months % 1) { toast('Months are not correct'); return false; } if (v.winners < 1 || v.winners % 1) { toast('Names out every month is not correct'); return false; }
      if (c) { const e = addMonth(v.start, v.months - 1), bad = list('draw').some(d => d.cid === c.id && d.winners.length && (d.month < v.start || d.month > e)); if (bad) { toast('A name has already come out in a month outside these months'); return false; } }
      if (v.newCity) { const x = { id: uid(), name: v.newCity }; db.setting.cities = [x]; putSetting(); v.city = x.id; } delete v.newCity;
      const rates = c ? c.rates : [{ from: v.start, amount: v.amount }]; delete v.amount; const n = put('committee', Object.assign({}, c || {}, v, { rates })); if (CSEL && !inSel(n)) CSEL = ''; if (!c) { ALLC = false; CID = n.id; lsS(LS + 'cid_' + HUB.bid, CID); PAGE = 'home'; }
    }, c ? () => { if (members(c).length) { toast('This committee has members, so it cannot be deleted.'); return false; } del('committee', c.id); } : null);
  if (!c) { const p = $('f_passed'), st = $('f_start'), show = () => $('stN').textContent = st.value > thisMonth() ? '' : T('This month is number') + ' ' + monthNo({ start: st.value }, thisMonth()); p.oninput = () => { const m = addMonth(thisMonth(), -Math.min(48, Math.max(0, Math.round(num(p.value))))); st.value = m; show(); }; st.onchange = () => { p.value = Math.max(0, monthNo({ start: st.value }, thisMonth()) - 1); show(); }; show(); }
}
function rateForm(c) {
  const t = clampM(c, thisMonth()); openForm(T('Change installment') + ' · ' + c.name, [{ row: [{ k: 'amount', l: 'New installment', type: 'number', req: true }, { k: 'from', l: 'From which month', type: 'select', opts: monOpts(c.start, lastMonth(c)) }] }, { html: `<p class="hint">${T('Months before this will stay on the old installment.')}</p>` }], { amount: rateAt(c, t), from: t }, v => {
    put('committee', Object.assign({}, c, { rates: [...(c.rates || []).filter(r => r.from < v.from), { from: v.from, amount: v.amount }] }));
  });
}
/* Pehle se chalti committee: "kis mahine se kis mahine tak" ada, sab ke liye ek saath */
const rangeF = (c, to) => ({ row: [{ k: 'a', l: 'From month', type: 'select', opts: monOpts(c.start, to) }, { k: 'b', l: 'To month', type: 'select', opts: monOpts(c.start, to) }] });
const lastOld = c => clampM(c, addMonth(thisMonth(), -1));
function oldForm(c) {
  const a = oldFree(c); if (!a.length) return toast('Old record of every member is already written'); if (thisMonth() < c.start) return toast('The committee has not started yet.');
  openForm(T('Paid from month - to month'), [rangeF(c, clampM(c, thisMonth())), { html: `<p class="hint">${T('Members whose own record is already written will not change.')} (${a.length} ${T('members')})</p>` }], { a: c.start, b: lastOld(c) }, v => {
    if (v.b < v.a) { toast('Months are not correct'); return false; }
    if (!confirm(a.length + ' ' + T('members') + ': ' + niceMonth(v.a) + ' - ' + niceMonth(v.b) + ' ' + T('will be marked paid') + '. ' + T('Continue?'))) return false;
    a.map(m => [m, Math.max(0, oldPaid(m, v.a, v.b))]).forEach(([m, before]) => put('member', Object.assign({}, m, { before, oldBy: 'bulk' })));
  });
}
/* Ek member: kab se kab tak di, aur us mein se kitni raqam baaqi hai */
function oldOne(id) {
  const m = M(id), c = CM(m.cid), to = clampM(c, thisMonth()), at = Math.max(0, acct(m).due - acct(m).now);
  openForm(m.no + ' ' + m.name, [rangeF(c, to), { k: 'l', l: 'Old money left from these months (Rs)', type: 'number' }, { html: `<div class="chips">${[0, 1, 2, 3].map(n => `<button type="button" data-lf="${n}">${n ? n + ' ' + T(n > 1 ? 'months left' : 'month left') : T('Nothing left')}</button>`).join('')}</div><p class="hint" id="oN"></p>` }], { a: m.from || c.start, b: lastOld(c), l: at || '' }, v => {
    if (v.b < v.a) { toast('Months are not correct'); return false; }
    const n = Object.assign({}, m, { from: v.a === c.start ? '' : v.a }), b = oldPaid(n, v.a, v.b) - num(v.l); if (b < 0) { toast('Money left is more than these installments'); return false; }
    put('member', Object.assign(n, { before: b, oldBy: 'one' }));
  });
  const tot1 = () => sum(dues(Object.assign({}, m, { from: $('f_a').value })).filter(d => d.m <= $('f_b').value), d => d.amt), show = () => $('oN').textContent = T('Installments of these months') + ': ' + money(tot1()) + ' · ' + T('Paid') + ': ' + money(tot1() - num($('f_l').value));
  document.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { $('f_l').value = +b.dataset.lf * (num(m.amount) || rateAt(c, $('f_b').value)) || ''; show(); }); $('f_l').oninput = $('f_a').onchange = $('f_b').onchange = show; show();
}
/* Nikle hue naam: mahine ke saamne member number */
function oldWinner(i) {
  const c = cur(), v = num(i.value), k = i.dataset.k; if (!i.value.trim()) return { ok: true, t: '' }; const m = members(c).find(x => num(x.no) === v);
  if (!m) return { t: T('No member found') }; if (winOf(m.id)) return { t: m.name + ': ' + T('name is already out in') + ' ' + niceMonth(winOf(m.id)) };
  if ([...document.querySelectorAll('[data-wm]')].some(x => x !== i && x.value.trim() && num(x.value) === v)) return { t: m.name + ': ' + T('written two times') };
  if (m.state !== 'active') return { t: m.name + ': ' + T('Left') }; if (m.from && m.from > k) return { t: m.name + ': ' + T('Installments from') + ' ' + niceMonth(m.from) }; return { ok: true, m, t: '✓ ' + m.name };
}
const typing = () => PAGE === 'settings' || [...document.querySelectorAll('[data-wm]')].some(i => i.value.trim()); // likhi hui cheez sync se na mite
function saveOldWinners() {
  const c = cur(), st = $('owSt').value, a = [...document.querySelectorAll('[data-wm]')].filter(i => i.value.trim()).map(i => [i, oldWinner(i)]), bad = a.find(x => !x[1].ok);
  if (bad) { bad[0].focus(); return toast(bad[1].t); } if (!a.length) return toast('Write the member number');
  a.map(([i, x]) => [i.dataset.k, x.m.id]).forEach(([k, id]) => { addWinner(c, k, id, 'hand'); if (st !== 'Waiting' && !db.prize[id]) put('prize', { id, cid: c.id, end: false, status: st }); const m = M(id), cap = sum(dues(m).filter(d => d.m <= thisMonth()), d => d.amt); if (c.afterWin === 'free' && m.oldBy === 'bulk' && num(m.before) > cap) put('member', Object.assign({}, m, { before: cap })); }); toast('Saved'); render();
}
function cityForm(x) {
  openForm(T(x ? 'Edit' : 'Add city'), [{ k: 'name', l: 'City name', req: true }], x, v => {
    if (cities().some(y => y.name.toLowerCase() === v.name.toLowerCase() && (!x || y.id !== x.id))) { toast('This city is already here'); return false; }
    db.setting.cities = x ? cities().map(y => y.id === x.id ? { id: x.id, name: v.name } : y) : [...cities(), { id: uid(), name: v.name }]; putSetting();
  }, x ? () => { if (committees().some(c => c.city === x.id)) { toast('This city has a committee, so it cannot be deleted.'); return false; } db.setting.cities = cities().filter(y => y.id !== x.id); if (CSEL === x.id) CSEL = ''; putSetting(); } : null);
}
/* Staff ke login aur un ka shehr: sirf online (server par hi ijazat lagti hai) */
let STAFF = null;
async function hubFn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } throw new Error(m); }
  if (data && data.error) throw new Error(data.error); return data;
}
async function staffMap() { const { data, error } = await sb.from(TBL).select('data').eq('business_id', HUB.bid).eq('kind', 'setting').eq('id', 'staff').maybeSingle(); if (error) throw error; return (data && data.data && data.data.map) || {}; }
async function loadStaff() {
  if (DEMO) return;
  try { const [a, map] = await Promise.all([hubFn({ action: 'list_staff' }), staffMap()]); STAFF = { mem: (a.members || []).filter(m => m.role === 'staff'), map }; } catch (e) { STAFF = { err: navigator.onLine ? e.message : 'Internet is needed for this page', mem: [], map: {} }; }
  if (PAGE === 'cities' && !document.querySelector('.ovl.show')) render();
}
async function setStaffCity(id, city) {
  const map = await staffMap(); if (city) map[id] = city; else delete map[id];
  const { error } = await sb.from(TBL).upsert({ business_id: HUB.bid, kind: 'setting', id: 'staff', data: { map }, deleted: false }, { onConflict: 'business_id,kind,id' }); if (error) throw error;
  if (STAFF) STAFF.map = map;
}
function staffForm() {
  let busy = false;
  openForm(T('Add staff'), [{ k: 'full', l: 'Name', req: true }, { row: [{ k: 'user', l: 'Username', req: true }, { k: 'pass', l: 'Password', req: true }] }, { k: 'city', l: 'City', type: 'select', opts: [...cities().map(x => [x.id, x.name]), ['*', T('All cities')]] }], {}, v => {
    if (busy) return false; busy = true;
    (async () => {
      try { const d = await hubFn({ action: 'create_user', full_name: v.full, username: v.user, password: v.pass }); closeSheet(); toast('Login created'); try { await setStaffCity(d.user_id, v.city); } catch (e) { alert(T('The login is made, but the city was not saved. Choose the city again.')); } loadStaff(); }
      catch (e) { busy = false; toast(e.message); }
    })(); return false;
  });
}
function memberForm(m) {
  const c = m ? CM(m.cid) : cur(), own = isOwner();
  openForm(T(m ? 'Edit' : 'Add member'), [{ row: [{ k: 'no', l: 'Member number', type: 'number', req: true }, { k: 'name', l: 'Name', req: true }] }, { row: [{ k: 'phone', l: 'WhatsApp number', type: 'tel', ph: '03XX XXXXXXX' }, { k: 'father', l: 'Father name' }] }, { row: [{ k: 'cnic', l: 'CNIC' }, { k: 'area', l: 'Area' }] }, { row: [{ k: 'address', l: 'Address' }, { k: 'leader', l: 'Member leader' }] }, ...(m ? [] : [{ k: 'seats', l: 'How many names does this person take', type: 'number' }]),
    { k: 'from', l: 'Installments from which month', type: 'select', opts: monthsOf(c).map((k, i) => [k, niceMonth(k) + (i ? '' : ' (' + T('start') + ')')]) }, ...(own ? [{ row: [{ k: 'amount', l: 'Special installment (if different)', type: 'number' }, { k: 'before', l: 'Paid before this app', type: 'number' }] }] : []), { k: 'note', l: 'Note' }],
    m ? Object.assign({}, m, { from: m.from || c.start }) : { no: nextMemberNo(c), seats: 1, from: c.start }, v => {
      const n = m ? 1 : Math.max(1, Math.min(50, Math.round(num(v.seats) || 1))); delete v.seats; if (v.from === c.start) v.from = '';
      const taken = members(c).filter(x => (!m || x.id !== m.id) && num(x.no) >= v.no && num(x.no) < v.no + n); if (taken.length) { toast('This member number is already used'); return false; }
      if (m) { put('member', Object.assign({}, m, v)); return; }
      let l; for (let i = 0; i < n; i++) l = put('member', Object.assign({ cid: c.id, state: 'active' }, v, { no: v.no + i })); if (n === 1) { PAGE = 'member'; ARG = l.id; } else PAGE = 'members';
    }, m && own ? () => { if (paysOf(m.id).length || winOf(m.id) || db.prize[m.id] || list('refund').some(r => r.memberId === m.id) || list('draw').some(d => (d.log || []).some(l => l.id === m.id))) { toast('This has records, so it cannot be deleted.'); return false; } del('member', m.id); PAGE = 'members'; ARG = null; } : null);
}
/* Poori list ek saath: har line mein naam aur phone (Excel / WhatsApp se copy) */
function parseList(t) {
  return String(t).split(/\n+/).map(l => { const p = (l.match(/(?:\+|00)?(?:92|0)[\s-]*3(?:[\s-]*\d){9}(?!\d)/) || l.match(/(?:\+|00)?\d[\d\s-]{8,}\d/) || [''])[0], name = l.replace(p, ' ').replace(/^\s*\d{1,4}\s*[.):\-\t ]\s*/, '').replace(/[,;|\t]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[-.:]+|[-:]+$/g, '').trim(); return { name, phone: p.replace(/[\s-]/g, '') }; }).filter(x => x.name);
}
function manyForm() {
  const c = cur(); openForm(T('Paste full list'), [{ k: 'txt', l: 'One member on each line: name and phone number', type: 'textarea', req: true }, { html: `<p class="hint" id="pkN">Ahmed Raza 0300 1234567<br>Bilal Hussain, 0301 7654321</p>` }], {}, v => {
    const a = parseList(v.txt); if (!a.length) { toast('No name found'); return false; } if (!confirm(a.length + ' ' + T('members will be added. Continue?') + '\n\n' + a.slice(0, 4).map(x => x.name + ' ' + x.phone).join('\n'))) return false;
    let n = nextMemberNo(c); a.forEach(x => put('member', { cid: c.id, state: 'active', no: n++, name: x.name, phone: x.phone, from: '' })); PAGE = 'members';
  }); $('f_txt').style.minHeight = '180px';
}
function payForm(id, p) {
  const m = M(id), a = acct(m), c = CM(m.cid), one = num(m.amount) || rateAt(c, clampM(c, thisMonth())), own = isOwner();
  openForm(T(p ? 'Edit' : 'Receive installment') + ' · ' + m.no + ' ' + m.name, [...(p ? [] : [{ html: `<div class="fRes">${a.due > 0 ? `<span>${T('To pay till today')}</span><b class="rd">${money(a.due)}</b>` : `<span>${T('Paid till today')} ✓</span>`}</div><div class="chips cc">${[...new Set([a.due, one, one * 2, one * 3].filter(n => n > 0 && n <= Math.max(a.rest, a.due)))].map(n => `<button type="button" data-amt="${n}">${money(n)}</button>`).join('')}</div>` }]), { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] }, ...(num(c.fine) || (p && num(p.fine)) ? [{ k: 'fine', l: 'Late fine (separate from installment)', type: 'number' }] : []), { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }],
    p || { fine: fineOf(m) || '', amount: a.due || Math.min(one, a.rest) || '', date: dayKey() }, v => {
      if (v.date > dayKey()) { toast('This date has not come yet'); return false; }
      if (v.amount - (p ? num(p.amount) : 0) > a.rest && !confirm(T('This is more than all the installments left. Save anyway?'))) return false;
      const n = put('payment', Object.assign({ no: nextNo() }, p || {}, v, { memberId: id })); if (!p) setTimeout(() => showDoc(receipt(n)), 0);
    }, p && own ? () => del('payment', p.id) : null);
  document.querySelectorAll('[data-amt]').forEach(b => b.onclick = () => $('f_amount').value = b.dataset.amt);
}
/* Raseed: malik badal sakta hai; staff sirf apni likhi hui */
function paySheet(p) {
  const m = M(p.memberId); openSheet(T('Receipt') + ' #' + p.no, `<div>${kv([['Member', m.no + ' ' + m.name], ['Amount', money(p.amount)], num(p.fine) && ['Late fine', money(p.fine)], ['Date', niceDay(p.date)], ['Method', T(p.method || 'Cash')], ['For months', covers(p).map(niceMonth).join(', ')], ['Received by', p.by === 'demo' ? '' : p.by], ['Note', p.note]])}</div><div class="btns"><button class="btn" id="psDoc">🧾 ${T('Receipt')}</button>${isOwner() || p.by === HUB.user ? `<button class="btn ghost" id="psEd">${T('Edit')}</button>` : ''}${PAGE === 'member' ? '' : `<button class="btn ghost" id="psM">${T('Open member')}</button>`}</div>`);
  $('psDoc').onclick = () => { closeSheet(); showDoc(receipt(p)); }; if ($('psEd')) $('psEd').onclick = () => payForm(p.memberId, p); if ($('psM')) $('psM').onclick = () => { closeSheet(); go('member', m.id); };
}
function refundForm(id, r) {
  const m = M(id), a = acct(m), c = CM(m.cid), end = !r && m.state === 'active' && over(c) && !winOf(id);
  openForm(T('Give money back') + ' · ' + m.no + ' ' + m.name, [...(r ? [] : [{ html: `<div class="fRes"><span>${T('Money of the member with us')}</span><b>${money(a.net)}</b></div>` }]), { row: [{ k: 'amount', l: 'Amount', type: 'number', req: true }, { k: 'method', l: 'Method', type: 'select', opts: tOpts(METHODS) }] }, { row: [{ k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }] }], r || { amount: m.state !== 'active' || end ? a.net : a.adv || '', date: dayKey() }, v => {
    if (v.amount > a.net + (r ? num(r.amount) : 0)) { toast('This is more than the member paid'); return false; }
    put('refund', Object.assign({}, r || {}, v, { memberId: id })); if (end) put('member', Object.assign({}, m, { state: 'settled', leftMonth: '' }));
  }, r ? () => del('refund', r.id) : null);
}
function leftForm(id) {
  const m = M(id), c = CM(m.cid); openForm(T('Member is leaving') + ' · ' + m.name, [{ k: 'leftMonth', l: 'No installment from which month', type: 'select', opts: monOpts(c.start, addMonth(clampM(c, thisMonth()), 1)) }, { k: 'note', l: 'Note' }, { html: `<p class="hint">${T('The name will not be in the draw. Record stays safe. The money is given back when the committee ends.')}</p>` }], { leftMonth: clampM(c, thisMonth()), note: m.note }, v => { put('member', Object.assign({}, m, v, { state: 'left' })); });
}
function prizeForm(id) {
  const m = M(id), z = db.prize[id], k = db.cost[id], won = winOf(id), yn = [['', T('No')], ['yes', T('Yes')]], showD = v => { const d = priceDiff(m, { price: v }); $('pdN').textContent = !num(v) ? T('Write the price only if it is more or less than the total of the committee.') : d ? T('Price difference') + ': ' + diffTxt(d) : T('No difference'); }, f = APP.fields.map(([k, l, type]) => ({ k, l, type })), rows = []; for (let i = 0; i < f.length; i += 2) rows.push({ row: f.slice(i, i + 2) });
  openForm(T(APP.prize + ' details') + ' · ' + m.no + ' ' + m.name, [{ k: 'status', l: 'Status', type: 'select', opts: tOpts(APP.status) }, ...(won ? [{ row: [{ k: 'cheque', l: 'Guarantee cheque received', type: 'select', opts: yn }, { k: 'chequeNo', l: 'Cheque number' }] }, { k: 'cnicCopy', l: 'CNIC copy received', type: 'select', opts: yn }] : []), ...rows, { row: [{ k: 'price', l: APP.prize + ' price now', type: 'number', onchange: showD }, { k: 'diffOk', l: 'Price difference settled', type: 'select', opts: yn }] }, { html: '<p class="hint" id="pdN"></p>' }, { row: [{ k: 'cost', l: APP.costL, type: 'number' }, { k: 'cdate', l: 'Cost paid on', type: 'date' }] }, { k: 'note', l: 'Note' }], Object.assign(BIKE ? { model: CM(m.cid).model } : {}, z || {}, { cost: k ? k.amount : '', cdate: k ? k.date : dayKey() }), v => {
    const amt = num(v.cost), date = v.cdate || dayKey(), same = z && z.diffOk && num(z.price) === num(v.price); delete v.cost; delete v.cdate;
    if (v.diffOk && !priceDiff(m, v) && !same) { toast('Write the price first'); return false; }
    v.diff = !v.diffOk ? 0 : same ? z.diff : priceDiff(m, v); v.diffDate = !v.diffOk ? '' : same ? z.diffDate : dayKey(); put('prize', Object.assign({}, z || {}, v, { id, cid: m.cid, end: !won }));
    if (amt) put('cost', Object.assign({}, k || {}, { id, cid: m.cid, amount: amt, date })); else if (k) del('cost', id);
  }, z ? () => { del('prize', id); if (k) del('cost', id); } : null);
  showD(z ? z.price : '');
}
function expenseForm(e) { openForm(T(e ? 'Edit' : 'Add expense'), [{ row: [{ k: 'type', l: 'Expense type', type: 'select', opts: tOpts(EXP) }, { k: 'amount', l: 'Amount', type: 'number', req: true }] }, { k: 'date', l: 'Date', type: 'date', req: true }, { k: 'note', l: 'Note' }], e || { date: dayKey() }, v => { put('expense', Object.assign({ cid: cur().id }, e || {}, v)); }, e ? () => del('expense', e.id) : null); }

/* ---------- Qur'a andazi ----------
   Naam pehle chun kar mehfooz hota hai, phir screen par ghoomta hai: beech mein band karne se dobara mauqa nahi milta. */
function doDraw() {
  const c = cur(), m = MON, a = inDraw(c, m); if (!a.length) return;
  if (!confirm(niceMonth(m) + ': ' + a.length + ' ' + T('names in the draw') + '. ' + T('Do the draw now?'))) return;
  const w = pickOne(a); addWinner(c, m, w.id, 'app', a.length); spin(a, w, m);
}
function spin(a, w, m) {
  const box = $('spin'), n = $('spinN'); box.className = 'spin show'; $('spinT').textContent = T('Lucky Draw') + ' · ' + niceMonth(m); $('spinB').innerHTML = ''; let i = 0; const steps = 38;
  const show = x => n.innerHTML = `<i>${esc(x.no)}</i><b>${esc(x.name)}</b>`;
  const tick = () => { if (++i < steps) { show(a[Math.floor(Math.random() * a.length)]); setTimeout(tick, 45 + Math.pow(i / steps, 3) * 330); return; } show(w); box.classList.add('end'); $('spinT').textContent = '🎉 ' + T('Mubarak ho!') + ' · ' + niceMonth(m); $('spinB').innerHTML = `<button class="btn wa" id="spW">💬 ${T('Tell the winner')}</button><button class="btn" id="spX">${T('Close')}</button>`; $('spX').onclick = () => { box.className = 'spin'; render(); }; $('spW').onclick = () => wa(w.phone, congrats(w.id)); render(); };
  tick();
}
function removeWinner(id) {
  const c = cur(), d = drawOf(c, MON), z = db.prize[id]; if (z && (z.status !== 'Waiting' || db.cost[id])) return toast('First clear the ' + APP.prize + ' details of this member');
  openForm(T('Remove') + ' · ' + M(id).name, [{ k: 'why', l: 'Reason', req: true }, { html: `<p class="hint">${T('The removed name and reason stay in the record. This member will be in the draw again.')}</p>` }], {}, v => { if (z) del('prize', id); put('draw', Object.assign({}, d, { winners: d.winners.filter(x => x !== id), log: [...(d.log || []), { id, how: 'removed', why: v.why, at: Date.now(), by: HUB.user }] })); });
}
/* ---------- Raseed aur kaghaz: print (A4 / 80 mm), WhatsApp tasveer, WhatsApp paigham ----------
   doc = { title, no, date, c, who, head, num, rows (print), lines (tasveer / 80 mm / paigham), sums, note } */
let DOC = null;
const shop = () => db.setting.name || T(APP.name);
const person = m => ({ name: m.no + ' · ' + m.name, phone: m.phone, address: [m.father && T('Father name') + ': ' + m.father, m.area].filter(Boolean).join(' · ') });
const balSums = a => a.due > 0 ? [[T('Left to pay till today'), money(a.due), 1]] : [[T('Paid till today'), '✓'], ...(a.adv > 0 ? [[T('Advance'), money(a.adv), 1]] : [])];
function receipt(p) {
  const m = M(p.memberId), c = CM(m.cid), a = acct(m), k = covers(p), t = T('Installment') + (k.length ? ': ' + k.map(niceMonth).join(', ') : ''), full = a.months.filter(d => d.amt);
  return { file: 'receipt-' + p.no, title: T('RECEIPT'), no: '#' + p.no, date: niceDay(p.date), c: person(m), head: ['#', T('Details'), T('Method'), T('Amount')], rows: [[1, `<b>${esc(cName(c))}</b><br>${esc(t)}`, T(p.method || 'Cash'), num(p.amount).toLocaleString('en-PK')]], lines: [{ t: cName(c), s: [t, T(p.method || 'Cash')], a: money(p.amount) }], sums: [...(num(p.fine) ? [[T('Installment'), money(p.amount)], [T('Late fine'), money(p.fine)]] : []), [T('Received'), money(num(p.amount) + num(p.fine)), 1], [T('Installments paid'), full.filter(d => d.got >= d.amt).length + ' / ' + full.length], [T('Total paid'), money(a.net)], ...(m.state === 'active' ? balSums(a) : [])], note: db.setting.billNote };
}
function memberDoc(id) {
  const m = M(id), c = CM(m.cid), a = acct(m), w = winOf(id), t = thisMonth(), ms = a.months.filter(d => d.m <= t || d.got > 0), st = d => d.free ? T('Forgiven') : d.got >= d.amt ? T('Paid') : d.got ? T('Balance') + ' ' + money(d.amt - d.got) : T('Not paid');
  return { file: 'account-' + m.no, title: T('ACCOUNT'), no: cName(c), date: niceDay(dayKey()), c: person(m), head: ['#', T('Month'), T('Installment'), T('Received'), T('Status')], num: 2, compact: 1, rows: ms.map(d => [monthNo(c, d.m), niceMonth(d.m) + (w === d.m ? ' 🏆' : ''), money(d.amt), money(d.got), st(d)]), lines: ms.map(d => ({ t: monthNo(c, d.m) + '. ' + niceMonth(d.m) + (w === d.m ? ' 🏆' : ''), s: [], a: d.got >= d.amt ? (d.free ? '-' : money(d.amt) + ' ✓') : st(d) })), sums: [[T('Total paid'), money(a.paid)], ...(a.back ? [[T('Money given back'), money(a.back)]] : []), ...(w ? [[T('Name came out in'), niceMonth(w)]] : []), ...(m.state === 'active' ? balSums(a) : [[T('Money of the member with us'), money(a.net), 1]])], note: db.setting.billNote };
}
/* Poori list (naam, phone, haalat): print ya tasveer */
function listDoc(title, ms, last, f) { const c = cur(); return { file: 'list', title, no: cName(c), date: niceDay(dayKey()), c: { name: ms.length + ' ' + T('members') }, who: T('Committee'), head: ['#', T('Name'), T('Phone'), last], num: 3, compact: 1, rows: ms.map(m => [esc(m.no), esc(m.name), esc(m.phone || ''), f(m)]), lines: ms.map(m => ({ t: m.no + '. ' + m.name, s: [], a: f(m) })), sums: [[T('Total members'), String(ms.length), 1]], note: '' }; }
const dueTxt = m => m.state !== 'active' ? T('Left') : acct(m).due > 0 ? money(acct(m).due) : T('Paid');
const congrats = id => { const m = M(id), w = winOf(id), c = CM(m.cid); return hello(m.name) + `🎉 ${T('Mubarak ho!')} ${T('Your name has come out in the draw of')} *${niceMonth(w)}*.\n${c.name} · ${T('Member number')}: *${m.no}*`; };
const remind = id => { const m = M(id), c = CM(m.cid), a = acct(m), ms = a.months.filter(d => d.m <= thisMonth() && d.got < d.amt); return hello(m.name) + `${T('Your installment of')} *${cName(c)}* ${T('is not paid yet.')}\n${T('Member number')}: ${m.no}\n${T('Months')}: ${ms.map(d => niceMonth(d.m)).join(', ')}\n*${T('To pay')}: ${money(a.due)}*\n${fineOf(m) ? T('Late fine') + ': ' + money(fineOf(m)) + '\n' : ''}${a.lateN ? '' : T('Last date to pay') + ': ' + niceDay(thisMonth() + '-' + pad(c.dueDay || 10)) + '\n'}${T('Thank you')}`; };
const result = (c, m) => `${APP.icon} *${cName(c)}*\n${T('Lucky Draw')} · *${niceMonth(m)}* (${T('Month')} ${monthNo(c, m)} / ${c.months})\n\n` + winnersOf(c, m).map(id => `🏆 *${M(id).no} · ${M(id).name}*`).join('\n') + `\n\n${T('Mubarak ho!')}\n${shop()}`;
/* Member ka apna link (bina login, sirf dekhna): ?v=<tok>. Sirf us ka apna hisaab aur jeetne walon ki list */
async function sendLink(id) {
  if (DEMO) { toast('In the real app a private link is sent to the member. This is what the member sees.'); return openSheet(M(id).name, viewHtml(M(id), winList(CM(M(id).cid)))); }
  const m = M(id); if (!m.tok) { const u = new Uint8Array(18); crypto.getRandomValues(u); put('member', Object.assign({}, m, { tok: [...u].map(x => x.toString(16).padStart(2, '0')).join('') })); Cloud.sync(); }
  wa(m.phone, hello(m.name) + `${T('See your installments and the draw result any time on this link')}:\n${location.origin + location.pathname}?v=${M(id).tok}\n${T('This link is only for you.')}`);
}
function viewHtml(m, wins) {
  const a = acct(m), c = CM(m.cid), w = winOf(m.id);
  return `<div class="card"><h2><span>${nm(m)}</span></h2><p>${APP.icon} ${esc(c.name)} · ${T('Month')} ${Math.min(num(c.months), Math.max(0, monthNo(c, thisMonth())))} / ${c.months}</p>${tag(m)}</div>${w ? `<div class="card win"><h2>🏆 ${T('Mubarak ho!')}</h2><p>${T('Name came out in')} ${niceMonth(w)}</p></div>` : ''}<div class="stats">${stat(3, 'Total paid', money(a.net))}${m.state === 'active' ? stat(a.due > 0 ? 4 : 1, a.due > 0 ? 'To pay till today' : 'Advance', money(a.due > 0 ? a.due : a.adv)) : ''}</div>
  <div class="card"><h2>🗓️ ${T('Installments')}</h2>${monthGrid(m)}</div><div class="card"><h2>💵 ${T('Payments')}</h2>${paysOf(m.id).slice().reverse().map(p => row('', niceDay(p.date), ['#' + p.no + ' · ' + T(p.method || 'Cash')], `<b class="g">${money(p.amount)}</b>`)).join('')}${num(m.before) ? row('', T('Paid before'), [], `<b class="g">${money(m.before)}</b>`) : ''}</div>
  <div class="card"><h2>🏆 ${T('All winners')}</h2>${wins.map(x => row('', nm(M(x.id)), [], `<b>${niceMonth(x.month)}</b>`)).join('') || empty('No winner yet')}</div>`;
}
async function openView(tok) {
  let d = null; try { const r = await sb.rpc(APP.store + '_view', { tok }); if (r.error) throw r.error; d = r.data; } catch (e) { return hubMsg(T('Check your internet'), T('Your record did not open. Please try again.'), true); }
  if (!d) return hubMsg(T('Link is not working'), T('Please ask the committee office for a new link.'));
  KEY = 'view'; HUB.role = 'staff'; db = blank(); db.setting.name = d.shop; db.setting.phone = d.phone; db.committee.c = Object.assign({}, d.committee, { id: 'c' }); db.member.me = Object.assign({}, d.member, { id: 'me', cid: 'c' });
  (d.payments || []).forEach((p, i) => db.payment[i] = Object.assign({}, p, { id: String(i), memberId: 'me' })); if (num(d.refund)) db.refund.r = { id: 'r', memberId: 'me', amount: d.refund };
  const wins = (d.winners || []).map((x, i) => { const id = x.me ? 'me' : 'w' + i; if (!x.me) db.member[id] = { id, cid: '', no: x.no, name: x.name }; return { id, month: x.month }; }); wins.forEach((x, i) => db.draw[i] = { id: String(i), cid: 'c', month: x.month, winners: [x.id] }); VER++;
  const paint = () => { $('main').innerHTML = viewHtml(M('me'), wins) + (d.phone ? `<p class="hint cp">📞 ${esc(d.phone)}</p>` : ''); applyStatic(); };
  document.body.classList.add('view'); $('bizName').textContent = shop(); $('pgTitle').textContent = d.committee.name; VIEW = paint; paint(); $('hubWait').classList.remove('show');
}
const small = () => db.setting.paper === '80';
function showDoc(d) {
  const s = db.setting, nc = d.num || 2; DOC = d; $('billPage').className = 'billPage' + (small() ? ' p80' : '');
  $('billPage').innerHTML = small() ? `<div class="rc"><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>${esc(s.phone)}</p>` : ''}<h3>${d.title} ${esc(d.no)}</h3><p>${d.date}</p></div><p><b>${esc(d.c.name || '-')}</b>${d.c.phone ? '<br>' + esc(d.c.phone) : ''}${d.c.address ? '<br>' + esc(d.c.address) : ''}</p>${d.lines.map(l => `<div class="rl"><div><b>${esc(l.t)}</b>${l.s.map(x => `<br>${esc(x)}`).join('')}</div><b>${l.a}</b></div>`).join('')}<div class="rs">${d.sums.map(([l, v, g]) => `<div class="rl ${g ? 'gt' : ''}"><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>${d.note ? `<p class="rn">${esc(d.note)}</p>` : ''}`
    : `<div class="bHead"><div><h2>${esc(shop())}</h2>${s.address ? `<p>${esc(s.address)}</p>` : ''}${s.phone ? `<p>📞 ${esc(s.phone)}</p>` : ''}</div><div class="bTitle"><h3>${d.title}</h3><p><b>${esc(d.no)}</b></p><p>${T('Date')}: ${d.date}</p></div></div>
    <div class="bTo"><div><small>${d.who || T('Member')}</small><b>${esc(d.c.name || '-')}</b>${d.c.phone ? `<br>${esc(d.c.phone)}` : ''}${d.c.address ? `<br>${esc(d.c.address)}` : ''}</div></div>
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
    if (dr) { x.fillStyle = APP.dark; x.fillRect(0, 0, W0, hh); x.fillStyle = APP.gold; x.fillRect(0, hh, W0, 8); }
    y = 24; nm.forEach(l => { y += 48; tx(l, Q, y, 'left', '#fff'); }); F(24); sub.forEach(l => { y += 32; if (dr) { x.textAlign = 'left'; x.fillStyle = APP.pale; x.fillText(l, Q, y, W0 - Q * 2 - 200); } });
    F(28, 1); tx(d.title, W0 - Q, 68, 'right', APP.gold); tx(d.no, W0 - Q, 108, 'right', '#fff');
    y = hh + 60; F(24); const dw = x.measureText(d.date).width + 20; tx(d.date, W0 - Q, y, 'right', '#4b5563'); F(32, 1); wrap(x, d.c.name || '-', W0 - Q * 2 - dw).forEach((l, i) => { if (i) y += 40; tx(l, Q, y); }); y += 36;
    F(25); if (d.c.address) wrap(x, d.c.address, W0 - Q * 2).forEach(l => { tx(l, Q, y, 'left', '#4b5563'); y += 34; });
    y += 6; d.lines.forEach(i => {
      if (dr) { x.fillStyle = '#e5e7eb'; x.fillRect(Q, y, W0 - Q * 2, 2); } y += d.compact ? 34 : 44; F(d.compact ? 24 : 28, !d.compact); const aw = x.measureText(i.a).width + 24;
      tx(i.a, W0 - Q, y, 'right'); wrap(x, i.t, W0 - Q * 2 - aw).forEach((l, k) => { if (k) y += 36; tx(l, Q, y); });
      F(24); i.s.forEach(t => wrap(x, t, W0 - Q * 2 - 34).forEach(l => { y += 34; tx(l, Q + 34, y, 'left', '#4b5563'); })); y += d.compact ? 14 : 24;
    });
    y += 10; d.sums.forEach(([l, v, g]) => {
      if (g) { if (dr) { x.fillStyle = APP.soft; x.fillRect(Q, y, W0 - Q * 2, 60); } F(32, 1); tx(l, Q + 16, y + 42, 'left', APP.dark); tx(v, W0 - Q - 16, y + 42, 'right', APP.dark); y += 68; }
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
const docText = d => `*${d.title} ${d.no}*\n${T('Date')}: ${d.date}\n${d.who || T('Member')}: ${d.c.name || '-'}\n\n` + d.lines.map(l => `${l.t}${l.a ? ': ' + l.a : ''}${l.s.length ? '\n   ' + l.s.join(' · ') : ''}`).join('\n') + '\n\n' + d.sums.map(([l, v, g]) => g ? `*${l}: ${v}*` : `${l}: ${v}`).join('\n') + (d.note ? '\n\n' + d.note : '');
const hello = n => `${T('Assalam o Alaikum')} ${n || ''},\n`;
$('billBack').onclick = () => $('billWrap').classList.remove('show');
$('billPrint').onclick = () => window.print();
$('billPic').onclick = () => sharePic(DOC);
$('billWa').onclick = () => wa(DOC.c.phone, docText(DOC));

/* ---------- Clicks ---------- */
const CLICK = '[data-city],[data-comm],[data-edcity],[data-mem],[data-pay],[data-ref],[data-exp],[data-recv],[data-remind],[data-cong],[data-unwin],[data-edc],[data-rate],[data-old],[data-otab],[data-oldm],[data-go],[data-filter],[data-mon],[data-rm],button[id]';
$('main').addEventListener('click', e => {
  const el = e.target.closest(CLICK); if (!el || !$('main').contains(el)) return; const d = el.dataset, own = isOwner(), c = cur();
  if (d.city !== undefined) return pickCity(d.city); if (d.comm) { CID = d.comm; ALLC = false; lsS(LS + 'cid_' + HUB.bid, CID); render(); return scrollTo(0, 0); } if (d.edcity) return cityForm(cities().find(x => x.id === d.edcity));
  if (d.recv) return payForm(d.recv); if (d.remind) return wa(M(d.remind).phone, remind(d.remind)); if (d.cong) return wa(M(d.cong).phone, congrats(d.cong)); if (d.unwin) return removeWinner(d.unwin);
  if (d.mem) return go('member', d.mem); if (d.pay) return paySheet(db.payment[d.pay]); if (d.ref) return refundForm(db.refund[d.ref].memberId, db.refund[d.ref]); if (d.exp) return expenseForm(db.expense[d.exp]);
  if (d.edc) return committeeForm(CM(d.edc)); if (d.rate) return rateForm(CM(d.rate)); if (d.old) { CID = d.old; lsS(LS + 'cid_' + HUB.bid, CID); return go('old'); } if (d.otab) { OTAB = d.otab; QRY = ''; return render(); } if (d.oldm) return oldOne(d.oldm);
  if (d.go) return go(d.go); if (d.filter) { FILTER = d.filter; return render(); } if (d.rm) { RMODE = d.rm; return render(); }
  if (d.mon) { MON = addMonth(MON, +d.mon); if (PAGE === 'draw') MON = clampM(c, MON); return render(); }
  switch (el.id) {
    case 'addCity': return cityForm(null); case 'addStaff': return staffForm();
    case 'addC': return own && committeeForm(null); case 'qPay': return picker(T('Receive installment'), active(c), id => payForm(id));
    case 'addM': return memberForm(null); case 'addMany': return manyForm(); case 'mEdit': return memberForm(M(ARG)); case 'mPay': return payForm(ARG); case 'mCard': return showDoc(memberDoc(ARG));
    case 'mLink': return sendLink(ARG); case 'mPrize': return prizeForm(ARG); case 'mRef': return refundForm(ARG); case 'mLeft': return leftForm(ARG);
    case 'mBackIn': put('member', Object.assign({}, M(ARG), { state: 'active', leftMonth: '' })); toast('Saved'); return render();
    case 'mList': return showDoc(listDoc(T('MEMBERS'), members(c).filter(m => m.state === 'active'), T('Status'), dueTxt)); case 'dList': return showDoc(listDoc(T('NOT PAID'), active(c).filter(m => acct(m).due > 0), T('To pay'), m => money(acct(m).due)));
    case 'wList': return showDoc(listDoc(T('WINNERS'), winList(c).reverse().map(x => M(x.id)), T('Month'), m => niceMonth(winOf(m.id))));
    case 'doDraw': return own && doDraw(); case 'handDraw': return own && picker(T('Whose name came out?'), canWin(c, MON), id => { const m = M(id); if (!confirm(m.no + ' ' + m.name + '\n' + T('Write this name as the winner of') + ' ' + niceMonth(MON) + '?')) return; addWinner(c, MON, id, 'hand'); toast('Saved'); render(); });
    case 'dOut': { const s = new Set(inDraw(c, MON)); return picker(T('Not in the draw'), canWin(c, MON).filter(m => !s.has(m)), id => go('member', id)); }
    case 'shareWin': return window.open('https://wa.me/?text=' + encodeURIComponent(result(c, MON)), '_blank');
    case 'oldAll': return oldForm(c); case 'oldWin': return saveOldWinners();
    case 'oldDone': put('committee', Object.assign({}, c, { oldDone: 1 })); toast('Saved'); return render();
    case 'seeLeft': PAGE = 'members'; FILTER = 'left'; ARG = null; render(); return scrollTo(0, 0);
    case 'seeRest': PAGE = 'members'; FILTER = 'wait'; ARG = null; render(); return scrollTo(0, 0);
    case 'addExp': return expenseForm(null);
  }
});
$('main').addEventListener('submit', e => { e.preventDefault(); if (e.target.id !== 'setFrm') return; const v = {}; ['name', 'phone', 'address', 'billNote', 'paper'].forEach(k => v[k] = $('f_' + k).value.trim()); Object.assign(db.setting, v); putSetting(); toast('Saved'); render(); });
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => b.dataset.p === 'pay' ? (cur().id ? picker(T('Receive installment'), wide() ? inCity().flatMap(active) : active(cur()), id => payForm(id)) : go('home')) : go(b.dataset.p));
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
  if (VIEW) return;
  if (PARENT[PAGE]) return go(PARENT[PAGE]);
  if (PAGE !== 'home') go('home');
});

/* ---------- Demo: 200 members ki chalti committee (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; db = blank(); const t = thisMonth(), today = dayKey(), add = (k, o) => put(k, Object.assign({ by: 'demo' }, o)), rnd = (() => { let s = 11; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), N = 11, um = APP === APPS.umrah, amt = um ? 6500 : 5300, start = addMonth(t, 1 - N);
  db.setting = Object.assign(defSetting(), { name: um ? 'Al-Noor Umrah Committee' : 'Al-Noor Bike Committee', phone: '0300 0000000', address: 'Main Bazaar, Faisalabad', billNote: LX('Please pay your installment by the 10th of every month. Thank you!', 'Qist har mahine 10 tareekh tak jama karwayein. Shukriya!') });
  const c = add('committee', { id: 'c1', name: um ? 'Umrah Committee 1' : 'Bike Committee 1', start, months: 30, target: 200, rates: [{ from: start, amount: amt }], dueDay: 10, drawDay: 15, winners: 1, afterWin: 'keep', drawBy: 'app', drawOnly: 'clear', endPlan: 'cash', minBack: 3, oldDone: 1 });
  const A = ['Ahmed', 'Bilal', 'Usman', 'Hamza', 'Imran', 'Kashif', 'Naveed', 'Sajid', 'Tariq', 'Waseem', 'Farhan', 'Shahid', 'Zubair', 'Adnan', 'Rashid', 'Khalid', 'Nasir', 'Asif', 'Junaid', 'Faisal'], B = ['Raza', 'Hussain', 'Ali', 'Mehmood', 'Iqbal', 'Akhtar', 'Sheikh', 'Butt', 'Khan', 'Abbas'], G = ['Gulshan Colony', 'Madina Town', 'Peoples Colony', 'Samanabad', 'Jinnah Colony'];
  let no = 1000; const pays = [], DD = +today.slice(8);
  for (let i = 1; i <= 200; i++) {
    const m = add('member', { id: 'm' + i, cid: 'c1', no: i, name: A[(i * 7) % 20] + ' ' + B[(i + Math.floor(i / 20)) % 10], father: B[(i * 3) % 10] + ' ' + A[(i * 11) % 20], phone: '0300 0000' + String(i).padStart(3, '0'), area: G[i % 5], state: 'active', from: '', note: '' }), miss = i % 29 === 5 ? 2 : i % 9 === 4 ? 1 : 0;
    for (let k = 0; k < N - miss; k++) { const mo = addMonth(start, k), day = 1 + Math.floor(rnd() * 11), now = k === N - 1; if (now && day > DD) { if (i % 4) pays.push([mo + '-' + pad(Math.max(1, DD - (i % 3))), m.id]); continue; } pays.push([mo + '-' + pad(day), m.id]); }
  }
  pays.sort((a, b) => a[0].localeCompare(b[0])).forEach(([date, memberId], i) => add('payment', { id: 'p' + i, no: ++no, memberId, amount: amt, method: ['Cash', 'Cash', 'EasyPaisa', 'JazzCash', 'Bank transfer'][Math.floor(rnd() * 5)], date, note: '' }));
  const W = [17, 142, 88, 53, 196, 9, 121, 64, 175, 38];
  W.forEach((n, i) => { const mo = addMonth(start, i), id = 'm' + n, date = mo + '-15', dn = i < 7, z = um ? { status: dn ? 'Completed' : i === 7 ? 'Gone for Umrah' : i === 8 ? 'Visa ready' : 'Documents taken', who: M(id).name, passport: 'AB00000' + pad(n % 100), agent: 'Al-Noor Travels', goDate: i < 9 ? addMonth(mo, 1) + '-20' : '', backDate: dn ? addMonth(mo, 2) + '-05' : '' } : { status: i < 9 ? 'Bike given' : 'Bike ordered', model: 'Honda CD 70', color: i % 2 ? 'Black' : 'Red', engine: i < 9 ? 'E00000' + n : '', chassis: i < 9 ? 'C00000' + n : '', giveDate: i < 9 ? mo + '-22' : '' };
    add('draw', { id: drawId(c, mo), cid: 'c1', month: mo, date, winners: [id], log: [{ id, how: 'app', n: 190 - i, at: new Date(date).getTime(), by: '' }] }); add('prize', Object.assign({ id, cid: 'c1', end: false, note: '' }, z)); if (dn || i === 7 || (!um && i === 8)) add('cost', { id, cid: 'c1', amount: um ? 195000 + i * 1500 : 157000 + i * 300, date: mo + '-20' }); });
  for (let i = 0; i < N; i++) { const mo = addMonth(start, i); add('expense', { cid: 'c1', type: 'Staff salary', amount: 25000, date: mo + '-01', note: '' }); if (i % 3 === 0) add('expense', { cid: 'c1', type: 'Printing', amount: 3500, date: mo + '-01', note: '' }); }
  if (CITY()) { // teen shehr ka namoona
    db.setting.cities = [{ id: 'k1', name: 'Faisalabad' }, { id: 'k2', name: 'Lahore' }, { id: 'k3', name: 'Multan' }]; c.city = 'k1';
    [['c2', 'k2', 60, 8], ['c3', 'k3', 40, 5]].forEach(([cid, city, size, n], z) => {
      const st = addMonth(t, 1 - n), cc = add('committee', Object.assign({}, c, { id: cid, city, start: st, target: size, rates: [{ from: st, amount: amt }] }));
      for (let i = 1; i <= size; i++) { add('member', { id: cid + 'm' + i, cid, no: i, name: A[(i * 3 + z) % 20] + ' ' + B[(i + z * 4) % 10], father: '', phone: '0300 1' + (z + 1) + '00' + pad(i), area: '', state: 'active', from: '', note: '' }); for (let k = 0; k < n - (i % 11 === 3 ? 1 : 0); k++) add('payment', { id: cid + 'p' + i + '_' + k, no: ++no, memberId: cid + 'm' + i, amount: amt, method: 'Cash', date: k === n - 1 ? today : addMonth(st, k) + '-0' + (1 + i % 9), note: '' }); }
      for (let k = 0; k < n - 1; k++) { const mo = addMonth(st, k), id = cid + 'm' + (5 + k * 4); add('draw', { id: drawId(cc, mo), cid, month: mo, date: mo + '-10', winners: [id], log: [{ id, how: 'app', n: size - k, at: new Date(mo + '-10').getTime(), by: '' }] }); add('prize', { id, cid, end: false, note: '', status: k < n - 2 ? APP.done[0] : 'Waiting' }); if (k < n - 2) add('cost', { id, cid, amount: um ? 196000 : 158000, date: mo + '-20' }); }
    });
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
  $('mCities').style.display = CITY() && isOwner() ? '' : 'none';
  render(); $('hubWait').classList.remove('show'); armBack(); if (!DEMO) Cloud.start();
}
async function hubBoot() {
  if (!(await initSb())) return hubMsg('Check your internet', 'App settings did not load. Turn on internet and open again.', true);
  const tok = new URLSearchParams(location.search).get('v'); if (tok) return openView(tok);
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace('../?m=' + CODE);
  const uidv = ss.session.user.id, ck = LS + 'ctx_' + uidv;
  let ctx = null;
  try { const { data, error } = await sb.rpc('hub_my_context'); if (!error && data) { ctx = data; lsS(ck, data); } } catch (e) { }
  if (!ctx) ctx = lsJ(ck, null);
  if (!ctx) return hubMsg('Check your internet', 'Internet is needed the first time.', true);
  if (ctx.super_admin) return import('./module-admin.js').then(m => m.show(sb, CODE)).catch(e => alert('Admin page did not open: ' + e.message));
  if (ctx.no_account || !ctx.business) return location.replace('../');
  const m = (ctx.modules || []).find(x => x.code === CODE);
  if (!ctx.business.active || ctx.member_active === false) return hubMsg('Account is off', 'Your account is off. Please contact Qureshi Software Hub.');
  if (!m || m.status === 'none') return hubMsg('Module not available', 'Contact Qureshi Software Hub to get this module.');
  if (m.status !== 'active') return hubMsg('Module is off', 'Please contact Qureshi Software Hub.');
  if (ctx.business.demo) await import('./module-admin.js').then(x => x.demoNewDay(CODE, ctx, [])).catch(() => false);
  await startApp(ctx, uidv, m.features);
}
async function hubLogout() { if (!leaveForm()) return; menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
if (!window.COMMITTEE_TEST) hubBoot();
