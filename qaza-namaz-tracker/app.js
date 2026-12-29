// Qaza Namaz Tracker – Qureshi Software Hub module (hub code qn, tables qaza_namaz_*)
// Purani app (qureshisoftwarehub/qaza-namaz-tracker web/app.js) se port. Hisaab wahi (calc.js).
// Platform login: is page par alag login nahi. Har login ka hisaab alag (user_id) aur private.
// Offline: data phone par (localStorage), nayi entries line (queue) mein, internet par online.
import { prayerTimes, makruhNow } from "./times.js";
import { PRAYERS, ITEMS, isShown, nameOf, parseDate, computeTotals, balances, dateKey, fmt, startOfDay } from "./calc.js";
// Zubaan: default English. Client chahe to Roman Urdu (button). L(english, roman)
const LANG = (() => { try { return localStorage.getItem("qaza_lang") || "en"; } catch { return "en"; } })();
const L = (en, ro) => QshSay(LANG, en, ro);
{ const r = ITEMS.find((i) => i.id === "roza"); if (r) r.name = L("Fasts", "Rozay"); }

const $ = (id) => document.getElementById(id);
const APP_VIEWS = ["setup", "review", "dashboard", "add", "history", "settings"];
const ALL_VIEWS = ["loading", "msg", ...APP_VIEWS];
const NAV_VIEWS = ["dashboard", "add", "history", "settings"];
const CFG_KEY = "qsh_cfg", CTX_KEY = "qsh_qn_ctx";

function show(view) {
  for (const v of ALL_VIEWS) $("view-" + v).hidden = v !== view;
  const inApp = APP_VIEWS.includes(view);
  $("nav").hidden = !NAV_VIEWS.includes(view);
  $("topbar").hidden = !inApp;
  $("brand").classList.toggle("compact", inApp);
  document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.nav === view));
  window.scrollTo(0, 0);
}

function say(text, type = "info") {
  const box = $("message");
  if (!text) { box.hidden = true; box.textContent = ""; return; }
  box.textContent = text;
  box.className = "notice" + (type === "error" ? " error" : "");
  box.hidden = false;
}

function hubMsg(title, text, buttons) {
  $("msg-title").textContent = title;
  $("msg-text").textContent = text;
  const b = $("msg-btns"); b.replaceChildren();
  for (const [label, fn] of buttons || [[L("Go to Home page", "Home page par jayein"), () => location.href = "../"]]) {
    const x = el("button", "btn", label); x.type = "button"; x.addEventListener("click", fn); b.append(x);
  }
  show("msg");
}

function friendly(err) {
  const m = (err && err.message) || String(err);
  if (/network|fetch/i.test(m)) return L("Could not connect to the internet. Please check your connection.", "Internet se rabta nahi ho saka. Connection check karein.");
  if (/row-level security|permission denied/i.test(m)) return L("This could not be done right now (license off or ended). Please contact Qureshi Software Hub.", "Ye kaam abhi nahi ho saka (license band ya khatam). Qureshi Software Hub se rabta karein.");
  if (/check constraint/i.test(m)) return L("One of the numbers is not right. Please close the app and open it again.", "Koi number theek nahi. App band kar ke dobara kholein.");
  return L("Something went wrong: ", "Masla aa gaya: ") + m;
}

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
const timeOf = (iso) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const dateLabel = (key) => {
  const today = dateKey(new Date());
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (key === today) return L("Today", "Aaj");
  if (key === dateKey(y)) return L("Yesterday", "Kal");
  const [yy, mm, dd] = key.split("-").map(Number);
  return new Date(yy, mm - 1, dd).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* jagah khatam */ } };

async function busy(btn, fn) {
  if (btn.disabled) return;
  btn.disabled = true;
  try { await fn(); } finally { btn.disabled = false; }
}

let sb = null;
const HUB = { ctx: null, bid: null, uid: null, demo: false };
const state = { entries: [], daily: {}, pending: {}, showUndone: false, bal: null, addItem: "fajr", range: "day", review: null };
let queue = [];            // [{t:'e', row}] ya [{t:'d', row}] jo abhi online nahi gaye
let flushing = null;

// ---------- phone par data ----------
const K = (name) => `qsh_qn_${name}_${HUB.uid}`;
function saveLocal() {
  lsSet(K("entries"), state.entries);
  lsSet(K("daily"), state.daily);
  lsSet(K("queue"), queue);
}
function recompute() {
  state.entries.sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : a.recorded_at > b.recorded_at ? -1 : 0));
  state.bal = balances(state.entries, dateKey(new Date()));
}
// Ek namaz ki had se zyada ginti (40,000 din = taqreeban 110 saal). Server 100,000 se bari ginti leta hi nahi:
// ek aisi entry line mein ho to us ke peeche saari entries ruk jati hain (29 Dec, naye login par hua).
const MAX_COUNT = 40000, SERVER_MAX = 100000;
const tooBig = (name, n) => L(`${name}: ${fmt(n)} is too big. 40,000 days are about 110 years. Please write the right number.`, `${name}: ${fmt(n)} bohat zyada hai. 40,000 din taqreeban 110 saal hote hain. Sahi number likhein.`);
// Phone ki line mein pehle se phansi hui ghalat ginti nikaalo (online kabhi nahi gayi). Wapas: true = shuru ka hisaab dobara likhna hai
function dropBadQueue() {
  const isBad = (r) => !Number.isInteger(r.delta) || r.delta === 0 || Math.abs(r.delta) > SERVER_MAX;
  const ents = queue.filter((q) => q.t === "e").map((q) => q.row);
  const bad = new Set(ents.filter(isBad).map((r) => r.id));
  if (!bad.size) return false;
  for (let n = -1; n !== bad.size;) { n = bad.size; for (const r of ents) if (bad.has(r.related_entry_id)) bad.add(r.id); }
  const redo = ents.some((r) => bad.has(r.id) && (r.kind === "initial" || r.kind === "correction"));
  queue = queue.filter((q) => q.t !== "e" || !bad.has(q.row.id));
  state.entries = state.entries.filter((e) => !bad.has(e.id));
  if (redo) lsSet(K("redo"), 1);
  recompute(); saveLocal();
  return redo;
}
const dKey = (day, prayer) => day + "|" + prayer;
const todayStatus = (prayer) => state.daily[dKey(dateKey(new Date()), prayer)];

function syncBadge() {
  const s = $("sync");
  if (HUB.demo) { s.textContent = "Demo"; s.className = "sync off"; return; }
  if (!navigator.onLine) { s.textContent = "Offline" + (queue.length ? ` · ${queue.length} ${L("pending", "baqi")}` : ""); s.className = "sync off"; return; }
  s.textContent = queue.length ? `${queue.length} ${L("saving…", "save ho rahi…")}` : L("✓ Saved online", "✓ Online save");
  s.className = "sync" + (queue.length ? " off" : "");
}

// ---------- online ----------
async function flush() {
  if (HUB.demo || !navigator.onLine || !queue.length) { syncBadge(); return true; }
  if (flushing) return flushing;
  flushing = (async () => {
    try {
      while (queue.length) {
        const batch = queue.slice(0, 200);
        const ents = batch.filter((q) => q.t === "e").map((q) => q.row);
        const days = batch.filter((q) => q.t === "d").map((q) => q.row);
        if (ents.length) {
          const { error } = await sb.from("qaza_namaz_entries").upsert(ents, { onConflict: "id", ignoreDuplicates: true });
          if (error) throw error;
        }
        if (days.length) {
          const { error } = await sb.from("qaza_namaz_daily_status").upsert(days, { onConflict: "user_id,day,prayer" });
          if (error) throw error;
        }
        queue = queue.slice(batch.length);
        saveLocal();
      }
      return true;
    } catch (err) {
      if (!/network|fetch/i.test(err.message || "")) say(L("Could not save online: ", "Online save nahi hua: ") + friendly(err), "error");
      return false;
    } finally { flushing = null; syncBadge(); }
  })();
  return flushing;
}

// Server se taaza data (line mein padi entries bhi saath rakhein)
async function pull() {
  if (HUB.demo || !navigator.onLine) return false;
  const all = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("qaza_namaz_entries")
      .select("id,item,kind,delta,related_entry_id,note,recorded_at,for_day,device_id")
      .eq("user_id", HUB.uid).order("recorded_at", { ascending: false }).order("id").range(from, from + 999);
    if (error) throw error;
    all.push(...data);
    if (data.length < 1000) break;
  }
  const since = new Date(); since.setDate(since.getDate() - 800);
  const { data: d, error: de } = await sb.from("qaza_namaz_daily_status").select("day,prayer,status")
    .eq("user_id", HUB.uid).gte("day", dateKey(since));
  if (de) throw de;
  const have = new Set(all.map((e) => e.id));
  for (const q of queue) if (q.t === "e" && !have.has(q.row.id)) all.push(q.row);
  const daily = {};
  for (const r of d) daily[dKey(r.day, r.prayer)] = r.status;
  for (const q of queue) if (q.t === "d") daily[dKey(q.row.day, q.row.prayer)] = q.row.status;
  state.entries = all; state.daily = daily;
  recompute(); saveLocal();
  return true;
}

// App shuru hone ke din se kal tak jin namazon ka haal darj nahi, woh qaza mein (sirf online, line khaali ho to)
async function fillMissedDays() {
  if (HUB.demo || !navigator.onLine || queue.length) return 0;
  const inits = state.entries.filter((e) => e.kind === "initial");
  if (!inits.length) return 0;
  const start = inits.map((e) => dateKey(e.recorded_at)).sort()[0];
  const today = dateKey(new Date());
  if (start >= today) return 0;
  const { data, error } = await sb.rpc("qaza_namaz_fill_missed_days", { p_start: start, p_today: today });
  if (error) return 0;
  return data || 0;
}

// Demo account: pichle dinon ke "missed" phone par hi
function fillMissedDemo() {
  const inits = state.entries.filter((e) => e.kind === "initial");
  if (!inits.length) return 0;
  const startKey = inits.map((e) => dateKey(e.recorded_at)).sort()[0];
  const today = dateKey(new Date());
  let n = 0; const rows = [];
  for (let d = parseDate(startKey); dateKey(d) < today; d.setDate(d.getDate() + 1)) {
    const k = dateKey(d);
    for (const p of PRAYERS) if (!state.daily[dKey(k, p.id)]) {
      state.daily[dKey(k, p.id)] = "missed";
      rows.push({ item: p.id, kind: "missed", delta: 1, for_day: k, note: L("Not prayed (auto)", "Ada nahi ki (khud)"), device_id: "auto" }); n++;
    }
  }
  if (rows.length) addEntries(rows);
  return n;
}

function addEntries(rows) {
  const now = new Date().toISOString();
  for (const r of rows) {
    const row = { id: uuid(), business_id: HUB.bid, user_id: HUB.uid, recorded_at: now, device_id: "web", related_entry_id: null, note: null, for_day: null, ...r };
    state.entries.push(row);
    if (!HUB.demo) queue.push({ t: "e", row });
  }
  recompute(); saveLocal(); syncBadge();
}
async function insertEntries(rows) { addEntries(rows); flush(); }

function setDaily(day, prayer, status) {
  state.daily[dKey(day, prayer)] = status;
  if (!HUB.demo) queue.push({ t: "d", row: { user_id: HUB.uid, business_id: HUB.bid, day, prayer, status, updated_at: new Date().toISOString() } });
  saveLocal();
}

// ================= AUQAAT, ZAWAL, AZAN (Irum, 23 Dec) =================
const LOC_KEY = "qsh_qn_location";
let loc = lsGet(LOC_KEY, null), times = null, timesDay = null;
const hm = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
function askLocation(force) {
  if (!navigator.geolocation || (loc && !force)) return;
  navigator.geolocation.getCurrentPosition((p) => {
    loc = { lat: p.coords.latitude, lng: p.coords.longitude, auto: true }; lsSet(LOC_KEY, loc); times = null; tickTimes(); renderTimes();
    if (force) say(L("Location updated ✓ Prayer times are for your place now.", "Location le li ✓ Ab auqaat aap ki jagah ke hain."));
  }, () => { if (force) say(L("Location not allowed. Times are for Karachi.", "Location ki ijazat nahi mili. Auqaat Karachi ke hain."), "error"); }, { timeout: 15000, maximumAge: 86400000 });
}
function getTimes() {
  const k = dateKey(new Date());
  if (!times || timesDay !== k) { const l = loc || { lat: 24.86, lng: 67.01 }; times = prayerTimes(new Date(), l.lat, l.lng); timesDay = k; }
  return times;
}
function nextPrayer(t, now = new Date()) {
  for (const p of PRAYERS) if (t[p.id] > now) return p.id;
  return null;
}
function renderTimes() {
  const box = $("t-times"); if (!box) return;
  const t = getTimes(), nx = nextPrayer(t);
  box.replaceChildren();
  for (const p of PRAYERS) {
    const c = el("div", "tm" + (p.id === nx ? " next" : "")); c.style.setProperty("--pc", COLORS[p.id]);
    c.append(el("small", null, p.name), el("b", null, hm(t[p.id])));
    box.append(c);
  }
  const note = el("p", "muted small-left tm-note", (loc ? "" : L("Times for Karachi. ", "Auqaat Karachi ke. ")) + L(`Sunrise ${hm(t.sunrise)} · Zawal ${hm(new Date(t.zuhr.getTime() - 12 * 60000))}`, `Tulu ${hm(t.sunrise)} · Zawal ${hm(new Date(t.zuhr.getTime() - 12 * 60000))}`));
  box.append(note);
}
const AZAN = ["اللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ", "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ", "أَشْهَدُ أَنَّ مُحَمَّدًا رَّسُولُ اللّٰهِ", "حَيَّ عَلَى الصَّلَاةِ", "حَيَّ عَلَى الْفَلَاحِ", "اللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ", "لَا إِلٰهَ إِلَّا اللّٰهُ"];
let audioCtx = null;
// Azan ki awaaz: "Beautiful adhan" (Wikimedia Commons, CC0). Browser pehle tap ke baghair awaaz nahi chalne deta, is liye pehle tap par "unlock".
const azanAudio = new Audio("azan.mp3"); azanAudio.preload = "auto";
let azanUnlocked = false;
document.addEventListener("click", () => {
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch { /* */ }
  if (!azanUnlocked && $("azan").hidden) { azanUnlocked = true; azanAudio.muted = true; azanAudio.play().then(() => { azanAudio.pause(); azanAudio.currentTime = 0; azanAudio.muted = false; }).catch(() => { azanAudio.muted = false; azanUnlocked = false; }); }
}, { capture: true });
function playAzan() { azanAudio.muted = false; azanAudio.currentTime = 0; azanAudio.play().catch(() => chime()); }
function chime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5], t0 = audioCtx.currentTime + 0.05;
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + i * 0.45); g.gain.linearRampToValueAtTime(0.25, t0 + i * 0.45 + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.45 + 1.6);
      o.connect(g).connect(audioCtx.destination); o.start(t0 + i * 0.45); o.stop(t0 + i * 0.45 + 1.7);
    });
  } catch { /* awaaz band */ }
}
function showAzan(pid) {
  const lines = [...AZAN];
  if (pid === "fajr") lines.splice(5, 0, "الصَّلَاةُ خَيْرٌ مِّنَ النَّوْمِ");
  $("azan-title").textContent = L(`${nameOf(pid)} time has started`, `${nameOf(pid)} ka waqt shuru ho gaya`);
  $("azan-ar").replaceChildren(...lines.map((x) => el("p", null, x)));
  $("azan").style.setProperty("--pc", COLORS[pid]);
  $("azan").hidden = false;
  playAzan();
  if ("Notification" in window && Notification.permission === "granted") { try { new Notification(`${nameOf(pid)} — Qaza Namaz Tracker`, { body: "اللّٰهُ أَكْبَرُ", icon: "app-icon-192.png" }); } catch { /* */ } }
}
$("azan-close").addEventListener("click", () => { $("azan").hidden = true; azanAudio.pause(); });
function tickTimes() {
  const t = getTimes(), now = new Date();
  // zawal / makruh: laal nishani
  const m = makruhNow(t, now), box = $("makruh");
  document.body.classList.toggle("makruh-on", !!m);
  if (m) {
    const what = { sunrise: L("Sunrise", "Tulu-e-Aftab"), zawal: L("Zawal", "Zawal"), sunset: L("Sunset", "Ghuroob-e-Aftab") }[m.kind];
    box.textContent = L(`⚠ ${what} time: do not pray now (until ${hm(m.until)})`, `⚠ ${what} ka waqt: abhi namaz na parhein (${hm(m.until)} tak)`);
    box.hidden = false;
  } else box.hidden = true;
  // azan: waqt shuru hone ke 3 minute ke andar, ek dafa
  for (const p of PRAYERS) {
    const st = t[p.id], key = "qsh_qn_azan_" + dateKey(now) + "_" + p.id;
    if (now >= st && now - st < 3 * 60000 && !lsGet(key, false)) { lsSet(key, true); showAzan(p.id); break; }
  }
  renderTimes();
}

// ================= LAST LOGIN (Irum, 22 Dec) =================
// Sab se upar: pichli dafa app kab kholi thi, taake pata chale kitne din ki namazein darj karni hain.
async function showLastOpened() {
  const now = new Date().toISOString();
  let prev = lsGet(K("lastopen"), null);
  if (!HUB.demo && navigator.onLine) {
    try {
      const { data } = await sb.from("qaza_namaz_profiles").select("last_opened_at").eq("user_id", HUB.uid).maybeSingle();
      if (data && data.last_opened_at && (!prev || data.last_opened_at > prev)) prev = data.last_opened_at;
      sb.from("qaza_namaz_profiles").upsert({ user_id: HUB.uid, business_id: HUB.bid, last_opened_at: now }, { onConflict: "user_id" }).then(() => {});
    } catch { /* offline */ }
  }
  lsSet(K("lastopen"), now);
  const box = $("last-open");
  if (!prev) { box.textContent = L("Last login: this is your first time", "Aakhri login: pehli dafa"); box.className = "last-open"; box.hidden = false; return; }
  const d = new Date(prev);
  const when = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + ", " + timeOf(prev);
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86400000);
  const ago = days <= 0 ? L("today", "aaj") : days === 1 ? L("yesterday", "kal") : L(`${days} days ago`, `${days} din pehle`);
  box.replaceChildren();
  box.append(el("b", null, L("Last login: ", "Aakhri login: ")), document.createTextNode(`${when} (${ago})`));
  if (days >= 2) box.append(el("small", null, L(`You did not open the app for ${days - 1} day(s). Check and mark the prayers of those days.`, `${days - 1} din app nahi kholi. Un dinon ki namazein check kar ke darj karein.`)));
  box.className = "last-open" + (days >= 2 ? " late" : "");
  box.hidden = false;
}

// ================= SHURU =================
async function start() {
  let cfg = null;
  try { const r = await fetch("../config.json?" + Date.now(), { cache: "no-store" }); if (r.ok) { cfg = await r.json(); lsSet(CFG_KEY, cfg); } } catch { /* offline */ }
  if (!cfg) cfg = lsGet(CFG_KEY, null);
  const mc = cfg && ((cfg.modules && cfg.modules.qn && cfg.modules.qn.url && cfg.modules.qn) || cfg.core);
  if (!mc || !mc.url || !mc.key || !window.supabase) return hubMsg(L("Check internet", "Internet check karein"), L("App settings did not load. Turn on the internet and open again.", "App ki setting load nahi hui. Internet on kar ke dobara kholein."), [[L("Try again", "Dobara koshish"), () => location.reload()]]);
  sb = window.supabase.createClient(mc.url, mc.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace("../?m=qn");
  let ctx = null;
  if (navigator.onLine) { const { data, error } = await sb.rpc("hub_my_context"); if (!error && data) { ctx = data; lsSet(CTX_KEY, ctx); } }
  if (!ctx) ctx = lsGet(CTX_KEY, null);
  if (!ctx) return hubMsg(L("Check internet", "Internet check karein"), L("Internet is needed to open the app the first time.", "Pehli dafa kholne ke liye internet zaroori hai."), [[L("Try again", "Dobara koshish"), () => location.reload()]]);
  if(ctx.super_admin)return import('../module-admin.js').then(m=>m.show(sb,'qn')).catch(e=>alert('Admin page did not open: '+e.message));
  if (ctx.no_account || !ctx.business) return location.replace("../");
  const m = (ctx.modules || []).find((x) => x.code === "qn");
  if (!ctx.business.active || ctx.member_active === false) return hubMsg(L("Account is off", "Account band hai"), L("Your account is off right now. Please contact Qureshi Software Hub.", "Aap ka account abhi band hai. Qureshi Software Hub se rabta karein."));
  if (!m || m.status === "none") return hubMsg(L("Module not found", "Module nahi mila"), L("To get this module, please contact Qureshi Software Hub.", "Ye module lene ke liye Qureshi Software Hub se rabta karein."));
  if (m.status === "off") return hubMsg(L("Module is off", "Module band hai"), L("This module is off right now. Please contact Qureshi Software Hub.", "Ye module abhi band hai. Qureshi Software Hub se rabta karein."));
  if (m.status === "expired" || (m.expires_on && m.expires_on < dateKey(new Date()))) return hubMsg(L("License ended", "License khatam"), L("Your license has ended. Please pay your fee and renew the license.", "License khatam, renew karwayein. Apni fee jama karwa kar license renew karwayein."));

  HUB.ctx = ctx; HUB.bid = ctx.business.id; HUB.uid = ss.session.user.id; HUB.demo = !!ctx.business.demo;
  $("demo-bar").hidden = !HUB.demo;
  if (HUB.demo) await import('../module-admin.js').then(m=>m.demoNewDay('qn',ctx,[K("entries"),K("daily"),K("queue"),setupKey()])).catch(()=>false);
  // doosre login ka purana data is phone par na dikhe: har login ki apni keys (user id ke saath)
  state.entries = lsGet(K("entries"), []) || [];
  state.daily = lsGet(K("daily"), {}) || {};
  queue = lsGet(K("queue"), []) || [];
  recompute();
  dropBadQueue();
  showLastOpened();
  askLocation(false); tickTimes(); setInterval(tickTimes, 20000);
  if ("Notification" in window && Notification.permission === "default") document.addEventListener("click", () => Notification.requestPermission().catch(() => {}), { once: true });

  window.addEventListener("online", async () => { if (await flush()) { await pull().catch(() => {}); refresh(); } });
  window.addEventListener("offline", syncBadge);
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { flushAll(); return; }
    if (await flush()) { await pull().catch(() => {}); refresh(); }
  });
  setInterval(async () => { if (await flush()) { await pull().catch(() => {}); refresh(); } }, 60000);

  const hadLocal = state.entries.length > 0;
  if (!hadLocal && !HUB.demo) {
    show("loading");
    try { await flush(); if (await pull()) lsSet(K("pulled"), 1); }
    catch (err) { if (!lsGet(K("pulled"), 0)) return hubMsg(L("Data did not load", "Data load nahi hua"), L("Check the internet and open again. (", "Internet check kar ke dobara kholein. (") + friendly(err) + ")", [[L("Try again", "Dobara koshish"), () => location.reload()]]); }
  }
  enterApp(hadLocal);
}

async function enterApp(background) {
  say(""); syncBadge();
  if (lsGet(K("redo"), 0)) return openSetup();
  if (!background && !state.entries.some((e) => e.kind === "initial")) return openSetup();
  if (!state.entries.some((e) => e.kind === "initial") && background) {
    // phone par purana data tha magar shuru ka hisaab nahi: online se check
    try { await flush(); await pull(); } catch { /* */ }
    if (!state.entries.some((e) => e.kind === "initial")) return openSetup();
  }
  renderDashboard(); show("dashboard");
  let added = 0;
  try {
    if (HUB.demo) added = fillMissedDemo();
    else {
      if (background) { await flush(); await pull(); }
      added = await fillMissedDays();
      if (added) await pull();
    }
  } catch { /* agli dafa */ }
  refresh();
  if (added) say(L(`${fmt(added)} prayers from past days that were not marked have been added to qaza.`, `Pichle dinon ki ${fmt(added)} namazein jin ka haal darj nahi tha, qaza mein shamil kar di gayi hain.`));
}

function refresh() {
  if (!state.bal) return;
  if (!$("view-dashboard").hidden) renderDashboard();
  else if (!$("view-history").hidden) renderHistory();
  else if (!$("view-add").hidden) renderAdd();
  syncBadge();
}

// ================= SETUP =================
const setupForm = $("form-setup");
setupForm.addEventListener("change", () => { $("haiz-box").hidden = setupForm.gender.value !== "female"; });
// Paidaish ki tareekh: phone ka calendar nahi, apne teen khane (29 Dec: ek phone ka calendar 1993 ko 1193 bana raha tha,
// jis se 300,000 qaza ban gayi). setupForm.dob mein wahi YYYY-MM-DD rehta hai.
const dobD = $("dob-d"), dobM = $("dob-m"), dobY = $("dob-y");
{
  const opt = (v, t) => { const o = el("option", null, t); o.value = v; return o; }, p2 = (n) => String(n).padStart(2, "0");
  dobD.append(opt("", L("Day", "Din"))); for (let i = 1; i <= 31; i++) dobD.append(opt(p2(i), String(i)));
  const en = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const ro = ["Janwari", "Farwari", "March", "April", "Mai", "Joon", "Julai", "Agast", "Sitambar", "Aktubar", "Navambar", "Disambar"];
  dobM.append(opt("", L("Month", "Mahina"))); en.forEach((m, i) => dobM.append(opt(p2(i + 1), L(m, ro[i]))));
  dobY.placeholder = L("Year", "Saal");
  const digits = (s) => s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (c) => c.charCodeAt(0) & 15).replace(/\D/g, ""); // ۱۹۹۳ = 1993
  const sync = () => {
    const y = digits(dobY.value); if (dobY.value !== y) dobY.value = y;
    const iso = `${y}-${dobM.value}-${dobD.value}`, d = parseDate(iso);
    setupForm.dob.value = d && dateKey(d) === iso ? iso : ""; // 31 February jaisi tareekh nahi
  };
  for (const x of [dobD, dobM, dobY]) x.addEventListener("input", sync);
}
function setDob(iso) {
  const ok = parseDate(iso) && +iso.slice(0, 4) >= 1900; // pehle se save ghalat saal wapas na aaye
  setupForm.dob.value = ok ? iso : "";
  [dobY.value, dobM.value, dobD.value] = ok ? iso.split("-") : ["", "", ""];
}
const setupKey = () => "qsh_qn_setup_" + HUB.uid;   // DOB, gender, haiz: sirf is phone par

function openSetup() {
  const saved = lsGet(setupKey(), null);
  if (saved) {
    setDob(saved.dob || "");
    setupForm.gender.value = saved.gender || "male";
    setupForm.startAge.value = saved.startAge || 10;
    setupForm.haizDays.value = saved.haizDays ?? 7;
  }
  $("haiz-box").hidden = setupForm.gender.value !== "female";
  say(""); show("setup");
  if (lsGet(K("redo"), 0)) say(L("A number in your starting count was too big, so it could not be saved. Please check your count once more and save it.", "Shuru ke hisaab mein ek number bohat bara tha, is liye save nahi hua. Apna hisaab ek dafa dobara dekh kar save karein."));
}

setupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const dob = parseDate(setupForm.dob.value);
  const startAge = parseInt(setupForm.startAge.value, 10);
  const gender = setupForm.gender.value;
  const haizDays = parseInt(setupForm.haizDays.value, 10) || 0;
  if (!dob) return say(L("Please write the correct day, month and year of your Date of Birth.", "Paidaish ka din, mahina aur saal theek likhein."), "error");
  if (dob > new Date()) return say(L("Date of Birth cannot be after today.", "Paidaish ki tareekh aaj ke baad ki nahi ho sakti."), "error");
  if (dob.getFullYear() < 1900) return say(L("Please check the year of your Date of Birth.", "Paidaish ka saal dobara dekhein."), "error");
  if (!(startAge >= 1 && startAge <= 30)) return say(L("Start age must be between 1 and 30.", "Start age 1 se 30 ke darmiyan likhein."), "error");
  if (gender === "female" && (haizDays < 0 || haizDays > 15)) return say(L("Haiz days must be between 0 and 15.", "Haiz ke din 0 se 15 ke darmiyan likhein."), "error");
  const t = computeTotals({ dob, startAge, gender, haizDays });
  if (t.days <= 0) return say(L("By this start age, counting has not started yet.", "Is start age ke hisaab se ginti abhi shuru nahi hui."), "error");
  lsSet(setupKey(), { ...(lsGet(setupKey(), null) || {}), dob: setupForm.dob.value, gender, startAge, haizDays });
  if (!HUB.demo && navigator.onLine) {
    sb.from("qaza_namaz_profiles").upsert({ user_id: HUB.uid, business_id: HUB.bid, start_age: startAge, updated_at: new Date().toISOString() }, { onConflict: "user_id" }).then(() => {});
  }
  const startStr = t.start.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  let info = L(`Counting from ${startStr} (age ${startAge}) to today: ${fmt(t.days)} days.`, `Ginti ${startStr} (${startAge} saal) se aaj tak: ${fmt(t.days)} din.`);
  if (gender === "female") info += L(` About ${fmt(t.haizTotal)} haiz days subtracted.`, ` Haiz ke takreeban ${fmt(t.haizTotal)} din minus kiye.`);
  info += ` Ramzan: ${t.ramadanCount} (${fmt(t.ramadanDays)} ${L("days", "din")}${t.ramadanEstimated ? L(", estimate", ", andaza") : ""}).`;
  if (gender === "female" && t.ramadanHaiz) info += L(` This includes fasts of about ${fmt(t.ramadanHaiz)} haiz days.`, ` In mein haiz ke takreeban ${fmt(t.ramadanHaiz)} din ke rozay bhi shamil hain.`);
  const totals = {};
  for (const p of PRAYERS) totals[p.id] = t.prayerTotal;
  totals.roza = t.ramadanDays;
  openReview(totals, info);
});

$("btn-manual").addEventListener("click", () => {
  const totals = {};
  for (const it of ITEMS) totals[it.id] = state.bal ? state.bal.items[it.id].initial : 0;
  openReview(totals, L("Write your own estimate for each prayer and fasts in \"Total\".", "Har namaz aur rozon ka apna andaza \"Total\" mein likhein."));
});

// ================= REVIEW =================
function openReview(totals, info) {
  $("review-info").textContent = info;
  const rows = $("review-rows");
  rows.replaceChildren();
  state.review = {}; state.reviewAda = {};
  const savedAda = (lsGet(setupKey(), null) || {}).ada || {};
  for (const it of ITEMS) {
    const row = el("div", "rev-row");
    row.append(el("b", null, it.name));
    const tot = el("input"); tot.type = "number"; tot.inputMode = "numeric"; tot.min = "0"; tot.value = totals[it.id] || 0;
    tot.setAttribute("aria-label", it.name + " total");
    const ada = el("input"); ada.type = "number"; ada.inputMode = "numeric"; ada.min = "0"; ada.value = savedAda[it.id] || 0;
    ada.setAttribute("aria-label", it.name + L(" already prayed", " pehle ada"));
    const res = el("span", "num", "0");
    const recalc = () => {
      const v = Math.max(0, (parseInt(tot.value, 10) || 0) - (parseInt(ada.value, 10) || 0));
      res.textContent = fmt(v); state.review[it.id] = v; state.reviewAda[it.id] = parseInt(ada.value, 10) || 0;
    };
    for (const i of [tot, ada]) { i.max = String(MAX_COUNT); i.addEventListener("focus", () => i.select()); } // naya number purane ke saath na jure
    tot.addEventListener("input", recalc); ada.addEventListener("input", recalc);
    row.append(tot, ada, res); rows.append(row); recalc();
  }
  say(""); show("review");
}

const initialEntries = () => state.entries.filter((e) => e.kind === "initial");

$("btn-save-initial").addEventListener("click", (e) => busy(e.currentTarget, async () => {
  const target = state.review || {};
  const totalAll = Object.values(target).reduce((a, b) => a + b, 0);
  if (totalAll <= 0) return say(L("Write a number for at least one item.", "Kam az kam ek item ka number likhein."), "error");
  const big = ITEMS.find((it) => (target[it.id] || 0) > MAX_COUNT);
  if (big) { say(tooBig(big.name, target[big.id]), "error"); window.scrollTo(0, 0); return; }
  const rows = [];
  const inits = initialEntries();
  for (const it of ITEMS) {
    const want = target[it.id] || 0;
    const current = state.bal.items[it.id].initial;
    const diff = want - current;
    if (diff === 0) continue;
    const first = inits.find((x) => x.item === it.id);
    if (first) rows.push({ item: it.id, kind: "correction", delta: diff, related_entry_id: first.id, note: L("Starting count changed", "Shuru ka hisaab badla") });
    else if (want > 0) rows.push({ item: it.id, kind: "initial", delta: want });
  }
  if (rows.length) await insertEntries(rows);
  lsSet(K("redo"), null);
  lsSet(setupKey(), { ...(lsGet(setupKey(), null) || {}), ada: state.reviewAda });
  renderDashboard(); show("dashboard");
  say(inits.length ? L("Count updated ✓ (difference written in history)", "Hisaab update ho gaya ✓ (farq history mein likha gaya)") : L("Count saved ✓", "Hisaab save ho gaya ✓"));
}));

// ================= DASHBOARD =================
// + ki taps jo abhi save nahi hui (jaldi jaldi dabane par ek hi entry banti hai)
const pendingTimers = {};
function view(id) {
  const r = state.bal.items[id], p = state.pending[id] || 0;
  return { ...r, remaining: r.remaining - p, done: r.done + p, today: r.today + p };
}
function flushPending(id) {
  clearTimeout(pendingTimers[id]); delete pendingTimers[id];
  const n = state.pending[id] || 0;
  if (!n) return;
  delete state.pending[id];
  addEntries([{ item: id, kind: "completed", delta: -n }]);
  flush();
  if (!$("view-dashboard").hidden) renderDashboard();
  say(L(`${nameOf(id)} +${n} prayed, saved ✓ Remaining: ${fmt(state.bal.items[id].remaining)}`, `${nameOf(id)} +${n} Ada save ho gaya ✓ Baqi: ${fmt(state.bal.items[id].remaining)}`));
}
function flushAll() { Object.keys(state.pending).forEach(flushPending); flush(); }

// Upar hero mein gol chart: har namaz kitni baqi + % mukammal
// Har namaz ka apna rang (chart, dabbe, naam) – Irum 23 Dec
const COLORS = { fajr: "#1fa2d6", zuhr: "#f2a900", asr: "#f26b38", maghrib: "#e0457b", isha: "#5b6cf0", roza: "#2db14a" };
// Gol chart (Irum 23 Dec): har namaz ka apna rangin hissa, us ke ANDAR naam, baqi ginti aur % ada. Beech mein sirf kul baqi ginti (Irum).
function renderDonut(b, rem, pct) {
  const S = 200, cx = 100, cy = 100, RO = 98, RI = 44, RM = (RO + RI) / 2;
  const pt = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const vals = PRAYERS.map((p) => ({ id: p.id, v: Math.max(0, b[p.id].remaining) }));
  const tot = vals.reduce((x, y) => x + y.v, 0);
  let html = `<circle cx="${cx}" cy="${cy}" r="${RM}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="${RO - RI}"/>`, a0 = 0;
  for (const { id, v } of vals) {
    if (!tot || !v) continue;
    const sweep = (v / tot) * 2 * Math.PI, a1 = a0 + sweep, gap = 0.012, s0 = a0 + gap, s1 = a1 - gap;
    const big = s1 - s0 > Math.PI ? 1 : 0;
    const [x1, y1] = pt(RO, s0), [x2, y2] = pt(RO, s1), [x3, y3] = pt(RI, s1), [x4, y4] = pt(RI, s0);
    html += sweep >= 2 * Math.PI - 0.001
      ? `<circle cx="${cx}" cy="${cy}" r="${RM}" fill="none" stroke="${COLORS[id]}" stroke-width="${RO - RI}"/>`
      : `<path d="M${x1} ${y1}A${RO} ${RO} 0 ${big} 1 ${x2} ${y2}L${x3} ${y3}A${RI} ${RI} 0 ${big} 0 ${x4} ${y4}Z" fill="${COLORS[id]}"/>`;
    if (sweep > 0.5) {
      const r = b[id], pp = r.initial > 0 ? Math.round((r.done / r.initial) * 1000) / 10 : 0;
      const [tx, ty] = pt(RM, (a0 + a1) / 2);
      html += `<text x="${tx}" y="${ty}" text-anchor="middle" class="seg"><tspan x="${tx}" dy="-11" class="sn">${nameOf(id)}</tspan><tspan x="${tx}" dy="13" class="sq">${fmt(r.remaining)}</tspan><tspan x="${tx}" dy="11" class="sp">${pp}%</tspan></text>`;
    }
    a0 = a1;
  }
  html += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="cq">${fmt(rem)}</text>`;
  const svg = $("d-donut"); svg.setAttribute("viewBox", `0 0 ${S} ${S}`); svg.innerHTML = html;
}

function renderDashboard() {
  const b = {};
  for (const it of ITEMS) b[it.id] = view(it.id);
  let init = 0, rem = 0, today = 0;
  for (const p of PRAYERS) { init += b[p.id].initial; rem += b[p.id].remaining; today += b[p.id].today; }
  const done = init - rem;
  const pct = init > 0 ? (done / init) * 100 : 0;
  $("d-remaining").textContent = fmt(rem);
  $("d-done").textContent = fmt(done);
  $("d-pct").textContent = (Math.round(pct * 10) / 10) + "%";
  $("d-bar").style.width = Math.min(100, pct) + "%";
  renderDonut(b, rem, pct);
  $("d-today").textContent = fmt(today + b.roza.today);
  $("d-roza").textContent = fmt(b.roza.remaining);

  renderToday();
  const list = $("d-list"); list.replaceChildren();
  for (const it of ITEMS) {
    const r = b[it.id];
    if (it.id === "roza" && r.initial === 0) continue;
    const card = el("div", "item pr");
    card.style.setProperty("--pc", COLORS[it.id] || "#2db14a");
    const top = el("div", "item-top");
    const grow = el("div", "grow");
    const row = el("div", "item-row");
    row.append(el("b", "pr-name", it.name));
    const right = el("span");
    right.append(el("b", null, fmt(r.remaining)), document.createTextNode(L(" Left · ", " Baqi · ")), el("b", null, fmt(r.done)), document.createTextNode(L(" Done", " Ada")));
    row.append(right);
    const bar = el("div", "bar"); const fill = el("div");
    fill.style.width = (r.initial > 0 ? Math.min(100, (r.done / r.initial) * 100) : 0) + "%";
    bar.append(fill); grow.append(row, bar);
    const plus = el("button", "plus", "+"); plus.type = "button";
    plus.setAttribute("aria-label", L("Pray 1 qaza of " + it.name, it.name + " ki 1 qaza ada karein"));
    plus.disabled = r.remaining <= 0;
    if (state.pending[it.id]) plus.textContent = "+" + state.pending[it.id];
    plus.addEventListener("click", () => {
      if (view(it.id).remaining <= 0) return;
      state.pending[it.id] = (state.pending[it.id] || 0) + 1;
      clearTimeout(pendingTimers[it.id]);
      pendingTimers[it.id] = setTimeout(() => flushPending(it.id), 1500);
      renderDashboard();
      say(L(`${it.name} +${state.pending[it.id]} … (will save when you stop)`, `${it.name} +${state.pending[it.id]} … (rukte hi save ho jayega)`));
    });
    top.append(grow, plus); card.append(top); list.append(card);
  }
  const recent = $("d-recent"); recent.replaceChildren();
  const rec = state.entries.filter((e) => isShown(e.item) && e.kind !== "initial" && !isHiddenUndo(e)).slice(0, 5);
  if (!rec.length) recent.append(el("p", "muted small-left", L("No entries yet. Tap \"Add\" below.", "Abhi koi entry nahi. Neeche \"Add\" dabayein.")));
  rec.forEach((e) => recent.append(entryCard(e, true, true)));
}

// ================= AAJ KI NAMAZEIN =================
function renderToday() {
  $("t-date").textContent = "· " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  renderTimes();
  const list = $("t-list"); list.replaceChildren();
  for (const p of PRAYERS) {
    const st = todayStatus(p.id);
    const row = el("div", "today-row");
    row.style.setProperty("--pc", COLORS[p.id]);
    const nm = el("div", "nm"); nm.append(document.createTextNode(p.name + " "));
    nm.append(el("span", "st", st === "prayed" ? L("✓ Prayed", "✓ Ada") : st === "missed" ? L("✗ Missed", "✗ Qaza Mein") : L("Pending", "Baqi")));
    const ok = el("button", "pill ok" + (st === "prayed" ? " on" : ""), L("Prayed", "Ada")); ok.type = "button";
    ok.setAttribute("aria-pressed", st === "prayed"); ok.setAttribute("aria-label", p.name + L(" prayed", " ada ki"));
    const no = el("button", "pill no" + (st === "missed" ? " on" : ""), L("Missed", "Qaza")); no.type = "button";
    no.setAttribute("aria-pressed", st === "missed"); no.setAttribute("aria-label", p.name + L(" missed", " ada nahi ki"));
    ok.addEventListener("click", () => busy(ok, () => markToday(p.id, "prayed")));
    no.addEventListener("click", () => busy(no, () => markToday(p.id, "missed")));
    row.append(nm, ok, no); list.append(row);
  }
}

async function markToday(prayer, status) {
  if (todayStatus(prayer) === status) return;
  const today = dateKey(new Date());
  setDaily(today, prayer, status);
  if (status === "missed") {
    addEntries([{ item: prayer, kind: "missed", delta: 1, for_day: today, note: L("Missed today", "Aaj ada nahi ki") }]);
    say(L(`${nameOf(prayer)} added to qaza.`, `${nameOf(prayer)} qaza mein shamil ho gayi.`));
  } else {
    const m = state.entries.find((e) => e.kind === "missed" && e.item === prayer && e.for_day === today && !state.bal.undone.has(e.id));
    if (m) addEntries([{ item: prayer, kind: "undo", delta: -m.delta, related_entry_id: m.id, note: L("Prayed today", "Aaj ada ki") }]);
    say(L(`${nameOf(prayer)} prayed ✓ Masha'Allah`, `${nameOf(prayer)} Ada ✓ Masha'Allah`));
  }
  flush();
  renderDashboard();
}

// ================= ADD =================
function renderAdd() {
  const wrap = $("add-items"); wrap.replaceChildren();
  for (const it of ITEMS) {
    if (it.id === "roza" && state.bal.items.roza.initial === 0) continue;
    const c = el("button", "chip" + (state.addItem === it.id ? " active" : ""), it.name);
    c.type = "button";
    c.addEventListener("click", () => { state.addItem = it.id; renderAdd(); });
    wrap.append(c);
  }
  updateAddNumbers();
}

function updateAddNumbers() {
  const r = state.bal.items[state.addItem];
  const inp = $("add-count");
  let n = parseInt(inp.value, 10) || 0;
  if (n > r.remaining) { n = r.remaining; inp.value = n; }
  $("add-q").textContent = state.addItem === "roza" ? L("How many fasts kept?", "Kitne Rozay Rakhe?") : L(`How many ${nameOf(state.addItem)} prayed?`, `Kitni ${nameOf(state.addItem)} Ada Ki?`);
  $("add-before").textContent = fmt(r.remaining);
  $("add-after").textContent = fmt(Math.max(0, r.remaining - Math.max(0, n)));
}

$("add-inc").addEventListener("click", () => { const i = $("add-count"); i.value = (parseInt(i.value, 10) || 0) + 1; updateAddNumbers(); });
$("add-dec").addEventListener("click", () => { const i = $("add-count"); i.value = Math.max(1, (parseInt(i.value, 10) || 0) - 1); updateAddNumbers(); });
$("add-count").addEventListener("input", updateAddNumbers);

$("btn-add").addEventListener("click", (e) => busy(e.currentTarget, async () => {
  const n = parseInt($("add-count").value, 10) || 0;
  const r = state.bal.items[state.addItem];
  if (n < 1) return say(L("Write at least 1.", "Kam az kam 1 likhein."), "error");
  if (n > r.remaining) return say(L(`Only ${fmt(r.remaining)} ${nameOf(state.addItem)} are left.`, `${nameOf(state.addItem)} mein sirf ${fmt(r.remaining)} baqi hain.`), "error");
  await insertEntries([{ item: state.addItem, kind: "completed", delta: -n }]);
  $("add-count").value = 1;
  updateAddNumbers();
  say(L(`${nameOf(state.addItem)} +${n} saved ✓ Remaining: ${fmt(state.bal.items[state.addItem].remaining)}`, `${nameOf(state.addItem)} +${n} save ho gaya ✓ Baqi: ${fmt(state.bal.items[state.addItem].remaining)}`));
}));

// ================= HISTORY =================
function entryText(e) {
  const rel = e.related_entry_id ? state.entries.find((x) => x.id === e.related_entry_id) : null;
  const nm = nameOf(e.item);
  if (e.kind === "initial") return { t: L(`Starting count: ${nm} ${fmt(e.delta)}`, `Shuru ka hisaab: ${nm} ${fmt(e.delta)}`), fix: false };
  if (e.kind === "completed") { const v = effectiveOf(e); return { t: `${nm} +${fmt(v || -e.delta)}${v && v !== -e.delta ? L(" (edited)", " (badla gaya)") : ""}`, fix: false }; }
  if (e.kind === "missed") return { t: L(`${nm} added to qaza (missed ${e.for_day ? dateLabel(e.for_day) : ""})`, `${nm} qaza mein shamil (${e.for_day ? dateLabel(e.for_day) : ""} ada nahi hui)`), fix: true };
  if (e.kind === "undo" && rel && rel.kind === "missed") return { t: L(`Undo: ${nm} (${rel.for_day ? dateLabel(rel.for_day) : ""}) prayed, removed from qaza`, `Undo: ${nm} (${rel.for_day ? dateLabel(rel.for_day) : ""}) ada ki, qaza se nikali`), fix: true };
  if (e.kind === "undo") return { t: `Undo: ${nm} ${rel && rel.kind === "completed" ? "+" + fmt(-rel.delta) : ""} ${L("back to remaining", "wapas baqi mein")}`, fix: true };
  if (rel && rel.kind === "initial") return { t: `Correction: ${nm} ${L("starting count", "shuru ka hisaab")} ${e.delta > 0 ? "+" : ""}${fmt(e.delta)}`, fix: true };
  if (rel && rel.kind === "completed" && e.delta > 0) return { t: L(`Mistake fixed: ${nm} ${fmt(e.delta)} back`, `Ghalti theek: ${nm} ${fmt(e.delta)} ada wapas`), fix: true };
  return { t: `Correction: ${nm} ${e.delta > 0 ? "+" : ""}${fmt(e.delta)}`, fix: true };
}

function entryCard(e, withUndo, showDate) {
  const { t, fix } = entryText(e);
  const undone = state.bal.undone.has(e.id) || (e.kind === "completed" && effectiveOf(e) === 0);
  const card = el("div", "item" + (fix ? " fix" : "") + (undone ? " undone" : ""));
  const row = el("div", "item-row");
  const left = el("div", "grow");
  left.append(el("b", "t", t));
  let meta = timeOf(e.recorded_at) + (withUndo && !showDate ? "" : " · " + dateLabel(dateKey(e.recorded_at)));
  if (e.kind === "completed") meta += ` · ${L("effect on remaining", "baqi par asar")}: −${fmt(effectiveOf(e) || -e.delta)}`;
  if (e.kind === "undo" || e.kind === "correction" || e.kind === "missed") meta += ` · ${L("effect on remaining", "baqi par asar")}: ${e.delta > 0 ? "+" : ""}${fmt(e.delta)}`;
  if (undone) meta += L(" · undone", " · undo ho chuka");
  left.append(el("span", "muted", meta));
  row.append(left);
  if (withUndo && (e.kind === "completed" || e.kind === "missed") && !undone) {
    const acts = el("div", "acts");
    if (e.kind === "completed") {
      const ed = el("button", "mini", L("Edit", "Edit")); ed.type = "button";
      ed.addEventListener("click", () => openEdit(e, card));
      acts.append(ed);
    }
    const del = el("button", "mini danger", L("Delete", "Delete")); del.type = "button";
    del.addEventListener("click", () => busy(del, async () => {
      const amt = e.kind === "completed" ? effectiveOf(e) : -e.delta;
      if (e.kind === "completed" && amt <= 0) return;
      if (!confirm(L("Delete this entry? The count goes back to remaining.", "Ye entry delete karein? Ginti wapas baqi mein chali jayegi."))) return;
      if (e.kind === "missed" && e.for_day) setDaily(e.for_day, e.item, "prayed");
      await insertEntries([{ item: e.item, kind: "undo", delta: e.kind === "completed" ? amt : -e.delta, related_entry_id: e.id, note: "Delete" }]);
      refresh();
      say(e.kind === "missed" ? L("Deleted ✓ " + nameOf(e.item) + " removed from qaza.", "Delete ho gaya ✓ " + nameOf(e.item) + " qaza se nikal di gayi.") : L("Deleted ✓ " + nameOf(e.item) + " " + fmt(amt) + " back to remaining.", "Delete ho gaya ✓ " + nameOf(e.item) + " " + fmt(amt) + " wapas baqi mein."));
    }));
    acts.append(del);
    row.append(acts);
  }
  card.append(row);
  return card;
}

// Edit: ada ki hui ginti badlo (purani entry wahi, farq "correction" ke taur par)
function openEdit(e, card) {
  const eff = effectiveOf(e), max = eff + Math.max(0, state.bal.items[e.item].remaining);
  const box = el("div", "edit-box");
  const inp = el("input"); inp.type = "number"; inp.inputMode = "numeric"; inp.min = "0"; inp.max = String(max); inp.value = eff;
  const save = el("button", "mini ok", L("Save", "Save")); save.type = "button";
  const cancel = el("button", "mini", L("Cancel", "Wapas")); cancel.type = "button";
  box.append(el("span", "muted", nameOf(e.item) + ":"), inp, save, cancel);
  card.append(box); inp.focus();
  cancel.addEventListener("click", () => box.remove());
  save.addEventListener("click", () => busy(save, async () => {
    const m = parseInt(inp.value, 10);
    if (!(m >= 0)) return say(L("Write a number.", "Number likhein."), "error");
    if (m > max) return say(L(`Only ${fmt(max)} possible.`, `Zyada se zyada ${fmt(max)} ho sakti hain.`), "error");
    if (m === eff) { box.remove(); return; }
    if (m === 0) await insertEntries([{ item: e.item, kind: "undo", delta: eff, related_entry_id: e.id, note: "Delete" }]);
    else await insertEntries([{ item: e.item, kind: "correction", delta: eff - m, related_entry_id: e.id, note: "Edit" }]);
    refresh();
    say(L(`Saved ✓ ${nameOf(e.item)}: ${fmt(eff)} → ${fmt(m)}`, `Save ho gaya ✓ ${nameOf(e.item)}: ${fmt(eff)} → ${fmt(m)}`));
  }));
}

// Ek completed entry mein se kitna abhi baqi hai (undo/ghalti-theek ke baad)
function effectiveOf(e) {
  if (state.bal.undone.has(e.id)) return 0;
  let v = -e.delta;
  for (const x of state.entries) if (x.kind === "correction" && x.related_entry_id === e.id) v -= x.delta;
  return Math.max(0, v);
}

// Undo ho chuki entry aur khud undo wali entry: aam taur par nazar se chhupa do (record andar mehfooz)
function isHiddenUndo(e) {
  if (e.kind === "undo") return true;
  if (state.bal.undone.has(e.id)) return true;
  if (e.kind === "completed" && effectiveOf(e) === 0) return true;
  if (e.kind === "correction") {
    const rel = state.entries.find((x) => x.id === e.related_entry_id);
    if (rel && rel.kind === "completed") return true;
  }
  return false;
}

document.querySelectorAll("[data-range]").forEach((b) => b.addEventListener("click", () => {
  state.range = b.dataset.range;
  document.querySelectorAll("[data-range]").forEach((x) => x.classList.toggle("active", x === b));
  renderHistory();
}));

$("h-show-undone").addEventListener("change", (e) => { state.showUndone = e.target.checked; renderHistory(); });

function renderHistory() {
  const now = startOfDay(new Date());
  const from = new Date(now);
  if (state.range === "week") from.setDate(from.getDate() - 6);
  else if (state.range === "month") from.setDate(from.getDate() - 29);
  else if (state.range === "all") from.setFullYear(1900);
  const list = state.entries.filter((e) => isShown(e.item) && new Date(e.recorded_at) >= from && (state.showUndone || !isHiddenUndo(e)));
  let done = 0;
  for (const e of state.entries) {
    if (!isShown(e.item)) continue;
    if (e.kind === "completed") { if (new Date(e.recorded_at) >= from) done += -e.delta; continue; }
    const rel = e.related_entry_id ? state.entries.find((x) => x.id === e.related_entry_id) : null;
    if (rel && rel.kind === "completed" && new Date(rel.recorded_at) >= from) done += -e.delta;
  }
  const label = (LANG !== "en" ? { day: "Aaj", week: "Pichle 7 din", month: "Pichle 30 din", all: "Ab tak" } : { day: "Today", week: "Last 7 days", month: "Last 30 days", all: "All time" })[state.range];
  $("h-summary").textContent = L(`${label}: ${fmt(done)} prayed (after undo), ${list.length} entries.`, `${label}: ${fmt(done)} ada (undo ke baad), ${list.length} entries.`);
  const wrap = $("h-list"); wrap.replaceChildren();
  if (!list.length) { wrap.append(el("p", "muted small-left", L("No entries in this period.", "Is muddat mein koi entry nahi."))); return; }
  let lastKey = null;
  for (const e of list) {
    const k = dateKey(e.recorded_at);
    if (k !== lastKey) { wrap.append(el("p", "date-head", dateLabel(k))); lastKey = k; }
    wrap.append(entryCard(e, true));
  }
}

// ================= SETTINGS =================
function renderSettings() {
  $("s-name").textContent = (HUB.ctx && (HUB.ctx.full_name || HUB.ctx.business.name)) || "";
  $("s-user").textContent = (HUB.ctx && HUB.ctx.username) || "";
  $("s-db").textContent = HUB.demo ? L("Demo: data is only on this phone.", "Demo: data sirf is phone par hai.")
    : !navigator.onLine ? L(`Offline: ${queue.length} changes will go online when internet is back.`, `Offline: ${queue.length} tabdeeliyan internet aane par online jayengi.`)
    : queue.length ? L(`${queue.length} changes are going online…`, `${queue.length} tabdeeliyan online ja rahi hain…`) : L("All records safe online ✓", "Saara hisaab online mehfooz ✓");
}

$("btn-location").addEventListener("click", () => askLocation(true));
$("btn-hub").addEventListener("click", () => { flushAll(); location.href = "../"; });
$("btn-home").addEventListener("click", () => { flushAll(); location.href = "../"; });
$("btn-logout").addEventListener("click", async () => {
  Object.keys(state.pending).forEach(flushPending);
  await flush();
  if (queue.length && !confirm(L("Some changes have not gone online yet. Logging out will delete them. Logout anyway?", "Kuch tabdeeliyan abhi online nahi gayin. Logout karne se wo mit jayengi. Phir bhi logout?"))) return;
  [K("entries"), K("daily"), K("queue"), CTX_KEY].forEach((k) => lsSet(k, null));
  await sb.auth.signOut({ scope: "local" }).catch(() => {});
  location.replace("../");
});


// Roman Urdu chuni ho to page ki likhai (HTML) Roman mein
const RO_TEXT = {"Date of Birth": "Paidaish ki tareekh", "Gender": "Jins", "Item": "Namaz", "Total": "Kul", "Settings": "Tarteebat", "History": "Tafseel", "Add": "Shamil karein", "OK": "Theek hai", "Username:": "Username:", "Prayer Times": "Namaz Ke Auqaat", "Times are worked out for your location (Karachi method, Hanafi Asr). They can differ from your mosque by 1-2 minutes. The azan plays when the app is open.": "Auqaat aap ki location ke hisaab se nikalte hain (Karachi tareeqa, Asr Hanafi). Masjid ke waqt se 1-2 minute farq ho sakta hai. Azan tab chalti hai jab app khuli ho.", "Use My Location": "Meri Location Lein", "Keep count of your qaza prayers, the easy way": "Apni qaza namazon ka hisaab, aasaan tareeqe se", "Demo: data is only on this phone, nothing is saved online.": "Demo: data sirf is phone par hai, online kuch save nahi hota.", "Loading…": "Load ho raha hai…", "Step 1 / 2": "Qadam 1 / 2", "Your Details": "Apni Maloomat", "The app uses these to estimate your qaza. DOB, gender and haiz details stay only on this device.": "In se app aapki qaza ka andaza lagayegi. Paidaish ki tareekh, gender aur haiz ki maloomat sirf aapke is device par rehti hai.", "Male": "Mard (Male)", "Female": "Aurat (Female)", "Start Counting From Which Age?": "Kis Umar Se Ginti Shuru Ho?", "(Default 10 Years)": "(Default 10 Saal)", "Prayers of these days will be subtracted from qaza. Fasts of these days in Ramzan stay in qaza fasts.": "In dinon ki namazein qaza se minus hongi. Ramzan ke in dinon ke rozay qaza rozon mein shamil rahenge.", "Calculate": "Hisaab Lagayein", "Write Numbers Myself (Without DOB)": "Paidaish ki tareekh Ke Baghair, Khud Number Likhna Hai", "Step 2 / 2": "Qadam 2 / 2", "Check Your Count": "Apna Hisaab Check Karein", "Prayed −": "Ada −", "In \"Prayed\", write the prayers/fasts you have already made up. Every number can be changed later from Settings. This is only an estimate, not a fatwa.": "\"Ada\" mein woh namazein/rozay likhein jo aap pehle hi parh/rakh chuke hain. Har number baad mein Settings se badla ja sakta hai. Yeh sirf andaza hai, fatwa nahi.", "OK, Save": "Theek Hai, Save Karein", "Back": "Wapas", "Qaza Prayers Left": "Baqi Qaza Namazein", "Prayed:": "Ada Ho Chuki:", "Complete": "Mukammal", "Today's Prayers": "Aaj Ki Namazein", "If you prayed on time today, tap": "Jo namaz aaj waqt par parhi, us par", "Prayed": "Ada", ". If you missed it, tap": " dabayein. Jo reh gayi, us par", "Missed": "Qaza", "Haiz: About How Many Days a Month?": "Haiz: Mahine Mein Andazan Kitne Din?", ". Prayers not marked by the end of the day are added to qaza automatically.": ". Jin ka haal din khatam hone tak darj na ho, woh khud qaza mein shamil ho jayengi.", "Prayed Today": "Aaj Ada Ki", "Qaza Fasts Left": "Qaza Rozay Baqi", "Qaza of Each Prayer": "Har Namaz Ki Qaza", "(Tap + = 1 Qaza Prayed)": "(+ Dabayein = 1 Qaza Ada)", "Recent": "Haal Hi Mein", "Made Up a Qaza? Add It": "Qaza Ada Ki? Darj Karein", "What Did You Pray?": "Kya Ada Kiya?", "How Many Prayed?": "Kitni Ada Ki?", "Decrease": "Kam karein", "Count": "Hisaab", "Increase": "Zyada karein", "Left Now": "Abhi Baqi", "After Save": "Save Ke Baad", "Save": "Save Karein", "If you make a mistake, you can Undo it from History.": "Ghalti ho jaye to History se Undo kar sakte hain.", "Day": "Din", "Week": "Hafta", "Month": "Mahina", "All": "Sab", "Also Show Undone Entries": "Undo Ki Hui Entries Bhi Dikhayein", "Name:": "Naam:", "Only you can see your count. Other people on this account keep their own separate count.": "Aap ka hisaab sirf aap dekh sakte hain. Isi account ke doosre log bhi apna alag hisaab rakhte hain.", "If the starting numbers look wrong, calculate again. Old records will not be deleted; the difference is written in history as a \"correction\".": "Shuru ke numbers ghalat lagein to dobara hisaab lagayein. Purana record mitega nahi; farq \"correction\" ke taur par history mein likha jayega.", "Change Starting Count": "Shuru Ka Hisaab Badlein", "Only you can see your data. This app is a way to keep count, not a fatwa.": "Aapka data sirf aap dekh sakte hain. Yeh app hisaab rakhne ka zariya hai, fatwa nahi."};
if (LANG !== "en") {
  document.documentElement.lang = LANG === "ur" ? "ur" : "ur-Latn";
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && RO_TEXT[t]) n.nodeValue = n.nodeValue.replace(t, RO_TEXT[t]); }
  document.querySelectorAll("[aria-label]").forEach((e) => { const t = e.getAttribute("aria-label"); if (RO_TEXT[t]) e.setAttribute("aria-label", RO_TEXT[t]); });
}
$("btn-lang").textContent = QshLangName(LANG);
$("btn-lang2").textContent = L("Language", "Zaban") + ": " + QshLangName(LANG).slice(3);
QshPage(LANG, { all: true, keep: () => [HUB.ctx && (HUB.ctx.full_name || HUB.ctx.username)] });
if (LANG === "ur") QshDir("ur", [document.querySelector("main"), "qdr"]);
const flipLang = () => QshPick(LANG, (l) => { flushAll(); try { localStorage.setItem("qaza_lang", l); } catch { /* */ } location.reload(); });
$("btn-lang").addEventListener("click", flipLang);
$("btn-lang2").addEventListener("click", flipLang);

// ================= ☰ MENU =================
function qDrawer(o) {
  const d = $("qdr");
  if (o) {
    const cur = NAV_VIEWS.find((v) => !$("view-" + v).hidden);
    const items = [["dashboard", "🏠", "Home", "Home"], ["add", "➕", "Add Qaza", "Qaza Darj Karein"], ["history", "🕘", "History", "History"], ["settings", "⚙️", "Settings", "Settings"]];
    d.innerHTML = `<div class="dh" style="background:linear-gradient(135deg,#0E5A4A,#083a30)"><b>Qaza Namaz Tracker</b><small></small></div>`
      + items.map(([v, ic, en, ro]) => `<a data-dnav="${v}" class="${cur === v ? "on" : ""}"><span>${ic}</span>${L(en, ro)}</a>`).join("")
      + `<div class="sep"></div><a data-dnav="hub"><span>🏠</span>Qureshi Software Hub Home</a><a class="out" data-dnav="logout"><span>🚪</span>Logout</a>`;
    d.querySelector("small").textContent = (HUB.ctx && (HUB.ctx.full_name || HUB.ctx.username)) || "";
  }
  d.classList.toggle("on", !!o); $("qdr-o").classList.toggle("on", !!o);
}
$("btn-menu").addEventListener("click", () => qDrawer(1));
$("qdr-o").addEventListener("click", () => qDrawer(0));
$("qdr").addEventListener("click", (e) => {
  const a = e.target.closest("[data-dnav]"); if (!a) return;
  const v = a.dataset.dnav; qDrawer(0);
  if (v === "hub") return $("btn-hub").click();
  if (v === "logout") return $("btn-logout").click();
  go(v);
});

// ================= NAVIGATION =================
function go(v) {
  flushAll();
  say("");
  if (v === "dashboard") renderDashboard();
  if (v === "add") renderAdd();
  if (v === "history") renderHistory();
  if (v === "settings") renderSettings();
  if (v === "setup") return openSetup();
  show(v);
}
document.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => go(b.dataset.nav)));
document.querySelectorAll("[data-go-app]").forEach((b) => b.addEventListener("click", () => go(b.dataset.goApp)));

// Back button (Irum, 7 Dec): app se bahar na nikle. Menu band, phir Home (dashboard), phir Qureshi Software Hub home
{
  const step = () => {
    if ($("qdr").classList.contains("on")) { qDrawer(0); return true; }
    const cur = ALL_VIEWS.find((v) => !$("view-" + v).hidden);
    if (["add", "history", "settings"].includes(cur)) { go("dashboard"); return true; }
    if ((cur === "setup" || cur === "review") && state.entries.some((e) => e.kind === "initial")) { go("dashboard"); return true; }
    return false;
  };
  const guard = () => { try { history.pushState({ qshBack: 1 }, ""); } catch { /* */ } };
  guard();
  window.addEventListener("popstate", () => {
    let done = false; try { done = step(); } catch { /* */ }
    if (done) { guard(); return; }
    flushAll();
    guard(); // Irum 10 Dec: Home par Back se app se bahar/logout nahi, yahin rahe
  });
}


start().catch((err) => hubMsg(L("Something went wrong", "Masla aa gaya"), friendly(err), [[L("Try again", "Dobara koshish"), () => location.reload()]]));
