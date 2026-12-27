/* Rijal ul Fajr (Qureshi Software Hub module, hub code rf). 23 Dec 2026.
   Bachon ki paanch waqt namaz ki haazri, 40 din (har bachay ke apne dakhlay se). Har bachay ka apna number.
   Ustad/staff login: sirf haazri ki screen, sirf namaz ke waqt mein. Malik (admin): sab kuch, ghalti theek karna.
   Tables: rijal_ul_fajr_records (child, setting), rijal_ul_fajr_attendance (bacha + din + namaz = ek row; kis ne lagayi server likhta hai).
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'rf', TREC = 'rijal_ul_fajr_records', TATT = 'rijal_ul_fajr_attendance', BUCKET = 'rijal-ul-fajr-photos', LS = 'qsh_rijal_ul_fajr_';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayAdd = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return dayKey(d); };
const dayDiff = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lsJ = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const lsS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

/* ---------- Zaban: English (default), Roman Urdu, Urdu ---------- */
const WORDS = [
  ['Dashboard', 'Dashboard', 'ڈیش بورڈ'], ['Children', 'Bachay', 'بچے'], ['Child', 'Bacha', 'بچہ'], ['Attendance', 'Haazri', 'حاضری'], ['Daily Record', 'Rozana Record', 'روزانہ ریکارڈ'],
  ['Report', 'Report', 'رپورٹ'], ['Teachers & Staff', 'Ustad aur Staff', 'استاد اور سٹاف'], ['Settings', 'Settings', 'سیٹنگز'], ['Language', 'Zaban', 'زبان'], ['Logout', 'Logout', 'لاگ آؤٹ'],
  ['Fajr', 'Fajr', 'فجر'], ['Zuhr', 'Zuhr', 'ظہر'], ['Asr', 'Asr', 'عصر'], ['Maghrib', 'Maghrib', 'مغرب'], ['Isha', 'Isha', 'عشاء'],
  ['Open until {t}', '{t} tak khuli hai', '{t} تک کھلی ہے'], ['Attendance is closed', 'Haazri abhi band hai', 'حاضری ابھی بند ہے'], ['Next: {p} at {t}', 'Agli: {p}, {t} par', 'اگلی: {p}، {t} پر'],
  ['Present', 'Haazir', 'حاضر'], ['Not here yet', 'Abhi nahi aaye', 'ابھی نہیں آئے'], ['Absent', 'Nahi aaye', 'نہیں آئے'], ['All children are present', 'Sab bachay haazir hain', 'سب بچے حاضر ہیں'], ['No attendance yet', 'Abhi koi haazri nahi', 'ابھی کوئی حاضری نہیں'],
  ['Child number', 'Bachay ka number', 'بچے کا نمبر'], ['No child has this number', 'Is number ka koi bacha nahi', 'اس نمبر کا کوئی بچہ نہیں'], ['Mark present', 'Haazri lagayein', 'حاضری لگائیں'], ['Forgot number? Search by name', 'Number bhool gaya? Naam se dhoondein', 'نمبر بھول گیا؟ نام سے ڈھونڈیں'], ['Use number', 'Number se lagayein', 'نمبر سے لگائیں'], ['Search name or number', 'Naam ya number likhein', 'نام یا نمبر لکھیں'],
  ['{p} is already marked', '{p} ki haazri pehle lag chuki hai', '{p} کی حاضری پہلے لگ چکی ہے'], ['{p} marked', '{p} ki haazri lag gayi', '{p} کی حاضری لگ گئی'], ['Starts on {d}', '{d} se shuru hoga', '{d} سے شروع ہوگا'], ['All {n} days are complete', 'Poore {n} din mukammal ho gaye', 'پورے {n} دن مکمل ہو گئے'], ['This child has left', 'Ye bacha ab nahi aata', 'یہ بچہ اب نہیں آتا'],
  ['Day {a} of {b}', 'Din {a} / {b}', 'دن {a} / {b}'], ['Prayed', 'Parhi', 'پڑھی'], ['Missed', 'Reh gayi', 'رہ گئی'], ['Left to pray', 'Baaqi', 'باقی'], ['Coming', 'Aane wali', 'آنے والی'], ['Open now', 'Abhi waqt hai', 'ابھی وقت ہے'],
  ['Running', 'Jaari', 'جاری'], ['Completed', 'Mukammal', 'مکمل'], ['Not started', 'Shuru nahi', 'شروع نہیں'], ['Left', 'Chhor gaye', 'چھوڑ گئے'], ['All', 'Sab', 'سب'], ['No missed prayer', 'Koi namaz nahi rahi', 'کوئی نماز نہیں رہی'],
  ['Add child', 'Naya bacha', 'نیا بچہ'], ['Edit child', 'Bachay ki tafseel badlein', 'بچے کی تفصیل بدلیں'], ['No children yet', 'Abhi koi bacha nahi', 'ابھی کوئی بچہ نہیں'], ['Number', 'Number', 'نمبر'], ['Name', 'Naam', 'نام'], ['Father name', 'Walid ka naam', 'والد کا نام'], ['Parent phone', 'Walidain ka phone', 'والدین کا فون'], ['Age', 'Umar', 'عمر'], ['Start date', 'Shuru ki tareekh', 'شروع کی تاریخ'], ['Note', 'Note', 'نوٹ'], ['Photo', 'Tasveer', 'تصویر'], ['Change photo', 'Tasveer badlein', 'تصویر بدلیں'], ['Add photo', 'Tasveer lagayein', 'تصویر لگائیں'], ['Camera', 'Camera', 'کیمرا'], ['Gallery', 'Gallery', 'گیلری'],
  ['Save', 'Save karein', 'محفوظ کریں'], ['Saved', 'Save ho gaya', 'محفوظ ہو گیا'], ['Edit', 'Badlein', 'بدلیں'], ['Remove', 'Hatayein', 'ہٹائیں'], ['Delete child', 'Bacha mitayein', 'بچہ مٹائیں'], ['Are you sure?', 'Pakka?', 'کیا آپ کو یقین ہے؟'], ['Print', 'Print', 'پرنٹ'], ['Yes', 'Haan', 'ہاں'], ['No', 'Nahi', 'نہیں'],
  ['Write the name', 'Naam likhein', 'نام لکھیں'], ['This number belongs to {n}', 'Ye number {n} ka hai', 'یہ نمبر {n} کا ہے'], ['Child number: digits only, 6 at most. Not a phone number.', 'Bachay ka number: sirf hindse, zyada se zyada 6. Phone number nahi.', 'بچے کا نمبر: صرف ہندسے، زیادہ سے زیادہ 6۔ فون نمبر نہیں۔'], ['Number changed to {n}, because the old one was taken', 'Number {n} kar diya, pehle wala kisi aur ka tha', 'نمبر {n} کر دیا، پہلے والا کسی اور کا تھا'],
  ['Photo needs internet. Try again.', 'Tasveer ke liye internet chahiye. Dobara koshish karein.', 'تصویر کے لیے انٹرنیٹ چاہیے۔ دوبارہ کوشش کریں۔'], ['Start again', 'Dobara shuru karein', 'دوبارہ شروع کریں'], ['Start {n} new days for this child. The old record stays saved below.', 'Is bachay ke naye {n} din shuru honge. Purana record neeche mehfooz rahega.', 'اس بچے کے نئے {n} دن شروع ہوں گے۔ پرانا ریکارڈ نیچے محفوظ رہے گا۔'], ['Earlier records', 'Purane record', 'پرانے ریکارڈ'],
  ['Marked by {n}', '{n} ne lagayi', '{n} نے لگائی'], ['Marked by', 'Kis ne lagayi', 'کس نے لگائی'], ['Not marked', 'Haazri nahi lagi', 'حاضری نہیں لگی'], ['The time has not come yet', 'Abhi waqt nahi aaya', 'ابھی وقت نہیں آیا'], ['Tap a day to correct it', 'Theek karne ke liye din dabayein', 'درست کرنے کے لیے دن دبائیں'],
  ['Children running', 'Jaari bachay', 'جاری بچے'], ['Date', 'Tareekh', 'تاریخ'], ['Yesterday', 'Kal', 'کل'], ['Today', 'Aaj', 'آج'], ['Message', 'Paigham', 'پیغام'],
  ['Assalam o Alaikum. {n} (number {no}) missed {p} prayer on {d}. Please pay attention. {s}', 'Assalam o Alaikum. {n} (number {no}) ki {d} ko {p} ki namaz reh gayi. Baraye meharbani tawajjo dein. {s}', 'السلام علیکم۔ {n} (نمبر {no}) کی {d} کو {p} کی نماز رہ گئی۔ براہ مہربانی توجہ دیں۔ {s}'],
  ['Assalam o Alaikum. {n} (number {no}): {day}. Prayed {a}, missed {b}. {s}', 'Assalam o Alaikum. {n} (number {no}): {day}. Namazein parhi {a}, reh gayi {b}. {s}', 'السلام علیکم۔ {n} (نمبر {no}): {day}۔ نمازیں پڑھیں {a}، رہ گئیں {b}۔ {s}'],
  ['Name of madrasa / masjid', 'Madrasa / masjid ka naam', 'مدرسہ / مسجد کا نام'], ['Phone', 'Phone', 'فون'], ['Number of days', 'Kitne din', 'کتنے دن'], ['Prayer times', 'Namaz ke auqaat', 'نماز کے اوقات'], ['Automatic', 'Khud ba khud', 'خود بخود'], ['Write my own', 'Khud likhein', 'خود لکھیں'], ['City', 'Shehar', 'شہر'], ['Use my location', 'Meri jagah lein', 'میری جگہ لیں'], ['My location', 'Meri jagah', 'میری جگہ'], ['Location is not available', 'Jagah nahi mili', 'جگہ نہیں ملی'],
  ['Attendance can be marked only between these times.', 'Haazri sirf in auqaat ke darmiyan lagegi.', 'حاضری صرف ان اوقات کے درمیان لگے گی۔'], ['From', 'Se', 'سے'], ['To', 'Tak', 'تک'], ['Check the time of {p}', '{p} ka waqt theek karein', '{p} کا وقت درست کریں'],
  ['Each teacher gets their own login. It opens only the attendance screen.', 'Har ustad ka apna login hoga. Us mein sirf haazri ki screen khulegi.', 'ہر استاد کا اپنا لاگ ان ہوگا۔ اس میں صرف حاضری کی سکرین کھلے گی۔'], ['Add teacher', 'Naya ustad', 'نیا استاد'], ['Username', 'Username', 'یوزر نیم'], ['Password', 'Password', 'پاس ورڈ'], ['New password', 'Naya password', 'نیا پاس ورڈ'], ['At least 6 letters or numbers', 'Kam se kam 6 huroof ya number', 'کم از کم 6 حروف یا نمبر'], ['Small English letters and numbers', 'Chhote English huroof aur number', 'چھوٹے انگریزی حروف اور نمبر'], ['Login created', 'Login ban gaya', 'لاگ ان بن گیا'], ['Admin', 'Admin', 'ایڈمن'], ['Last login: {t}', 'Aakhri login: {t}', 'آخری لاگ ان: {t}'], ['never', 'kabhi nahi', 'کبھی نہیں'], ['Off', 'Band', 'بند'], ['Turn off', 'Band karein', 'بند کریں'], ['Turn on', 'Chalu karein', 'چالو کریں'], ['Send login link', 'Login link bhejein', 'لاگ ان لنک بھیجیں'], ['Loading...', 'Khul raha hai...', 'کھل رہا ہے...'], ['Internet is needed for this page', 'Is page ke liye internet chahiye', 'اس صفحے کے لیے انٹرنیٹ چاہیے'], ['Logins cannot be changed in the demo', 'Demo mein login nahi badalte', 'ڈیمو میں لاگ ان نہیں بدلتے'],
  ['Attendance app link', 'Haazri app ka link', 'حاضری ایپ کا لنک'], ['Only admin', 'Sirf admin', 'صرف ایڈمن'], ['Nothing here', 'Yahan kuch nahi', 'یہاں کچھ نہیں'],
  ['DEMO: sample data, saved only on this phone', 'DEMO: ye sirf namoona hai, data sirf is phone mein', 'ڈیمو: یہ صرف نمونہ ہے، ڈیٹا صرف اس فون میں'], ['☁️ All entries are safe online', '☁️ Sab entries online mehfooz hain', '☁️ سب اندراج آن لائن محفوظ ہیں'], ['☁️ Waiting to send online', '☁️ Online bhejni baqi', '☁️ آن لائن بھیجنا باقی'], ['{n} attendance was not accepted. Please tell the admin.', '{n} haazri qabool nahi hui. Admin ko batayein.', '{n} حاضری قبول نہیں ہوئی۔ ایڈمن کو بتائیں۔'], ['Phone memory full! Data not saved', 'Phone ki memory bhar gayi! Data save nahi hua', 'فون کی میموری بھر گئی! ڈیٹا محفوظ نہیں ہوا'],
];
const DICT = { ro: {}, ur: {} }; WORDS.forEach(([e, r, u]) => { DICT.ro[e] = r; DICT.ur[e] = u; });
let LANG = lsJ(LS + 'lang', 'en'); if (!DICT[LANG]) LANG = 'en';
const T = (s, v) => { let t = LANG === 'en' ? s : (DICT[LANG][s] ?? s); if (v) for (const k in v) t = t.split('{' + k + '}').join(v[k]); return t; };
const MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'] };
const niceDay = (s, short) => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + (MONTHS[LANG] || MONTHS.en)[+m - 1] + (short ? '' : ' ' + y); };
const niceTime = t => { const d = new Date(t), h = d.getHours(); return (h % 12 || 12) + ':' + pad(d.getMinutes()) + ' ' + (h >= 12 ? 'pm' : 'am'); };
const ltr = s => LANG === 'ur' ? '\u2066' + s + '\u2069' : s; // Urdu jumle ke andar waqt/number seedha rahe
const range = (a, b) => niceDay(a) + ' ' + (LANG === 'en' ? 'to' : LANG === 'ur' ? 'سے' : 'se') + ' ' + niceDay(b);
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = { en: 'English', ro: 'Roman Urdu', ur: 'اردو' }[LANG];
  document.body.classList.toggle('ur', LANG === 'ur');
  ['main', 'drawer', 'sheet', 'printArea'].forEach(i => $(i).dir = LANG === 'ur' ? 'rtl' : 'ltr');
}

/* ---------- Data ----------
   child: { id, no, name, father, phone, age, start, note, ph (tasveer ka rasta), off, rounds: [{start,end,n,of}] }
   att[child][din][namaz] = [kis ne, kab (ms)] */
let sb = null, DEMO = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', db = blank();
function blank() {
  return { child: {}, att: {}, setting: { name: '', phone: '', days: 40, mode: 'auto', city: 'Faisalabad', lat: 31.45, lng: 73.13, times: null }, sync: { dirty: {}, gone: {}, q: {}, recAt: null, attAt: null, first: false } };
}
function loadDb() {
  const s = lsJ(KEY, null), b = blank(); db = b;
  if (s) db = { child: s.child || {}, att: s.att || {}, setting: Object.assign(b.setting, s.setting), sync: Object.assign(b.sync, s.sync) };
}
function save() { if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
const isOwner = () => HUB.role === 'owner';
const S = () => db.setting;
const DAYS = () => Math.max(1, Math.round(num(S().days)) || 40);
function putChild(c) { db.child[c.id] = c; db.sync.dirty['child|' + c.id] = Date.now(); save(); }
function delChild(id) { db.sync.gone[id] = db.child[id]; delete db.child[id]; db.sync.dirty['child|' + id] = -Date.now(); save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const getAtt = (id, day, p) => ((db.att[id] || {})[day] || {})[p];
function setLocal(id, day, p, v) {
  if (v) ((db.att[id] = db.att[id] || {})[day] = db.att[id][day] || {})[p] = v;
  else if (db.att[id] && db.att[id][day]) delete db.att[id][day][p];
}
/* fix = admin ne khud theek kiya (pehle wali row badal sakta hai) */
function setAtt(id, day, p, on, fix) {
  const at = Date.now(); setLocal(id, day, p, on ? [HUB.user, at] : null);
  if (!DEMO) db.sync.q[id + '|' + day + '|' + p] = { at, del: !on, fix: !!fix };
  save();
}

/* ---------- Cloud sync ---------- */
const Cloud = (() => {
  let ready = false, busy = false, again = false, tm = null;
  /* 2 minute peeche se dobara dekhte hain: do ustad ek saath bhejein to koi haazri na chhute */
  async function pull(table, cols, curKey, apply) {
    let cur = db.sync[curKey], from = cur ? new Date(new Date(cur) - 12e4).toISOString() : null, ch = 0;
    for (;;) {
      let q = sb.from(table).select(cols + ',deleted,updated_at').eq('business_id', HUB.bid).order('updated_at', { ascending: true }).limit(1000);
      if (from) q = q.gt('updated_at', from);
      const { data, error } = await q; if (error) throw error;
      data.forEach(r => { from = r.updated_at; if (!cur || r.updated_at > cur) cur = r.updated_at; if (apply(r)) ch++; });
      if (data.length < 1000) break;
    }
    db.sync[curKey] = cur; return ch;
  }
  function applyRec(r) {
    if (db.sync.dirty[r.kind + '|' + r.id]) return false; // phone ki tabdeeli pehle jayegi
    if (r.kind === 'setting') { const n = Object.assign(blank().setting, r.data); if (same(n, db.setting)) return false; db.setting = n; return true; }
    if (r.deleted) { const had = !!db.child[r.id]; delete db.child[r.id]; return had; }
    const o = Object.assign({}, r.data, { id: r.id }); if (same(o, db.child[r.id])) return false; db.child[r.id] = o; return true;
  }
  const flat = o => JSON.stringify(Object.keys(o || {}).sort().map(k => [k, o[k]]));
  const same = (a, b) => !!b && flat(a) === flat(b);
  const OLD = dayAdd(dayKey(), -200); // is se purani haazri phone par nahi rakhte (online rehti hai)
  function applyAtt(r) {
    if (r.day < OLD || db.sync.q[r.child_id + '|' + r.day + '|' + r.prayer]) return false;
    const cur = getAtt(r.child_id, r.day, r.prayer), v = r.deleted ? null : [r.marked_name, +new Date(r.marked_at)];
    if (!v ? !cur : cur && cur[0] === v[0] && cur[1] === v[1]) return false;
    setLocal(r.child_id, r.day, r.prayer, v); return true;
  }
  async function pushRecords() {
    const D = db.sync.dirty;
    for (const k of Object.keys(D)) {
      const stamp = D[k], [kind, id] = k.split('|');
      const o = kind === 'setting' ? db.setting : stamp > 0 ? db.child[id] : db.sync.gone[id];
      if (o && isOwner()) {
        const data = Object.assign({}, o); if (kind === 'child') delete data.id;
        const { error } = await sb.from(TREC).upsert([{ business_id: HUB.bid, kind, id, data, deleted: stamp < 0 }], { onConflict: 'business_id,kind,id' });
        if (error && error.code === '23505' && kind === 'child' && stamp > 0) { // number kisi aur phone se pehle lag chuka
          await pull(TREC, 'kind,id,data', 'recAt', applyRec); o.no = nextNo(o.id); D[k] = Date.now(); again = true;
          toast(T('Number changed to {n}, because the old one was taken', { n: ltr(o.no) })); continue;
        }
        if (error) throw error;
      }
      if (D[k] === stamp) { delete D[k]; delete db.sync.gone[id]; }
    }
  }
  async function pushAtt() {
    const Q = db.sync.q, groups = {}; let bad = 0;
    Object.keys(Q).forEach(k => { const [id, day, p] = k.split('|'), g = day + '|' + p + '|' + (Q[k].fix ? 1 : 0); (groups[g] = groups[g] || []).push({ k, id, day, p, at: Q[k].at, del: Q[k].del }); });
    for (const g of Object.keys(groups)) for (let i = 0; i < groups[g].length; i += 100) {
      const part = groups[g].slice(i, i + 100), opt = { onConflict: 'business_id,child_id,day,prayer', ignoreDuplicates: g.endsWith('|0') };
      const row = x => ({ business_id: HUB.bid, child_id: x.id, day: x.day, prayer: x.p, marked_at: new Date(x.at).toISOString(), deleted: x.del });
      const { error } = await sb.from(TATT).upsert(part.map(row), opt);
      if (error) for (const x of part) { const { error: e2 } = await sb.from(TATT).upsert([row(x)], opt); if (e2 && e2.code !== '42501') throw e2; if (e2) bad++; }
      // Server par jo asal mein hai wahi phone par (kisi aur ustad ne pehle lagayi ho, ya server ne na mani ho)
      const { data, error: e3 } = await sb.from(TATT).select('child_id,day,prayer,marked_name,marked_at,deleted').eq('business_id', HUB.bid).eq('day', part[0].day).eq('prayer', part[0].p).in('child_id', part.map(x => x.id));
      if (e3) throw e3;
      const real = {}; data.forEach(r => real[r.child_id] = r);
      part.forEach(x => { if (!Q[x.k] || Q[x.k].at !== x.at) return; delete Q[x.k]; if (real[x.id]) applyAtt(real[x.id]); else setLocal(x.id, x.day, x.p, null); });
    }
    if (bad) toast(T('{n} attendance was not accepted. Please tell the admin.', { n: bad }));
    return bad;
  }
  async function sync() {
    if (DEMO || !ready || !navigator.onLine) { note(); return; }
    if (busy) { again = true; return; }
    busy = true; again = false;
    try {
      await pushRecords(); let ch = await pushAtt();
      ch += await pull(TREC, 'kind,id,data', 'recAt', applyRec);
      ch += await pull(TATT, 'child_id,day,prayer,marked_name,marked_at', 'attAt', applyAtt);
      if (!db.sync.first) { db.sync.first = true; ch++; }
      if (ch && !busyUi()) render();
      Photos.fill();
    } catch (e) { console.log('sync', e); }
    finally { lsS(KEY, db); busy = false; note(); if (again) later(); }
  }
  const waiting = () => Object.keys(db.sync.dirty).length + Object.keys(db.sync.q).length;
  function note() {
    const el = $('syncNote'); if (!el) return; if (!ready || DEMO) { el.style.display = 'none'; return; }
    const p = waiting(); el.style.display = 'block';
    el.textContent = (p || !db.sync.first) ? T('☁️ Waiting to send online') + (p ? ' (' + p + ')' : '') : T('☁️ All entries are safe online');
  }
  function later() { if (DEMO || !ready) return; clearTimeout(tm); tm = setTimeout(sync, 1200); }
  function start() { ready = true; addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); setInterval(sync, 45000); sync(); }
  return { start, sync, later, note };
})();

/* ---------- Tasveerein: private bucket, phone par IndexedDB mein copy (internet na ho to bhi nazar aayein) ---------- */
const Photos = (() => {
  const URLS = {}; let dbp = null, filling = false;
  const idb = () => dbp = dbp || new Promise((ok, no) => { const r = indexedDB.open(LS + 'photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const op = (mode, f) => idb().then(d => new Promise((ok, no) => { const r = f(d.transaction('p', mode).objectStore('p')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const put = (path, blob) => { URLS[path] = URL.createObjectURL(blob); return op('readwrite', s => s.put(blob, path)).catch(() => { }); };
  async function get(path) {
    if (URLS[path]) return URLS[path];
    const b = await op('readonly', s => s.get(path)).catch(() => null); if (b) return URLS[path] = URL.createObjectURL(b);
    if (DEMO || !navigator.onLine || !sb) return null;
    const { data } = await sb.storage.from(BUCKET).download(path); if (!data) return null;
    await put(path, data); return URLS[path];
  }
  function show(root) { root.querySelectorAll('[data-ph]').forEach(async el => { const u = await get(el.dataset.ph).catch(() => null); if (u) { el.style.backgroundImage = `url(${u})`; el.textContent = ''; } }); }
  async function fill() { if (filling) return; filling = true; try { for (const c of kids()) if (c.ph && !URLS[c.ph]) await get(c.ph); } catch (e) { } filling = false; }
  async function shrink(file) {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
    const m = Math.min(img.width, img.height), z = Math.min(360, m), cv = document.createElement('canvas'); cv.width = cv.height = z;
    cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 3, m, m, 0, 0, z, z); URL.revokeObjectURL(img.src);
    return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.75));
  }
  /* Wapas: naya rasta. Purani tasveer hat jati hai. */
  async function add(c, blob) {
    const path = HUB.bid + '/' + c.id + '-' + Date.now().toString(36) + '.jpg';
    if (!DEMO) { const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' }); if (error) throw error; }
    await put(path, blob); return path;
  }
  function drop(path) { if (path && !DEMO) sb.storage.from(BUCKET).remove([path]).then(() => { }, () => { }); op('readwrite', s => s.delete(path)).catch(() => { }); }
  return { show, fill, shrink, add, drop, get };
})();

/* ---------- Namaz ke auqaat ---------- */
const PR = [['f', 'Fajr'], ['z', 'Zuhr'], ['a', 'Asr'], ['m', 'Maghrib'], ['i', 'Isha']];
const pName = p => T(PR.find(x => x[0] === p)[1]);
/* Server ki hadd (SQL 028) bhi yehi hai: is se bahar ustad ki haazri online qabool nahi hoti */
const LIMIT = { f: ['03:00', '08:00'], z: ['11:30', '17:30'], a: ['14:30', '20:00'], m: ['16:45', '22:00'], i: ['17:45', '23:59'] };
const CITIES = [['Faisalabad', 31.45, 73.13], ['Lahore', 31.52, 74.35], ['Karachi', 24.86, 67.01], ['Islamabad', 33.68, 73.05], ['Rawalpindi', 33.6, 73.04], ['Multan', 30.16, 71.52], ['Peshawar', 34.01, 71.58], ['Quetta', 30.18, 66.99], ['Hyderabad', 25.39, 68.37], ['Gujranwala', 32.16, 74.19], ['Sialkot', 32.49, 74.53], ['Sargodha', 32.08, 72.67], ['Bahawalpur', 29.4, 71.68], ['Sahiwal', 30.67, 73.11], ['Jhang', 31.27, 72.32], ['Okara', 30.81, 73.45], ['Rahim Yar Khan', 28.42, 70.3], ['Dera Ghazi Khan', 30.06, 70.63], ['Sukkur', 27.71, 68.86], ['Muzaffarabad', 34.37, 73.47]];
const hm = (day, t) => { const d = toDate(day), [h, m] = t.split(':').map(Number); d.setHours(h, m, 0, 0); return d; };
const asHm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
let WIN = {}; // hisaab ek dafa
function autoTimes(day, s = S()) {
  const t = prayerTimes(toDate(day), num(s.lat), num(s.lng)), e = hm(day, '23:59');
  return { f: [t.fajr, t.sunrise], z: [t.zuhr, t.asr], a: [t.asr, t.maghrib], m: [t.maghrib, t.isha], i: [t.isha, e] };
}
function wins(day) {
  const s = S(), k = [day, s.mode, s.lat, s.lng, JSON.stringify(s.times)].join('|');
  if (WIN[k]) return WIN[k];
  const w = s.mode === 'own' && s.times ? Object.fromEntries(PR.map(([p]) => [p, s.times[p].map(t => hm(day, t))])) : autoTimes(day);
  return WIN[k] = Object.fromEntries(PR.map(([p]) => [p, w[p].map(Number)]));
}
/* Abhi kaun si namaz: { p, open, end } ya band + agli */
function nowPrayer() {
  const now = Date.now(), day = dayKey(), w = wins(day);
  let last = null, next = null;
  for (const [p] of PR) { if (now >= w[p][0] && now <= w[p][1] + 59999) return { p, open: true, end: w[p][1], day }; if (now > w[p][1]) last = p; else if (!next) next = { p, at: w[p][0] }; }
  if (!next) next = { p: 'f', at: wins(dayAdd(day, 1)).f[0] };
  // Demo har waqt dikhaya ja sakta hai: aakhri namaz khuli rakho
  return { p: last || 'f', open: DEMO, end: hm(day, '23:59'), day, next, none: !last };
}

/* ---------- Bachay aur hisaab ---------- */
const kids = () => Object.values(db.child).filter(c => !c.off).sort((a, b) => num(a.no) - num(b.no));
const byNo = n => Object.values(db.child).find(c => String(c.no) === String(n));
function nextNo(skip) { let m = 100; Object.values(db.child).forEach(c => { if (c.id !== skip && num(c.no) > m) m = num(c.no); }); if (m < 999999) return m + 1; let n = 101; while (byNo(n)) n++; return n; } // 6 hindson ki hadd: bhar jaye to pehla khaali number
const endOf = c => dayAdd(c.start, DAYS() - 1);
const inRound = (c, day) => day >= c.start && day <= endOf(c);
/* Aaj ki Fajr guzar chuki ho to naya bacha kal se */
const nextStart = () => Date.now() > wins(dayKey()).f[1] ? dayAdd(dayKey(), 1) : dayKey();
function cell(c, day, p) { // y parhi, n reh gayi, o abhi waqt hai, x aani hai
  if (getAtt(c.id, day, p)) return 'y'; const w = wins(day)[p], now = Date.now(); return now > w[1] + 59999 ? 'n' : now >= w[0] ? 'o' : 'x';
}
function stat(c) {
  const n = DAYS(), today = dayKey(), total = n * 5; let y = 0, miss = 0;
  for (let i = 0; i < n; i++) { const d = dayAdd(c.start, i); if (d > today) break; for (const [p] of PR) { const s = cell(c, d, p); if (s === 'y') y++; else if (s === 'n') miss++; } }
  const day = dayDiff(c.start, today) + 1, left = total - y - miss;
  return { y, miss, left, total, day, state: c.off ? 'off' : day < 1 ? 'soon' : day > n || left === 0 ? 'done' : 'run' };
}
const stateTxt = (c, s) => ({ off: T('Left'), soon: T('Starts on {d}', { d: niceDay(c.start) }), done: T('Completed'), run: T('Day {a} of {b}', { a: s.day, b: DAYS() }) })[s.state];
const runOn = day => kids().filter(c => inRound(c, day));
const markedOn = (day, p) => runOn(day).filter(c => getAtt(c.id, day, p)).sort((a, b) => getAtt(b.id, day, p)[1] - getAtt(a.id, day, p)[1]);
const missOn = (day, p) => runOn(day).filter(c => !getAtt(c.id, day, p));
function find(q) { q = String(q || '').trim().toLowerCase(); return kids().filter(c => !q || String(c.no).startsWith(q) || (c.name + ' ' + (c.father || '')).toLowerCase().includes(q)); }

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2800); }
const opts = (arr, sel) => arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
function openSheet(title, html) { $('shTitle').textContent = title; $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; Photos.show($('shBody')); }
function closeSheet() { $('sheet').classList.remove('show'); }
let yesDo = null;
function sure(title, text, fn) { yesDo = fn; openSheet(title, `<p>${esc(text)}</p><div class="btns"><button class="btn ghost" data-act="no">${T('No')}</button><button class="btn" data-act="yes">${T('Yes')}</button></div>`); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));
const fld = (id, label, val, type = 'text', more = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type}" ${type === 'number' ? 'inputmode="numeric"' : ''} value="${esc(val ?? '')}" ${more}></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const none = t => `<div class="empty">${T(t || 'Nothing here')}</div>`;
const av = (c, cls = '') => `<div class="av ${cls}"${c.ph ? ` data-ph="${esc(c.ph)}"` : ''}>${esc([...(c.name || '?').trim()][0])}</div>`;
const no = c => `<span class="no">${esc(c.no)}</span>`;
const waNum = p => { const n = String(p || '').replace(/\D/g, ''); return n.startsWith('0') ? '92' + n.slice(1) : n; };
const waLink = (ph, txt) => 'https://wa.me/' + waNum(ph) + '?text=' + encodeURIComponent(txt.replace(/[\u2066\u2069]/g, ''));
const row = (c, sub, right = '') => `<div class="q" data-child="${esc(c.id)}">${av(c)}<div class="l"><b>${esc(c.name)}</b><small>${no(c)} ${sub}</small></div><div class="r">${right}</div></div>`;
const busyUi = () => !!document.querySelector('.ovl.show') || PAGE === 'settings' || PAGE === 'staff' || (PAGE === 'attend' && (NUM || PICK)) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, NUM = '', PICK = null, DONE = null, BYNAME = false, QRY = '', CTAB = 'run', DDAY = dayKey(), DPR = '', STAFF = null, SMODE = null;
const TITLES = { home: 'Dashboard', attend: 'Attendance', children: 'Children', child: 'Child', days: 'Daily Record', reports: 'Report', staff: 'Teachers & Staff', settings: 'Settings' };
function go(p, arg) {
  if (p !== 'attend' && !isOwner()) p = 'attend';
  PAGE = p; ARG = arg ?? null; QRY = ''; NUM = ''; PICK = DONE = null; BYNAME = false; SMODE = null; if (p === 'days') { DDAY = (arg && arg.day) || dayKey(); DPR = (arg && arg.p) || nowPrayer().p; }
  if (p === 'staff') loadStaff(); render(); scrollTo(0, 0);
}
const fiveTiles = (day, cur) => `<div class="five">${PR.map(([p]) => { const off = Date.now() < wins(day)[p][0]; return `<button class="${p === cur ? 'on' : ''} ${off ? 'off' : ''}" data-act="pr" data-day="${day}" data-v="${p}"><span>${pName(p)}</span><b>${markedOn(day, p).length}</b><small>${ltr('/ ' + runOn(day).length)}</small></button>`; }).join('')}</div>`;
const barOf = s => `<div class="pbar"><i style="width:${s.total ? s.y / s.total * 100 : 0}%"></i></div>`;
function prayHead(n) {
  const run = runOn(n.day).length, m = markedOn(n.day, n.p).length;
  if (!n.open) return `<div class="pray shut"><div><b>${T('Attendance is closed')}</b><small>${T('Next: {p} at {t}', { p: pName(n.next.p), t: ltr(niceTime(n.next.at)) })}</small></div><span style="font-size:30px">🌙</span></div>`;
  return `<div class="pray"><div><b>${pName(n.p)}</b><small>${T('Open until {t}', { t: ltr(niceTime(n.end)) })}</small></div><div class="r"><b>${ltr(m + ' / ' + run)}</b><small>${T('Present')}</small></div></div>`;
}
function missRow(c, day, p) {
  const msg = c.phone ? waLink(c.phone, T('Assalam o Alaikum. {n} (number {no}) missed {p} prayer on {d}. Please pay attention. {s}', { n: c.name, no: c.no, p: pName(p), d: niceDay(day), s: S().name })) : '';
  return row(c, esc(c.father || ''), msg && cell(c, day, p) === 'n' ? `<a class="btn wa sm" href="${esc(msg)}" target="_blank" rel="noopener">WhatsApp</a>` : '');
}
const PAGES = {
  home() {
    const n = nowPrayer(), run = runOn(n.day), miss = missOn(n.day, n.p), all = kids().map(c => [c, stat(c)]), done = all.filter(x => x[1].state === 'done');
    if (!kids().length) return `<div id="syncNote" class="sync"></div>${none('No children yet')}<button class="btn full" data-act="add">＋ ${T('Add child')}</button>`;
    return `<div id="syncNote" class="sync"></div>
      <div class="hcard"><span class="ar" dir="rtl">رجال الفجر</span><span>${T('Children running')} · ${niceDay(n.day)}</span><b>${run.length}</b><small>${T('Completed')}: ${done.length} · ${T('Not started')}: ${all.filter(x => x[1].state === 'soon').length}</small></div>
      ${fiveTiles(n.day, n.p)}
      <button class="btn full" data-act="go" data-v="attend" style="margin-bottom:12px">✅ ${T('Attendance')}: ${n.open ? pName(n.p) : T('Next: {p} at {t}', { p: pName(n.next.p), t: ltr(niceTime(n.next.at)) })}</button>
      ${n.none ? '' : `<div class="card"><h2>${pName(n.p)}: ${T(n.open ? 'Not here yet' : 'Absent')} <span class="tag red">${miss.length}</span></h2>${miss.length ? miss.slice(0, 15).map(c => missRow(c, n.day, n.p)).join('') + (miss.length > 15 ? `<button class="lnk" data-act="go" data-v="days">${T('All')} (${miss.length})</button>` : '') : none(run.length ? 'All children are present' : 'Nothing here')}</div>`}
      ${done.length ? `<div class="card"><h2>🏅 ${T('Completed')}</h2>${done.slice(0, 10).map(([c, s]) => row(c, '', `<b class="g">${ltr(s.y + ' / ' + s.total)}</b>`)).join('')}</div>` : ''}`;
  },
  attend() {
    const n = nowPrayer(), list = markedOn(n.day, n.p), miss = missOn(n.day, n.p), sy = '<div id="syncNote" class="sync"></div>';
    let mid = '';
    if (n.open) {
      const c = PICK || (NUM && byNo(NUM)) || null;
      const keys = `<div class="numb">${NUM ? esc(NUM) : `<i>${T('Child number')}</i>`}</div>`;
      const pad9 = `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-key="${k}">${k}</button>`).join('')}<button data-key="c">✕</button><button data-key="0">0</button><button data-key="b">⌫</button></div>`;
      let box = '';
      if (c) {
        const s = stat(c), a = getAtt(c.id, n.day, n.p), can = !c.off && inRound(c, n.day) && !a;
        const why = c.off ? T('This child has left') : n.day < c.start ? T('Starts on {d}', { d: niceDay(c.start) }) : !inRound(c, n.day) ? T('All {n} days are complete', { n: DAYS() }) : '';
        box = `<div class="card found">${av(c, 'big')}<h3>${esc(c.name)}</h3><p>${no(c)} ${esc(c.father || '')}</p>${why ? '' : `<p>${T('Day {a} of {b}', { a: s.day, b: DAYS() })}</p>`}
          ${why ? `<div class="msg">${why}</div>` : a ? `<div class="msg ok">${T('{p} is already marked', { p: pName(n.p) })}<br><small>${T('Marked by {n}', { n: esc(a[0]) })} · ${ltr(niceTime(a[1]))}</small></div>` : ''}
          ${can ? `<button class="btn full" data-act="mark" data-id="${esc(c.id)}">✓ ${T('Mark present')}: ${pName(n.p)}</button>` : ''}${PICK ? `<button class="lnk" data-act="unpick">${T('No')}</button>` : ''}</div>`;
      } else if (NUM.length >= 3) box = `<div class="card found"><div class="msg">${T('No child has this number')}</div></div>`;
      else if (DONE && db.child[DONE]) { const d = db.child[DONE], s = stat(d); box = `<div class="card found ok">${av(d, 'mid')}<h3>✅ ${esc(d.name)}</h3><p>${T('{p} marked', { p: pName(n.p) })} · ${ltr(s.y + ' / ' + s.total)}</p>${barOf(s)}</div>`; }
      mid = PICK ? box : BYNAME ? `<input class="search" id="aQ" placeholder="🔍 ${esc(T('Search name or number'))}" value="${esc(QRY)}" autocomplete="off"><div class="card" id="aRes">${pickList()}</div><div style="text-align:center"><button class="lnk" data-act="byname">${T('Use number')}</button></div>`
        : keys + box + pad9 + `<div style="text-align:center;margin-bottom:8px"><button class="lnk" data-act="byname">${T('Forgot number? Search by name')}</button></div>`;
    }
    return prayHead(n) + sy + mid + (n.none ? '' : `<div class="card"><h2>${pName(n.p)}: ${T('Present')} <span class="tag grn">${list.length}</span></h2>${list.slice(0, 60).map(c => { const a = getAtt(c.id, n.day, n.p); return row(c, esc(a[0]), `<small>${ltr(niceTime(a[1]))}</small>`); }).join('') || none('No attendance yet')}</div>
      <div class="card"><h2>${T(n.open ? 'Not here yet' : 'Absent')} <span class="tag red">${miss.length}</span></h2>${miss.map(c => row(c, esc(c.father || ''))).join('') || none(runOn(n.day).length ? 'All children are present' : 'Nothing here')}</div>`);
  },
  children() {
    const all = Object.values(db.child).sort((a, b) => num(a.no) - num(b.no)).map(c => [c, stat(c)]), cnt = k => all.filter(x => x[1].state === k).length, q = QRY.trim().toLowerCase();
    const l = all.filter(([c, s]) => (q || CTAB === s.state) && (!q || String(c.no).startsWith(q) || (c.name + ' ' + (c.father || '')).toLowerCase().includes(q)));
    return `<input class="search" id="cQ" placeholder="🔍 ${esc(T('Search name or number'))}" value="${esc(QRY)}" autocomplete="off">
      <div class="tabs">${[['run', 'Running'], ['done', 'Completed'], ['soon', 'Not started'], ['off', 'Left']].map(([v, t]) => `<button data-act="ctab" data-v="${v}" class="${CTAB === v && !q ? 'on' : ''}">${T(t)}<i>${cnt(v)}</i></button>`).join('')}</div>
      <div class="card">${l.map(([c, s]) => row(c, esc(stateTxt(c, s)), `<b class="g">${ltr(s.y + ' / ' + s.total)}</b>${s.miss ? `<small class="rd">${T('Missed')}: ${s.miss}</small>` : ''}`)).join('') || none(all.length ? 'Nothing here' : 'No children yet')}</div>
      <button class="fab" data-act="add">＋ ${T('Add child')}</button>`;
  },
  child(id) {
    const c = db.child[id]; if (!c) return none(); const s = stat(c), n = DAYS(), today = dayKey();
    const msg = c.phone ? waLink(c.phone, T('Assalam o Alaikum. {n} (number {no}): {day}. Prayed {a}, missed {b}. {s}', { n: c.name, no: c.no, day: stateTxt(c, s), a: s.y, b: s.miss, s: S().name })) : '';
    return `<div class="card"><div class="pbox">${av(c, 'mid')}<div class="l"><b>${esc(c.name)}</b><small>${no(c)} ${esc(c.father || '')}${c.age ? ' · ' + T('Age') + ' ' + esc(c.age) : ''}</small><small>${esc(stateTxt(c, s))}</small><small>${range(c.start, endOf(c))}</small></div></div>
        ${c.note ? `<p class="mu" style="margin:10px 0 0">${esc(c.note)}</p>` : ''}${barOf(s)}
        <div class="st3"><div><b class="g">${s.y}</b><span>${T('Prayed')}</span></div><div><b class="rd">${s.miss}</b><span>${T('Missed')}</span></div><div><b>${s.left}</b><span>${T('Left to pray')}</span></div></div>
        <div class="btns"><button class="btn ghost" data-act="edit" data-id="${esc(id)}">✏️ ${T('Edit')}</button><button class="btn ghost" data-act="printChild" data-id="${esc(id)}">🖨️ ${T('Print')}</button>${msg ? `<a class="btn wa" href="${esc(msg)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${s.day > 1 ? `<button class="btn ghost" data-act="again" data-id="${esc(id)}">🔁 ${T('Start again')}</button>` : ''}</div></div>
      <div class="card"><h2>${T('Attendance')} <small class="mu" style="font-weight:500">${T('Tap a day to correct it')}</small></h2>
        <div class="chart" style="grid-template-rows:repeat(${Math.ceil(n / 2)},auto)">${Array.from({ length: n }, (_, i) => { const d = dayAdd(c.start, i); return `<div class="dr ${d === today ? 'now' : ''}" data-act="day" data-id="${esc(id)}" data-v="${d}"><span><b>${i + 1}</b> ${niceDay(d, 1)}</span>${PR.map(([p]) => `<i class="${cell(c, d, p)}"></i>`).join('')}</div>`; }).join('')}</div>
        <div class="leg"><span><i class="y"></i>${T('Prayed')}</span><span><i class="n"></i>${T('Missed')}</span><span><i class="o"></i>${T('Open now')}</span><span><i></i>${T('Coming')}</span></div></div>
      ${(c.rounds || []).length ? `<div class="card"><h2>${T('Earlier records')}</h2>${c.rounds.slice().reverse().map(r => `<div class="row"><div class="l"><b>${range(r.start, r.end)}</b></div><div class="r"><b>${ltr(r.n + ' / ' + r.of)}</b></div></div>`).join('')}</div>` : ''}`;
  },
  days() {
    const today = dayKey(), list = markedOn(DDAY, DPR), miss = missOn(DDAY, DPR), who = {}; list.forEach(c => { const n = getAtt(c.id, DDAY, DPR)[0] || '?'; who[n] = (who[n] || 0) + 1; }); const due = Date.now() >= wins(DDAY)[DPR][0];
    return `<div class="two"><div class="fld"><label for="dD">${T('Date')}</label><input type="date" id="dD" value="${DDAY}" max="${today}"></div><div class="btns" style="margin:20px 0 10px"><button class="btn ghost" data-act="dday" data-v="${dayAdd(today, -1)}">${T('Yesterday')}</button><button class="btn ghost" data-act="dday" data-v="${today}">${T('Today')}</button></div></div>
      ${fiveTiles(DDAY, DPR)}
      ${!due ? none('The time has not come yet') : `${Object.keys(who).length ? `<div class="card"><h2>${T('Marked by')}</h2>${Object.keys(who).map(n => `<div class="row"><div class="l"><b>${esc(n)}</b></div><div class="r"><b>${who[n]}</b></div></div>`).join('')}</div>` : ''}
      <div class="card"><h2>${pName(DPR)}: ${T(cellOpen(DDAY, DPR) ? 'Not here yet' : 'Absent')} <span class="tag red">${miss.length}</span></h2>${miss.map(c => missRow(c, DDAY, DPR)).join('') || none(runOn(DDAY).length ? 'All children are present' : 'Nothing here')}</div>
      <div class="card"><h2>${pName(DPR)}: ${T('Present')} <span class="tag grn">${list.length}</span></h2>${list.map(c => { const a = getAtt(c.id, DDAY, DPR); return row(c, esc(a[0]), `<small>${ltr(niceTime(a[1]))}</small>`); }).join('') || none('No attendance yet')}</div>`}`;
  },
  reports() {
    const l = repList(), full = l.filter(x => x[1].y && !x[1].miss).length;
    return `<div class="tiles"><div class="tile"><span>${T('Children')}</span><b>${l.length}</b></div><div class="tile"><span>${T('No missed prayer')}</span><b>${full}</b></div></div>
      <button class="btn full" data-act="printAll" style="margin-bottom:12px">🖨️ ${T('Print')}</button>
      <div class="card">${l.map(([c, s]) => { const d = s.y + s.miss; return row(c, esc(stateTxt(c, s)), `<b class="${s.miss ? '' : 'g'}">${d ? Math.round(s.y / d * 100) : 0}%</b><small>${ltr(s.y + ' / ' + d)}</small>`); }).join('') || none()}</div>`;
  },
  staff() {
    const link = appLink(), wa = 'https://wa.me/?text=' + encodeURIComponent('Rijal ul Fajr: ' + link);
    return `<div class="card"><p style="margin:0 0 10px">${T('Each teacher gets their own login. It opens only the attendance screen.')}</p><button class="btn full" data-act="addStaff">＋ ${T('Add teacher')}</button></div>
      <div class="card">${!STAFF ? none('Loading...') : typeof STAFF === 'string' ? `<div class="empty">${esc(T(STAFF))}</div>` : STAFF.map(u => `<div class="row"><div class="l"><b>${esc(u.full_name || u.username)} ${u.role === 'owner' ? `<span class="tag">${T('Admin')}</span>` : u.is_active ? '' : `<span class="tag red">${T('Off')}</span>`}</b><small>${esc(u.username)}</small><small>${T('Last login: {t}', { t: u.last_seen_at ? ltr(niceDay(dayKey(new Date(u.last_seen_at)), 1) + ' ' + niceTime(u.last_seen_at)) : T('never') })}</small></div>${u.role === 'staff' ? `<div class="acts"><button class="btn sm ghost" data-act="pw" data-id="${esc(u.user_id)}">${T('Password')}</button><button class="btn sm ${u.is_active ? 'red' : 'ghost'}" data-act="onoff" data-id="${esc(u.user_id)}" data-v="${u.is_active ? '' : 1}">${T(u.is_active ? 'Turn off' : 'Turn on')}</button></div>` : ''}</div>`).join('')}</div>
      <div class="card"><h2>${T('Attendance app link')}</h2><p dir="ltr" style="word-break:break-all;margin:0">${esc(link)}</p><div class="btns"><a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener">${T('Send login link')}</a></div></div>`;
  },
  settings() {
    const s = SMODE || S(), w = s.mode === 'own' && s.times ? s.times : null, a = w || Object.fromEntries(Object.entries(autoTimes(dayKey(), s)).map(([p, x]) => [p, x.map(asHm)])), city = CITIES.some(c => c[0] === s.city);
    return `<div class="card">${fld('sName', 'Name of madrasa / masjid', s.name)}${fld('sPhone', 'Phone', s.phone, 'tel')}${fld('sDays', 'Number of days', s.days, 'number', 'min="1" max="200"')}</div>
      <div class="card"><h2>${T('Prayer times')}</h2><p class="mu" style="margin:0 0 10px">${T('Attendance can be marked only between these times.')}</p>
        <div class="seg"><button data-act="smode" data-v="auto" class="${w ? '' : 'on'}">${T('Automatic')}</button><button data-act="smode" data-v="own" class="${w ? 'on' : ''}">${T('Write my own')}</button></div>
        ${w ? '' : `<div class="fld"><label for="sCity">${T('City')}</label><select id="sCity">${city ? '' : `<option value="" selected>${T('My location')}</option>`}${opts(CITIES.map(c => [c[0], c[0]]), s.city)}</select></div><button class="btn sm ghost" data-act="loc" style="margin-bottom:12px">📍 ${T('Use my location')}</button>`}
        <div class="tm"><span></span><span>${T('From')}</span><span>${T('To')}</span></div>
        ${PR.map(([p]) => `<div class="tm">${pName(p)}${w ? `<input type="time" id="t_${p}0" aria-label="${esc(pName(p) + ' ' + T('From'))}" value="${a[p][0]}"><input type="time" id="t_${p}1" aria-label="${esc(pName(p) + ' ' + T('To'))}" value="${a[p][1]}">` : a[p].map(t => `<span>${ltr(niceTime(hm(dayKey(), t)))}</span>`).join('')}</div>`).join('')}</div>
      <button class="btn full" data-act="saveSet">${T('Save')}</button>`;
  },
};
const cellOpen = (day, p) => Date.now() <= wins(day)[p][1] + 59999;
const repList = () => kids().map(c => [c, stat(c)]).filter(x => x[1].state !== 'soon').sort((a, b) => a[1].miss - b[1].miss || b[1].y - a[1].y);
const pickList = () => QRY.trim() ? find(QRY).slice(0, 20).map(c => `<div class="q" data-act="pick" data-id="${esc(c.id)}">${av(c)}<div class="l"><b>${esc(c.name)}</b><small>${no(c)} ${esc(c.father || '')}</small></div></div>`).join('') || none() : none('Search name or number');
function appLink() { let shop = ''; try { shop = sessionStorage.getItem('qsh_shop') || ''; } catch (e) { } return new URL('../?app=' + CODE + (shop ? '&shop=' + encodeURIComponent(shop) : ''), location.href).href; }
function render() {
  document.body.classList.toggle('owner', isOwner());
  $('main').innerHTML = PAGES[PAGE](ARG); applyStatic(); $('pgTitle').textContent = T(TITLES[PAGE]); $('bizName').textContent = S().name || 'Rijal ul Fajr';
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === (PAGE === 'child' ? 'children' : PAGE)));
  Photos.show($('main')); Cloud.note();
  const q = $('cQ'); if (q) q.oninput = () => { QRY = q.value; const p = q.selectionStart; render(); const n = $('cQ'); n.focus(); n.setSelectionRange(p, p); };
  const a = $('aQ'); if (a) a.oninput = () => { QRY = a.value; $('aRes').innerHTML = pickList(); Photos.show($('aRes')); };
  const d = $('dD'); if (d) d.onchange = () => { if (d.value) { DDAY = d.value; render(); } };
  const c = $('sCity'); if (c) c.onchange = () => { const x = CITIES.find(k => k[0] === c.value); if (x) { readSet(); Object.assign(SMODE, { city: x[0], lat: x[1], lng: x[2] }); render(); } };
}

/* ---------- Haazri ---------- */
function mark(id) {
  const n = nowPrayer(), c = db.child[id]; if (!n.open || !c || c.off || !inRound(c, n.day) || getAtt(id, n.day, n.p)) { render(); return; }
  setAtt(id, n.day, n.p, true); NUM = ''; PICK = null; QRY = ''; BYNAME = false; DONE = id; try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
  render(); scrollTo(0, 0);
}
function key(k) { if (k === 'c') NUM = ''; else if (k === 'b') NUM = NUM.slice(0, -1); else if (NUM.length < 6) NUM += k; if (NUM) DONE = null; render(); }
addEventListener('keydown', e => {
  if (PAGE !== 'attend' || BYNAME || !nowPrayer().open || document.querySelector('.ovl.show') || e.ctrlKey || e.metaKey) return;
  if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('b'); else if (e.key === 'Enter' && NUM && byNo(NUM)) { e.preventDefault(); mark(byNo(NUM).id); }
});
function daySheet(id, day) {
  const c = db.child[id]; if (!c) return;
  openSheet(c.name + ' · ' + niceDay(day), PR.map(([p]) => {
    const a = getAtt(id, day, p), s = cell(c, day, p);
    return `<div class="row"><div class="l"><b>${pName(p)}</b><small>${a ? T('Marked by {n}', { n: esc(a[0]) }) + ' · ' + ltr(niceDay(dayKey(new Date(a[1])), 1) + ' ' + niceTime(a[1])) : T(s === 'x' ? 'The time has not come yet' : 'Not marked')}</small></div>${s === 'x' ? '' : `<button class="btn sm ${a ? 'red' : ''}" data-act="fix" data-id="${esc(id)}" data-day="${day}" data-v="${p}">${T(a ? 'Remove' : 'Mark present')}</button>`}</div>`;
  }).join(''));
}

/* ---------- Bacha: naya / badlein ---------- */
let NEWPH = null;
function childForm(id) {
  const c = db.child[id] || { no: nextNo(), start: nextStart() }; NEWPH = null;
  const used = id && Object.values(db.att[id] || {}).some(d => Object.keys(d).length);
  openSheet(T(id ? 'Edit child' : 'Add child'), `<div class="pbox" style="margin-bottom:12px">${av({ name: c.name || '👦', ph: c.ph }, 'mid')}<div class="l"><b style="font-size:14px;margin-bottom:6px">${T(c.ph ? 'Change photo' : 'Add photo')}</b><div style="display:flex;flex-wrap:wrap;gap:8px"><label class="btn ghost sm">📷 ${T('Camera')}<input type="file" accept="image/*" capture="environment" id="fCam" hidden></label><label class="btn ghost sm">🖼️ ${T('Gallery')}<input type="file" accept="image/*" id="fPh" hidden></label></div></div></div>
    <div class="two">${fld('fNo', 'Child number', c.no, 'number')}${fld('fStart', 'Start date', c.start, 'date')}</div>${fld('fName', 'Name', c.name)}${fld('fFather', 'Father name', c.father)}
    <div class="two">${fld('fPhone', 'Parent phone', c.phone, 'tel')}${fld('fAge', 'Age', c.age, 'number')}</div>${fld('fNote', 'Note', c.note)}
    ${id ? `<label class="sw">${T('This child has left')}<input type="checkbox" id="fOff" ${c.off ? 'checked' : ''}></label>` : ''}
    <div class="btns">${id && !used ? `<button class="btn red" data-act="delChild" data-id="${esc(id)}">${T('Delete child')}</button>` : ''}<button class="btn" data-act="saveChild" data-id="${esc(id || '')}">${T('Save')}</button></div>`);
  $('fCam').onchange = $('fPh').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { NEWPH = await Photos.shrink(f); const a = $('shBody').querySelector('.av'); a.style.backgroundImage = `url(${URL.createObjectURL(NEWPH)})`; a.textContent = ''; } catch (x) { toast('Photo needs internet. Try again.'); } };
}
async function saveChild(id, btn) {
  const n = gv('fNo').replace(/^0+/, '') || ($('fNo').validity.badInput || gv('fNo') ? '' : String(nextNo(id))), name = gv('fName'), start = gv('fStart'), old = db.child[id];
  if (!/^[1-9]\d{0,5}$/.test(n)) { $('fNo').focus(); $('fNo').select(); return toast('Child number: digits only, 6 at most. Not a phone number.'); } if (!name) { $('fName').focus(); return toast('Write the name'); }
  const same = byNo(n); if (same && same.id !== id) return toast(T('This number belongs to {n}', { n: same.name }));
  const c = Object.assign({ id: id || uid() }, old, { no: +n, name, father: gv('fFather'), phone: gv('fPhone'), age: gv('fAge'), note: gv('fNote'), start: start || (old && old.start) || nextStart() });
  if ($('fOff')) c.off = $('fOff').checked;
  if (NEWPH) { btn.disabled = true; try { const p = await Photos.add(c, NEWPH); if (c.ph) Photos.drop(c.ph); c.ph = p; NEWPH = null; } catch (e) { btn.disabled = false; return toast('Photo needs internet. Try again.'); } }
  putChild(c); closeSheet(); toast('Saved'); go('child', c.id);
}
/* Naye 40 din: purani ginti rounds mein mehfooz. Naye din purani haazri wale din se pehle shuru nahi hote. */
function againStart(c) { const used = Object.keys(db.att[c.id] || {}).filter(d => Object.keys(db.att[c.id][d]).length).sort().pop(), n = nextStart(); return used && used >= n ? dayAdd(used, 1) : n; }
function againForm(id) { const c = db.child[id], m = againStart(c); openSheet(T('Start again') + ': ' + c.name, `<p>${T('Start {n} new days for this child. The old record stays saved below.', { n: DAYS() })}</p>${fld('gStart', 'Start date', m, 'date', `min="${m}"`)}<div class="btns"><button class="btn full" data-act="againGo" data-id="${esc(id)}">${T('Start again')}</button></div>`); }
function againGo(id) {
  const c = db.child[id], m = againStart(c), s = stat(c), st = gv('gStart') < m ? m : gv('gStart'), end = endOf(c);
  putChild(Object.assign({}, c, { off: false, rounds: (c.rounds || []).concat({ start: c.start, end: end < st ? end : dayAdd(st, -1), n: s.y, of: s.total }), start: st })); closeSheet(); render();
}

/* ---------- Settings, staff ---------- */
function readSet() {
  const b = SMODE = Object.assign({}, SMODE || S(), { name: gv('sName'), phone: gv('sPhone'), days: Math.min(200, Math.max(1, Math.round(num(gv('sDays'))) || 40)) });
  if ($('t_f0')) b.times = Object.fromEntries(PR.map(([p]) => [p, [gv('t_' + p + '0'), gv('t_' + p + '1')]])); return b;
}
function saveSet() {
  const b = readSet();
  if (b.mode === 'own') { // do waqt aapas mein charh jayein to pehli namaz agli ke shuru par khatam
    PR.forEach(([p], i) => { const n = PR[i + 1] && b.times[PR[i + 1][0]][0]; if (n && b.times[p][1] > n) b.times[p][1] = n; });
    for (const [p] of PR) { const [x, y] = b.times[p]; if (!x || !y || x >= y || x < LIMIT[p][0] || y > LIMIT[p][1]) return toast(T('Check the time of {p}', { p: pName(p) })); }
  }
  else b.times = null;
  db.setting = b; SMODE = null; putSetting(); toast('Saved'); render();
}
async function hubFn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } throw new Error(m); }
  if (data && data.error) throw new Error(data.error); return data;
}
async function loadStaff() {
  if (DEMO) { const t = Date.now(); STAFF = [['Admin', 'demo', 'owner', 0], ['Qari Abdul Rehman', 'qari.rehman', 'staff', 36e5], ['Hafiz Bilal', 'hafiz.bilal', 'staff', 9e6]].map(([full_name, username, role, a], i) => ({ user_id: 'd' + i, full_name, username, role, is_active: true, last_seen_at: new Date(t - a).toISOString() })); return; }
  STAFF = null; try { STAFF = (await hubFn({ action: 'list_staff' })).members; } catch (e) { STAFF = navigator.onLine ? e.message : 'Internet is needed for this page'; }
  if (PAGE === 'staff' && !document.querySelector('.ovl.show')) render();
}
async function staffDo(body, btn, ok) { if (DEMO) return toast('Logins cannot be changed in the demo'); btn.disabled = true; try { await hubFn(body); closeSheet(); toast(ok || 'Saved'); loadStaff(); } catch (e) { btn.disabled = false; toast(e.message); } }

/* ---------- Print ---------- */
function print(html) { $('printArea').innerHTML = `<div class="pp">${html}</div>`; setTimeout(() => window.print(), 60); }
const printHead = t => `<h2>${esc(S().name || 'Rijal ul Fajr')} · رجال الفجر</h2><p class="sub">${esc(t)} · ${niceDay(dayKey())}${S().phone ? ' · ' + ltr(esc(S().phone)) : ''}</p>`;
function printAll() {
  print(printHead(T('Report')) + `<table><tr><th>${T('Number')}</th><th>${T('Name')}</th><th>${T('Father name')}</th><th>${T('Start date')}</th><th>${T('Running')}</th><th>${T('Prayed')}</th><th>${T('Missed')}</th><th>%</th></tr>${repList().map(([c, s]) => `<tr><td>${esc(c.no)}</td><td>${esc(c.name)}</td><td>${esc(c.father || '')}</td><td>${niceDay(c.start)}</td><td>${esc(stateTxt(c, s))}</td><td class="c">${s.y}</td><td class="c">${s.miss}</td><td class="c">${s.y + s.miss ? Math.round(s.y / (s.y + s.miss) * 100) : 0}</td></tr>`).join('')}</table>`);
}
function printChild(id) {
  const c = db.child[id], s = stat(c), M = { y: '✓', n: '✗', o: '', x: '' };
  print(printHead(T('Attendance')) + `<p><b>${esc(c.no)} · ${esc(c.name)}</b> ${c.father ? '· ' + esc(c.father) : ''}<br>${esc(stateTxt(c, s))} · ${T('Prayed')}: ${s.y} · ${T('Missed')}: ${s.miss}</p><table><tr><th>#</th><th>${T('Date')}</th>${PR.map(([p]) => `<th class="c">${pName(p)}</th>`).join('')}</tr>${Array.from({ length: DAYS() }, (_, i) => { const d = dayAdd(c.start, i); return `<tr><td>${i + 1}</td><td>${niceDay(d)}</td>${PR.map(([p]) => `<td class="c">${M[cell(c, d, p)]}</td>`).join('')}</tr>`; }).join('')}</table>`);
}

/* ---------- Clicks ---------- */
const ACT = {
  go: b => go(b.dataset.v), add: () => childForm(), edit: b => childForm(b.dataset.id), saveChild: b => saveChild(b.dataset.id, b), mark: b => mark(b.dataset.id),
  delChild: b => { const id = b.dataset.id; sure(T('Delete child'), T('Are you sure?'), () => { const c = db.child[id]; if (c.ph) Photos.drop(c.ph); delChild(id); go('children'); }); },
  yes: () => { closeSheet(); const f = yesDo; yesDo = null; f && f(); }, no: closeSheet,
  ctab: b => { CTAB = b.dataset.v; QRY = ''; render(); }, pr: b => { if (!isOwner()) return; if (PAGE === 'days') { DPR = b.dataset.v; render(); } else go('days', { day: b.dataset.day, p: b.dataset.v }); },
  dday: b => { DDAY = b.dataset.v; render(); }, byname: () => { BYNAME = !BYNAME; NUM = QRY = ''; DONE = null; render(); if (BYNAME) $('aQ').focus(); }, pick: b => { PICK = db.child[b.dataset.id]; render(); scrollTo(0, 0); }, unpick: () => { PICK = null; render(); },
  day: b => daySheet(b.dataset.id, b.dataset.v), fix: b => { const { id, day, v } = b.dataset; setAtt(id, day, v, !getAtt(id, day, v), true); render(); daySheet(id, day); },
  again: b => againForm(b.dataset.id), againGo: b => againGo(b.dataset.id), printChild: b => printChild(b.dataset.id), printAll,
  smode: b => { readSet(); SMODE.mode = b.dataset.v; if (b.dataset.v === 'own' && !SMODE.times) SMODE.times = Object.fromEntries(Object.entries(autoTimes(dayKey(), SMODE)).map(([p, x]) => [p, x.map(asHm)])); render(); },
  loc: () => { readSet(); if (!navigator.geolocation) return toast('Location is not available'); navigator.geolocation.getCurrentPosition(g => { Object.assign(SMODE, { city: '', lat: +g.coords.latitude.toFixed(2), lng: +g.coords.longitude.toFixed(2) }); if (PAGE === 'settings') render(); }, () => toast('Location is not available'), { timeout: 15000 }); },
  saveSet,
  addStaff: () => openSheet(T('Add teacher'), `${fld('uN', 'Name')}${fld('uU', 'Username', '', 'text', 'autocapitalize="none" autocomplete="off" spellcheck="false"')}<p class="hint">${T('Small English letters and numbers')}</p>${fld('uP', 'Password', '', 'text', 'autocapitalize="none" autocomplete="off"')}<p class="hint">${T('At least 6 letters or numbers')}</p><div class="btns"><button class="btn full" data-act="addStaffGo">${T('Save')}</button></div>`),
  addStaffGo: b => { if (!gv('uN')) return toast('Write the name'); staffDo({ action: 'create_user', full_name: gv('uN'), username: gv('uU'), password: gv('uP') }, b, 'Login created'); },
  pw: b => openSheet(T('New password'), `${fld('uP', 'New password', '', 'text', 'autocapitalize="none" autocomplete="off"')}<p class="hint">${T('At least 6 letters or numbers')}</p><div class="btns"><button class="btn full" data-act="pwGo" data-id="${esc(b.dataset.id)}">${T('Save')}</button></div>`),
  pwGo: b => staffDo({ action: 'reset_password', user_id: b.dataset.id, password: gv('uP') }, b), onoff: b => staffDo({ action: 'set_active', user_id: b.dataset.id, active: !!b.dataset.v }, b),
};
document.addEventListener('click', e => {
  const k = e.target.closest('[data-key]'); if (k) return key(k.dataset.key);
  const b = e.target.closest('[data-act]'); if (b) return ACT[b.dataset.act](b);
  if (e.target.closest('a')) return;
  const c = e.target.closest('[data-child]'); if (c && isOwner()) go('child', c.dataset.child);
});

/* ---------- Menu / drawer / zaban ---------- */
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { if (PAGE === 'settings') readSet(); LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); const d = document.querySelector('.demoBar'); if (d) d.textContent = T('DEMO: sample data, saved only on this phone'); });
$('topLogout').onclick = hubLogout;
/* Back: pehle popup/menu band, phir peeche, phir Home. App se bahar/logout nahi (Irum 10 Dec). */
const HOME = () => isOwner() ? 'home' : 'attend';
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) $('langPop').classList.remove('show');
  else if ($('sheet').classList.contains('show')) closeSheet();
  else if ($('drawer').classList.contains('show')) menu(false);
  else if (PAGE === 'child') go('children'); else if (PAGE !== HOME() || PICK || BYNAME) go(HOME());
  armBack();
});
/* Namaz ka waqt badle to screen khud badle */
let lastP = '';
setInterval(() => { const n = nowPrayer(), k = n.day + n.p + n.open; if (k !== lastP) { const first = !lastP; lastP = k; if (!first && ['home', 'attend'].includes(PAGE) && !document.querySelector('.ovl.show')) { NUM = ''; PICK = DONE = null; render(); } } }, 15000);

/* ---------- Demo: Madrasa Rijal ul Fajr (farzi data, sirf phone par) ---------- */
function seedDemo() {
  let r = 7; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Madrasa Rijal ul Fajr', phone: '0300-1234567' });
  const N = [['Muhammad Ali', 'Tariq Mehmood'], ['Abdullah', 'Imran Shah'], ['Hamza Raza', 'Raza Hussain'], ['Umar Farooq', 'Khalid Farooq'], ['Hassan Ahmed', 'Nadeem Ahmed'], ['Ibrahim', 'Shahid Iqbal'], ['Bilal Khan', 'Asad Khan'], ['Zain ul Abideen', 'Rashid Ali'], ['Usman Ghani', 'Abdul Ghani'], ['Saad Tariq', 'Tariq Jameel'], ['Ahmed Hassan', 'Waqas Hassan'], ['Huzaifa', 'Kashif Mehmood'], ['Talha Nadeem', 'Nadeem Akhtar'], ['Anas Iqbal', 'Javed Iqbal'], ['Musa', 'Arshad Ali'], ['Yusuf Javed', 'Javed Aslam'], ['Rayyan', 'Faisal Mehmood'], ['Haris Malik', 'Akram Malik'], ['Ayan Saeed', 'Saeed Ahmed'], ['Mustafa', 'Ghulam Mustafa']];
  const Q = ['Qari Abdul Rehman', 'Hafiz Bilal'], today = dayKey(), cur = nowPrayer(), order = PR.map(x => x[0]);
  N.forEach(([name, father], i) => {
    const back = i < 3 ? 40 + i : i > 17 ? -1 : 4 + (i * 7) % 33, id = 'c' + i, good = i % 4 === 0 ? 1000 : 82 + rnd(16);
    db.child[id] = { id, no: 101 + i, name, father, phone: '0300-00000' + pad(i + 1), age: 7 + rnd(8), start: dayAdd(today, -back), note: '' };
    for (let d = 0; d < 40 && d <= back; d++) {
      const day = dayAdd(today, d - back), w = wins(day);
      order.forEach(p => {
        const isNow = day === today && p === cur.p; if (Date.now() < w[p][0] || (isNow ? i % 3 !== 0 : rnd(100) >= (p === 'f' ? good - 5 : good))) return;
        setLocal(id, day, p, [Q[rnd(2)], Math.min(Date.now() - 6e4 * (i + 1), w[p][0] + 6e4 * (20 + rnd(15)))]);
      });
    }
  });
  lsS(KEY, db);
}

/* "Delete all demo data" (../demo-clear.js): namoone ke bache (c0, c1...) aur un ki haazri hate, apne bache rahein */
function demoButton(name) {
  DemoSaaf.mount({ code: CODE, id: KEY, key: KEY, lang: () => LANG, clear: async () => {
    const own = Object.keys(db.child).filter(id => !/^c\d{1,2}$/.test(id)), b = blank(), st = Object.assign({}, db.setting);
    own.forEach(id => { b.child[id] = db.child[id]; if (db.att[id]) b.att[id] = db.att[id]; });
    if (st.name === 'Madrasa Rijal ul Fajr') st.name = name || ''; if (st.phone === '0300-1234567') st.phone = '';
    b.setting = st; db = b; if (!lsS(KEY, db)) throw new Error('storage');
  } });
}

/* ---------- Platform login ---------- */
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
  HUB = { bid: ctx.business.id, uid: uidv, role: ctx.role || 'owner', user: ctx.full_name || ctx.username || '' };
  DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid + '_' + uidv; // har login ka apna: ek phone par do ustad hon to naam na mile
  if (DEMO) { await import('../module-admin.js').then(m => m.demoNewDay(CODE, ctx, [LS + 'data_demo_*'])).catch(() => false); if (DemoSaaf.cleared(CODE, KEY)) loadDb(); else seedDemo(); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  $('dUser').textContent = HUB.user + (ctx.business.name ? ' · ' + ctx.business.name : '');
  go(HOME()); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
if (!window.RF_TEST) hubBoot();
