/* Clinic Management System (Qureshi Software Hub module, hub code cl, table clinic_management_records). 22 Dec 2026.
   Mareez (MR no) + token/line, appointments, vitals, doctor ki parchi (A5/A4, Urdu hidayat), tayyar parchiyan, fees + services bill,
   baqaya, follow-up yaad-dehani (WhatsApp), kharche, reports (doctor ka hissa). Pharmacy module bhi ON ho to parchi wahan ke bill mein jati hai.
   Total kabhi nahi likha jata: visit (fees + services - discount) - payments. Visit mitti nahi, cancel = status 'void'.
   Offline-first: data phone par, internet par sync. Demo (business.demo): namoona data sirf phone par. */
'use strict';
const CODE = 'cl', TBL = 'clinic_management_records', LS = 'qsh_clinic_management_';
const KINDS = ['doctor', 'patient', 'visit', 'rx', 'template', 'service', 'payment', 'expense', 'dispense'];
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const r2 = n => Math.round(num(n) * 100) / 100;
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

/* ---------- Zaban: English default, Roman Urdu ---------- */
const UR = {
  "Dashboard": "Dashboard", "Queue": "Line", "New Visit": "Naya Mareez", "Patients": "Mareez", "Appointments": "Appointments",
  "Today's Queue": "Aaj ki line", "Follow-ups": "Dobara check-up", "Balance Due": "Baqaya", "Expenses": "Kharche", "Doctors": "Doctors",
  "Services & Tests": "Services aur Test", "Prescription Templates": "Tayyar parchiyan", "Reports": "Reports", "Cancelled Visits": "Cancel shuda", "Settings": "Settings",
  "Language": "Zaban", "Logout": "Logout", "Back": "Wapas", "Print": "Print", "Today's Income": "Aaj ki aamdani",
  "Done": "Ho gaya", "Token": "Token", "With doctor": "Doctor ke paas", "Next patient": "Agla mareez", "Open": "Kholein",
  "Call": "Bulayein", "Waiting": "Intezar mein", "Tomorrow": "Kal", "Follow-ups due": "Dobara check-up baqi", "All patients": "Kul mareez",
  "All": "Sab", "No patients waiting": "Koi mareez intezar mein nahi", "Date": "Tareekh", "Doctor": "Doctor", "No patients on this day": "Is din koi mareez nahi",
  "Patient": "Mareez", "Change": "Badlein", "Allergy": "Allergy", "Old balance": "Purana baqaya", "Old patient: phone, name or MR no": "Purana mareez: phone, naam ya MR no",
  "Name": "Naam", "Phone": "Phone", "Age": "Umar", "Age in": "Umar (saal/mahine)", "Years": "Saal",
  "Months": "Mahine", "Days": "Din", "days": "din", "Gender": "Jins", "Male": "Mard",
  "Female": "Aurat", "Allergy (if any)": "Allergy (agar ho)", "Visit": "Visit", "Type": "Qism", "New": "Naya",
  "Follow-up": "Dobara check-up", "Emergency": "Emergency", "Appointment time": "Appointment ka waqt", "Time (optional)": "Waqt (agar ho)", "Complaint (optional)": "Takleef (agar likhni ho)",
  "Complaint": "Takleef", "Fee": "Fees", "Discount": "Discount", "Paid now": "Abhi diye", "Book appointment": "Appointment likhein",
  "Save & give token": "Save karein aur token dein", "Cancelled": "Cancel", "Old illness": "Purani bimari", "Patient arrived": "Mareez aa gaya", "Did not come": "Nahi aaya",
  "Booked": "Book hai", "Back to queue": "Wapas line mein", "History": "Purana record", "Vitals": "BP, bukhar, wazan", "Edit": "Badlein",
  "Add": "Add karein", "Pulse": "Nabz", "Temp": "Bukhar", "Weight": "Wazan", "Sugar": "Sugar",
  "Prescription": "Parchi", "Medicine given": "Dawa de di", "Bill": "Bill", "Service": "Service", "Doctor fee": "Doctor ki fees",
  "Total": "Total", "Received": "Wasool", "Balance": "Baqaya", "To return": "Wapas dene hain", "Receive payment": "Payment lein",
  "Fee / Discount": "Fees / Discount", "Token / Receipt": "Token / Raseed", "Cancel visit": "Visit cancel karein", "Name, phone or MR no": "Naam, phone ya MR no", "No patients yet": "Abhi koi mareez nahi",
  "Blood group": "Blood group", "Write same prescription": "Yehi parchi dobara likhein", "No visits yet": "Abhi koi visit nahi", "Today": "Aaj", "Later": "Baad mein",
  "Remind": "Yaad dilayein", "No appointments": "Koi appointment nahi", "Due now": "Abhi baqi", "Coming": "Aane wale", "Come back on": "Dobara kab aana hai",
  "Month": "Mahina", "Expense": "Kharcha", "Off": "Band", "No doctors yet": "Abhi koi doctor nahi", "Add doctor": "Doctor add karein",
  "First add a doctor (name and fee), then start giving tokens.": "Pehle doctor add karein (naam aur fees), phir token dena shuru karein.", "Add dressing, injection, ECG, tests and their price": "Dressing, injection, ECG, test aur un ki qeemat add karein", "Make a template from any prescription with \"Save as template\".": "Kisi bhi parchi par \"Tayyar parchi banayein\" dabane se yahan aa jayegi.", "From": "Se", "To": "Tak",
  "Income received": "Aamdani (wasool)", "Doctors share": "Doctors ka hissa", "Net": "Bachat", "Visits": "Visits", "New patients": "Naye mareez",
  "By doctor": "Doctor ke hisaab se", "Share": "Hissa", "By payment": "Payment ke hisaab se", "Most common illness": "Sab se aam bimari", "Clinic name": "Clinic ka naam",
  "Address": "Pata", "Clinic timing": "Clinic ka waqt", "Prescription footer": "Parchi ke neeche likhai", "Prescription paper": "Parchi ka kaghaz", "Token printer paper": "Token printer ka kaghaz",
  "How to take medicine, printed in": "Dawa lene ka tareeqa kis zaban mein chhape", "Clinic name on prescription": "Parchi par clinic ka naam", "Leave blank (own letterhead paper)": "Khali chhorein (apna letterhead)", "Save": "Save karein", "Logins": "Logins",
  "Make a staff login from Home > Staff. A staff login is reception. To let a doctor write prescriptions, open Doctors and write that login username there.": "Home > Staff se staff ka login banayein. Staff login reception hota hai. Doctor ko parchi likhne dene ke liye Doctors mein us ke record mein wo username likhein.", "Template": "Tayyar parchi", "Diagnosis": "Bimari (diagnosis)", "Medicines": "Dawaen", "Dose": "Khuraak",
  "Unit": "Qism", "When": "Kab", "Qty": "Tadaad", "After meal": "Khane ke baad", "Before meal": "Khane se pehle",
  "Empty stomach": "Nihaar munh", "At bedtime": "Sote waqt", "With milk": "Doodh ke saath", "Note (optional)": "Note (agar ho)", "Type medicine name to add": "Dawa ka naam likhein",
  "Tests": "Test", "Advice": "Hidayat", "Send medicines to Pharmacy": "Dawaen Pharmacy ko bhejein", "Not saved yet": "Abhi save nahi hua", "Save & Print": "Save aur Print",
  "Save as template": "Tayyar parchi banayein", "Write this name": "Yehi naam likhein", "Pharmacy": "Pharmacy", "Prescription is empty": "Parchi khali hai", "Saved": "Save ho gaya",
  "Are you sure?": "Pakka?", "Fill required fields": "Zaroori khaane bharein", "Appointment is on another day": "Appointment kisi aur din ki hai", "Template name": "Tayyar parchi ka naam", "Give a token for today first": "Pehle aaj ka token dein",
  "Add service": "Service add karein", "Other": "Doosra", "Price": "Qeemat", "Reason for cancel": "Cancel ki wajah", "Amount": "Raqam",
  "Note": "Note", "Amount is more than balance": "Raqam baqaya se zyada hai", "New patient": "Naya mareez", "Father / Husband": "Walid / Shohar", "Old illness (sugar, BP...)": "Purani bimari (sugar, BP...)",
  "Qualification": "Taleem", "Speciality": "Maharat", "PMDC no": "PMDC no", "Timing": "Waqt", "Follow-up fee": "Dobara ki fees",
  "Follow-up days": "Dobara ke din", "Doctor share %": "Doctor ka hissa %", "Login username": "Login username", "Login username: staff login of this doctor, so they can write prescriptions. Leave empty if you are the doctor.": "Login username: is doctor ka staff login, taake wo parchi likh sake. Agar doctor aap khud hain to khali chhorein.", "This doctor no longer sits here": "Ye doctor ab yahan nahi baithta",
  "Medicine & supplies": "Dawa aur saman", "Salary": "Tankhwah", "Rent": "Kiraya", "Electricity": "Bijli", "Tea / Food": "Chai / Khana",
  "Cleaning": "Safai", "Repair": "Marammat", "Only owner": "Sirf malik", "Nothing here": "Yahan kuch nahi", "DEMO: sample data, saved only on this phone": "DEMO: ye sirf namoona hai, data sirf is phone mein",
  "☁️ All entries are safe online": "☁️ Sab entries online mehfooz hain", "☁️ Waiting to send online": "☁️ Online bhejni baqi", "Due": "Baqi", "BP": "BP", "SpO2": "Oxygen",
};
let LANG = lsJ(LS + 'lang', 'en'); if (LANG !== 'ur' && LANG !== 'pk') LANG = 'en'; // 'ur' = Roman Urdu (shuru se yehi likha jata hai), 'pk' = اردو
const LG = () => LANG === 'pk' ? 'ur' : LANG === 'ur' ? 'ro' : 'en', LX = (en, ro) => QshSay(LG(), en, ro); // ../urdu.js
const T = s => LANG !== 'en' && s in UR ? LX(s, UR[s]) : s;
function applyStatic() {
  document.querySelectorAll('[data-t]').forEach(el => { if (el._o === undefined) el._o = el.textContent.trim(); el.textContent = T(el._o); });
  $('langBtn').textContent = '🌐 ' + { en: 'English', ur: 'Roman Urdu', pk: 'اردو' }[LANG];
  QshDir(LG(), ['main', 'drawer', 'sheet', 'langPop', 'billPage', 'printArea', 'pageForm', 'rc', 'toast']);
}

/* ---------- Data ---------- */
let sb = null, DEMO = false, SEEDING = false, HUB = { bid: '', uid: '', role: 'owner', user: '' }, KEY = '', VER = 0;
let db = blank();
function blank() {
  const d = { setting: { name: '', phone: '', address: '', timing: '', footer: 'Get well soon. Thank you!', paper: '80', rxPaper: 'a5', rxLang: 'ur', letterhead: 1 }, sync: { dirty: {}, pullAt: null, first: false } };
  KINDS.forEach(k => d[k] = {}); return d;
}
function loadDb() { const s = lsJ(KEY, null); db = blank(); if (s) { Object.assign(db, s); KINDS.forEach(k => db[k] = db[k] || {}); db.sync = Object.assign({ dirty: {}, pullAt: null, first: false }, db.sync || {}); db.setting = Object.assign(blank().setting, db.setting || {}); } VER++; }
function save() { VER++; if (SEEDING) return; if (!lsS(KEY, db)) toast('Phone memory full! Data not saved'); Cloud.later(); }
function list(kind) { return Object.values(db[kind]); }
function put(kind, o) { if (!o.id) o.id = uid(); o.at = Date.now(); if (!o.by) o.by = HUB.user; db[kind][o.id] = o; db.sync.dirty[kind + '|' + o.id] = Date.now(); save(); return o; }
function del(kind, id) { const o = db[kind][id]; if (!o) return; delete db[kind][id]; db.sync.dirty[kind + '|' + id] = -Date.now(); (db.sync.gone = db.sync.gone || {})[kind + '|' + id] = o; save(); }
function putSetting() { db.sync.dirty['setting|main'] = Date.now(); save(); }
const isOwner = () => HUB.role === 'owner';
const S = () => db.setting;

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
        if (error) { let bad = 0; for (const r of part) { const { error: e2 } = await sb.from(TBL).upsert([r], { onConflict: 'business_id,kind,id' }); if (e2) { console.log('push', r.kind, e2.message); if (e2.code !== '42501') bad++; } } if (bad) throw error; }
      }
      Object.keys(snap).forEach(k => { if (S.dirty[k] === snap[k]) { delete S.dirty[k]; if (S.gone) delete S.gone[k]; } });
      const ch = await pull(); S.first = true; lsS(KEY, db); if (ch && !busyUi()) render();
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

/* ---------- Mareez, visit, hisaab ---------- */
const normPh = p => String(p || '').replace(/\D/g, '').replace(/^92/, '0');
const waNum = p => { let n = String(p || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '92' + n.slice(1); return n; };
let PHARM = false, PMEDS = [];
const busyUi = () => !!document.querySelector('.ovl.show,.billWrap.show') || ['newVisit', 'settings'].includes(PAGE) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
const dayAdd = (d, n) => { const [y, m, x] = d.split('-').map(Number); return dayKey(new Date(y, m - 1, x + n)); };
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const niceClock = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + ':' + pad(m) + (h >= 12 ? ' pm' : ' am'); };
/* Umar: record mein andazan paidaish (dob), taake saal guzarne par umar khud barhe */
function dobFrom(n, unit) { const d = new Date(); n = num(n); if (unit === 'm') d.setMonth(d.getMonth() - n); else if (unit === 'd') d.setDate(d.getDate() - n); else d.setFullYear(d.getFullYear() - n); return dayKey(d); }
function ageOf(p, on) {
  if (!p || !p.dob) return ['', 'y']; const [y, m, d] = p.dob.split('-').map(Number), n = on ? new Date(on + 'T00:00') : new Date();
  let mo = (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m; if (n.getDate() < d) mo--; mo = Math.max(0, mo);
  if (mo < 1) return [Math.max(0, dayDiff(p.dob, dayKey(n))), 'd']; return mo < 24 ? [mo, 'm'] : [Math.floor(mo / 12), 'y'];
}
const ageTxt = (p, on) => { const [n, u] = ageOf(p, on); return n === '' ? '' : n + ' ' + ({ y: 'yrs', m: 'months', d: 'days' })[u]; };
const sexTxt = p => ({ M: 'Male', F: 'Female' })[p && p.sex] || '';
const patSub = p => [ageTxt(p), T(sexTxt(p)), p.phone].filter(Boolean).join(' · ');
const patIcon = p => { const [n, u] = ageOf(p); if (n !== '' && (u !== 'y' || n < 13)) return p.sex === 'F' ? '👧' : '👦'; return p.sex === 'F' ? '👩' : '👨'; };
const live = v => v.status !== 'void';
const docs = () => list('doctor').sort((a, b) => String(a.name).localeCompare(b.name));
const actDocs = () => docs().filter(d => !d.off);
const drName = d => { const n = String(typeof d === 'string' ? d : (d && d.name) || '').trim(); return !n ? '' : /^(dr|prof|hakeem)\b/i.test(n) ? n : 'Dr. ' + n; };
const myDoc = () => docs().find(d => d.login && String(d.login).toLowerCase() === String(HUB.user).toLowerCase()) || null;
const canRx = () => isOwner() || !!myDoc();
let MEMO = null;
function idx() {
  if (MEMO && MEMO.v === VER) return MEMO;
  const paid = {}, byPat = {};
  list('payment').forEach(p => paid[p.visitId] = (paid[p.visitId] || 0) + num(p.amount));
  list('visit').forEach(v => (byPat[v.patId] = byPat[v.patId] || []).push(v));
  Object.values(byPat).forEach(a => a.sort((x, y) => (y.date + (y.time || '')).localeCompare(x.date + (x.time || '')) || num(y.created) - num(x.created)));
  return MEMO = { v: VER, paid, byPat };
}
const patVisits = id => (idx().byPat[id] || []).filter(live);
const visTotal = v => Math.max(0, num(v.fee) + (v.services || []).reduce((a, s) => a + num(s.price) * num(s.qty || 1), 0) - num(v.disc));
const visPaid = v => idx().paid[v.id] || 0;
const visBal = v => visTotal(v) - visPaid(v);
/* Kal ya baad ki appointment abhi baqaya nahi */
const isDue = v => live(v) && v.date <= dayKey() && visBal(v) > 0;
const patBal = id => patVisits(id).filter(isDue).reduce((a, v) => a + visBal(v), 0);
function nextTok(docId, date) { let m = 0; list('visit').forEach(v => { if (v.docId === docId && v.date === date && num(v.token) > m) m = num(v.token); }); return m + 1; }
function nextMr() { let m = 1000; list('patient').forEach(p => { if (num(p.mr) > m) m = num(p.mr); }); return m + 1; }
const visitsOn = d => list('visit').filter(v => live(v) && v.date === d).sort((a, b) => String((db.doctor[a.docId] || {}).name).localeCompare((db.doctor[b.docId] || {}).name) || num(a.token) - num(b.token));
const hasRx = r => !!r && ((r.meds || []).length || r.dx || r.advice || r.tests || r.cc);
function findPats(q) {
  q = String(q || '').trim().toLowerCase(); if (!q) return []; const dg = q.replace(/\D/g, '');
  return list('patient').filter(p => String(p.name).toLowerCase().includes(q) || String(p.mr) === q || (dg.length >= 3 && normPh(p.phone).includes(normPh(dg)))).sort((a, b) => String(a.name).localeCompare(b.name));
}
/* Follow-up: isi doctor ko itne din ke andar dobara */
function feeFor(docId, patId, date) {
  const d = db.doctor[docId]; if (!d) return { type: 'New', fee: 0 };
  const last = patId ? patVisits(patId).find(v => v.docId === docId && v.date < date && (v.status === 'done' || hasRx(db.rx[v.id]))) : null;
  if (last && num(d.fuDays) > 0 && dayDiff(last.date, date) <= num(d.fuDays)) return { type: 'Follow-up', fee: num(d.fuFee) };
  return { type: 'New', fee: num(d.fee) };
}
function followups() {
  const out = []; list('rx').forEach(r => { if (!r.fu) return; const v = db.visit[r.id]; if (!v || !live(v)) return; if (patVisits(v.patId).some(x => x.id !== v.id && x.date > v.date)) return; out.push({ r, v, p: db.patient[v.patId] }); });
  return out.filter(x => x.p).sort((a, b) => a.r.fu.localeCompare(b.r.fu));
}

/* ---------- Parchi ki dawa ---------- */
const DOSES = ['1+0+1', '1+1+1', '1+0+0', '0+0+1', '1+1+1+1', '½+0+½', 'SOS', 'Stat'];
const WHENS = ['After meal', 'Before meal', 'Empty stomach', 'At bedtime', 'With milk', ''];
const WHEN_UR = { 'After meal': 'کھانے کے بعد', 'Before meal': 'کھانے سے پہلے', 'Empty stomach': 'نہار منہ', 'At bedtime': 'سوتے وقت', 'With milk': 'دودھ کے ساتھ' };
const UNITS = ['Tablet', 'Capsule', 'Spoon', '5 ml', 'Drop', 'Injection', 'Sachet', 'Puff', 'Apply'];
const UNIT_UR = { Tablet: 'گولی', Capsule: 'کیپسول', Spoon: 'چمچ', '5 ml': 'چمچ (5 ml)', Drop: 'قطرہ', Injection: 'انجکشن', Sachet: 'ساشے', Puff: 'پف', Apply: 'لگائیں' };
const COMMON = ['Panadol 500mg|Tablet', 'Panadol Extra|Tablet', 'Calpol Syrup 120ml|Syrup', 'Brufen 400mg|Tablet', 'Brufen Syrup|Syrup', 'Ponstan 250mg|Capsule', 'Augmentin 625mg|Tablet', 'Amoxil 500mg|Capsule', 'Velosef 500mg|Capsule', 'Flagyl 400mg|Tablet', 'Ciproxin 500mg|Tablet', 'Azomax 500mg|Tablet', 'Risek 20mg|Capsule', 'Nexum 40mg|Tablet', 'Motilium 10mg|Tablet', 'Gravinate|Tablet', 'Imodium|Capsule', 'ORS Sachet|Sachet', 'Softin 10mg|Tablet', 'Rigix 10mg|Tablet', 'Arinac|Tablet', 'Hydryllin Syrup|Syrup', 'Ventolin Inhaler|Inhaler', 'Montiget 10mg|Tablet', 'Glucophage 500mg|Tablet', 'Getryl 2mg|Tablet', 'Concor 5mg|Tablet', 'Norvasc 5mg|Tablet', 'Lipiget 10mg|Tablet', 'Loprin 75mg|Tablet', 'Surbex Z|Tablet', 'CaC 1000 Plus|Tablet', 'Neurobion|Tablet', 'Fefol|Capsule', 'Polyfax Ointment|Cream', 'Betnovate-N Cream|Cream', 'Otrivin Nasal Drops|Drops', 'Tobradex Eye Drops|Drops', 'Dexa Injection|Injection', 'Ceftriaxone 1g Inj|Injection'];
const FORM_UNIT = { Tablet: 'Tablet', Capsule: 'Capsule', Syrup: 'Spoon', Injection: 'Injection', Drops: 'Drop', Cream: 'Apply', Inhaler: 'Puff', Sachet: 'Sachet' };
const guessForm = n => /syp|syrup|susp/i.test(n) ? 'Syrup' : /drop/i.test(n) ? 'Drops' : /cream|oint|gel|lotion/i.test(n) ? 'Cream' : /inhal/i.test(n) ? 'Inhaler' : /inj/i.test(n) ? 'Injection' : /cap/i.test(n) ? 'Capsule' : /sachet/i.test(n) ? 'Sachet' : 'Tablet';
const doseNums = d => /^[\d½¼.]+(\+[\d½¼.]+)+$/.test(d || '') ? d.split('+').map(x => x === '½' ? .5 : x === '¼' ? .25 : num(x)) : null;
function qtyFor(l) {
  if (['Spoon', '5 ml', 'Drop', 'Puff', 'Apply'].includes(l.unit)) return 1; // botal / tube
  const n = doseNums(l.dose); if (!n) return l.dose === 'Stat' ? 1 : 0; return Math.ceil(n.reduce((a, x) => a + x, 0) * Math.max(1, num(l.days)));
}
const lineEn = l => [l.dose === 'SOS' ? 'When needed (SOS)' : l.dose === 'Stat' ? 'One dose now' : l.dose, l.unit === 'Tablet' ? '' : l.unit, l.when, num(l.days) ? l.days + (num(l.days) === 1 ? ' day' : ' days') : '', l.note].filter(Boolean).join(' · ');
function lineUr(l) {
  const n = doseNums(l.dose), u = UNIT_UR[l.unit] || '', out = [];
  if (l.dose === 'SOS') out.push('ضرورت کے وقت'); else if (l.dose === 'Stat') out.push('ابھی ایک خوراک');
  else if (n) { const lab = n.length === 4 ? ['صبح', 'دوپہر', 'شام', 'رات'] : n.length === 3 ? ['صبح', 'دوپہر', 'رات'] : ['صبح', 'رات']; const f = x => x === .5 ? 'آدھی' : x === .25 ? 'چوتھائی' : x; out.push(n.map((x, i) => x ? lab[i] + (l.unit === 'Apply' ? '' : ' ' + f(x)) : '').filter(Boolean).join('، ') + (u ? ' ' + u : '')); }
  else if (l.dose) out.push(esc(l.dose));
  if (WHEN_UR[l.when]) out.push(WHEN_UR[l.when]); if (num(l.days)) out.push(num(l.days) + ' دن'); return out.join(' ۔ ');
}
/* Dawa ke naam: Pharmacy (agar ON) + pehle likhi hui + aam dawaen */
async function loadPharm() {
  if (!PHARM) return;
  if (DEMO) { const d = lsJ('qsh_pharmacy_medical_store_data_demo_' + HUB.bid, null); PMEDS = d && d.medicine ? Object.values(d.medicine).map(m => ({ id: m.id, name: m.name, generic: m.generic, form: m.form })) : []; return; }
  PMEDS = lsJ(LS + 'pharm_' + HUB.bid, []) || [];
  if (navigator.onLine) try { const { data, error } = await sb.rpc('clinic_management_pharmacy_medicines'); if (!error && Array.isArray(data)) { PMEDS = data; lsS(LS + 'pharm_' + HUB.bid, data); } } catch (e) { }
}
function allMeds() {
  const seen = {}, out = [], add = m => { const k = String(m.name || '').trim().toLowerCase(); if (k && !seen[k]) { seen[k] = 1; out.push(m); } };
  PMEDS.forEach(m => add({ ...m, ph: 1 })); list('rx').forEach(r => (r.meds || []).forEach(m => add({ name: m.name, form: m.form }))); COMMON.forEach(s => { const [name, form] = s.split('|'); add({ name, form }); });
  return out;
}

/* ---------- UI helpers ---------- */
function toast(t) { const el = $('toast'); el.textContent = T(t); el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 2600); }
function opts(arr, sel, blankLbl) { return (blankLbl !== undefined ? `<option value="">${esc(blankLbl)}</option>` : '') + arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join(''); }
function openSheet(title, html) { $('shTitle').textContent = T(title); $('shBody').innerHTML = html; $('sheet').classList.add('show'); $('sheet').querySelector('.sheetBox').scrollTop = 0; }
function closeSheet() { $('sheet').classList.remove('show'); }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ovl').classList.remove('show'));
document.querySelectorAll('.ovl').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('show'); }));
const fld = (id, label, val, type = 'text', ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><input id="${id}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} value="${esc(val ?? '')}" placeholder="${esc(ph)}"></div>`;
const sel = (id, label, arr, val) => `<div class="fld"><label for="${id}">${esc(T(label))}</label><select id="${id}">${opts(arr, val)}</select></div>`;
const gv = id => { const e = $(id); return e ? e.value.trim() : ''; };
const seg = (name, arr, cur) => `<div class="seg" data-seg="${name}">${arr.map(([v, l]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${esc(T(l))}</button>`).join('')}</div>`;
function segVal(name) { const b = document.querySelector(`[data-seg="${name}"] .on`); return b ? b.dataset.v : ''; }
function wireSeg(root, cb) { root.querySelectorAll('[data-seg] button').forEach(b => b.onclick = () => { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb && cb(); }); }
const area = (id, label, val, ph = '') => `<div class="fld"><label for="${id}">${esc(T(label))}</label><textarea id="${id}" rows="2" placeholder="${esc(ph)}">${esc(val ?? '')}</textarea></div>`;
const none = (t = 'Nothing here') => `<div class="empty">${T(t)}</div>`;
const STAT = { booked: ['Booked', 'or'], waiting: ['Waiting', 'or'], in: ['With doctor', 'blu'], done: ['Done', 'grn'], noshow: ['Did not come', 'red'], void: ['Cancelled', 'red'] };
const statTag = v => { const s = STAT[v.status] || STAT.waiting; return `<span class="tag ${s[1]}">${T(s[0])}</span>`; };
const PAYS = ['Cash', 'JazzCash', 'EasyPaisa', 'Bank', 'Card'];
function visRow(v, showDate) {
  const p = db.patient[v.patId] || { name: '?' }, r = db.rx[v.id], b = isDue(v) ? visBal(v) : 0;
  return `<div class="q" data-visit="${v.id}"><div class="tok ${v.status === 'void' ? 'cancelled' : v.status}"><small>${T('Token')}</small>${esc(v.token)}</div><div class="l"><b>${esc(p.name)}</b><small>${esc([ageTxt(p), T(sexTxt(p)), v.type === 'New' ? '' : T(v.type)].filter(Boolean).join(' · '))}</small><small>${showDate ? niceDay(v.date) + ' · ' : ''}${v.time ? niceClock(v.time) + ' · ' : ''}${esc(drName(db.doctor[v.docId]))}${r && r.dx ? ' · ' + esc(r.dx) : ''}</small></div><div class="r">${statTag(v)}${b > 0 ? `<small class="rd">${T('Due')} ${money(b)}</small>` : ''}</div></div>`;
}
const patRow = p => { const b = patBal(p.id), l = patVisits(p.id).find(v => v.date <= dayKey()); return `<div class="q" data-pat="${p.id}"><div class="tok">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>MR ${esc(p.mr)} · ${esc(patSub(p))}</small></div><div class="r">${b > 0 ? `<b class="rd">${money(b)}</b>` : ''}<small>${l ? niceDay(l.date) : ''}</small></div></div>`; };
const waLink = (ph, txt) => 'https://wa.me/' + waNum(ph) + '?text=' + encodeURIComponent(txt);
function keepQ(id, set) { const q = $(id); if (!q) return; q.oninput = () => { set(q.value); const c = q.selectionStart; render(); const n = $(id); n.focus(); try { n.setSelectionRange(c, c); } catch (e) { } }; }

/* ---------- Pages ---------- */
let PAGE = 'home', ARG = null, QRY = '', QDAY = dayKey(), QDOC = '', QST = 'all', ATAB = 'today', FTAB = 'due', RFROM = monKey() + '-01', RTO = dayKey(), EMON = monKey(), NV = null, RX = null;
const TITLES = { home: 'Dashboard', queue: 'Queue', newVisit: 'New Visit', visit: 'Visit', patients: 'Patients', patient: 'Patient', appts: 'Appointments', followups: 'Follow-ups', dues: 'Balance Due', expenses: 'Expenses', doctors: 'Doctors', services: 'Services & Tests', templates: 'Prescription Templates', reports: 'Reports', deleted: 'Cancelled Visits', settings: 'Settings' };
const OWN_PAGES = ['doctors', 'services', 'reports', 'deleted', 'settings'];
function go(p, arg) {
  if (OWN_PAGES.includes(p) && !isOwner()) { toast('Only owner'); return; }
  if (p === 'newVisit') NV = Object.assign({ patId: '', docId: QDOC || (myDoc() || {}).id || (actDocs()[0] || {}).id || '', date: dayKey(), time: '', cc: '', auto: true }, arg || {});
  if (p === 'visit') openRx(arg);
  PAGE = p; ARG = p === 'newVisit' ? null : arg ?? null; QRY = ''; render(); scrollTo(0, 0);
}
function render() {
  if (!KEY) return;
  const nb = { visit: 'queue', patient: 'patients' }[PAGE] || PAGE;
  document.querySelectorAll('.bnav button').forEach(b => b.classList.toggle('act', b.dataset.p === nb));
  document.querySelectorAll('.drawer .own').forEach(b => b.style.display = isOwner() ? '' : 'none');
  document.querySelectorAll('.drawer .rx').forEach(b => b.style.display = canRx() ? '' : 'none');
  $('pgTitle').textContent = T(TITLES[PAGE] || 'Dashboard'); $('bizName').textContent = $('dName').textContent = S().name || 'Clinic';
  $('main').innerHTML = (PAGES[PAGE] || PAGES.home)(ARG); applyStatic(); Cloud.note();
  if (WIRE[PAGE]) WIRE[PAGE](ARG);
}
const payRows = (f, t) => list('payment').filter(p => p.date >= f && p.date <= t);
const expRows = (f, t) => list('expense').filter(p => p.date >= f && p.date <= t);
const sum = (a, k) => a.reduce((x, r) => x + num(r[k]), 0);
const PAGES = {
  home() {
    const d = dayKey(), me = myDoc(), all = visitsOn(d), vs = me ? all.filter(v => v.docId === me.id) : all, n = s => vs.filter(v => v.status === s).length;
    if (!docs().length) return `<div id="syncNote" class="sync" style="display:none"></div><div class="card empty"><div style="font-size:44px">👨‍⚕️</div><p>${T('First add a doctor (name and fee), then start giving tokens.')}</p>${isOwner() ? `<button class="btn" data-act="newDoc">＋ ${T('Add doctor')}</button>` : ''}</div>`;
    const inc = sum(payRows(d, d), 'amount'), ex = sum(expRows(d, d), 'amount'), due = list('visit').filter(isDue).reduce((a, v) => a + visBal(v), 0);
    const nxt = vs.filter(v => v.status === 'waiting').sort((a, b) => num(a.token) - num(b.token))[0], cur = vs.find(v => v.status === 'in');
    const tm = visitsOn(dayAdd(d, 1)).length, fu = followups().filter(x => x.r.fu <= d).length;
    const card = (v, lbl, btn) => { const p = db.patient[v.patId] || {}; return `<div class="nextp" data-visit="${v.id}"><div class="tok ${v.status}"><small>${T('Token')}</small>${esc(v.token)}</div><div class="l"><small>${T(lbl)}</small><b>${esc(p.name)}</b><small>${esc([ageTxt(p), drName(db.doctor[v.docId])].filter(Boolean).join(' · '))}</small></div>${btn}</div>`; };
    return `<div id="syncNote" class="sync" style="display:none"></div>
    ${me && !isOwner() ? `<div class="hcard"><span>${esc(drName(me))}</span><b>${vs.length} ${T('Patients')}</b><small>${niceDay(d)} · ${n('done')} ${T('Done')}</small></div>`
        : `<div class="hcard"><span>${T("Today's Income")}</span><b>${money(inc)}</b>${isOwner() && ex ? `<span class="pr">${T('Expenses')}: ${money(ex)}</span>` : ''}<small>${niceDay(d)} · ${vs.length} ${T('Patients')}</small></div>`}
    <div class="btns" style="margin:0 0 12px"><button class="btn full" data-go="newVisit">＋ ${T('New Visit')} / ${T('Token')}</button></div>
    ${cur ? card(cur, 'With doctor', `<button class="btn sm">${T('Open')}</button>`) : ''}
    ${nxt ? card(nxt, 'Next patient', canRx() ? `<button class="btn sm" data-act="callNext" data-id="${nxt.id}">▶ ${T('Call')}</button>` : '') : ''}
    <div class="tiles">
      <div class="tile warn click" data-qst="waiting"><span>${T('Waiting')}</span><b>${n('waiting') + n('booked')}</b></div>
      <div class="tile click" data-qst="done"><span>${T('Done')}</span><b class="g">${n('done')}</b></div>
      <div class="tile click" data-ap="tomorrow"><span>${T('Tomorrow')}</span><b>${tm}</b></div>
      <div class="tile warn click" data-go="followups"><span>${T('Follow-ups due')}</span><b>${fu}</b></div>
      <div class="tile bad click" data-go="dues"><span>${T('Balance Due')}</span><b>${money(due)}</b></div>
      <div class="tile click" data-go="patients"><span>${T('All patients')}</span><b>${list('patient').length}</b></div>
    </div>
    <div class="h2">${T("Today's Queue")} <button class="btn sm ghost" data-go="queue">${T('All')} ›</button></div>
    <div class="card">${vs.filter(v => ['waiting', 'in', 'booked'].includes(v.status)).slice(0, 8).map(v => visRow(v)).join('') || none('No patients waiting')}</div>`;
  },
  queue() {
    let vs = visitsOn(QDAY); if (QDOC) vs = vs.filter(v => v.docId === QDOC);
    const f = { all: () => true, waiting: v => ['waiting', 'booked', 'in'].includes(v.status), done: v => v.status === 'done' };
    const ds = docs().filter(d => !d.off || vs.some(v => v.docId === d.id));
    return `<div class="card"><div class="two"><div class="fld"><label for="qDay">${T('Date')}</label><input id="qDay" type="date" value="${QDAY}"></div>${`<div class="fld"><label for="qDoc">${T('Doctor')}</label><select id="qDoc">${opts(ds.map(d => [d.id, drName(d)]), QDOC, T('All'))}</select></div>`}</div></div>
    <div class="tabs" data-tab="qst">${[['all', 'All'], ['waiting', 'Waiting'], ['done', 'Done']].map(([k, l]) => `<button data-v="${k}" class="${QST === k ? 'on' : ''}">${T(l)}<i>${vs.filter(f[k]).length}</i></button>`).join('')}</div>
    <div class="card">${vs.filter(f[QST]).map(v => visRow(v)).join('') || none('No patients on this day')}</div>`;
  },
  newVisit() {
    if (!docs().length) return PAGES.home();
    const n = NV, p = n.patId && db.patient[n.patId], ds = actDocs(); if (!ds.some(d => d.id === n.docId)) n.docId = (ds[0] || {}).id || '';
    if (n.auto) { const f = feeFor(n.docId, n.patId, n.date); n.type = f.type; n.fee = f.fee; }
    const future = n.date > dayKey();
    return `<div class="card"><h2>${T('Patient')}</h2>${p ? `<div class="pbox"><div class="av">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>MR ${esc(p.mr)} · ${esc(patSub(p))}</small></div><button class="btn sm ghost" data-act="nvClear">${T('Change')}</button></div>${p.allergy ? `<div class="alg">⚠️ ${T('Allergy')}: ${esc(p.allergy)}</div>` : ''}${patBal(p.id) > 0 ? `<div class="chron">💰 ${T('Old balance')}: ${money(patBal(p.id))}</div>` : ''}`
      : `<input class="search" id="nQ" placeholder="🔍 ${esc(T('Old patient: phone, name or MR no'))}" autocomplete="off"><div id="nRes"></div>
      <div class="two">${fld('nName', 'Name', n.name)}${fld('nPhone', 'Phone', n.phone, 'tel')}</div>
      <div class="three">${fld('nAge', 'Age', n.age, 'number')}${sel('nAgeU', 'Age in', [['y', T('Years')], ['m', T('Months')], ['d', T('Days')]], n.ageU || 'y')}${sel('nSex', 'Gender', [['M', T('Male')], ['F', T('Female')]], n.sex || 'M')}</div>${fld('nAllergy', 'Allergy (if any)', n.allergy)}`}</div>
    <div class="card"><h2>${T('Visit')}</h2>
      <div class="two">${sel('nDoc', 'Doctor', ds.map(d => [d.id, drName(d)]), n.docId)}${sel('nType', 'Type', [['New', T('New')], ['Follow-up', T('Follow-up')], ['Emergency', T('Emergency')]], n.type)}</div>
      <div class="two">${fld('nDate', 'Date', n.date, 'date')}${fld('nTime', future ? 'Appointment time' : 'Time (optional)', n.time, 'time')}</div>
      ${fld('nCc', 'Complaint (optional)', n.cc, 'text', 'Fever, cough')}
      <div class="three">${fld('nFee', 'Fee', n.fee, 'number')}${fld('nDisc', 'Discount', n.disc, 'number')}${fld('nPaid', 'Paid now', n.paid ?? (future ? 0 : Math.max(0, num(n.fee) - num(n.disc))), 'number')}</div>
      ${seg('nM', PAYS.map(x => [x, x]), n.method || 'Cash')}
      <div class="btns"><button class="btn full" data-act="nvSave">✅ ${T(future ? 'Book appointment' : 'Save & give token')}</button></div></div>`;
  },
  visit(id) {
    const v = db.visit[id]; if (!v) return none(); if (!dirtyRx(id)) openRx(id); const p = db.patient[v.patId] || {}, r = db.rx[id], g = given(id), x = v.vit || {}, dead = !live(v);
    const vt = [['bp', 'BP', ''], ['pulse', 'Pulse', ''], ['temp', 'Temp', '°F'], ['wt', 'Weight', 'kg'], ['sugar', 'Sugar', ''], ['spo2', 'SpO2', '%']].filter(a => x[a[0]]).map(a => `<span>${T(a[1])}: ${esc(x[a[0]])}${a[2]}</span>`).join('');
    const pays = list('payment').filter(q => q.visitId === id), bal = visBal(v), old = patVisits(v.patId).filter(o => o.id !== id && o.date <= v.date).length;
    return `<div class="card"><div class="pbox"><div class="tok ${dead ? 'cancelled' : v.status}"><small>${T('Token')}</small>${esc(v.token)}</div><div class="l"><b>${esc(p.name)}</b><small>MR ${esc(p.mr)} · ${esc(patSub(p))}</small><small>${esc(drName(db.doctor[v.docId]))} · ${niceDay(v.date)}${v.time ? ' ' + niceClock(v.time) : ''} · ${T(v.type)}</small></div>${statTag(v)}</div>
      ${p.allergy ? `<div class="alg">⚠️ ${T('Allergy')}: ${esc(p.allergy)}</div>` : ''}${p.chronic ? `<div class="chron">${T('Old illness')}: ${esc(p.chronic)}</div>` : ''}
      ${dead ? `<div class="alg">${T('Cancelled')}: ${esc(v.voidReason)} · ${esc(v.voidBy)}</div>` : `<div class="btns">${v.status === 'booked' ? `<button class="btn" data-act="stat" data-id="${id}" data-v="waiting">${T('Patient arrived')}</button>${v.date <= dayKey() ? `<button class="btn ghost" data-act="stat" data-id="${id}" data-v="noshow">${T('Did not come')}</button>` : ''}` : ''}${v.status === 'waiting' && canRx() ? `<button class="btn" data-act="stat" data-id="${id}" data-v="in">▶ ${T('Call')}</button>` : ''}${['waiting', 'in'].includes(v.status) ? `<button class="btn ghost" data-act="stat" data-id="${id}" data-v="done">✓ ${T('Done')}</button>` : ''}${['done', 'noshow'].includes(v.status) ? `<button class="btn ghost" data-act="stat" data-id="${id}" data-v="waiting">↩ ${T('Back to queue')}</button>` : ''}<button class="btn ghost" data-pat="${v.patId}">📁 ${T('History')} (${old})</button></div>`}</div>
    <div class="card"><h2>${T('Vitals')} ${dead ? '' : `<button class="btn sm ghost" data-act="vitals" data-id="${id}">✏️ ${T(vt ? 'Edit' : 'Add')}</button>`}</h2>${vt ? `<div class="vit">${vt}</div>` : `<small class="mu">BP, ${T('Temp')}, ${T('Weight')}, ${T('Sugar')}</small>`}${v.cc ? `<p style="margin:10px 0 0">🗣️ ${esc(v.cc)}</p>` : ''}</div>
    ${dead ? '' : canRx() ? rxForm(v, g) : hasRx(r) ? `<div class="card"><h2>${T('Prescription')}</h2>${r.meds.map(m => `<div class="rxr"><b>${esc(m.name)}</b><small>${esc(lineEn(m))}</small></div>`).join('')}${g ? `<p><span class="tag grn">💊 ${T('Medicine given')} · ${T('Bill')} #${esc(g)}</span></p>` : ''}<div class="btns"><button class="btn full" data-act="rxShow" data-id="${id}">🖨️ ${T('Print')} / WhatsApp</button></div></div>` : ''}
    <div class="card"><h2>${T('Bill')} ${dead ? '' : `<button class="btn sm ghost" data-act="addSvc" data-id="${id}">＋ ${T('Service')}</button>`}</h2>
      <div class="tot" style="margin:0"><div><span>${T('Doctor fee')} (${T(v.type)})</span><span>${money(v.fee)}</span></div>
      ${(v.services || []).map((s, i) => `<div><span>${dead ? '' : `<a data-act="delSvc" data-id="${id}" data-i="${i}" class="rd" style="cursor:pointer">✕</a> `}${esc(s.name)}${num(s.qty) > 1 ? ' × ' + s.qty : ''}</span><span>${money(num(s.price) * num(s.qty || 1))}</span></div>`).join('')}
      ${num(v.disc) ? `<div><span>${T('Discount')}</span><span>-${money(v.disc)}</span></div>` : ''}<div class="gt"><span>${T('Total')}</span><span>${money(visTotal(v))}</span></div>
      ${pays.map(q => `<div class="g"><span>${T('Received')} · ${esc(q.method)} · ${niceDay(q.date)}</span><span>${money(q.amount)}</span></div>`).join('')}${bal ? `<div class="${bal > 0 ? 'rd' : 'g'}"><b>${T(bal > 0 ? 'Balance' : 'To return')}</b><b>${money(Math.abs(bal))}</b></div>` : ''}</div>
      <div class="btns">${!dead && bal > 0 ? `<button class="btn" data-act="pay" data-id="${id}">💵 ${T('Receive payment')}</button>` : ''}${dead ? '' : `<button class="btn ghost" data-act="editBill" data-id="${id}">✏️ ${T('Fee / Discount')}</button>`}<button class="btn ghost" data-act="slip" data-id="${id}">🧾 ${T('Token / Receipt')}</button></div></div>
    ${!dead && isOwner() ? `<button class="btn red sm" data-act="voidVisit" data-id="${id}">🗑️ ${T('Cancel visit')}</button>` : ''}`;
  },
  patients() {
    const all = list('patient'); let ps = QRY.trim() ? findPats(QRY) : all.sort((a, b) => num(b.mr) - num(a.mr));
    return `<input class="search" id="pq" placeholder="🔍 ${esc(T('Name, phone or MR no'))}" value="${esc(QRY)}" autocomplete="off"><div class="card">${ps.slice(0, 200).map(patRow).join('') || none(all.length ? 'Nothing here' : 'No patients yet')}</div><button class="fab" data-act="newPat">＋ ${T('Patient')}</button>`;
  },
  patient(id) {
    const p = db.patient[id]; if (!p) return none(); const vs = patVisits(id), b = patBal(id);
    return `<div class="card"><div class="pbox"><div class="av">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>MR ${esc(p.mr)} · ${esc(patSub(p))}</small><small>${esc([p.guardian, p.blood && T('Blood group') + ' ' + p.blood, p.address].filter(Boolean).join(' · '))}</small></div></div>
      ${p.allergy ? `<div class="alg">⚠️ ${T('Allergy')}: ${esc(p.allergy)}</div>` : ''}${p.chronic ? `<div class="chron">${T('Old illness')}: ${esc(p.chronic)}</div>` : ''}${b > 0 ? `<div class="lrow" style="margin:10px 0 0"><span>${T('Balance Due')}</span><b class="rd">${money(b)}</b></div>` : ''}
      <div class="btns"><button class="btn" data-act="visitFor" data-id="${id}">＋ ${T('New Visit')}</button><button class="btn ghost" data-act="editPat" data-id="${id}">✏️ ${T('Edit')}</button>${p.phone ? `<a class="btn wa" href="${waLink(p.phone, '')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>
    <div class="h2">${T('History')} (${vs.length})</div>${vs.map(v => { const r = db.rx[v.id]; return `<div class="card">${visRow(v, true)}${r && (r.meds || []).length ? r.meds.map(m => `<div class="rxr"><b>💊 ${esc(m.name)}</b><small>${esc(lineEn(m))}</small></div>`).join('') + (canRx() ? `<button class="btn sm ghost" data-act="repeatRx" data-id="${v.id}">🔁 ${T('Write same prescription')}</button>` : '') : ''}</div>`; }).join('') || `<div class="card">${none('No visits yet')}</div>`}`;
  },
  appts() {
    const d = dayKey(), up = list('visit').filter(v => live(v) && (v.date > d || (v.date === d && (v.status === 'booked' || v.time)))).sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')));
    const f = { today: v => v.date === d, tomorrow: v => v.date === dayAdd(d, 1), later: v => v.date > dayAdd(d, 1) }, vs = up.filter(f[ATAB]);
    return `<div class="tabs" data-tab="atab">${[['today', 'Today'], ['tomorrow', 'Tomorrow'], ['later', 'Later']].map(([k, l]) => `<button data-v="${k}" class="${ATAB === k ? 'on' : ''}">${T(l)}<i>${up.filter(f[k]).length}</i></button>`).join('')}</div>
    <div class="card">${vs.map(v => { const p = db.patient[v.patId] || {}; return visRow(v, ATAB === 'later') + (p.phone && v.status === 'booked' ? `<div style="text-align:end;padding:0 0 8px"><a class="btn wa sm" href="${waLink(p.phone, `${p.name}, your appointment with ${drName(db.doctor[v.docId])} is on ${niceDay(v.date)}${v.time ? ' at ' + niceClock(v.time) : ''}. Token no: ${v.token}.\n${S().name || ''}${S().phone ? ' ' + S().phone : ''}`)}" target="_blank" rel="noopener">📲 ${T('Remind')}</a></div>` : ''); }).join('') || none('No appointments')}</div><button class="fab" data-act="book">＋ ${T('Book appointment')}</button>`;
  },
  followups() {
    const d = dayKey(), all = followups(), f = { due: x => x.r.fu <= d && dayDiff(x.r.fu, d) <= 30, soon: x => x.r.fu > d }, xs = all.filter(f[FTAB]); if (FTAB === 'due') xs.reverse();
    return `<div class="tabs" data-tab="ftab">${[['due', 'Due now'], ['soon', 'Coming']].map(([k, l]) => `<button data-v="${k}" class="${FTAB === k ? 'on' : ''}">${T(l)}<i>${all.filter(f[k]).length}</i></button>`).join('')}</div><div class="card">${xs.map(({ r, v, p }) => `<div class="q" data-pat="${p.id}"><div class="tok">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>${T('Come back on')}: <b style="display:inline;font-size:13px">${niceDay(r.fu)}</b></small><small>${esc(drName(db.doctor[v.docId]))}${r.dx ? ' · ' + esc(r.dx) : ''}</small></div><div class="r">${p.phone ? `<a class="btn wa sm" data-stop href="${waLink(p.phone, `${p.name}, please visit ${drName(db.doctor[v.docId])} for your follow-up check-up (${niceDay(r.fu)}).\n${S().name || ''}${S().phone ? ' ' + S().phone : ''}`)}" target="_blank" rel="noopener">📲 ${T('Remind')}</a>` : ''}</div></div>`).join('') || none()}</div>`;
  },
  dues() {
    const ps = list('patient').map(p => [p, patBal(p.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    return `<div class="hcard"><span>${T('Balance Due')}</span><b>${money(ps.reduce((a, x) => a + x[1], 0))}</b><small>${ps.length} ${T('Patients')}</small></div>${ps.map(([p, b]) => `<div class="card"><div class="q" data-pat="${p.id}" style="border:0;padding:0"><div class="tok">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>${esc(patSub(p))}</small></div><div class="r"><b class="rd">${money(b)}</b></div></div><div class="btns"><button class="btn sm" data-act="payPat" data-id="${p.id}">💵 ${T('Receive payment')}</button>${p.phone ? `<a class="btn wa sm" href="${waLink(p.phone, `${p.name}, your balance at ${S().name || 'our clinic'} is ${money(b)}. Thank you.`)}" target="_blank" rel="noopener">📲 ${T('Remind')}</a>` : ''}</div></div>`).join('') || `<div class="card">${none()}</div>`}`;
  },
  expenses() {
    const es = list('expense').filter(e => e.date.startsWith(EMON)).sort((a, b) => b.date.localeCompare(a.date) || num(b.at) - num(a.at));
    return `<div class="card"><div class="two">${fld('eMon', 'Month', EMON, 'month')}<div class="fld"><label>${T('Total')}</label><input disabled value="${money(sum(es, 'amount'))}"></div></div></div><div class="card">${es.map(e => `<div class="row"><div class="l"><b>${esc(T(e.cat))}</b><small>${niceDay(e.date)}${e.note ? ' · ' + esc(e.note) : ''} · ${esc(e.by || '')}</small></div><div class="r"><b>${money(e.amount)}</b>${isOwner() ? `<button class="btn sm red" data-act="delExp" data-id="${e.id}">🗑️</button>` : ''}</div></div>`).join('') || none()}</div><button class="fab" data-act="newExp">＋ ${T('Expense')}</button>`;
  },
  doctors() { return `<div class="card">${docs().map(d => `<div class="q" data-act="editDoc" data-id="${d.id}"><div class="tok">👨‍⚕️</div><div class="l"><b>${esc(drName(d))}${d.off ? ` <span class="tag red">${T('Off')}</span>` : ''}</b><small>${esc([d.quali, d.spec].filter(Boolean).join(' · '))}</small><small>${esc(d.timing || '')}${d.login ? ' · 🔑 ' + esc(d.login) : ''}</small></div><div class="r"><b>${money(d.fee)}</b><small>${T('Follow-up')} ${money(d.fuFee)}</small></div></div>`).join('') || none('No doctors yet')}</div><button class="fab" data-act="newDoc">＋ ${T('Doctor')}</button>`; },
  services() { return `<div class="card">${list('service').sort((a, b) => a.name.localeCompare(b.name)).map(s => `<div class="q" data-act="editSvc" data-id="${s.id}"><div class="tok">💉</div><div class="l"><b>${esc(s.name)}</b></div><div class="r"><b>${money(s.price)}</b></div></div>`).join('') || none('Add dressing, injection, ECG, tests and their price')}</div><button class="fab" data-act="newSvc">＋ ${T('Service')}</button>`; },
  templates() { return `<p class="hint">${T('Make a template from any prescription with "Save as template".')}</p>${list('template').sort((a, b) => a.name.localeCompare(b.name)).map(t => `<div class="card"><h2>📋 ${esc(t.name)} <button class="btn sm red" data-act="delTpl" data-id="${t.id}">🗑️</button></h2>${(t.meds || []).map(m => `<div class="rxr"><b>${esc(m.name)}</b><small>${esc(lineEn(m))}</small></div>`).join('')}</div>`).join('') || `<div class="card">${none()}</div>`}`; },
  reports() {
    const vs = list('visit').filter(v => live(v) && v.status !== 'booked' && v.status !== 'noshow' && v.date >= RFROM && v.date <= RTO), ps = payRows(RFROM, RTO).filter(p => { const v = db.visit[p.visitId]; return v && live(v); }), es = expRows(RFROM, RTO), inc = sum(ps, 'amount'), ex = sum(es, 'amount');
    const newP = vs.filter(v => { const a = patVisits(v.patId); return a[a.length - 1].id === v.id; }).length, by = {}, meth = {}, dx = {}, sv = {}; let shares = 0;
    vs.forEach(v => { const o = by[v.docId] = by[v.docId] || { n: 0, got: 0 }; o.n++; const r = db.rx[v.id]; if (r && r.dx) dx[r.dx] = (dx[r.dx] || 0) + 1; (v.services || []).forEach(s => sv[s.name] = (sv[s.name] || 0) + num(s.price) * num(s.qty || 1)); });
    ps.forEach(p => { const k = db.visit[p.visitId].docId, o = by[k] = by[k] || { n: 0, got: 0 }; o.got += num(p.amount); meth[p.method] = (meth[p.method] || 0) + num(p.amount); });
    Object.entries(by).forEach(([k, o]) => { o.share = Math.round(o.got * num((db.doctor[k] || {}).share) / 100); shares += o.share; });
    const top = (o, f) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `<div class="lrow"><span>${esc(k)}</span><b>${f(v)}</b></div>`).join('');
    return `<div class="card"><div class="two">${fld('rFrom', 'From', RFROM, 'date')}${fld('rTo', 'To', RTO, 'date')}</div></div>
    <div class="tiles"><div class="tile"><span>${T('Income received')}</span><b>${money(inc)}</b></div><div class="tile"><span>${T('Expenses')}</span><b>${money(ex)}</b></div>${shares ? `<div class="tile"><span>${T('Doctors share')}</span><b>${money(shares)}</b></div>` : ''}<div class="tile"><span>${T('Net')}</span><b class="${inc - ex - shares < 0 ? 'rd' : 'g'}">${money(inc - ex - shares)}</b></div><div class="tile"><span>${T('Visits')}</span><b>${vs.length}</b></div><div class="tile"><span>${T('New patients')}</span><b>${newP}</b></div></div>
    ${Object.keys(by).length ? `<div class="h2">${T('By doctor')}</div><div class="card">${Object.entries(by).sort((a, b) => b[1].got - a[1].got).map(([k, o]) => `<div class="row"><div class="l"><b>${esc(drName(db.doctor[k]) || '?')}</b><small>${o.n} ${T('Visits')}${o.share ? ` · ${T('Share')} ${num(db.doctor[k].share)}% = ${money(o.share)}` : ''}</small></div><div class="r"><b>${money(o.got)}</b></div></div>`).join('')}</div>` : ''}
    ${Object.keys(meth).length ? `<div class="h2">${T('By payment')}</div>${top(meth, money)}` : ''}${Object.keys(sv).length ? `<div class="h2">${T('Services & Tests')}</div>${top(sv, money)}` : ''}${Object.keys(dx).length ? `<div class="h2">${T('Most common illness')}</div>${top(dx, n => n)}` : ''}`;
  },
  deleted() { const vs = list('visit').filter(v => !live(v)).sort((a, b) => num(b.voidAt) - num(a.voidAt)); return `<div class="card">${vs.map(v => visRow(v, true) + `<small class="rd">🗑️ ${esc(v.voidBy)} · ${esc(v.voidReason)}</small>`).join('') || none()}</div>`; },
  settings() {
    const s = S();
    return `<div class="card">${fld('stName', 'Clinic name', s.name)}${fld('stPhone', 'Phone', s.phone)}${fld('stAddr', 'Address', s.address)}${fld('stTime', 'Clinic timing', s.timing, 'text', 'Mon to Sat, 5 pm to 10 pm')}${fld('stFoot', 'Prescription footer', s.footer)}
      <div class="two">${sel('stRx', 'Prescription paper', [['a5', 'A5'], ['a4', 'A4']], s.rxPaper)}${sel('stPaper', 'Token printer paper', [['80', '80 mm'], ['58', '58 mm']], s.paper)}</div>
      ${sel('stLang', 'How to take medicine, printed in', [['ur', 'اردو (Urdu)'], ['en', 'English'], ['both', 'Urdu + English']], s.rxLang)}
      ${sel('stLh', 'Clinic name on prescription', [['1', T('Print')], ['0', T('Leave blank (own letterhead paper)')]], s.letterhead ? '1' : '0')}
      <div class="btns"><button class="btn full" data-act="saveSet">✅ ${T('Save')}</button></div></div><div class="card"><h2>${T('Logins')}</h2><small class="mu">${T('Make a staff login from Home > Staff. A staff login is reception. To let a doctor write prescriptions, open Doctors and write that login username there.')}</small></div>`;
  }
};
const given = id => { const g = db.dispense[id]; if (g) return String(g.bill || '-'); if (DEMO) { const m = lsJ(LS + 'given_' + HUB.bid, {}) || {}; if (m[id]) return String(m[id]); } return ''; };

/* ---------- Parchi likhna ---------- */
const draftKey = id => LS + 'draft_' + HUB.bid + '_' + id;
function openRx(id) { const r = db.rx[id], v = db.visit[id] || {}; RX = lsJ(draftKey(id), null) || Object.assign({ cc: v.cc || '', dx: '', tests: '', advice: '', fu: '', send: true }, r ? JSON.parse(JSON.stringify(r)) : {}); RX.id = id; RX.meds = RX.meds || []; }
const saveDraft = () => { lsS(draftKey(RX.id), RX); const t = $('rxDirty'); if (t) t.style.display = ''; };
const dirtyRx = id => localStorage.getItem(draftKey(id)) !== null;
function rxForm(v, g) {
  const r = RX;
  return `<div class="card"><h2>${T('Prescription')} <button class="btn sm ghost" data-act="useTpl">📋 ${T('Template')}</button></h2>${g ? `<p style="margin:0 0 10px"><span class="tag grn">💊 ${T('Medicine given')} · ${T('Bill')} #${esc(g)}</span></p>` : ''}
    ${area('xCc', 'Complaint', r.cc, 'Fever, cough 3 days')}${fld('xDx', 'Diagnosis', r.dx)}
    <div class="sub">${T('Medicines')}</div>
    ${r.meds.map((m, i) => `<div class="rxl" data-line="${i}"><div class="hd"><b>💊 ${esc(m.name)}</b><button class="btn sm red" data-act="medDel" data-i="${i}">✕</button></div>
      <div class="qk" data-dose="${i}">${DOSES.map(d => `<button data-v="${d}" class="${m.dose === d ? 'on' : ''}">${d}</button>`).join('')}</div>
      <div class="two"><div class="fld"><label>${T('Dose')}</label><input data-rx="dose" value="${esc(m.dose)}"></div><div class="fld"><label>${T('Unit')}</label><select data-rx="unit">${opts(UNITS.map(u => [u, u]), m.unit)}</select></div></div>
      <div class="three wd"><div class="fld"><label>${T('When')}</label><select data-rx="when">${opts(WHENS.map(w => [w, w ? T(w) : '-']), m.when)}</select></div><div class="fld"><label>${T('Days')}</label><input data-rx="days" type="number" inputmode="numeric" value="${esc(m.days)}"></div><div class="fld"><label>${T('Qty')}</label><input data-rx="qty" type="number" inputmode="numeric" value="${esc(m.qty)}"></div></div>
      <div class="fld"><input data-rx="note" placeholder="${esc(T('Note (optional)'))}" value="${esc(m.note)}"></div></div>`).join('')}
    <input class="search" id="xQ" placeholder="🔍 ${esc(T('Type medicine name to add'))}" autocomplete="off" autocapitalize="off" spellcheck="false"><div id="xRes"></div>
    ${area('xTests', 'Tests', r.tests, 'CBC, X-ray chest')}${area('xAdvice', 'Advice', r.advice, 'Drink plenty of water, rest')}
    <div class="fld"><label for="xFu">${T('Come back on')}</label><input id="xFu" type="date" min="${v.date}" value="${esc(r.fu)}"></div><div class="qk" id="xFuQ">${[3, 5, 7, 15, 30].map(n => `<button data-n="${n}" class="${r.fu === dayAdd(v.date, n) ? 'on' : ''}">${n} ${T('days')}</button>`).join('')}</div>
    ${PHARM ? `<label class="ck"><input type="checkbox" id="xSend" ${r.send ? 'checked' : ''}> 💊 ${T('Send medicines to Pharmacy')}</label>` : ''}
    <small id="rxDirty" class="rd" style="${dirtyRx(v.id) ? '' : 'display:none'}">● ${T('Not saved yet')}</small>
    <div class="btns"><button class="btn full" data-act="rxSave">✅ ${T('Save & Print')}</button><button class="btn ghost" data-act="rxSaveOnly">${T('Save')}</button><button class="btn ghost" data-act="saveTpl">📋 ${T('Save as template')}</button></div></div>`;
}
function addMed(m) {
  const form = m.form || guessForm(m.name), old = list('rx').filter(r => (r.meds || []).some(x => x.name === m.name)).sort((a, b) => num(b.at) - num(a.at))[0], o = old && old.meds.find(x => x.name === m.name);
  const l = { name: m.name, form, medId: m.ph ? m.id : '', dose: o ? o.dose : '1+0+1', unit: o ? o.unit : FORM_UNIT[form] || 'Tablet', when: o ? o.when : form === 'Cream' || form === 'Drops' ? '' : 'After meal', days: o ? o.days : 5, note: '' };
  l.qty = qtyFor(l); RX.meds.push(l); saveDraft(); const y = scrollY; render(); scrollTo(0, y);
}
const cleanMeds = () => RX.meds.map(m => Object.assign({}, m, { days: num(m.days), qty: num(m.qty) }));
function saveRx(print) {
  const id = RX.id, v = db.visit[id], p = db.patient[v.patId] || {};
  if (!hasRx(RX)) return toast('Prescription is empty');
  const o = Object.assign({}, db.rx[id] || {}, { id, date: v.date, patId: v.patId, docId: v.docId, token: v.token, name: p.name || '', phone: p.phone || '', doctor: drName(db.doctor[v.docId]), cc: RX.cc, dx: RX.dx, meds: cleanMeds(), tests: RX.tests, advice: RX.advice, fu: RX.fu, send: !!RX.send });
  put('rx', o); if (v.status !== 'done') put('visit', Object.assign(v, { status: 'done' }));
  localStorage.removeItem(draftKey(id)); openRx(id); toast('Saved'); render(); if (print) showDoc('rx', id, true);
}

/* ---------- Page wiring ---------- */
const tab = (name, set) => document.querySelectorAll(`[data-tab="${name}"] button`).forEach(b => b.onclick = () => { set(b.dataset.v); render(); });
const WIRE = {
  queue() { $('qDay').onchange = () => { QDAY = $('qDay').value || dayKey(); render(); }; $('qDoc').onchange = () => { QDOC = $('qDoc').value; render(); }; tab('qst', v => QST = v); },
  appts() { tab('atab', v => ATAB = v); }, followups() { tab('ftab', v => FTAB = v); },
  patients() { keepQ('pq', v => QRY = v); },
  expenses() { $('eMon').onchange = () => { EMON = $('eMon').value || monKey(); render(); }; },
  reports() { $('rFrom').onchange = () => { RFROM = $('rFrom').value || RFROM; render(); }; $('rTo').onchange = () => { RTO = $('rTo').value || RTO; render(); }; },
  newVisit() {
    if (!$('nDoc')) return;
    const m = { nName: 'name', nPhone: 'phone', nAge: 'age', nAgeU: 'ageU', nSex: 'sex', nAllergy: 'allergy', nCc: 'cc', nTime: 'time' };
    Object.keys(m).forEach(k => { const e = $(k); if (e) e.oninput = () => { NV[m[k]] = e.value; }; });
    const re = k => () => { if (k === 'type') { NV.type = $('nType').value; const d = db.doctor[NV.docId] || {}; NV.fee = NV.type === 'Follow-up' ? num(d.fuFee) : num(d.fee); NV.auto = false; } else { NV[k] = $(k === 'docId' ? 'nDoc' : 'nDate').value || NV[k]; NV.auto = true; } NV.paid = null; render(); };
    $('nDoc').onchange = re('docId'); $('nType').onchange = re('type'); $('nDate').onchange = re('date');
    $('nFee').oninput = () => { NV.fee = num(gv('nFee')); NV.auto = false; auto(); }; $('nDisc').oninput = () => { NV.disc = num(gv('nDisc')); auto(); }; $('nPaid').oninput = () => { NV.paid = num(gv('nPaid')); };
    const auto = () => { if (NV.paid == null && NV.date <= dayKey()) $('nPaid').value = Math.max(0, num(NV.fee) - num(NV.disc)); };
    wireSeg($('main'), () => NV.method = segVal('nM'));
    const q = $('nQ'); if (q) {
      const show = s => { const ps = findPats(s).slice(0, 12); $('nRes').innerHTML = ps.length ? `<div class="sres">${ps.map(p => `<div class="q" data-pick="${p.id}"><div class="tok">${patIcon(p)}</div><div class="l"><b>${esc(p.name)}</b><small>MR ${esc(p.mr)} · ${esc(patSub(p))}</small></div></div>`).join('')}</div>` : ''; };
      q.oninput = () => show(q.value); const ph = $('nPhone'), oi = ph.oninput; ph.oninput = () => { oi(); show(normPh(ph.value).length >= 10 ? ph.value : ''); };
      $('nRes').onclick = e => { const t = e.target.closest('[data-pick]'); if (t) { NV.patId = t.dataset.pick; NV.auto = true; NV.paid = null; render(); } };
    }
  },
  visit() {
    if (!$('xCc')) return; const v = db.visit[RX.id];
    [['xCc', 'cc'], ['xDx', 'dx'], ['xTests', 'tests'], ['xAdvice', 'advice']].forEach(([i, k]) => $(i).oninput = () => { RX[k] = $(i).value; saveDraft(); });
    const fu = d => { RX.fu = d; $('xFu').value = d; saveDraft(); document.querySelectorAll('#xFuQ button').forEach(b => b.classList.toggle('on', d && d === dayAdd(v.date, +b.dataset.n))); };
    $('xFu').onchange = () => fu($('xFu').value); document.querySelectorAll('#xFuQ button').forEach(b => b.onclick = () => fu(b.classList.contains('on') ? '' : dayAdd(v.date, +b.dataset.n)));
    if ($('xSend')) $('xSend').onchange = () => { RX.send = $('xSend').checked; saveDraft(); };
    document.querySelectorAll('[data-line]').forEach(box => {
      const l = RX.meds[+box.dataset.line], qel = box.querySelector('[data-rx="qty"]'), mark = () => box.querySelectorAll('.qk button').forEach(b => b.classList.toggle('on', b.dataset.v === l.dose));
      box.querySelectorAll('[data-rx]').forEach(e => e.oninput = () => { const k = e.dataset.rx; l[k] = e.value; if (['dose', 'unit', 'days'].includes(k)) { l.qty = qtyFor(l); qel.value = l.qty; mark(); } saveDraft(); });
      box.querySelectorAll('.qk button').forEach(b => b.onclick = () => { l.dose = b.dataset.v; if (l.dose === 'Stat') l.days = 0; else if (!num(l.days)) l.days = 5; box.querySelector('[data-rx="days"]').value = l.days; box.querySelector('[data-rx="dose"]').value = l.dose; l.qty = qtyFor(l); qel.value = l.qty; mark(); saveDraft(); });
    });
    const q = $('xQ'), res = $('xRes'); let found = [];
    q.oninput = () => {
      const s = q.value.trim().toLowerCase(); if (!s) { res.innerHTML = ''; return; }
      found = allMeds().filter(m => (m.name + ' ' + (m.generic || '')).toLowerCase().includes(s)).sort((a, b) => (a.name.toLowerCase().startsWith(s) ? 0 : 1) - (b.name.toLowerCase().startsWith(s) ? 0 : 1)).slice(0, 12);
      if (!found.some(m => m.name.toLowerCase() === s)) found.push({ name: q.value.trim(), nw: 1 });
      res.innerHTML = `<div class="sres">${found.map((m, i) => `<div class="med" data-add="${i}"><div class="ic">${m.nw ? '＋' : '💊'}</div><div class="l"><b>${esc(m.name)}</b><small>${esc(m.nw ? T('Write this name') : m.generic || m.form || '')}</small></div>${m.ph ? `<div class="r"><span class="tag grn">${T('Pharmacy')}</span></div>` : ''}</div>`).join('')}</div>`;
    };
    q.onkeydown = e => { if (e.key === 'Enter' && found.length && q.value.trim()) { e.preventDefault(); addMed(found[0]); } };
    res.onclick = e => { const t = e.target.closest('[data-add]'); if (t) addMed(found[+t.dataset.add]); };
  }
};

/* ---------- Clicks ---------- */
$('main').addEventListener('click', e => {
  if (e.target.closest('a[href]')) return;
  const t = e.target.closest('[data-act],[data-go],[data-visit],[data-pat],[data-qst],[data-ap]'); if (!t) return; const d = t.dataset;
  if (d.act) return ACT[d.act] && ACT[d.act](d.id, d, t);
  if (d.go) { if (d.go === 'queue') QDAY = dayKey(); return go(d.go); }
  if (d.visit) return go('visit', d.visit); if (d.pat) return go('patient', d.pat);
  if (d.qst) { QST = d.qst; QDAY = dayKey(); return go('queue'); } if (d.ap) { ATAB = d.ap; return go('appts'); }
});
const sure = () => confirm(T('Are you sure?'));
const ACT = {
  callNext(id) { ACT.stat(id, { v: 'in' }); go('visit', id); },
  stat(id, d) { const v = db.visit[id]; if (d.v === 'waiting' && v.date > dayKey()) return toast('Appointment is on another day'); put('visit', Object.assign(v, { status: d.v })); if (PAGE === 'visit') { const y = scrollY; render(); scrollTo(0, y); } },
  nvClear() { NV.patId = ''; NV.auto = true; NV.paid = null; render(); },
  visitFor(id) { go('newVisit', { patId: id }); }, book() { go('newVisit', { date: dayAdd(dayKey(), 1) }); },
  nvSave() {
    const n = NV; let p = n.patId && db.patient[n.patId]; if (!p && !gv('nName')) return toast('Fill required fields'); if (!n.docId) return toast('Add doctor'); if (n.date < dayKey() && !sure()) return;
    if (!p) p = put('patient', { mr: nextMr(), name: gv('nName'), phone: gv('nPhone'), dob: gv('nAge') ? dobFrom(gv('nAge'), gv('nAgeU')) : '', sex: gv('nSex'), allergy: gv('nAllergy') });
    const future = n.date > dayKey(), paid = num(gv('nPaid'));
    const v = put('visit', { patId: p.id, docId: n.docId, date: n.date, time: gv('nTime'), token: nextTok(n.docId, n.date), type: gv('nType'), cc: gv('nCc'), fee: num(gv('nFee')), disc: num(gv('nDisc')), services: [], vit: {}, status: future ? 'booked' : 'waiting', created: Date.now() });
    if (paid > 0) put('payment', { visitId: v.id, patId: p.id, amount: paid, method: segVal('nM') || 'Cash', date: dayKey() });
    toast('Saved'); if (future) { ATAB = n.date === dayAdd(dayKey(), 1) ? 'tomorrow' : 'later'; go('appts'); } else { QDAY = dayKey(); go('visit', v.id); } showDoc('slip', v.id, !future);
  },
  vitals(id) {
    const v = db.visit[id], x = v.vit || {};
    openSheet('Vitals', `<div class="two">${fld('vBp', 'BP', x.bp, 'text', '120/80')}${fld('vPu', 'Pulse', x.pulse, 'number')}</div><div class="two">${fld('vTe', 'Temp', x.temp, 'number', '98.6')}${fld('vWt', 'Weight', x.wt, 'number')}</div><div class="two">${fld('vSu', 'Sugar', x.sugar, 'number')}${fld('vSp', 'SpO2', x.spo2, 'number')}</div>${fld('vCc', 'Complaint', v.cc)}<div class="btns"><button class="btn full" id="vS">✅ ${T('Save')}</button></div>`);
    $('vS').onclick = () => { put('visit', Object.assign(db.visit[id], { vit: { bp: gv('vBp'), pulse: gv('vPu'), temp: gv('vTe'), wt: gv('vWt'), sugar: gv('vSu'), spo2: gv('vSp') }, cc: gv('vCc') })); if (RX && RX.id === id && !RX.cc) RX.cc = gv('vCc'); closeSheet(); render(); };
  },
  medDel(_, d) { RX.meds.splice(+d.i, 1); saveDraft(); const y = scrollY; render(); scrollTo(0, y); },
  rxSave() { saveRx(true); }, rxSaveOnly() { saveRx(false); }, rxShow(id) { showDoc('rx', id); },
  saveTpl() { if (!RX.meds.length) return toast('Prescription is empty'); const n = prompt(T('Template name'), RX.dx || ''); if (!n || !n.trim()) return; put('template', { name: n.trim(), dx: RX.dx, meds: cleanMeds(), tests: RX.tests, advice: RX.advice }); toast('Saved'); },
  useTpl() {
    openSheet('Template', list('template').sort((a, b) => a.name.localeCompare(b.name)).map(t => `<div class="q" data-tpl="${t.id}"><div class="tok">📋</div><div class="l"><b>${esc(t.name)}</b><small>${esc((t.meds || []).map(m => m.name).join(', '))}</small></div></div>`).join('') || none());
    document.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { const t = db.template[b.dataset.tpl]; (t.meds || []).forEach(m => { if (!RX.meds.some(x => x.name === m.name)) RX.meds.push(Object.assign({}, m)); }); ['dx', 'tests', 'advice'].forEach(k => { if (!RX[k]) RX[k] = t[k] || ''; }); saveDraft(); closeSheet(); render(); });
  },
  delTpl(id) { if (sure()) { del('template', id); render(); } },
  repeatRx(id) {
    const src = db.rx[id], v = db.visit[id], cur = patVisits(v.patId).find(x => x.date === dayKey() && x.id !== id && ['waiting', 'in'].includes(x.status)); if (!cur) { toast('Give a token for today first'); return go('newVisit', { patId: v.patId }); }
    go('visit', cur.id); src.meds.forEach(m => { if (!RX.meds.some(x => x.name === m.name)) RX.meds.push(Object.assign({}, m)); }); if (!RX.dx) RX.dx = src.dx || ''; saveDraft(); render();
  },
  addSvc(id) {
    const ss = list('service').sort((a, b) => a.name.localeCompare(b.name));
    openSheet('Add service', `${ss.map(s => `<div class="q" data-s="${s.id}"><div class="tok">💉</div><div class="l"><b>${esc(s.name)}</b></div><div class="r"><b>${money(s.price)}</b></div></div>`).join('')}<div class="sub">${T('Other')}</div><div class="two">${fld('sN', 'Name', '')}${fld('sP', 'Price', '', 'number')}</div><div class="btns"><button class="btn full" id="sGo">＋ ${T('Add')}</button></div>`);
    const add = (name, price) => { const v = db.visit[id]; (v.services = v.services || []).push({ name, price, qty: 1 }); put('visit', v); closeSheet(); render(); };
    document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => add(db.service[b.dataset.s].name, num(db.service[b.dataset.s].price))); $('sGo').onclick = () => gv('sN') ? add(gv('sN'), num(gv('sP'))) : toast('Fill required fields');
  },
  delSvc(id, d) { if (!sure()) return; const v = db.visit[id]; v.services.splice(+d.i, 1); put('visit', v); render(); },
  editBill(id) { const v = db.visit[id]; openSheet('Fee / Discount', `<div class="two">${fld('bF', 'Fee', v.fee, 'number')}${fld('bD', 'Discount', v.disc, 'number')}</div><div class="btns"><button class="btn full" id="bS">✅ ${T('Save')}</button></div>`); $('bS').onclick = () => { put('visit', Object.assign(db.visit[id], { fee: num(gv('bF')), disc: num(gv('bD')) })); closeSheet(); render(); }; },
  pay(id) { payForm([db.visit[id]]); }, payPat(id) { payForm(patVisits(id).filter(isDue).reverse()); },
  slip(id) { showDoc('slip', id); },
  voidVisit(id) { const r = prompt(T('Reason for cancel')); if (r === null) return; if (!r.trim()) return toast('Fill required fields'); put('visit', Object.assign(db.visit[id], { status: 'void', voidReason: r.trim(), voidBy: HUB.user || 'Owner', voidAt: Date.now() })); if (db.rx[id]) put('rx', Object.assign(db.rx[id], { send: false })); localStorage.removeItem(draftKey(id)); render(); },
  newPat() { patForm(null); }, editPat(id) { patForm(db.patient[id]); },
  newDoc() { docForm(null); }, editDoc(id) { docForm(db.doctor[id]); }, newSvc() { svcForm(null); }, editSvc(id) { svcForm(db.service[id]); },
  newExp() {
    openSheet('Expense', `${sel('eC', 'Type', ['Medicine & supplies', 'Salary', 'Rent', 'Electricity', 'Tea / Food', 'Cleaning', 'Repair', 'Other'].map(x => [x, T(x)]), '')}<div class="two">${fld('eA', 'Amount', '', 'number')}${fld('eD', 'Date', dayKey(), 'date')}</div>${fld('eN', 'Note', '')}<div class="btns"><button class="btn full" id="eS">✅ ${T('Save')}</button></div>`);
    $('eS').onclick = () => { const a = num(gv('eA')); if (a <= 0) return toast('Fill required fields'); const d = gv('eD') || dayKey(); put('expense', { cat: gv('eC'), amount: a, date: d, note: gv('eN') }); EMON = d.slice(0, 7); closeSheet(); toast('Saved'); render(); };
  },
  delExp(id) { if (sure()) { del('expense', id); render(); } },
  saveSet() { Object.assign(S(), { name: gv('stName'), phone: gv('stPhone'), address: gv('stAddr'), timing: gv('stTime'), footer: gv('stFoot'), rxPaper: gv('stRx'), paper: gv('stPaper'), rxLang: gv('stLang'), letterhead: +gv('stLh') }); putSetting(); toast('Saved'); render(); }
};
function payForm(vs) {
  const bal = vs.reduce((a, v) => a + visBal(v), 0);
  openSheet('Receive payment', `<p class="hint">${esc((db.patient[vs[0].patId] || {}).name)} · ${T('Balance')}: <b>${money(bal)}</b></p>${fld('yA', 'Amount', bal, 'number')}${seg('yM', PAYS.map(p => [p, p]), 'Cash')}<div class="btns"><button class="btn full" id="yS">✅ ${T('Save')}</button></div>`); wireSeg($('shBody'));
  $('yS').onclick = () => { let a = num(gv('yA')); if (a <= 0) return toast('Fill required fields'); if (a > bal) return toast('Amount is more than balance'); const m = segVal('yM') || 'Cash'; vs.forEach(v => { const x = Math.min(a, visBal(v)); if (x > 0) { put('payment', { visitId: v.id, patId: v.patId, amount: x, method: m, date: dayKey() }); a -= x; } }); closeSheet(); toast('Saved'); render(); };
}
function patForm(p) {
  const nw = !p; p = p || {}; const [n, u] = ageOf(p);
  openSheet(nw ? 'New patient' : 'Edit', `<div class="two">${fld('pN', 'Name', p.name)}${fld('pP', 'Phone', p.phone, 'tel')}</div><div class="three">${fld('pA', 'Age', n, 'number')}${sel('pU', 'Age in', [['y', T('Years')], ['m', T('Months')], ['d', T('Days')]], u)}${sel('pS', 'Gender', [['M', T('Male')], ['F', T('Female')]], p.sex || 'M')}</div><div class="two">${fld('pG', 'Father / Husband', p.guardian)}${sel('pB', 'Blood group', ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(x => [x, x || '-']), p.blood)}</div>${fld('pAl', 'Allergy (if any)', p.allergy)}${fld('pC', 'Old illness (sugar, BP...)', p.chronic)}${fld('pAd', 'Address', p.address)}<div class="btns"><button class="btn full" id="pS2">✅ ${T('Save')}</button></div>`);
  $('pS2').onclick = () => { if (!gv('pN')) return toast('Fill required fields'); const same = gv('pA') === String(n) && gv('pU') === u; const o = put('patient', Object.assign({}, p, { mr: p.mr || nextMr(), name: gv('pN'), phone: gv('pP'), dob: same ? p.dob || '' : gv('pA') ? dobFrom(gv('pA'), gv('pU')) : '', sex: gv('pS'), guardian: gv('pG'), blood: gv('pB'), allergy: gv('pAl'), chronic: gv('pC'), address: gv('pAd') })); closeSheet(); toast('Saved'); go('patient', o.id); };
}
function docForm(d) {
  const nw = !d; d = d || { fuDays: 7, fuFee: 0 };
  openSheet(nw ? 'Add doctor' : 'Edit', `${fld('dN', 'Name', d.name, 'text', 'Dr. Ahmed Khan')}<div class="two">${fld('dQ', 'Qualification', d.quali, 'text', 'MBBS, FCPS')}${fld('dS', 'Speciality', d.spec, 'text', 'Child Specialist')}</div><div class="two">${fld('dR', 'PMDC no', d.reg)}${fld('dT', 'Timing', d.timing, 'text', '5 pm to 9 pm')}</div><div class="three">${fld('dF', 'Fee', d.fee, 'number')}${fld('dU', 'Follow-up fee', d.fuFee, 'number')}${fld('dD', 'Follow-up days', d.fuDays, 'number')}</div><div class="two">${fld('dP', 'Doctor share %', d.share, 'number')}${fld('dL', 'Login username', d.login)}</div><p class="hint">${T('Login username: staff login of this doctor, so they can write prescriptions. Leave empty if you are the doctor.')}</p>${nw ? '' : `<label class="ck"><input type="checkbox" id="dOff" ${d.off ? 'checked' : ''}> ${T('This doctor no longer sits here')}</label>`}<div class="btns"><button class="btn full" id="dGo">✅ ${T('Save')}</button></div>`);
  $('dGo').onclick = () => { if (!gv('dN')) return toast('Fill required fields'); put('doctor', Object.assign({}, d, { name: gv('dN'), quali: gv('dQ'), spec: gv('dS'), reg: gv('dR'), timing: gv('dT'), fee: num(gv('dF')), fuFee: num(gv('dU')), fuDays: num(gv('dD')), share: Math.min(100, num(gv('dP'))), login: gv('dL').toLowerCase(), off: !!($('dOff') && $('dOff').checked) })); closeSheet(); toast('Saved'); render(); };
}
function svcForm(s) {
  const nw = !s; s = s || {}; openSheet(nw ? 'Add service' : 'Edit', `<div class="two">${fld('sN', 'Name', s.name, 'text', 'Dressing')}${fld('sP', 'Price', s.price, 'number')}</div><div class="btns"><button class="btn full" id="sS">✅ ${T('Save')}</button>${nw ? '' : `<button class="btn red" id="sD">🗑️</button>`}</div>`);
  $('sS').onclick = () => { if (!gv('sN')) return toast('Fill required fields'); put('service', Object.assign({}, s, { name: gv('sN'), price: num(gv('sP')) })); closeSheet(); render(); }; if ($('sD')) $('sD').onclick = () => { if (sure()) { del('service', s.id); closeSheet(); render(); } };
}

/* ---------- Print: parchi (A5/A4) aur token/raseed (thermal) ---------- */
let DOC = null;
function rxHtml(id) { return QshBill(LG(), rxHtmlEn(id)); }
function rxHtmlEn(id) {
  const r = db.rx[id] || {}, v = db.visit[id], p = db.patient[v.patId] || {}, d = db.doctor[v.docId] || {}, s = S(), x = v.vit || {}, L = s.rxLang || 'ur';
  const vit = [['BP', x.bp], ['Pulse', x.pulse], ['Temp', x.temp && x.temp + ' °F'], ['Weight', x.wt && x.wt + ' kg'], ['Sugar', x.sugar], ['SpO2', x.spo2 && x.spo2 + '%']].filter(a => a[1]).map(a => a[0] + ': ' + a[1]).join('\n');
  const box = (h, t) => t ? `<h4>${h}</h4><p>${esc(t)}</p>` : '';
  return `<div class="rxp ${s.rxPaper === 'a4' ? 'a4' : ''}">${s.letterhead ? `<div class="hd"><div><h3>${esc(s.name || 'Clinic')}</h3><small>${esc(s.address)}</small><small>${s.phone ? '📞 ' + esc(s.phone) : ''}</small></div><div class="d"><b>${esc(drName(d))}</b><small>${esc(d.quali)}</small><small>${esc(d.spec)}</small>${d.reg ? `<small>PMDC ${esc(d.reg)}</small>` : ''}</div></div>` : '<div style="height:38mm"></div>'}
    <div class="pt"><span><b>${esc(p.name)}</b></span><span>${esc([ageTxt(p, v.date), sexTxt(p)].filter(Boolean).join(' / '))}</span><span>MR ${esc(p.mr)}</span><span>Token ${esc(v.token)}</span><span>${niceDay(v.date)}</span></div>
    <div class="bd"><div class="sd">${box('Complaint', r.cc)}${box('Vitals', vit)}${box('Diagnosis', r.dx)}${box('Allergy', p.allergy)}${box('Tests', r.tests)}</div><div class="mn"><div class="rxs">℞</div><ol>${(r.meds || []).map(m => `<li><b>${esc(m.name)}</b>${L !== 'ur' ? `<br>${esc(lineEn(m))}` : `${m.note ? '<br>' + esc(m.note) : ''}`}${L !== 'en' ? `<span class="ur">${lineUr(m)}</span>` : ''}</li>`).join('')}</ol>${box('Advice', r.advice)}${r.fu ? `<p><b>Next visit: ${niceDay(r.fu)}</b>${L !== 'en' ? ` <span class="ur">دوبارہ معائنہ: ${niceDay(r.fu)}</span>` : ''}</p>` : ''}</div></div>
    <div class="ft"><div>${esc(s.footer)}${s.timing ? '<br>' + esc(s.timing) : ''}<br>Qureshi Software Hub · 0315-1088246</div><div class="sg">${esc(drName(d))}</div></div></div>`;
}
function slipHtml(id) { return QshBill(LG(), slipHtmlEn(id)); }
function slipHtmlEn(id) {
  const v = db.visit[id], p = db.patient[v.patId] || {}, s = S(), b = visBal(v);
  return `<div class="rc ${s.paper === '58' ? 'w58' : 'w80'}"><div class="c"><h3>${esc(s.name || 'Clinic')}</h3>${esc(s.address)}${s.phone ? '<br>📞 ' + esc(s.phone) : ''}<hr>Token no<div class="bigtok">${esc(v.token)}</div><b>${esc(drName(db.doctor[v.docId]))}</b><br>${niceDay(v.date)} ${v.time ? niceClock(v.time) : ''}</div>${live(v) ? '' : '<div class="void">CANCELLED</div>'}<hr>
  <table><tr><td>${esc(p.name)}</td><td class="n">MR ${esc(p.mr)}</td></tr><tr><td colspan="2">${esc([ageTxt(p, v.date), sexTxt(p), p.phone].filter(Boolean).join(' · '))}</td></tr></table><hr>
  <table><tr><td>Doctor fee (${esc(v.type)})</td><td class="n">${money(v.fee)}</td></tr>${(v.services || []).map(x => `<tr><td>${esc(x.name)}</td><td class="n">${money(num(x.price) * num(x.qty || 1))}</td></tr>`).join('')}${num(v.disc) ? `<tr><td>Discount</td><td class="n">-${money(v.disc)}</td></tr>` : ''}<tr class="big"><td>TOTAL</td><td class="n">${money(visTotal(v))}</td></tr><tr><td>Paid</td><td class="n">${money(visPaid(v))}</td></tr>${b > 0 ? `<tr><td><b>Balance</b></td><td class="n"><b>${money(b)}</b></td></tr>` : ''}</table><hr><div class="c">${esc(s.timing)}<br><small>Qureshi Software Hub · 0315-1088246</small></div></div>`;
}
function docText(d) { return QshBill(LG(), docTextEn(d)); }
function docTextEn({ kind, id }) {
  const v = db.visit[id], p = db.patient[v.patId] || {}, s = S(), r = db.rx[id] || {}, h = `*${s.name || 'Clinic'}*\n${drName(db.doctor[v.docId])}\n\n${p.name} · MR ${p.mr} · ${niceDay(v.date)}\n`;
  if (kind === 'slip') return h + `*Token no: ${v.token}*${v.time ? ' · ' + niceClock(v.time) : ''}\nTotal: ${money(visTotal(v))}\nPaid: ${money(visPaid(v))}${visBal(v) > 0 ? '\nBalance: ' + money(visBal(v)) : ''}`;
  return h + '\n' + (r.meds || []).map((m, i) => `${i + 1}. *${m.name}*\n${s.rxLang !== 'ur' ? lineEn(m) + '\n' : ''}${s.rxLang !== 'en' ? lineUr(m).replace(/&[a-z#0-9]+;/g, '') + '\n' : ''}`).join('') + (r.tests ? `\nTests: ${r.tests}` : '') + (r.advice ? `\nAdvice: ${r.advice}` : '') + (r.fu ? `\n*Next visit: ${niceDay(r.fu)}*` : '') + (s.phone ? `\n\n${s.phone}` : '');
}
const docHtml = d => d.kind === 'rx' ? rxHtml(d.id) : slipHtml(d.id);
function showDoc(kind, id, print) { if (kind === 'rx' && !db.rx[id]) return; DOC = { kind, id }; $('billPage').innerHTML = docHtml(DOC); $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; if (print) setTimeout(printDoc, 300); }
function printDoc() { if (!DOC) return; const s = S(), rx = DOC.kind === 'rx'; $('printArea').innerHTML = `<style>@page{size:${rx ? (s.rxPaper === 'a4' ? 'A4' : 'A5') : (s.paper === '58' ? '58mm' : '80mm') + ' auto'};margin:0}</style>` + docHtml(DOC); setTimeout(() => { try { window.print(); } catch (e) { } }, 60); }
$('billBack').onclick = () => { $('billWrap').classList.remove('show'); render(); };
$('billPrint').onclick = printDoc;
$('billWa').onclick = () => { if (!DOC) return; const p = db.patient[db.visit[DOC.id].patId] || {}; window.open(waLink(p.phone || '', docText(DOC)), '_blank'); };

/* ---------- Menu / drawer / zaban ---------- */
document.querySelectorAll('.bnav button').forEach(b => b.onclick = () => go(b.dataset.p));
function menu(open) { $('drawer').classList.toggle('show', open); $('dimmer').classList.toggle('show', open); }
$('menuBtn').onclick = () => menu(true); $('dimmer').onclick = () => menu(false);
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { menu(false); const m = b.dataset.m; if (m === 'lang') openLang(); else if (m === 'logout') hubLogout(); else go(m); });
function openLang() { document.querySelectorAll('.lopt').forEach(b => b.classList.toggle('on', b.dataset.l === LANG)); $('langPop').classList.add('show'); }
$('langBtn').onclick = openLang;
document.querySelectorAll('.lopt').forEach(b => b.onclick = () => { LANG = b.dataset.l; lsS(LS + 'lang', LANG); $('langPop').classList.remove('show'); render(); });

/* Back: pehle popup/parchi/menu band, phir peeche, phir Home. App se bahar/logout nahi (Irum 10 Dec). */
function armBack() { try { if (!(history.state && history.state.qshBack)) history.pushState({ qshBack: 1 }, ''); } catch (e) { } }
const PARENT = { visit: 'queue', patient: 'patients' };
addEventListener('popstate', () => {
  if ($('langPop').classList.contains('show')) $('langPop').classList.remove('show');
  else if ($('sheet').classList.contains('show')) closeSheet();
  else if ($('billWrap').classList.contains('show')) { $('billWrap').classList.remove('show'); render(); }
  else if ($('drawer').classList.contains('show')) menu(false);
  else if (PARENT[PAGE]) go(PARENT[PAGE]); else if (PAGE !== 'home') go('home');
  armBack();
});

/* ---------- Demo: Al-Shifa Family Clinic (farzi data, sirf phone par) ---------- */
function seedDemo() {
  SEEDING = true; let r = 11; const rnd = n => { r = (r * 9301 + 49297) % 233280; return Math.floor(r / 233280 * n); };
  db = blank(); Object.assign(db.setting, { name: 'Al-Shifa Family Clinic', phone: '0300-1234567', address: 'Hospital Road, Faisalabad', timing: 'Mon to Sat, 10 am to 10 pm', footer: 'Get well soon. Shukriya!' });
  [['d1', 'Dr. Asif Mehmood', 'MBBS, FCPS', 'General Physician', 1000, 0, 7, 0, '10 am to 3 pm'], ['d2', 'Dr. Sana Tariq', 'MBBS, DCH', 'Child Specialist', 1200, 300, 7, 60, '4 pm to 8 pm'], ['d3', 'Dr. Kamran Ali', 'MBBS, MCPS', 'Skin Specialist', 1500, 500, 10, 70, '6 pm to 10 pm']].forEach(([id, name, quali, spec, fee, fuFee, fuDays, share, timing], i) => put('doctor', { id, name, quali, spec, fee, fuFee, fuDays, share, timing, reg: '1234' + i + '-P', login: '' }));
  const SV = [['Dressing', 300], ['Injection', 100], ['Drip (IV fluid)', 800], ['ECG', 600], ['Nebulizer', 250], ['Blood sugar test', 150], ['Stitches', 1500]]; SV.forEach(([name, price], i) => put('service', { id: 's' + i, name, price }));
  const M = (name, dose, unit, when, days, note = '') => { const l = { name, form: guessForm(name), medId: '', dose, unit, when, days, note }; const c = COMMON.find(x => x.startsWith(name + '|')); if (c) l.form = c.split('|')[1]; l.qty = qtyFor(l); return l; };
  const T1 = [
    ['Fever / Flu', 'Fever, body pain 2 days', [M('Panadol 500mg', '1+1+1', 'Tablet', 'After meal', 3), M('Arinac', '1+0+1', 'Tablet', 'After meal', 5), M('Surbex Z', '0+0+1', 'Tablet', 'After meal', 10)], '', 'Rest, drink plenty of water', 0],
    ['Throat infection', 'Sore throat, fever', [M('Augmentin 625mg', '1+0+1', 'Tablet', 'After meal', 5), M('Brufen 400mg', '1+0+1', 'Tablet', 'After meal', 3), M('Rigix 10mg', '0+0+1', 'Tablet', 'At bedtime', 5)], '', 'Warm salt water gargles, no cold drinks', 5],
    ['Stomach acidity', 'Burning in stomach', [M('Risek 20mg', '1+0+0', 'Capsule', 'Empty stomach', 14), M('Motilium 10mg', '1+1+1', 'Tablet', 'Before meal', 5)], '', 'Avoid spicy and oily food', 15],
    ['Diabetes', 'Routine sugar check-up', [M('Glucophage 500mg', '1+0+1', 'Tablet', 'After meal', 30), M('Getryl 2mg', '1+0+0', 'Tablet', 'Before meal', 30)], 'HbA1c, Fasting sugar', 'Walk 30 minutes daily, no sweets', 30],
    ['High blood pressure', 'Headache, dizziness', [M('Norvasc 5mg', '1+0+0', 'Tablet', 'After meal', 30), M('Loprin 75mg', '0+0+1', 'Tablet', 'After meal', 30)], 'ECG, Lipid profile', 'Less salt, check BP daily', 30],
    ['Child: cough and fever', 'Cough, fever 3 days', [M('Calpol Syrup 120ml', '1+1+1', 'Spoon', 'After meal', 3), M('Hydryllin Syrup', '1+0+1', 'Spoon', 'After meal', 5)], '', 'Keep warm, give soup', 5],
    ['Diarrhoea', 'Loose motions since yesterday', [M('ORS Sachet', '1+1+1', 'Sachet', '', 3), M('Flagyl 400mg', '1+1+1', 'Tablet', 'After meal', 5)], '', 'Boiled water only, light food', 3],
    ['Skin allergy', 'Itching, red spots', [M('Softin 10mg', '0+0+1', 'Tablet', 'At bedtime', 7), M('Betnovate-N Cream', '1+0+1', 'Apply', '', 7)], '', 'Do not scratch, use mild soap', 7]];
  T1.forEach(([name, , meds, tests, advice], i) => put('template', { id: 't' + i, name, dx: name, meds, tests, advice }));
  const NM = ['Ahmed Raza', 'Bilal Hussain', 'Usman Tariq', 'Hamza Ali', 'Kashif Mehmood', 'Imran Shah', 'Rashid Mahmood', 'Nadeem Akhtar', 'Shahid Iqbal', 'Tariq Jameel', 'Waqas Ahmed', 'Asad Khan'], NF = ['Ayesha Bibi', 'Fatima Noor', 'Sadia Parveen', 'Nasreen Akhtar', 'Rabia Aslam', 'Hina Khalid', 'Zainab Malik', 'Shazia Kausar', 'Maryam Javed', 'Bushra Naz', 'Iqra Saeed', 'Kiran Shehzadi'], KM = ['Ali Hassan', 'Abdullah', 'Zayan Ahmed', 'Umar Farooq'], KF = ['Anaya', 'Hoorain', 'Eshal Fatima', 'Minahil'];
  const P = []; const mk = (name, sex, age, kid) => { const i = P.length; P.push(put('patient', { id: 'p' + i, mr: 1001 + i, name, sex, dob: dobFrom(age, 'y'), kid, phone: '03' + (10 + rnd(40)) + '-' + (1000000 + rnd(8999999)), address: 'Faisalabad', blood: ['A+', 'B+', 'O+', 'AB+', ''][rnd(5)], allergy: i % 9 === 1 ? 'Penicillin' : '', chronic: !kid && i % 5 === 2 ? 'Sugar, BP' : '' })); };
  NM.forEach((n, i) => { mk(n, 'M', 22 + rnd(48)); mk(NF[i], 'F', 20 + rnd(45)); }); KM.forEach((n, i) => { mk(n, 'M', 2 + rnd(9), 1); mk(KF[i], 'F', 2 + rnd(9), 1); });
  const now = new Date(), today = dayKey(); let id = 0;
  const visit = (back, tok, doc, p, k, status, time) => {
    const date = dayAdd(today, -back), last = list('visit').some(v => v.patId === p.id && v.docId === doc.id && v.date < date && dayDiff(v.date, date) <= doc.fuDays), t = T1[k], svc = !rnd(4) && back >= 0 ? [SV[rnd(SV.length)]].map(([name, price]) => ({ name, price, qty: 1 })) : [];
    const v = put('visit', { id: 'v' + (++id), patId: p.id, docId: doc.id, date, time: time || '', token: tok, type: last ? 'Follow-up' : 'New', cc: t[1], fee: last ? doc.fuFee : doc.fee, disc: rnd(12) ? 0 : 200, services: svc, vit: back < 0 ? {} : { bp: p.kid ? '' : (k === 4 ? 150 : 110 + rnd(20)) + '/' + (k === 4 ? 95 : 70 + rnd(15)), pulse: String(72 + rnd(20)), temp: k < 2 || k === 5 ? String(100 + rnd(3)) : '98.6', wt: String(p.kid ? 10 + rnd(20) : 55 + rnd(35)), sugar: k === 3 ? String(180 + rnd(90)) : '', spo2: '' }, status, created: new Date(date + 'T10:00').getTime() + tok * 9e5, by: 'Reception' });
    VER++; const tot = visTotal(v), paid = back < 0 ? 0 : rnd(10) ? tot : Math.round(tot / 2 / 100) * 100; if (paid) put('payment', { id: 'y' + id, visitId: v.id, patId: p.id, amount: paid, method: ['Cash', 'Cash', 'Cash', 'JazzCash', 'EasyPaisa'][rnd(5)], date, by: 'Reception' });
    if (status === 'done') put('rx', { id: v.id, date, patId: p.id, docId: doc.id, token: tok, name: p.name, phone: p.phone, doctor: drName(doc), cc: t[1], dx: t[0], meds: t[2].map(m => Object.assign({}, m)), tests: t[3], advice: t[4], fu: t[5] ? dayAdd(date, t[5]) : '', send: true });
  };
  const kids = P.filter(p => p.kid), adults = P.filter(p => !p.kid), D = ['d1', 'd2', 'd3'].map(x => db.doctor[x]);
  const pick = (d, used) => { const a = d.id === 'd2' ? kids : adults; let p, n = 0; do p = a[rnd(a.length)]; while (used[p.id] && n++ < 40); used[p.id] = 1; return p; };
  const kase = d => d.id === 'd2' ? 5 : d.id === 'd3' ? 7 : [0, 1, 2, 3, 4, 6][rnd(6)];
  for (let back = 30; back >= 1; back--) { if (new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).getDay() === 0) continue; const used = {}; D.forEach(d => { const n = d.id === 'd1' ? 5 + rnd(5) : 2 + rnd(3); for (let k = 1; k <= n; k++) visit(back, k, d, pick(d, used), kase(d), 'done'); }); }
  const used = {}; D.forEach((d, j) => { const n = [8, 5, 3][j], dn = [4, 1, 0][j]; for (let k = 1; k <= n; k++) visit(0, k, d, pick(d, used), kase(d), k <= dn ? 'done' : j === 0 && k === dn + 1 ? 'in' : 'waiting'); });
  D.forEach((d, j) => { for (let k = 1; k <= [3, 2, 2][j]; k++) visit(-1, k, d, pick(d, used), kase(d), 'booked', pad([10, 16, 18][j]) + ':' + pad(k * 15)); }); visit(-4, 1, D[0], adults[3], 3, 'booked', '11:00');
  P.forEach(p => { delete p.kid; });
  [['Rent', 45000, 25], ['Electricity', 12500, 18], ['Salary', 25000, 21], ['Medicine & supplies', 8200, 9], ['Cleaning', 1500, 5], ['Tea / Food', 650, 0]].forEach(([cat, amount, b], i) => put('expense', { id: 'e' + i, cat, amount, date: dayAdd(today, -b), note: '', by: 'Owner' }));
  const vv = db.visit.v3; Object.assign(vv, { status: 'void', voidReason: 'Wrong entry', voidBy: 'Owner', voidAt: vv.created });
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
  DEMO = !!ctx.business.demo;
  KEY = LS + 'data_' + (DEMO ? 'demo_' : '') + HUB.bid;
  if (DEMO) { await import('../module-admin.js').then(m=>m.demoNewDay('cl', ctx, [LS + 'draft_*', LS + 'given_' + HUB.bid])).catch(()=>false); demoOpen(ctx.business.name); document.body.insertAdjacentHTML('afterbegin', '<div class="demoBar">' + T('DEMO: sample data, saved only on this phone') + '</div>'); demoButton(ctx.business.name); }
  else { loadDb(); if (!db.setting.name && ctx.business.name) db.setting.name = ctx.business.name; }
  PHARM = !!(ctx.modules || []).find(x => x.code === 'ph' && x.status === 'active');
  loadPharm();
  $('dUser').textContent = ctx.business.name || '';
  render(); $('hubWait').classList.remove('show'); armBack();
  if (!DEMO) Cloud.start();
}
// Alag link (?app=) par demo ka bhi asli logout, warna hub app ko dobara khol deta hai (Irum 27 Dec)
async function hubLogout() { menu(false); if (!DEMO || sessionStorage.getItem('qsh_only')) { try { await Promise.race([Cloud.sync(), new Promise(r => setTimeout(r, 6000))]); } catch (e) { } try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } } location.replace('../'); }
applyStatic();
if (!window.CL_TEST) hubBoot();
