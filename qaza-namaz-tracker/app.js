// Qaza Namaz Tracker – Qureshi Software Hub module (hub code qn, tables qaza_namaz_*)
// Purani app (qureshisoftwarehub/qaza-namaz-tracker web/app.js) se port. Hisaab wahi (calc.js).
// Platform login: is page par alag login nahi. Har login ka hisaab alag (user_id) aur private.
// Offline: data phone par (localStorage), nayi entries line (queue) mein, internet par online.
import { PRAYERS, ITEMS, nameOf, parseDate, computeTotals, balances, dateKey, fmt, startOfDay } from "./calc.js";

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
  for (const [label, fn] of buttons || [["Home page par jayein", () => location.href = "../"]]) {
    const x = el("button", "btn", label); x.type = "button"; x.addEventListener("click", fn); b.append(x);
  }
  show("msg");
}

function friendly(err) {
  const m = (err && err.message) || String(err);
  if (/network|fetch/i.test(m)) return "Internet se rabta nahi ho saka. Connection check karein.";
  if (/row-level security|permission denied/i.test(m)) return "Ye kaam abhi nahi ho saka (license band ya khatam). Qureshi Software Hub se rabta karein.";
  return "Masla aa gaya: " + m;
}

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
const timeOf = (iso) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const dateLabel = (key) => {
  const today = dateKey(new Date());
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (key === today) return "Aaj";
  if (key === dateKey(y)) return "Kal";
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
const dKey = (day, prayer) => day + "|" + prayer;
const todayStatus = (prayer) => state.daily[dKey(dateKey(new Date()), prayer)];

function syncBadge() {
  const s = $("sync");
  if (HUB.demo) { s.textContent = "Demo"; s.className = "sync off"; return; }
  if (!navigator.onLine) { s.textContent = "Offline" + (queue.length ? ` · ${queue.length} baqi` : ""); s.className = "sync off"; return; }
  s.textContent = queue.length ? `${queue.length} save ho rahi…` : "✓ Online save";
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
      if (!/network|fetch/i.test(err.message || "")) say("Online save nahi hua: " + friendly(err), "error");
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
      rows.push({ item: p.id, kind: "missed", delta: 1, for_day: k, note: "Ada nahi ki (khud)", device_id: "auto" }); n++;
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

// ================= SHURU =================
async function start() {
  let cfg = null;
  try { const r = await fetch("../config.json?" + Date.now(), { cache: "no-store" }); if (r.ok) { cfg = await r.json(); lsSet(CFG_KEY, cfg); } } catch { /* offline */ }
  if (!cfg) cfg = lsGet(CFG_KEY, null);
  const mc = cfg && ((cfg.modules && cfg.modules.qn && cfg.modules.qn.url && cfg.modules.qn) || cfg.core);
  if (!mc || !mc.url || !mc.key || !window.supabase) return hubMsg("Internet check karein", "App ki setting load nahi hui. Internet on kar ke dobara kholein.", [["Dobara koshish", () => location.reload()]]);
  sb = window.supabase.createClient(mc.url, mc.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: ss } = await sb.auth.getSession();
  if (!ss || !ss.session) return location.replace("../");
  let ctx = null;
  if (navigator.onLine) { const { data, error } = await sb.rpc("hub_my_context"); if (!error && data) { ctx = data; lsSet(CTX_KEY, ctx); } }
  if (!ctx) ctx = lsGet(CTX_KEY, null);
  if (!ctx) return hubMsg("Internet check karein", "Pehli dafa kholne ke liye internet zaroori hai.", [["Dobara koshish", () => location.reload()]]);
  if (ctx.super_admin) return hubMsg("Super Admin", "Ye module client ke account se khulta hai. Apni Qaza Namaz ke liye apne Qaza Namaz wale login (irum) se kholein.");
  if (ctx.no_account || !ctx.business) return location.replace("../");
  const m = (ctx.modules || []).find((x) => x.code === "qn");
  if (!ctx.business.active || ctx.member_active === false) return hubMsg("Account band hai", "Aap ka account abhi band hai. Qureshi Software Hub se rabta karein.");
  if (!m || m.status === "none") return hubMsg("Module nahi mila", "Ye module lene ke liye Qureshi Software Hub se rabta karein.");
  if (m.status === "off") return hubMsg("Module band hai", "Ye module abhi band hai. Qureshi Software Hub se rabta karein.");
  if (m.status === "expired" || (m.expires_on && m.expires_on < dateKey(new Date()))) return hubMsg("License khatam", "License khatam, renew karwayein. Apni fee jama karwa kar license renew karwayein.");

  HUB.ctx = ctx; HUB.bid = ctx.business.id; HUB.uid = ss.session.user.id; HUB.demo = !!ctx.business.demo;
  $("demo-bar").hidden = !HUB.demo;
  // doosre login ka purana data is phone par na dikhe: har login ki apni keys (user id ke saath)
  state.entries = lsGet(K("entries"), []) || [];
  state.daily = lsGet(K("daily"), {}) || {};
  queue = lsGet(K("queue"), []) || [];
  recompute();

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
    try { await flush(); await pull(); }
    catch (err) { return hubMsg("Data load nahi hua", "Internet check kar ke dobara kholein. (" + friendly(err) + ")", [["Dobara koshish", () => location.reload()]]); }
  }
  enterApp(hadLocal);
}

async function enterApp(background) {
  say(""); syncBadge();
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
  if (added) say(`Pichle dinon ki ${fmt(added)} namazein jin ka haal darj nahi tha, qaza mein shamil kar di gayi hain.`);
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
const setupKey = () => "qsh_qn_setup_" + HUB.uid;   // DOB, gender, haiz: sirf is phone par

function openSetup() {
  const saved = lsGet(setupKey(), null);
  if (saved) {
    setupForm.dob.value = saved.dob || "";
    setupForm.gender.value = saved.gender || "male";
    setupForm.startAge.value = saved.startAge || 10;
    setupForm.haizDays.value = saved.haizDays ?? 7;
  }
  setupForm.dob.max = dateKey(new Date());
  $("haiz-box").hidden = setupForm.gender.value !== "female";
  say(""); show("setup");
}

setupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const dob = parseDate(setupForm.dob.value);
  const startAge = parseInt(setupForm.startAge.value, 10);
  const gender = setupForm.gender.value;
  const haizDays = parseInt(setupForm.haizDays.value, 10) || 0;
  if (!dob) return say("Date of Birth chunein.", "error");
  if (dob > new Date()) return say("Date of Birth aaj ke baad ki nahi ho sakti.", "error");
  if (!(startAge >= 1 && startAge <= 30)) return say("Start age 1 se 30 ke darmiyan likhein.", "error");
  if (gender === "female" && (haizDays < 0 || haizDays > 15)) return say("Haiz ke din 0 se 15 ke darmiyan likhein.", "error");
  const t = computeTotals({ dob, startAge, gender, haizDays });
  if (t.days <= 0) return say("Is start age ke hisaab se ginti abhi shuru nahi hui.", "error");
  lsSet(setupKey(), { ...(lsGet(setupKey(), null) || {}), dob: setupForm.dob.value, gender, startAge, haizDays });
  if (!HUB.demo && navigator.onLine) {
    sb.from("qaza_namaz_profiles").upsert({ user_id: HUB.uid, business_id: HUB.bid, start_age: startAge, updated_at: new Date().toISOString() }, { onConflict: "user_id" }).then(() => {});
  }
  const startStr = t.start.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  let info = `Ginti ${startStr} (${startAge} saal) se aaj tak: ${fmt(t.days)} din.`;
  if (gender === "female") info += ` Haiz ke takreeban ${fmt(t.haizTotal)} din minus kiye.`;
  info += ` Ramzan: ${t.ramadanCount} (${fmt(t.ramadanDays)} din${t.ramadanEstimated ? ", andaza" : ""}).`;
  if (gender === "female" && t.ramadanHaiz) info += ` In mein haiz ke takreeban ${fmt(t.ramadanHaiz)} din ke rozay bhi shamil hain.`;
  const totals = {};
  for (const p of PRAYERS) totals[p.id] = t.prayerTotal;
  totals.roza = t.ramadanDays;
  openReview(totals, info);
});

$("btn-manual").addEventListener("click", () => {
  const totals = {};
  for (const it of ITEMS) totals[it.id] = state.bal ? state.bal.items[it.id].initial : 0;
  openReview(totals, "Har namaz aur rozon ka apna andaza \"Total\" mein likhein.");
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
    ada.setAttribute("aria-label", it.name + " pehle ada");
    const res = el("span", "num", "0");
    const recalc = () => {
      const v = Math.max(0, (parseInt(tot.value, 10) || 0) - (parseInt(ada.value, 10) || 0));
      res.textContent = fmt(v); state.review[it.id] = v; state.reviewAda[it.id] = parseInt(ada.value, 10) || 0;
    };
    tot.addEventListener("input", recalc); ada.addEventListener("input", recalc);
    row.append(tot, ada, res); rows.append(row); recalc();
  }
  say(""); show("review");
}

const initialEntries = () => state.entries.filter((e) => e.kind === "initial");

$("btn-save-initial").addEventListener("click", (e) => busy(e.currentTarget, async () => {
  const target = state.review || {};
  const totalAll = Object.values(target).reduce((a, b) => a + b, 0);
  if (totalAll <= 0) return say("Kam az kam ek item ka number likhein.", "error");
  const rows = [];
  const inits = initialEntries();
  for (const it of ITEMS) {
    const want = target[it.id] || 0;
    const current = state.bal.items[it.id].initial;
    const diff = want - current;
    if (diff === 0) continue;
    const first = inits.find((x) => x.item === it.id);
    if (first) rows.push({ item: it.id, kind: "correction", delta: diff, related_entry_id: first.id, note: "Shuru ka hisaab badla" });
    else if (want > 0) rows.push({ item: it.id, kind: "initial", delta: want });
  }
  if (rows.length) await insertEntries(rows);
  lsSet(setupKey(), { ...(lsGet(setupKey(), null) || {}), ada: state.reviewAda });
  renderDashboard(); show("dashboard");
  say(inits.length ? "Hisaab update ho gaya ✓ (farq history mein likha gaya)" : "Hisaab save ho gaya ✓");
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
  say(`${nameOf(id)} +${n} Ada save ho gaya ✓ Baqi: ${fmt(state.bal.items[id].remaining)}`);
}
function flushAll() { Object.keys(state.pending).forEach(flushPending); flush(); }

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
  $("d-today").textContent = fmt(today + b.roza.today);
  $("d-roza").textContent = fmt(b.roza.remaining);

  renderToday();
  const list = $("d-list"); list.replaceChildren();
  for (const it of ITEMS) {
    const r = b[it.id];
    if (it.id === "roza" && r.initial === 0) continue;
    const card = el("div", "item");
    const top = el("div", "item-top");
    const grow = el("div", "grow");
    const row = el("div", "item-row");
    row.append(el("b", null, it.name));
    const right = el("span");
    right.append(el("b", null, fmt(r.remaining)), document.createTextNode(" Baqi · "), el("b", null, fmt(r.done)), document.createTextNode(" Ada"));
    row.append(right);
    const bar = el("div", "bar"); const fill = el("div");
    fill.style.width = (r.initial > 0 ? Math.min(100, (r.done / r.initial) * 100) : 0) + "%";
    bar.append(fill); grow.append(row, bar);
    const plus = el("button", "plus", "+"); plus.type = "button";
    plus.setAttribute("aria-label", it.name + " ki 1 qaza ada karein");
    plus.disabled = r.remaining <= 0;
    if (state.pending[it.id]) plus.textContent = "+" + state.pending[it.id];
    plus.addEventListener("click", () => {
      if (view(it.id).remaining <= 0) return;
      state.pending[it.id] = (state.pending[it.id] || 0) + 1;
      clearTimeout(pendingTimers[it.id]);
      pendingTimers[it.id] = setTimeout(() => flushPending(it.id), 1500);
      renderDashboard();
      say(`${it.name} +${state.pending[it.id]} … (rukte hi save ho jayega)`);
    });
    top.append(grow, plus); card.append(top); list.append(card);
  }
  const recent = $("d-recent"); recent.replaceChildren();
  const rec = state.entries.filter((e) => e.kind !== "initial" && !isHiddenUndo(e)).slice(0, 5);
  if (!rec.length) recent.append(el("p", "muted small-left", "Abhi koi entry nahi. Neeche \"Add\" dabayein."));
  rec.forEach((e) => recent.append(entryCard(e, true, true)));
}

// ================= AAJ KI NAMAZEIN =================
function renderToday() {
  $("t-date").textContent = "· " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const list = $("t-list"); list.replaceChildren();
  for (const p of PRAYERS) {
    const st = todayStatus(p.id);
    const row = el("div", "today-row");
    const nm = el("div", "nm"); nm.append(document.createTextNode(p.name + " "));
    nm.append(el("span", "st", st === "prayed" ? "✓ Ada" : st === "missed" ? "✗ Qaza Mein" : "Baqi"));
    const ok = el("button", "pill ok" + (st === "prayed" ? " on" : ""), "Ada"); ok.type = "button";
    ok.setAttribute("aria-pressed", st === "prayed"); ok.setAttribute("aria-label", p.name + " ada ki");
    const no = el("button", "pill no" + (st === "missed" ? " on" : ""), "Qaza"); no.type = "button";
    no.setAttribute("aria-pressed", st === "missed"); no.setAttribute("aria-label", p.name + " ada nahi ki");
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
    addEntries([{ item: prayer, kind: "missed", delta: 1, for_day: today, note: "Aaj ada nahi ki" }]);
    say(`${nameOf(prayer)} qaza mein shamil ho gayi.`);
  } else {
    const m = state.entries.find((e) => e.kind === "missed" && e.item === prayer && e.for_day === today && !state.bal.undone.has(e.id));
    if (m) addEntries([{ item: prayer, kind: "undo", delta: -m.delta, related_entry_id: m.id, note: "Aaj ada ki" }]);
    say(`${nameOf(prayer)} Ada ✓ Masha'Allah`);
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
  $("add-q").textContent = state.addItem === "roza" ? "Kitne Rozay Rakhe?" : `Kitni ${nameOf(state.addItem)} Ada Ki?`;
  $("add-before").textContent = fmt(r.remaining);
  $("add-after").textContent = fmt(Math.max(0, r.remaining - Math.max(0, n)));
}

$("add-inc").addEventListener("click", () => { const i = $("add-count"); i.value = (parseInt(i.value, 10) || 0) + 1; updateAddNumbers(); });
$("add-dec").addEventListener("click", () => { const i = $("add-count"); i.value = Math.max(1, (parseInt(i.value, 10) || 0) - 1); updateAddNumbers(); });
$("add-count").addEventListener("input", updateAddNumbers);

$("btn-add").addEventListener("click", (e) => busy(e.currentTarget, async () => {
  const n = parseInt($("add-count").value, 10) || 0;
  const r = state.bal.items[state.addItem];
  if (n < 1) return say("Kam az kam 1 likhein.", "error");
  if (n > r.remaining) return say(`${nameOf(state.addItem)} mein sirf ${fmt(r.remaining)} baqi hain.`, "error");
  await insertEntries([{ item: state.addItem, kind: "completed", delta: -n }]);
  $("add-count").value = 1;
  updateAddNumbers();
  say(`${nameOf(state.addItem)} +${n} save ho gaya ✓ Baqi: ${fmt(state.bal.items[state.addItem].remaining)}`);
}));

// ================= HISTORY =================
function entryText(e) {
  const rel = e.related_entry_id ? state.entries.find((x) => x.id === e.related_entry_id) : null;
  const nm = nameOf(e.item);
  if (e.kind === "initial") return { t: `Shuru ka hisaab: ${nm} ${fmt(e.delta)}`, fix: false };
  if (e.kind === "completed") return { t: `${nm} +${fmt(-e.delta)}`, fix: false };
  if (e.kind === "missed") return { t: `${nm} qaza mein shamil (${e.for_day ? dateLabel(e.for_day) : ""} ada nahi hui)`, fix: true };
  if (e.kind === "undo" && rel && rel.kind === "missed") return { t: `Undo: ${nm} (${rel.for_day ? dateLabel(rel.for_day) : ""}) ada ki, qaza se nikali`, fix: true };
  if (e.kind === "undo") return { t: `Undo: ${nm} ${rel && rel.kind === "completed" ? "+" + fmt(-rel.delta) : ""} wapas baqi mein`, fix: true };
  if (rel && rel.kind === "initial") return { t: `Correction: ${nm} shuru ka hisaab ${e.delta > 0 ? "+" : ""}${fmt(e.delta)}`, fix: true };
  if (rel && rel.kind === "completed" && e.delta > 0) return { t: `Ghalti theek: ${nm} ${fmt(e.delta)} ada wapas`, fix: true };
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
  if (e.kind === "completed") meta += ` · baqi par asar: −${fmt(-e.delta)}`;
  if (e.kind === "undo" || e.kind === "correction" || e.kind === "missed") meta += ` · baqi par asar: ${e.delta > 0 ? "+" : ""}${fmt(e.delta)}`;
  if (undone) meta += " · undo ho chuka";
  left.append(el("span", "muted", meta));
  row.append(left);
  if (withUndo && (e.kind === "completed" || e.kind === "missed") && !undone) {
    const u = el("button", "mini", "Undo"); u.type = "button";
    u.setAttribute("aria-label", "Undo " + t);
    u.addEventListener("click", () => busy(u, async () => {
      const amt = e.kind === "completed" ? effectiveOf(e) : -e.delta;
      if (e.kind === "completed" && amt <= 0) return;
      if (e.kind === "missed" && e.for_day) setDaily(e.for_day, e.item, "prayed");
      await insertEntries([{ item: e.item, kind: "undo", delta: e.kind === "completed" ? amt : -e.delta, related_entry_id: e.id, note: "Undo" }]);
      refresh();
      say(e.kind === "missed" ? "Undo ho gaya ✓ " + nameOf(e.item) + " qaza se nikal di gayi." : "Undo ho gaya ✓ " + nameOf(e.item) + " " + fmt(amt) + " wapas baqi mein.");
    }));
    row.append(u);
  }
  card.append(row);
  return card;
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
    if (rel && rel.kind === "completed" && effectiveOf(rel) === 0) return true;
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
  const list = state.entries.filter((e) => new Date(e.recorded_at) >= from && (state.showUndone || !isHiddenUndo(e)));
  let done = 0;
  for (const e of state.entries) {
    if (e.kind === "completed") { if (new Date(e.recorded_at) >= from) done += -e.delta; continue; }
    const rel = e.related_entry_id ? state.entries.find((x) => x.id === e.related_entry_id) : null;
    if (rel && rel.kind === "completed" && new Date(rel.recorded_at) >= from) done += -e.delta;
  }
  const label = { day: "Aaj", week: "Pichle 7 din", month: "Pichle 30 din", all: "Ab tak" }[state.range];
  $("h-summary").textContent = `${label}: ${fmt(done)} ada (undo ke baad), ${list.length} entries.`;
  const wrap = $("h-list"); wrap.replaceChildren();
  if (!list.length) { wrap.append(el("p", "muted small-left", "Is muddat mein koi entry nahi.")); return; }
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
  $("s-db").textContent = HUB.demo ? "Demo: data sirf is phone par hai."
    : !navigator.onLine ? `Offline: ${queue.length} tabdeeliyan internet aane par online jayengi.`
    : queue.length ? `${queue.length} tabdeeliyan online ja rahi hain…` : "Saara hisaab online mehfooz ✓";
}

$("btn-hub").addEventListener("click", () => { flushAll(); location.href = "../"; });
$("btn-home").addEventListener("click", () => { flushAll(); location.href = "../"; });
$("btn-logout").addEventListener("click", async () => {
  Object.keys(state.pending).forEach(flushPending);
  await flush();
  if (queue.length && !confirm("Kuch tabdeeliyan abhi online nahi gayin. Logout karne se wo mit jayengi. Phir bhi logout?")) return;
  [K("entries"), K("daily"), K("queue"), CTX_KEY].forEach((k) => lsSet(k, null));
  await sb.auth.signOut({ scope: "local" }).catch(() => {});
  location.replace("../");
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

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(() => {});

start().catch((err) => hubMsg("Masla aa gaya", friendly(err), [["Dobara koshish", () => location.reload()]]));
