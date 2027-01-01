/* Qureshi Software Hub: Core app (login, client home, license lock, super admin) */
{
const VERSION = 'Version 1.61';
const EMAIL_DOMAIN = 'users.qureshibrothers.digital';
const CFG_KEY = 'qsh_cfg_v1';
const MOD_ICON = { jw:'JW', ms:'MS', kh:'MA', sc:'SC', ws:'WS', pt:'PT', ss:'SS', dc:'DC', qn:'QN', bk:'BK', tm:'TM', rs:'RS', ph:'PH', tb:'TB', sk:'SK', cl:'CL', rf:'RF', ww:'WW', gc:'GC', mk:'MK', uc:'UC', bc:'BC', es:'ES', mr:'MR', gm:'GM' };
const MOD_SHOW = [
  ['jw','gold-bar.svg'],['ss','silver-bar.svg'],['sc','school.png'],['ms','mobile-shop.png'],['ws','water-supply.png'],['pt','profit-tracker.png'],
  ['dc','death-committee.png'],['kh',''],['bk',''],['tm',''],['rs',''],['ph',''],['cl',''],['rf',''],['ww',''],['gc',''],['mk',''],['uc',''],['bc',''],['es',''],['mr',''],['gm',''],['tb',''],['sk',''],['qn','qaza-namaz.png'],['bot','']];
const SHOW_NAME = { ms: 'Mobile Shop &<br>Installment', sc: 'School Management<br>System', bot: 'Chatbot', bk: 'Bike-<br>Workshop', tm: 'Transport<br>Management', rs: 'Restaurant<br>Management System', ph: 'Pharmacy<br>(Medical Store)', tb: 'Tailor &amp;<br>Boutique', sk: 'Sales &amp;<br>Stock', cl: 'Clinic Management<br>System', rf: 'Rijal ul Fajr<br>رجال الفجر', ww: 'Welding<br>Workshop', gc: 'Gas<br>Cylinder', mk: 'Milk<br>Shop', uc: 'Umrah<br>Committee', bc: 'Bike<br>Committee', es: 'Electric Shop &amp;<br>Repairing', mr: 'Mobile Repairing<br>Shop', gm: 'Gym &amp;<br>Fitness Club' };
const SHOW_EMOJI = { kh: '📒', bot: '🤖', bk: '🏍️', tm: '🚚', rs: '🍽️', ph: '💊', tb: '🧵', sk: '🛒', cl: '🩺', rf: '🕌', ww: '👨‍🏭', gc: '<img src="gas-cylinder/cylinder.svg" alt="">', mk: '🥛', uc: '🕋', bc: '🛵', es: '🔌', mr: '🔧', gm: '🏋️' };
const DEFAULT_MODULES = [
  ['jw','Jewellers'],['ms','Mobile Shop & Installment'],['kh','My Account (Khata)'],['sc','School Management System'],
  ['ws','Water Supply Application'],['pt','Profit Tracker (Easy Paisa)'],['ss','Silver Jewellers'],['dc','Death Committee'],['qn','Qaza Namaz Tracker'],['bk','Bike-Workshop'],['tm','Transport Management'],['rs','Restaurant Management System'],['ph','Pharmacy (Medical Store)'],['tb','Tailor & Boutique'],['sk','Sales & Stock'],['cl','Clinic Management System'],['rf','Rijal ul Fajr'],['ww','Welding Workshop'],['gc','Gas Cylinder'],['mk','Milk Shop'],['uc','Umrah Committee'],['bc','Bike Committee'],['es','Electric Shop & Repairing'],['mr','Mobile Repairing Shop'],['gm','Gym & Fitness Club']];

// Sab ke liye hamesha free, khud account banate hain; demo mein nahi (qn: Irum 22 Dec, rf: Irum 24 Dec). org = madrasa/masjid ka naam bhi (malik ka account)
const FREE_APPS = {
  qn: { title: 'Qaza Namaz Tracker: free account', text: 'Free for everyone, always. Your record is private.' },
  rf: { title: 'Rijal ul Fajr: free account', text: 'Free for every madrasa and masjid, always. No payment.', org: true },
};
const isFree = c => !!FREE_APPS[c];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtD = s => { const d = parseD(s); return d ? d.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '-'; };
const isoD = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const daysLeft = s => Math.round((parseD(s) - today()) / 864e5);
const agoEn = t => { if (!t) return 'never'; const m = (Date.now() - new Date(t)) / 6e4; if (m < 60) return 'just now'; if (m < 1440) return Math.floor(m/60) + ' hours ago'; const d = Math.floor(m/1440); return d === 1 ? 'yesterday' : d + ' days ago'; };
const money = n => 'Rs ' + Number(n || 0).toLocaleString('en-PK');
const ago = t => { if (!t) return 'kabhi nahi'; const m = (Date.now() - new Date(t)) / 6e4; if (m < 60) return 'abhi'; if (m < 1440) return Math.floor(m/60) + ' ghante pehle'; const d = Math.floor(m/1440); return d === 1 ? 'kal' : d + ' din pehle'; };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 3200); }
function show(id) { $$('.view').forEach(v => v.hidden = v.id !== id); window.scrollTo(0, 0); }
function busy(btn, on) { if (btn) btn.disabled = on; }

// Dialog (alert/confirm ki jagah)
function ask(title, html, okText = 'OK') {
  return new Promise(res => {
    const d = $('#dlg'); $('#dlg-t').textContent = title; $('#dlg-b').innerHTML = html; $('#dlg-ok').textContent = okText;
    d.onclose = () => res(d.returnValue === 'ok' ? Object.fromEntries($$('#dlg-b [id]').map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value])) : null);
    d.returnValue = ''; addEyes($('#dlg-b')); d.showModal();
  });
}

// ---------- Config: GitHub par rakhi config.json, phone par aakhri copy fallback ----------
async function loadConfig() {
  try {
    const r = await fetch('config.json', { cache: 'no-store' });
    if (!r.ok) throw 0;
    const c = await r.json();
    try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch {}
    return c;
  } catch {
    try { const c = JSON.parse(localStorage.getItem(CFG_KEY)); if (c) return c; } catch {}
    return null;
  }
}

let sb, cfg, ctx = null, A = null;

async function boot() {
  if (only === 'ms') { location.replace('ms/app.html' + (shopQ ? '?shop=' + encodeURIComponent(shopQ) : '')); return; }
  if (only) { onlyLook(); if (window.CLIENT_APP_READY) { if (!window.CLIENT_APP) await Promise.race([CLIENT_APP_READY, new Promise(r => setTimeout(r, 4000))]); shopLook(); CLIENT_APP_READY.then(shopLook); } }
  $$('.ver').forEach(e => e.textContent = VERSION);
  const MN = Object.fromEntries(DEFAULT_MODULES);
  $('#sc-list').innerHTML = MOD_SHOW.map(([c, ic]) => `<button type="button" class="sc sc-${c}${(MN[c] || '').length > 16 ? ' two' : ''}" data-try="${c}"><span class="sc-ic">${ic ? `<img src="login-icons/${ic}" alt="">` : SHOW_EMOJI[c]}</span><b>${SHOW_NAME[c] || esc(MN[c])}</b>${c === 'bot' ? '<i class="sc-tag">Testing Phase</i>' : isFree(c) ? '<i class="sc-tag">Free</i>' : ''}<svg class="sc-go" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`).join('');
  $('#login-chips').innerHTML = DEFAULT_MODULES.filter(([c]) => !isFree(c)).map(([c, n]) => `<button type="button" class="chip" data-chip="${c}"><i>${MOD_ICON[c]}</i>${esc(n)}</button>`).join('');
  cfg = await loadConfig();
  if (!cfg?.core?.url || !cfg?.core?.key || !window.supabase) { show('v-lock'); $('#lock-title').textContent = 'Check your internet'; $('#lock-msg').textContent = 'Could not load the app. Please turn on internet and open again.'; return; }
  sb = supabase.createClient(cfg.core.url, cfg.core.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const rt = (location.hash.match(/^#reset=([^&]+)/) || [])[1];
  if (rt) {
    history.replaceState(null, '', location.pathname + location.search);
    const { data: v, error: ve } = await sb.auth.verifyOtp({ token_hash: decodeURIComponent(rt), type: 'recovery' });
    if (!ve && v?.session) { $('#rs-user').textContent = 'Account: ' + String(v.user?.email || '').split('@')[0]; show('v-reset'); return; }
    closeDemo(); show('v-login'); $('#forgot-msg').textContent = 'This reset link has expired or was already used. Tap "Forgot password?" again.'; $('#forgot-msg').hidden = false; return;
  }
  const { data } = await sb.auth.getSession();
  // Module (ya us ki APK) se login par aaye: login ke baad wapas usi module mein (Super Admin: us ka Admin page)
  const qm = new URLSearchParams(location.search).get('m');
  // Mobile Shop (ya us ki APK) bina login: 4 card wali login screen ms/ ke andar (Irum 10 Dec)
  if (qm === 'ms' && !data.session) { location.replace('ms/'); return; }
  if (qm) history.replaceState(null, '', location.pathname);
  if (!data.session) {
    let fromMod = qm;
    try { if (!fromMod && document.referrer) { const r = new URL(document.referrer); if (r.origin === location.origin) fromMod = (MOD_PATHS.find(x => r.pathname.includes('/' + x[1])) || [])[0]; } } catch {}
    if (MOD_PATHS.some(x => x[0] === fromMod)) { pendingModule = fromMod; adminReturn = fromMod; }
  }
  if (!data.session && saBack()) { await backToAdmin(); return; }
  if (data.session) await enter(); else { let has = false; try { has = !!localStorage.getItem('qsh_has_account'); } catch {} closeDemo(); show('v-login'); }
}

// ---------- Login ----------
$('#login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('#li-btn'), err = $('#li-err'); err.hidden = true; busy(btn, true);
  let u = $('#li-user').value.trim().toLowerCase();
  if (/^[+0-9 -]{10,15}$/.test(u)) u = u.replace(/[^0-9]/g, '').replace(/^92/, '0');
  const email = u.includes('@') ? u : `${u}@${EMAIL_DOMAIN}`;
  const { error } = await sb.auth.signInWithPassword({ email, password: $('#li-pass').value });
  busy(btn, false);
  if (error) { err.textContent = /invalid/i.test(error.message) ? 'Wrong mobile number / username or password.' : 'Could not log in: ' + error.message; err.hidden = false; return; }
  try { localStorage.setItem('qsh_has_account', '1'); } catch {}
  $('#li-pass').value = '';
  await enter();
});
// Har password field ke saath "Dikhao" (aankh) button
function addEyes(root = document) {
  $$('input[type=password]', root).forEach(i => {
    if (i.parentElement.classList.contains('pw')) return;
    const w = document.createElement('div'); w.className = 'pw'; i.before(w); w.append(i);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'eye'; b.dataset.eye = i.id; b.textContent = i.closest('#v-login,#v-home') ? 'Show' : 'Dikhao'; w.append(b);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-eye]'); if (!b) return;
  const i = $('#' + b.dataset.eye), en = !!b.closest('#v-login,#v-home'); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? (en ? 'Show' : 'Dikhao') : (en ? 'Hide' : 'Chhupao');
});
addEyes();
// Login page ke module button: demo account se seedha wo module
let pendingModule = null, adminReturn = null;
const MOD_PATHS = [['ms','ms/'],['jw','jewellers/'],['dc','death-committee/'],['qn','qaza-namaz-tracker/'],['kh','khata/'],['sc','school-management-system/'],['ws','water-supply/'],['pt','easy-paisa/'],['ss','silver-jewellers/'],['bk','bike-workshop/'],['tm','transport-management/'],['rs','restaurant/'],['ph','pharmacy-medical-store/'],['tb','tailor-boutique/'],['sk','sales-stock/'],['cl','clinic-management-system/'],['rf','rijal-ul-fajr/'],['ww','welding-workshop/'],['gc','gas-cylinder/'],['mk','milk-shop/'],['uc','umrah-committee/'],['bc','bike-committee/'],['es','electric-shop-repairing/'],['mr','mobile-repairing-shop/'],['gm','gym-fitness-club/']];

// ---------- Alag app (Irum 15 Dec): link "/?app=<code>" = sirf wo ek app; platform ki baaqi apps, demo form, branding nazar nahi.
// Login/data wahi platform wala. Har app ke folder mein app-manifest.json + app-icon-192/512.png (Add to Home screen par usi app ka naam/icon).
// Naya module: MOD_PATHS + DEFAULT_MODULES mein daalo aur us ke folder mein ye 3 files rakho. Mobile Shop ki apni ms/app.html (4 card login).
let only = null;
const shopQ = new URLSearchParams(location.search).get('shop');
try { const q = new URLSearchParams(location.search).get('app'); if (q && MOD_PATHS.some(x => x[0] === q)) sessionStorage.setItem('qsh_only', q); only = sessionStorage.getItem('qsh_only'); } catch {}
if (only && !MOD_PATHS.some(x => x[0] === only)) only = null;
const onlyPath = () => MOD_PATHS.find(x => x[0] === only)[1];
function onlyLook() {
  const p = onlyPath(), nm = Object.fromEntries(DEFAULT_MODULES)[only] || '';
  document.body.classList.add('only'); document.title = nm;
  if (!window.CLIENT_APP_READY) $('link[rel=manifest]').href = p + 'app-manifest.json';
  $('link[rel=icon]').href = p + 'app-icon-192.png';
  const ap = document.createElement('link'); ap.rel = 'apple-touch-icon'; ap.href = p + 'app-icon-192.png'; document.head.append(ap);
  const ic = `<img src="${p}app-icon-192.png" alt="">`;
  $('.lg-head').innerHTML = `${ic}<div><b>${esc(nm)}</b><small>Log in to continue</small></div>`;
  $('#v-loading .brand').innerHTML = `${ic}<div><b>${esc(nm)}</b></div>`;
  $('#v-reset .brand').innerHTML = `${ic}<div><b>${esc(nm)}</b></div>`;
  // Hamesha nazar aaye; seedha install na ho to tareeqa batata hai (client-app.js: QshInstall)
  if (window.QshInstall?.can()) {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'only-install'; b.className = 'lg-btn only-install'; b.dataset.qshInstall = ''; b.textContent = '📲 Install app';
    b.onclick = QshInstall.go;
    $('#login-form').append(b);
  }
  if (isFree(only)) { $('#free-open').hidden = false; $('#li-user').placeholder = 'Username'; }
  // Sign up (Irum 27 Dec): 7 din ka demo, sirf isi app ka. Client ke apne logo wale link (&shop=) par nahi.
  else if (!window.CLIENT_APP_READY) { $('#free-btn').textContent = 'Create demo account'; $('#free-open').hidden = false; $('#tr-mod').textContent = nm + '. No payment needed.'; }
}
// Client ka apna link (&shop=...): app ke logo/naam ki jagah us ki dukan ka logo aur naam (client-app.js)
function shopLook() {
  const c = window.CLIENT_APP; if (!c) return;
  const ic = `<img src="${esc(c.icon)}" alt="">`;
  $('.lg-head').innerHTML = `${ic}<div><b>${esc(c.name)}</b><small>Log in to continue</small></div>`;
  $('#v-loading .brand').innerHTML = $('#v-reset .brand').innerHTML = `${ic}<div><b>${esc(c.name)}</b></div>`;
}
// Free account (hub-trial function, free: 'qn' ya 'rf')
let freeCode = 'qn';
function openFree(code) {
  freeCode = isFree(code) ? code : 'qn'; const f = FREE_APPS[freeCode];
  $('#fr-title').textContent = f.title; $('#fr-text').textContent = f.text; $('#fr-err').hidden = true;
  $('#fr-org').hidden = !f.org; $('#fr-shop').required = $('#fr-name').required = !!f.org;
  openDemoState(); closeDemo(); $('#login-area').hidden = true; $('#free-form').hidden = false;
  $('#free-form').scrollIntoView({ block: 'start' }); setTimeout(() => $(f.org ? '#fr-shop' : '#fr-user').focus({ preventScroll: true }), 200);
}
function closeFree() { $('#free-form').hidden = true; $('#login-area').hidden = false; }
$('#free-btn').addEventListener('click', () => isFree(only) ? openFree(only) : openDemo());
$('#free-login').addEventListener('click', () => showLoginArea(true));
$('#free-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#fr-btn'), err = $('#fr-err'); err.hidden = true; busy(b, true);
  const username = $('#fr-user').value.trim().toLowerCase(), password = $('#fr-pass').value;
  try {
    const { data, error } = await sb.functions.invoke('hub-trial', { body: { free: freeCode, shop: $('#fr-shop').value.trim(), name: $('#fr-name').value.trim(), username, phone: $('#fr-phone').value, email: $('#fr-email').value.trim(), city: $('#fr-city').value.trim(), password } });
    let msg = data?.error;
    if (error) { msg = error.message; try { msg = (await error.context.json()).error || msg; } catch {} }
    if (msg) throw new Error(msg);
    const { error: le } = await sb.auth.signInWithPassword({ email: `${username}@${EMAIL_DOMAIN}`, password });
    if (le) throw new Error('Your account is ready, but login failed. Please tap "Log in" and use your username and password.');
    try { localStorage.setItem('qsh_has_account', '1'); } catch {}
    e.target.reset(); closeFree(); pendingModule = freeCode;
    await enter();
  } catch (x) { err.textContent = x.message; err.hidden = false; }
  busy(b, false);
});
// Muft demo (7 din): naam, shop, mobile, password
function openDemo(code) {
  closeFree();
  openDemoState(); $('#signup-area').hidden = false; if (only) $('#login-area').hidden = true; $('#demo-toggle').classList.add('open'); $('#demo-toggle').setAttribute('aria-expanded', 'true');
  if (code !== undefined) {
    pendingModule = code;
    $$('#login-chips .chip').forEach(x => x.classList.toggle('on', x.dataset.chip === code));
    const n = (DEFAULT_MODULES.find(m => m[0] === code) || [])[1];
    $('#tr-mod').textContent = n ? `${n} + all other software. No payment needed.` : 'All software included. No payment needed.';
  }
  $('#trial-form').scrollIntoView({ block: 'start', behavior: 'smooth' }); setTimeout(() => $('#tr-name').focus({ preventScroll: true }), 400);
}
function openDemoState() { if (!(history.state && history.state.demo)) history.pushState({ demo: 1 }, ''); }
function closeDemo() { $('#signup-area').hidden = true; if (only) $('#login-area').hidden = false; $('#demo-toggle').classList.remove('open'); $('#demo-toggle').setAttribute('aria-expanded', 'false'); }
function showLoginArea(login) {
  if (!login) return openDemo();
  closeDemo(); closeFree(); window.scrollTo(0, 0); setTimeout(() => $('#li-user').focus(), 200);
}
$('#show-login').addEventListener('click', () => showLoginArea(true));
$('#demo-toggle').addEventListener('click', () => $('#signup-area').hidden ? openDemo() : closeDemo());
$('#login-chips').addEventListener('click', e => {
  const c = e.target.closest('[data-chip]'); if (!c) return;
  const on = c.classList.contains('on'); $$('#login-chips .chip').forEach(x => x.classList.remove('on'));
  pendingModule = on ? null : c.dataset.chip; if (!on) c.classList.add('on');
  $('#trial-form').scrollIntoView({ block: 'start', behavior: 'smooth' }); setTimeout(() => $('#tr-name').focus(), 300);
});
$('#sc-list').addEventListener('click', e => { const t = e.target.closest('[data-try]'); if (!t) return; if (t.dataset.try === 'bot') return toast('Chatbot is in testing phase. Coming soon!'); isFree(t.dataset.try) ? openFree(t.dataset.try) : openDemo(t.dataset.try); });
$('#forgot-btn').addEventListener('click', async () => {
  const msg = $('#forgot-msg'), b = $('#forgot-btn'), u = $('#li-user').value.trim();
  msg.hidden = false;
  if (!u) { msg.textContent = 'Please write your mobile number or username above, then tap "Forgot password?" again.'; $('#li-user').focus(); return; }
  busy(b, true); msg.textContent = 'Please wait…';
  try {
    const { data, error } = await sb.functions.invoke('hub-forgot-password', { body: { username: u } });
    let e = data?.error; if (error) { e = 'x'; try { e = (await error.context.json()).error || e; } catch {} }
    msg.textContent = !e ? 'If this account has an email, we have sent a reset link to it. Please check your email (also the Spam folder).'
      : e === 'not_ready' ? 'Password reset by email is starting soon. Please try again later.'
      : e === 'x' ? 'Could not send. Please check your internet and try again.' : e;
  } catch { msg.textContent = 'Could not send. Please check your internet and try again.'; }
  busy(b, false);
});
$('#reset-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#rs-btn'), err = $('#rs-err'); err.hidden = true;
  const p1 = $('#rs-p1').value, p2 = $('#rs-p2').value;
  if (p1.length < 6) { err.textContent = 'Password must be at least 6 characters.'; err.hidden = false; return; }
  if (p1 !== p2) { err.textContent = 'Both passwords are not the same.'; err.hidden = false; return; }
  busy(b, true); const { error } = await sb.auth.updateUser({ password: p1 }); busy(b, false);
  if (error) { err.textContent = 'Could not save: ' + error.message; err.hidden = false; return; }
  try { localStorage.setItem('qsh_has_account', '1'); } catch {}
  e.target.reset(); toast('New password saved.'); await enter();
});
$('#trial-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#tr-btn'), err = $('#tr-err'); err.hidden = true; busy(b, true);
  const phone = $('#tr-phone').value.replace(/[^0-9]/g, '').replace(/^92/, '0'), password = $('#tr-pass').value;
  try {
    const { data, error } = await sb.functions.invoke('hub-trial', { body: { name: $('#tr-name').value, shop: $('#tr-shop').value, phone, email: $('#tr-email').value.trim(), password, app: only || undefined } });
    let msg = data?.error;
    if (error) { msg = error.message; try { msg = (await error.context.json()).error || msg; } catch {} }
    if (msg) throw new Error(msg);
    const { error: le } = await sb.auth.signInWithPassword({ email: `${phone}@${EMAIL_DOMAIN}`, password });
    if (le) throw new Error('Your demo is ready, but login failed. Please tap "Log in" and use your mobile number and password.');
    try { localStorage.setItem('qsh_has_account', '1'); } catch {}
    e.target.reset(); toast('Welcome! Your free demo is ready for 7 days.');
    await enter();
  } catch (x) { err.textContent = x.message; err.hidden = false; }
  busy(b, false);
});
document.addEventListener('click', async e => { if (e.target.closest('[data-logout]') && saBack()) { await backToAdmin(); return; } if (e.target.closest('[data-logout]')) { await sb.auth.signOut({ scope: 'local' }); ctx = A = null; showLoginArea(true); show('v-login'); } });

function lock(title, msg, back) {
  $('#lock-title').textContent = title; $('#lock-msg').textContent = msg;
  $('#lock-back').hidden = !back; show('v-lock');
}
$('#lock-back').addEventListener('click', () => show('v-home'));

async function enter() {
  show('v-loading');
  const { data, error } = await sb.rpc('hub_my_context');
  if (error) { lock('Something went wrong', 'Please try again. (' + error.message + ')'); return; }
  ctx = data;
  viewBar();
  if (ctx.super_admin) {
    // Client ka apna link: Super Admin ko bhi login screen hi dikhe (yahin se icon lagta hai)
    if (only && window.CLIENT_APP) { show('v-login'); return toast('Ye client ki app hai. Super Admin ke liye apps.qureshibrothers.digital kholein.'); }
    const back = MOD_PATHS.find(x => x[0] === (only || adminReturn)); adminReturn = null; pendingModule = null;
    if (back) { location.href = back[1]; return; }
    return openAdmin();
  }
  if (ctx.no_account) return lock('Account not found', 'This login is not linked to any business. Please contact Qureshi Software Hub.');
  if (!ctx.business.active || !ctx.member_active) return lock('Account is off', 'Your account is off right now. Please contact Qureshi Software Hub.');
  const om = only && ctx.modules.find(x => x.code === only);
  if (om && om.status === 'active' && om.app_url) return openModule(om);
  const mine = ctx.modules.filter(m => m.licensed);
  if (!mine.length) return lock('No modules', 'No module has been given to your account yet.');
  if (!mine.some(m => m.status === 'active')) return ctx.business.trial
    ? lock('Your 7-day demo is over', 'We hope you liked the software! To get it for your shop, please contact Qureshi Software Hub: softwarehub.qureshibrothers.digital')
    : lock('License ended', 'Please pay your fee and renew your license.');
  if (only) return !om || om.status === 'none' ? lock('App not available', 'This app is not on your account.')
    : om.status === 'off' ? lock('App is off', 'This app is off right now.')
    : ctx.business.trial && isFree(only) ? lock('Your demo is over', 'This app is now free for everyone. Log out and tap "Create free account".')
    : ctx.business.trial ? lock('Your demo is over', 'To get this software, please contact us.') : lock('License ended', 'Please pay your fee and renew your license.');
  renderHome();
}

// ---------- Client home ----------
function modCard(m, extra = '') {
  const st = { active: '', expired: 'License ended', off: 'Off', none: 'No license' }[m.status];
  const c = m.code, ic = (MOD_SHOW.find(x => x[0] === c) || [])[1];
  const long = !SHOW_NAME[c] && String(m.name).length > 16;
  return `<button class="sc sc-${esc(c)}${long ? ' two' : ''}${m.status === 'active' ? '' : ' dim'}" data-mod="${esc(c)}"><span class="sc-ic">${ic ? `<img src="login-icons/${ic}" alt="">` : (SHOW_EMOJI[c] || '📦')}</span><b>${SHOW_NAME[c] || esc(m.name)}${st ? `<small>${esc(st)}</small>` : ''}${extra}</b><svg class="sc-go" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
}
function renderHome() {
  $('#h-biz').textContent = ctx.business.name;
  $('#h-user').textContent = `${ctx.full_name || ctx.username} · ${ctx.role === 'owner' ? 'Malik' : 'Staff'}`;
  const liveFirst = l => l.map((m, i) => [m, i]).sort((x, y) => (!!y[0].app_url - !!x[0].app_url) || (x[1] - y[1])).map(x => x[0]);
  const mine = liveFirst(ctx.modules.filter(m => m.licensed)), rest = liveFirst(ctx.modules.filter(m => !m.licensed));
  $('#h-mods').innerHTML = mine.map(m => modCard(m)).join('') + `<button class="sc sc-bot" data-bot="1"><span class="sc-ic">🤖</span><b>Chatbot</b><i class="sc-tag">Testing Phase</i><svg class="sc-go" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`;
  $('#h-more-wrap').hidden = !rest.length;
  $('#h-more').innerHTML = rest.map(m => modCard(m)).join('');
  const demo = !!ctx.business.demo && !ctx.business.trial;
  $('#h-pw').hidden = demo;
  $('#h-staff').hidden = ctx.role !== 'owner' || demo;
  if (ctx.role === 'owner' && !demo) loadStaff();
  show('v-home');
  if (pendingModule) { const b = $(`#v-home [data-mod="${pendingModule}"]`); pendingModule = null; if (b) { b.scrollIntoView({ block: 'center' }); b.classList.add('sel'); b.click(); } }
}
$('#v-home').addEventListener('click', e => {
  if (e.target.closest('[data-bot]')) return toast('Chatbot is in testing phase. Coming soon!');
  const b = e.target.closest('[data-mod]'); if (!b) return;
  const m = ctx.modules.find(x => x.code === b.dataset.mod);
  if (m.status === 'active') { if (m.app_url) openModule(m); else toast('This module is coming here soon.'); }
  else if (m.status === 'none') toast('To get this module, please contact Qureshi Software Hub.');
  else lock(m.status === 'off' ? 'Module is off' : 'License ended', m.status === 'off' ? 'This module is off right now. Please contact Qureshi Software Hub.' : 'Please pay your fee and renew your license.', true);
});

// Super Admin ke liye: kis login ne kaun sa module kab khola (zyada se zyada 1.5 sec intezar)
async function openModule(m) {
  try { await Promise.race([sb.rpc('hub_module_opened', { p_code: m.code }), new Promise(r => setTimeout(r, 1500))]); } catch {}
  location.href = m.app_url;
}

async function fn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch {} throw new Error(m); }
  if (data?.error) throw new Error(data.error);
  return data;
}

async function loadStaff() {
  try {
    const { members } = await fn({ action: 'list_staff' });
    $('#st-list').innerHTML = `<div class="list">${members.map(u => `<div class="li"><div>${esc(u.full_name || u.username)} ${u.role === 'owner' ? '<span class="tag mute">Owner</span>' : ''}<small>${esc(u.username)} · last login: ${esc(agoEn(u.last_seen_at))}</small></div>
      ${u.role === 'staff' ? `<div class="acts"><button class="btn sm ghost" data-un="${esc(u.user_id)}">Username</button><button class="btn sm ghost" data-pw="${esc(u.user_id)}">Password</button><button class="sw ${u.is_active ? 'on' : ''}" data-act="${esc(u.user_id)}" aria-label="On/Off"></button></div>` : '<span></span>'}</div>`).join('')}</div>`;
  } catch (e) { $('#st-list').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
$('#st-add-btn').addEventListener('click', () => $('#st-form').hidden = !$('#st-form').hidden);
$('#st-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  try { await fn({ action: 'create_user', full_name: $('#st-name').value, username: $('#st-user').value, password: $('#st-pass').value }); e.target.reset(); e.target.hidden = true; toast('Staff created'); loadStaff(); }
  catch (x) { toast(x.message); } busy(b, false);
});
async function memberActions(e, reload) {
  const p = e.target.closest('[data-pw]'), a = e.target.closest('[data-act]');
  const un = e.target.closest('[data-un]');
  if (un) { const r = await ask('New username', '<label for="nu">New username (small English letters, numbers, . _ -)</label><input id="nu" autocapitalize="none" spellcheck="false" minlength="3" maxlength="30" required>', 'Change'); if (!r) return;
    try { const x = await fn({ action: 'change_username', user_id: un.dataset.un, username: r.nu }); toast('Username changed: ' + x.username); reload(); } catch (x) { toast(x.message); } }
  if (p) { const r = await ask('New password', '<label for="np">New password (6+ characters)</label><input id="np" type="password" minlength="6" required>', 'Change'); if (!r) return;
    try { await fn({ action: 'reset_password', user_id: p.dataset.pw, password: r.np }); toast('Password changed'); } catch (x) { toast(x.message); } }
  if (a) { try { await fn({ action: 'set_active', user_id: a.dataset.act, active: !a.classList.contains('on') }); reload(); } catch (x) { toast(x.message); } }
}
$('#st-list').addEventListener('click', e => memberActions(e, loadStaff));

async function changePw(e, inputSel) {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  const { error } = await sb.auth.updateUser({ password: $(inputSel).value });
  busy(b, false); toast(error ? 'Not changed: ' + error.message : 'Password changed'); if (!error) e.target.reset();
}
$('#pw-form').addEventListener('submit', e => changePw(e, '#pw-new'));
$('#apw-form').addEventListener('submit', e => changePw(e, '#apw-new'));
async function renderMe() { const { data } = await sb.auth.getUser(); $('#me-user').textContent = (data.user?.email || '').split('@')[0]; }
$('#aun-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  try { const r = await fn({ action: 'change_username', username: $('#aun-new').value });
    await sb.auth.refreshSession(); e.target.reset(); toast('Username badal gaya: ' + r.username + '. Agli dafa isi se login karein.'); renderMe(); }
  catch (x) { toast(x.message); } busy(b, false);
});

// ---------- Super Admin ----------
function licState(l) {
  if (!l.is_enabled) return { k: 'off', t: 'Band', c: 'mute' };
  const d = daysLeft(l.expires_on);
  if (d < 0) return { k: 'unpaid', t: 'Unpaid', c: 'bad' };
  if (d <= 5) return { k: 'soon', t: d === 0 ? 'Aaj khatam' : `${d} din baaqi`, c: 'warn' };
  return { k: 'paid', t: 'Paid', c: 'ok' };
}
// Server ek dafa mein 1000 rows deta hai; free accounts barhein to bhi poori list aaye
async function allRows(q) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    const r = await q().range(i, i + 999);
    if (r.error) return r;
    out.push(...r.data);
    if (r.data.length < 1000) return { data: out };
  }
}
async function loadAdmin() {
  const [b, l, m, mo, p] = await Promise.all([
    allRows(() => sb.from('hub_businesses').select('*').order('created_at', { ascending: false }).order('id')),
    allRows(() => sb.from('hub_licenses').select('*').order('id')),
    allRows(() => sb.from('hub_members').select('user_id,business_id,role,full_name,username,email,is_active,last_seen_at,open_count').order('user_id')),
    sb.from('hub_modules').select('*').order('sort'),
    sb.from('hub_payments').select('*').order('paid_on', { ascending: false }).limit(500),
  ]);
  const e = [b, l, m, mo, p].find(x => x.error); if (e) throw e.error;
  A = { biz: b.data, lic: l.data, mem: m.data, mods: mo.data, pay: p.data };
  A.modName = Object.fromEntries(A.mods.map(x => [x.code, x.name]));
  A.bizById = Object.fromEntries(A.biz.map(x => [x.id, x]));
  A.free = new Set(A.lic.filter(l => l.features?.free_account).map(l => l.business_id)); // free accounts: clients mein nahi ginte
  A.realLic = A.lic.filter(l => !A.bizById[l.business_id]?.is_trial && !A.free.has(l.business_id));
  A.lastSeen = id => A.mem.filter(x => x.business_id === id).map(x => x.last_seen_at).filter(Boolean).sort().pop();
}
let curTab = 'dash', curClient = null, curMod = null;
async function openAdmin() {
  show('v-admin');
  try { await loadAdmin(); } catch (e) { toast('Data load nahi hua: ' + e.message); return; }
  tab(curTab);
}
function tab(t) {
  curTab = t;
  $$('#a-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t || (t === 'client' && b.dataset.tab === 'clients')));
  $$('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== t);
  ({ dash: renderDash, clients: renderClients, client: renderClient, modules: renderModules, me: renderMe, users: renderUsers, trials: renderTrials, free: renderFree })[t]();
}
$('#a-apps').addEventListener('click', e => { const b = e.target.closest('[data-aapp]'); if (!b) return; const m = A.mods.find(x => x.code === b.dataset.aapp); if (m?.app_url) location.href = m.app_url; });
$('#a-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
async function refresh() { await loadAdmin(); tab(curTab); }

function renderDash() {
  $('#a-apps').innerHTML = A.mods.filter(m => m.app_url && m.is_available).map(m => {
    const n = A.realLic.filter(l => l.module_code === m.code).length;
    return modCard({ code: m.code, name: m.name, status: 'active' }, `<small>${n} client${n === 1 ? '' : 's'}</small>`).replace('data-mod=', 'data-aapp=');
  }).join('');
  const st = A.realLic.map(licState);
  const n = k => st.filter(s => s.k === k).length;
  const stats = [[A.biz.filter(b => !b.is_trial && !A.free.has(b.id)).length, 'Clients'], [n('paid') + n('soon'), 'Chalte license'], [n('unpaid'), 'Fee baaqi'], [n('soon'), 'Jald khatam'], [n('off'), 'Band']];
  $('#a-stats').innerHTML = stats.map(([v, t]) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`).join('');
  const due = A.realLic.filter(l => ['unpaid', 'soon'].includes(licState(l).k)).sort((a, b) => a.expires_on.localeCompare(b.expires_on));
  $('#a-due').innerHTML = due.length ? `<div class="list">${due.map(l => licRow(l, true)).join('')}</div>` : '<p class="muted">Sab ki fee theek hai.</p>';
}
function licRow(l, showBiz) {
  const s = licState(l), b = A.bizById[l.business_id];
  const title = showBiz ? esc(b?.name) : esc(A.modName[l.module_code]);
  const sub = showBiz ? esc(A.modName[l.module_code]) : `${l.plan === 'yearly' ? 'Saalana' : 'Mahana'} ${esc(money(l.fee_amount))}`;
  return `<div class="li ${showBiz ? 'click' : ''}" ${showBiz ? `data-open="${esc(l.business_id)}"` : ''}><div>${title}<small>${sub} · ${esc(fmtD(l.expires_on))} tak · aakhri login: ${esc(ago(A.lastSeen(l.business_id)))}</small></div>
    <div class="acts"><span class="tag ${s.c}">${esc(s.t)}</span><button class="btn sm" data-pay="${esc(l.id)}">Fee jama</button>${showBiz ? '' : `<button class="btn sm ghost" data-edit="${esc(l.id)}">Badlo</button>`}<button class="sw ${l.is_enabled ? 'on' : ''}" data-lsw="${esc(l.id)}" aria-label="On/Off"></button></div></div>`;
}

function renderClients() {
  const q = $('#c-search').value.trim().toLowerCase();
  const list = A.biz.filter(b => !b.is_trial && !A.free.has(b.id)).filter(b => !q || [b.name, b.owner_name, b.phone, b.city].join(' ').toLowerCase().includes(q));
  $('#c-list').innerHTML = list.length ? `<div class="card list">${list.map(b => {
    const ls = A.lic.filter(l => l.business_id === b.id);
    const tags = ls.map(l => { const s = licState(l); return `<span class="tag ${s.c}">${esc(MOD_ICON[l.module_code])} ${esc(s.t)}</span>`; }).join(' ');
    return `<div class="li click" data-open="${esc(b.id)}"><div>${esc(b.name)} ${b.is_active ? '' : '<span class="tag bad">Band</span>'}<small>${esc([b.owner_name, b.phone, b.city].filter(Boolean).join(' · ') || '-')} · aakhri login: ${esc(ago(A.lastSeen(b.id)))}</small></div><div class="acts">${tags || '<span class="tag mute">Koi module nahi</span>'}</div></div>`;
  }).join('')}</div>` : '<p class="muted">Abhi koi client nahi. "+ Naya client" dabayein.</p>';
}
$('#c-search').addEventListener('input', renderClients);
$('#c-new-btn').addEventListener('click', () => $('#c-form').hidden = !$('#c-form').hidden);
$('#c-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  const { data, error } = await sb.from('hub_businesses').insert({ name: $('#c-name').value.trim(), owner_name: $('#c-owner').value.trim() || null, phone: $('#c-phone').value.trim() || null, city: $('#c-city').value.trim() || null }).select().single();
  busy(b, false); if (error) return toast(error.message);
  e.target.reset(); e.target.hidden = true; toast('Client ban gaya. Ab module aur login dein.');
  curClient = data.id; await loadAdmin(); tab('client');
});

function renderClient() {
  const b = A.bizById[curClient]; if (!b) return tab('clients');
  const ls = A.lic.filter(l => l.business_id === b.id), mem = A.mem.filter(m => m.business_id === b.id);
  const free = A.mods.filter(m => !ls.some(l => l.module_code === m.code));
  const pays = A.pay.filter(p => ls.some(l => l.id === p.license_id));
  const nextMonth = isoD(addMonths(today(), 1));
  $('#cd-body').innerHTML = `
  <div class="card"><div class="card-h"><h3>${esc(b.name)}</h3><div class="acts"><span class="muted small">Client ${b.is_active ? 'chalu' : 'band'}</span><button class="sw ${b.is_active ? 'on' : ''}" id="cd-bsw" aria-label="Client on/off"></button><button class="btn sm ghost" id="cd-edit">Badlo</button></div></div>
    <div class="kv"><span>Malik</span><b>${esc(b.owner_name || '-')}</b><span>Phone</span><b>${esc(b.phone || '-')}</b><span>Shehar</span><b>${esc(b.city || '-')}</b><span>Aakhri login</span><b>${esc(ago(A.lastSeen(b.id)))}</b></div></div>
  <div class="card"><div class="card-h"><h3>Modules aur fee</h3></div>
    <div class="list">${ls.map(l => licRow(l, false)).join('') || '<p class="muted">Abhi koi module nahi diya.</p>'}</div>
    ${free.length ? `<form id="cd-lform" class="grid2">
      <div><label for="l-mod">Module do</label><select id="l-mod">${free.map(m => `<option value="${esc(m.code)}">${esc(m.name)}</option>`).join('')}</select></div>
      <div><label for="l-plan">Plan</label><select id="l-plan"><option value="monthly">Mahana</option><option value="yearly">Saalana</option></select></div>
      <div><label for="l-fee">Fee (Rs)</label><input id="l-fee" type="number" min="0" inputmode="numeric" value="0"></div>
      <div><label for="l-exp">Kab tak</label><input id="l-exp" type="date" value="${nextMonth}"></div>
      <div class="end"><button class="btn primary">Module do</button></div></form>` : ''}
  </div>
  <div class="card"><div class="card-h"><h3>Logins</h3></div>
    <div class="list" id="cd-mem">${mem.map(u => `<div class="li"><div>${esc(u.full_name || u.username)} <span class="tag mute">${u.role === 'owner' ? 'Malik' : 'Staff'}</span><small>Username: ${esc(u.username)} · aakhri login: ${esc(ago(u.last_seen_at))}</small></div><div class="acts"><button class="btn sm ghost" data-un="${esc(u.user_id)}">Username</button><button class="btn sm ghost" data-pw="${esc(u.user_id)}">Password</button><button class="sw ${u.is_active ? 'on' : ''}" data-act="${esc(u.user_id)}" aria-label="On/Off"></button></div></div>`).join('') || '<p class="muted">Abhi koi login nahi.</p>'}</div>
    <form id="cd-uform" class="grid2">
      <div><label for="u-name">Naam</label><input id="u-name" required></div>
      <div><label for="u-user">Username</label><input id="u-user" autocapitalize="none" required placeholder="ali.mobiles"></div>
      <div><label for="u-pass">Password</label><input id="u-pass" minlength="6" required></div>
      <div><label for="u-role">Kaun</label><select id="u-role"><option value="owner">Malik</option><option value="staff">Staff</option></select></div>
      <div class="end"><button class="btn primary">Login banao</button></div></form>
  </div>
  ${clientAppCard(b, ls)}
  <div class="card"><div class="card-h"><h3>Fee ki history</h3></div>
    <div class="list">${pays.map(p => { const l = A.lic.find(x => x.id === p.license_id); return `<div class="li"><div>${esc(money(p.amount))} · ${esc(A.modName[l?.module_code])}<small>${esc(fmtD(p.paid_on))} ko jama · ${esc(fmtD(p.period_to))} tak${p.note ? ' · ' + esc(p.note) : ''}</small></div><span></span></div>`; }).join('') || '<p class="muted">Abhi koi fee jama nahi hui.</p>'}</div></div>`;
}
$('#cd-back').addEventListener('click', () => tab('clients'));
$('#v-admin').addEventListener('click', async e => {
  const t = e.target;
  const open = t.closest('[data-open]');
  if (open && !t.closest('button')) { curClient = open.dataset.open; return tab('client'); }
  if (t.closest('[data-lsw]')) { const l = A.lic.find(x => x.id === t.closest('[data-lsw]').dataset.lsw);
    const { error } = await sb.from('hub_licenses').update({ is_enabled: !l.is_enabled }).eq('id', l.id); if (error) return toast(error.message);
    toast(l.is_enabled ? 'Module band kar diya' : 'Module chalu kar diya'); return refresh(); }
  if (t.closest('[data-pay]')) return payDialog(A.lic.find(x => x.id === t.closest('[data-pay]').dataset.pay));
  if (t.closest('[data-edit]')) return editLic(A.lic.find(x => x.id === t.closest('[data-edit]').dataset.edit));
  if (t.id === 'cd-bsw') { const b = A.bizById[curClient]; const { error } = await sb.from('hub_businesses').update({ is_active: !b.is_active }).eq('id', b.id); if (error) return toast(error.message); toast(b.is_active ? 'Client band kar diya' : 'Client chalu kar diya'); return refresh(); }
  if (t.id === 'cd-edit') return editBiz(A.bizById[curClient]);
  if (t.closest('#cd-mem')) return memberActions(e, refresh);
  const cp = t.closest('[data-copy]'); if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); toast('Link copy ho gaya'); } catch { toast('Copy nahi hua, link ko daba kar copy karein'); } return; }
  const mb = t.closest('[data-mfilter]'); if (mb) { curMod = mb.dataset.mfilter; return renderModules(); }
});
$('#v-admin').addEventListener('submit', async e => {
  if (e.target.id === 'cd-lform') {
    e.preventDefault(); const b = e.submitter; busy(b, true);
    const { error } = await sb.from('hub_licenses').insert({ business_id: curClient, module_code: $('#l-mod').value, plan: $('#l-plan').value, fee_amount: Number($('#l-fee').value || 0), expires_on: $('#l-exp').value });
    busy(b, false); if (error) return toast(error.message); toast('Module de diya'); refresh();
  }
  if (e.target.id === 'ca-form') { e.preventDefault(); const b = e.submitter; busy(b, true); try { await saveClientApp(); } catch (x) { toast('Save nahi hua: ' + x.message); } busy(b, false); return; }
  if (e.target.id === 'cd-uform') {
    e.preventDefault(); const b = e.submitter; busy(b, true);
    try { await fn({ action: 'create_user', business_id: curClient, full_name: $('#u-name').value, username: $('#u-user').value, password: $('#u-pass').value, role: $('#u-role').value });
      toast('Login ban gaya. Username aur password client ko de dein.'); refresh(); } catch (x) { toast(x.message); }
    busy(b, false);
  }
});

// ---------- Client ki apni app (Irum 22 Dec): us ka logo + naam, alag link, phone par us ka icon ----------
const LOGO_BUCKET = 'client-app-logos';
const slugOf = s => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
const logoUrl = p => `${cfg.core.url}/storage/v1/object/public/${LOGO_BUCKET}/${p}`;
const clientAppLink = (b, code) => `${location.origin}/${code === 'ms' ? 'ms/app.html?' : `?app=${code}&`}shop=${b.app_link}`;
function clientAppCard(b, ls) {
  const on = !!b.app_link, mods = ls.filter(l => A.mods.find(m => m.code === l.module_code)?.app_url);
  return `<div class="card"><div class="card-h"><h3>Client ki apni app (logo aur naam)</h3></div>
    <p class="muted small" style="margin:0 0 8px">Client ke phone par us ki dukan ka logo aur naam aayega, aur andar sirf us ki app.</p>
    ${on ? `<div class="li"><div style="display:flex;gap:12px;align-items:center"><img src="${esc(logoUrl(`${b.app_link}/icon-${b.app_icon}-192.png`))}" alt="" width="56" height="56" style="border-radius:14px;border:1px solid #0002"><b>${esc(b.app_name)}</b></div><span></span></div>
    <div class="list">${mods.map(l => { const u = clientAppLink(b, l.module_code); return `<div class="li"><div>${esc(A.modName[l.module_code])}<small style="user-select:all;word-break:break-all">${esc(u)}</small></div><div class="acts"><button type="button" class="btn sm" data-copy="${esc(u)}">Copy</button><a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(String(b.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '92'))}?text=${esc(encodeURIComponent(`${b.app_name} app: ${u}\nOpen this link in Chrome, then tap "Install app".`))}">WhatsApp</a></div></div>`; }).join('') || '<p class="muted">Pehle upar se module dein, phir link yahan aayega.</p>'}</div>` : ''}
    <form id="ca-form" class="grid2">
      <div><label for="ca-name">Phone par naam</label><input id="ca-name" required maxlength="30" value="${esc(b.app_name || b.name)}"></div>
      <div><label for="ca-link">Link mein naam${on ? ' (ab nahi badlega)' : ' (English)'}</label><input id="ca-link" required minlength="2" maxlength="40" autocapitalize="none" spellcheck="false" value="${esc(b.app_link || slugOf(b.name))}" ${on ? 'readonly' : ''}></div>
      <div><label for="ca-logo">Logo ki tasveer${on ? ' (badalna ho to)' : ''}</label><input id="ca-logo" type="file" accept="image/*"></div>
      <div class="end"><button class="btn primary">${on ? 'Save' : 'App banao'}</button></div></form>
    ${on ? '' : '<p class="muted small">Logo na ho to naam ke pehle harf ka icon ban jayega.</p>'}</div>`;
}
// Logo -> PNG icon. fill = logo tile ka kitna hissa le (Android gol/maskable icon ke liye chhota)
async function makeIcon(img, name, size, fill) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  if (!img) {
    x.fillStyle = '#0b3b82'; x.fillRect(0, 0, size, size);
    const w = String(name).trim().split(/\s+/), t = (w.length > 1 ? [...w[0]][0] + [...w[1]][0] : [...w[0]].slice(0, 2).join('')).toUpperCase();
    x.fillStyle = '#fff'; x.font = `800 ${Math.round(size * .4)}px Montserrat, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, size / 2, size * .53);
  } else {
    // Logo ke kone ek hi rang ke hon to wohi rang tile ka, warna safaid
    const s = document.createElement('canvas'); s.width = s.height = 32; const y = s.getContext('2d'); y.drawImage(img, 0, 0, 32, 32);
    const p = [[1, 1], [30, 1], [1, 30], [30, 30]].map(([a, b]) => [...y.getImageData(a, b, 1, 1).data]);
    const same = p.every(q => q[3] > 250 && q.every((v, i) => Math.abs(v - p[0][i]) < 14));
    x.fillStyle = same ? `rgb(${p[0].slice(0, 3).join(',')})` : '#fff'; x.fillRect(0, 0, size, size);
    const iw = img.naturalWidth || 512, ih = img.naturalHeight || 512, k = size * fill / Math.max(iw, ih);
    x.imageSmoothingQuality = 'high'; x.drawImage(img, (size - iw * k) / 2, (size - ih * k) / 2, iw * k, ih * k);
  }
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Icon nahi bana')), 'image/png'));
}
async function putLogoFile(path, body, type) {
  const { error } = await sb.storage.from(LOGO_BUCKET).upload(path, body, { upsert: true, contentType: type, cacheControl: type === 'image/png' ? '31536000' : '60' });
  if (error) throw error;
}
const putJson = (path, o) => putLogoFile(path, new Blob([JSON.stringify(o)], { type: 'application/json' }), 'application/json');
// Har module ka manifest (phone isi se icon, naam aur kholne ka link leta hai)
async function putManifests(b) {
  const at = `${b.app_link}/`, ic = `icon-${b.app_icon}-`;
  await Promise.all(A.mods.filter(m => m.app_url).map(async m => {
    const base = await fetch(m.app_url + 'app-manifest.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const url = clientAppLink(b, m.code);
    await putJson(`${at}${m.code}.json`, { id: url, name: b.app_name, short_name: b.app_name, start_url: url, scope: location.origin + (m.code === 'ms' ? '/ms/' : '/'), display: 'standalone',
      background_color: base.background_color || '#ffffff', theme_color: base.theme_color || '#ffffff',
      icons: [['192.png', 192, 'any'], ['512.png', 512, 'any'], ['512-round.png', 512, 'maskable']].map(([f, n, purpose]) => ({ src: logoUrl(at + ic + f), sizes: `${n}x${n}`, type: 'image/png', purpose })) });
  }));
}
async function saveClientApp() {
  const old = A.bizById[curClient], name = $('#ca-name').value.trim(), link = old.app_link || slugOf($('#ca-link').value), file = $('#ca-logo').files[0];
  if (!name) throw new Error('Naam likhein');
  if (link.length < 2) throw new Error('Link mein naam English mein likhein');
  let img = null;
  if (file) {
    img = new Image(); img.src = URL.createObjectURL(file);
    try { await img.decode(); } catch { throw new Error('Ye tasveer nahi khuli. JPG ya PNG dein.'); }
  }
  const b = { ...old, app_link: link, app_name: name };
  // Do clients ka ek hi link na ho, warna doosre ka logo badal jayega
  if (!old.app_link) {
    if (A.biz.some(x => x.app_link === link)) throw new Error('Ye link naam kisi aur client ka hai, thora badal dein');
    b.app_icon = String(Date.now());
  } else if (file || !old.app_icon) b.app_icon = String(Date.now());
  if (b.app_icon !== old.app_icon) {
    const at = `${link}/icon-${b.app_icon}-`;
    const pics = await Promise.all([makeIcon(img, name, 192, .92), makeIcon(img, name, 512, .92), makeIcon(img, name, 512, .62)]);
    await Promise.all(['192.png', '512.png', '512-round.png'].map((f, i) => putLogoFile(at + f, pics[i], 'image/png')));
  }
  const { error } = await sb.from('hub_businesses').update({ app_link: link, app_name: name, app_icon: b.app_icon }).eq('id', b.id);
  if (error) throw new Error(error.code === '23505' ? 'Ye link naam kisi aur client ka hai, thora badal dein' : error.message);
  await putManifests(b);
  await putJson(`${link}/app.json`, { name, icon: `icon-${b.app_icon}-192.png` });
  toast('Client ki app tayyar. Link client ko bhej dein.'); refresh();
}

async function payDialog(l) {
  const base = parseD(l.expires_on) < today() ? today() : parseD(l.expires_on);
  const to = isoD(addMonths(base, l.plan === 'yearly' ? 12 : 1));
  const r = await ask(`Fee jama: ${A.bizById[l.business_id]?.name}`, `<p class="muted small">${esc(A.modName[l.module_code])}</p>
    <label for="pa">Raqam (Rs)</label><input id="pa" type="number" min="0" value="${esc(l.fee_amount)}">
    <label for="pt">License kab tak barhe</label><input id="pt" type="date" value="${to}">
    <label for="pn">Note (zaroori nahi)</label><input id="pn" placeholder="maslan: JazzCash">`, 'Jama karo');
  if (!r) return;
  const { error } = await sb.from('hub_payments').insert({ license_id: l.id, amount: Number(r.pa || 0), period_to: r.pt, note: r.pn || null });
  if (error) return toast(error.message);
  toast(`Fee jama, license ${fmtD(r.pt)} tak`); refresh();
}
async function editLic(l) {
  const r = await ask(`Badlo: ${A.modName[l.module_code]}`, `
    <label for="ep">Plan</label><select id="ep"><option value="monthly" ${l.plan === 'monthly' ? 'selected' : ''}>Mahana</option><option value="yearly" ${l.plan === 'yearly' ? 'selected' : ''}>Saalana</option></select>
    <label for="ef">Fee (Rs)</label><input id="ef" type="number" min="0" value="${esc(l.fee_amount)}">
    <label for="ee">Kab tak</label><input id="ee" type="date" value="${esc(l.expires_on)}">
    <label for="ex">Khaas features (JSON, zaroori nahi)</label><input id="ex" value='${esc(JSON.stringify(l.features || {}))}'>`, 'Save');
  if (!r) return;
  let features; try { features = JSON.parse(r.ex || '{}'); } catch { return toast('Features ka format ghalat hai'); }
  const { error } = await sb.from('hub_licenses').update({ plan: r.ep, fee_amount: Number(r.ef || 0), expires_on: r.ee, features }).eq('id', l.id);
  if (error) return toast(error.message); toast('Save ho gaya'); refresh();
}
async function editBiz(b) {
  const r = await ask('Client badlo', `<label for="bn">Business ka naam</label><input id="bn" required value="${esc(b.name)}">
    <label for="bo">Malik</label><input id="bo" value="${esc(b.owner_name || '')}"><label for="bp">Phone</label><input id="bp" value="${esc(b.phone || '')}">
    <label for="bc">Shehar</label><input id="bc" value="${esc(b.city || '')}"><label for="bt">Note</label><input id="bt" value="${esc(b.notes || '')}">`, 'Save');
  if (!r) return;
  const { error } = await sb.from('hub_businesses').update({ name: r.bn, owner_name: r.bo || null, phone: r.bp || null, city: r.bc || null, notes: r.bt || null }).eq('id', b.id);
  if (error) return toast(error.message); toast('Save ho gaya'); refresh();
}

// ---------- Users: module ke hisaab se saare users ----------
let uMod = 'all';
function renderUsers() {
  const real = A.biz.filter(b => !b.is_trial && !b.is_demo && !A.free.has(b.id));
  $('#u-mods').innerHTML = [['all', 'Sab']].concat(A.mods.map(m => [m.code, m.name])).map(([c, n]) => `<button type="button" class="chip ${uMod === c ? 'on' : ''}" data-umod="${esc(c)}">${esc(n)}</button>`).join('');
  const ids = new Set(uMod === 'all' ? real.map(b => b.id) : A.lic.filter(l => l.module_code === uMod && real.some(b => b.id === l.business_id)).map(l => l.business_id));
  const q = $('#u-search').value.trim().toLowerCase();
  const rows = A.mem.filter(m => ids.has(m.business_id)).map(m => ({ m, b: A.bizById[m.business_id] }))
    .filter(({ m, b }) => !q || [m.full_name, m.username, b?.name, b?.phone].join(' ').toLowerCase().includes(q))
    .sort((x, y) => String(y.m.last_seen_at || '').localeCompare(String(x.m.last_seen_at || '')));
  $('#u-list').innerHTML = rows.length ? `<div class="card list">${rows.map(({ m, b }) => {
    const mods = A.lic.filter(l => l.business_id === m.business_id).map(l => MOD_ICON[l.module_code]).join(' ');
    return `<div class="li click" data-open="${esc(m.business_id)}"><div>${esc(m.full_name || m.username)} <span class="tag mute">${m.role === 'owner' ? 'Malik' : 'Staff'}</span> ${m.is_active ? '' : '<span class="tag bad">Band</span>'}<small>${esc(b?.name)} · ${esc(b?.phone || '-')} · username: ${esc(m.username)} · ${esc(mods)}</small></div><div class="acts"><small class="muted">Aakhri istemal: ${esc(ago(m.last_seen_at))}<br>${Number(m.open_count || 0)} dafa khola</small></div></div>`;
  }).join('')}</div>` : '<p class="muted">Is module ka abhi koi user nahi.</p>';
}
$('#u-mods').addEventListener('click', e => { const c = e.target.closest('[data-umod]'); if (c) { uMod = c.dataset.umod; renderUsers(); } });
$('#u-search').addEventListener('input', () => renderUsers());

// ---------- Free accounts (Qaza Namaz, Rijal ul Fajr): khud banaye hue ----------
function renderFree() {
  const appOf = {}; A.lic.forEach(l => { if (l.features?.free_account) appOf[l.business_id] = l.module_code; });
  const team = {}; A.mem.forEach(m => { if (m.role === 'staff') team[m.business_id] = (team[m.business_id] || 0) + 1; });
  // Rijal ul Fajr: sirf malik ka account gino (us ke ustad alag account nahi)
  const rows = A.mem.filter(m => A.free.has(m.business_id) && !(FREE_APPS[appOf[m.business_id]]?.org && m.role === 'staff')).map(m => ({ m, b: A.bizById[m.business_id], app: appOf[m.business_id] })).filter(x => x.b)
    .sort((x, y) => String(y.b.created_at).localeCompare(String(x.b.created_at)));
  const since = (t, d) => t && Date.now() - new Date(t) < d * 864e5;
  $('#f-stats').innerHTML = [[rows.length, 'Kul accounts'], ...Object.keys(FREE_APPS).map(c => [rows.filter(x => x.app === c).length, A.modName[c] || c]), [rows.filter(x => since(x.b.created_at, 7)).length, 'Is hafte naye'], [rows.filter(x => since(x.m.last_seen_at, 7)).length, 'Is hafte istemal']].map(([v, t]) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`).join('');
  const q = $('#f-search').value.trim().toLowerCase();
  const list = rows.filter(({ m, b }) => !q || [b.name, b.owner_name, m.username, m.email, b.phone, b.city].join(' ').toLowerCase().includes(q));
  $('#f-list').innerHTML = list.length ? `<div class="card list">${list.map(({ m, b, app }) => `<div class="li click" data-open="${esc(b.id)}"><div><b>${esc(FREE_APPS[app]?.org ? b.name : m.username)}</b> <span class="tag mute">${esc(A.modName[app] || app)}</span> ${m.is_active && b.is_active ? '' : '<span class="tag bad">Band</span>'}${FREE_APPS[app]?.org ? `<small>${esc(b.owner_name || '')} · ${esc(m.username)} · ${team[b.id] || 0} ustad</small>` : ''}<small>${esc([b.phone, b.city].filter(Boolean).join(' · ') || '-')}</small><small>${esc(m.email || '-')}</small></div><div class="acts"><small class="muted">Banaya: ${esc(fmtD(String(b.created_at).slice(0, 10)))}<br>Aakhri istemal: ${esc(ago(m.last_seen_at))}<br>${Number(m.open_count || 0)} dafa khola</small></div></div>`).join('')}</div>`
    : `<p class="muted">${q ? 'Koi nahi mila.' : 'Abhi kisi ne free account nahi banaya.'}</p>`;
}
$('#f-search').addEventListener('input', renderFree);

// ---------- Demo log: Super Admin ke banaye + website se aaye demo ----------
// Irum 12 Dec: apni marzi ka username/password wala demo, har app ki entries, aur "Dekho" (bina password client ki app)
let trialEntries = {};
async function loadTrialEntries() {
  const { data, error } = await sb.rpc('hub_trial_entries');
  trialEntries = {};
  if (error) return error.message;
  for (const r of data || []) (trialEntries[r.business_id] ||= []).push(r);
  return null;
}
async function renderTrials() {
  const tr = A.biz.filter(b => b.is_trial).map(b => {
    const ls = A.lic.filter(l => l.business_id === b.id), ends = ls.map(l => l.expires_on).sort().pop();
    const mem = A.mem.filter(m => m.business_id === b.id), opens = mem.reduce((s, m) => s + Number(m.open_count || 0), 0);
    return { b, ends, left: ends ? daysLeft(ends) : -1, opens, last: A.lastSeen(b.id), user: (mem.find(m => m.role === 'owner') || mem[0] || {}).username, mine: /^Super Admin/.test(b.notes || '') };
  }).sort((x, y) => String(y.b.created_at).localeCompare(String(x.b.created_at)));
  const active = tr.filter(t => t.left >= 0).length;
  const week = tr.filter(t => (Date.now() - new Date(t.b.created_at)) < 7 * 864e5).length;
  $('#t-stats').innerHTML = [[tr.length, 'Kul demo'], [active, 'Chal rahe'], [tr.length - active, 'Khatam'], [week, 'Is hafte naye']].map(([v, t]) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`).join('');
  const draw = errMsg => {
    $('#t-list').innerHTML = (errMsg ? `<p class="err">Entries load nahi huin: ${esc(errMsg)}</p>` : '') + (tr.length ? `<div class="card list">${tr.map(t => {
      const en = (trialEntries[t.b.id] || []).filter(x => Number(x.n) > 0).sort((a, b) => b.n - a.n);
      const total = en.reduce((s, x) => s + Number(x.n), 0), lastE = en.map(x => x.last_at).filter(Boolean).sort().pop();
      const chips = en.length ? en.map(x => `<span class="tag ok">${esc(A.modName[x.code] || x.code)}: ${Number(x.n)}</span>`).join(' ') : '<span class="tag mute">Abhi koi entry nahi</span>';
      return `<div class="li"><div>${esc(t.b.owner_name || '-')} · <b>${esc(t.b.name)}</b> ${t.left >= 0 ? `<span class="tag ${t.left <= 1 ? 'warn' : 'ok'}">${t.left === 0 ? 'Aaj aakhri din' : t.left + ' din baaqi'}</span>` : '<span class="tag bad">Khatam</span>'}
        <small>Username: <b>${esc(t.user || '-')}</b> · ${t.mine ? 'Aap ne banaya' : / ke link se demo/.test(t.b.notes || '') ? esc(t.b.notes.split(' ke link se demo')[0]) + ' ke link se' : 'Website se'} · Mobile: ${esc(t.b.phone || '-')} · aaya: ${esc(fmtD(String(t.b.created_at).slice(0, 10)))}</small>
        <small>Aakhri login: ${esc(ago(t.last))} · ${t.opens} dafa khola · kul entries: <b>${total}</b>${lastE ? ` · aakhri entry: ${esc(ago(lastE))}` : ''}</small>
        <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">${chips}</div></div>
        <div class="acts"><button class="btn sm" data-tview="${esc(t.b.id)}">👁 Dekho</button><button class="btn sm ghost" data-tconvert="${esc(t.b.id)}">Asli client banao</button><button class="btn sm danger" data-tdel="${esc(t.b.id)}">Data mitao</button></div></div>`;
    }).join('')}</div>` : '<p class="muted">Abhi koi demo nahi. Upar "Naya demo banao" se banayein.</p>');
  };
  draw(); draw(await loadTrialEntries());
}
$('#t-new').addEventListener('click', async () => {
  const mods = A.mods.filter(m => m.app_url && m.is_available && !isFree(m.code));
  const r = await ask('Naya demo', `
    <label for="dn">Client ka naam</label><input id="dn" required maxlength="60">
    <label for="ds">Shop / business ka naam</label><input id="ds" required maxlength="60">
    <label for="dp">Mobile number (yehi username hoga)</label><input id="dp" inputmode="numeric" required maxlength="15" placeholder="03001234567">
    <label for="dw">Password (6+ harf/number)</label><input id="dw" type="password" required minlength="6">
    <label for="dd">Kitne din</label><input id="dd" type="number" min="1" max="60" value="7">
    <label>Kis app ka demo</label><div style="display:grid;gap:6px">${mods.map(m => `<label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" id="dm_${esc(m.code)}" style="width:auto"> ${esc(m.name)}</label>`).join('')}</div>
    <p class="muted small">Koi app na chunein to saari apps ka demo banega.</p>`, 'Banao');
  if (!r) return;
  let modules = mods.map(m => m.code).filter(c => r['dm_' + c]);
  if (!modules.length) modules = mods.map(m => m.code); // free apps ke siwa saari
  try {
    const x = await fn({ action: 'create_demo', name: r.dn, shop: r.ds, phone: r.dp, password: r.dw, days: Number(r.dd || 7), modules });
    await ask('Demo ban gaya', `<p>Client ko ye dein:</p><p>Link: <b>apps.qureshibrothers.digital</b><br>Username (mobile): <b>${esc(x.username)}</b><br>Password: <b>${esc(r.dw)}</b></p><p class="muted small">${esc(fmtD(x.expires_on))} tak chalega.</p>`, 'Theek');
    refresh();
  } catch (e) { toast(e.message); }
});
$('#t-list').addEventListener('click', async e => {
  const del = e.target.closest('[data-tdel]'), cv = e.target.closest('[data-tconvert]'), vw = e.target.closest('[data-tview]');
  if (vw) return viewAs(A.bizById[vw.dataset.tview]);
  if (del) { const b = A.bizById[del.dataset.tdel];
    if (!(await ask('Demo ka data mitayein?', `<p>${esc(b.owner_name)} · ${esc(b.name)} · ${esc(b.phone)}</p><p class="muted small">Is ka login aur saara data hamesha ke liye mit jayega. Wapas nahi aayega.</p>`, 'Haan, mitao'))) return;
    try { await fn({ action: 'delete_trial', business_id: b.id }); toast('Demo ka data mita diya'); refresh(); } catch (x) { toast(x.message); } }
  if (cv) { const b = A.bizById[cv.dataset.tconvert];
    if (!(await ask('Asli client banayein?', `<p>${esc(b.name)} ab demo nahi rahega. Is ka data aur login waise hi rahenge. Phir Clients mein ja kar module, fee aur date set karein.</p>`, 'Haan'))) return;
    const { error } = await sb.from('hub_businesses').update({ is_trial: false, notes: 'Demo se asli client bana' }).eq('id', b.id);
    if (error) return toast(error.message); toast('Asli client ban gaya'); curClient = b.id; await loadAdmin(); tab('client'); }
});

// "Dekho": Super Admin ka session phone par rakh kar demo client ke login se app kholo; Logout / Wapas = Super Admin
const SA_BACK = 'qsh_sa_back';
function saBack() { try { return JSON.parse(localStorage.getItem(SA_BACK) || 'null'); } catch { return null; } }
async function viewAs(b) {
  if (!b) return;
  try {
    const { token_hash } = await fn({ action: 'view_as', business_id: b.id });
    const { data: { session } } = await sb.auth.getSession();
    if (!session) throw new Error('Pehle login karein');
    localStorage.setItem(SA_BACK, JSON.stringify({ a: session.access_token, r: session.refresh_token, name: `${b.owner_name || ''} · ${b.name}` }));
    const { error } = await sb.auth.verifyOtp({ token_hash, type: 'magiclink' });
    if (error) { await backToAdmin(); return toast('Nahi khula: ' + error.message); }
    show('v-loading'); await enter();
  } catch (x) { toast(x.message); }
}
async function backToAdmin() {
  const s = saBack(); localStorage.removeItem(SA_BACK);
  show('v-loading');
  try { await sb.auth.signOut({ scope: 'local' }); } catch {}
  const { error } = s ? await sb.auth.setSession({ access_token: s.a, refresh_token: s.r }) : { error: 1 };
  if (error) { ctx = A = null; showLoginArea(true); show('v-login'); return toast('Dobara Super Admin login karein'); }
  curTab = 'trials'; await enter();
}
function viewBar() {
  let bar = $('#view-bar');
  const s = saBack(), on = !!(ctx && ctx.viewing && s);
  if (!on) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'view-bar'; bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:999;background:#b8860b;color:#fff;padding:10px 12px;display:flex;gap:10px;align-items:center;justify-content:space-between;font-weight:600;box-shadow:0 -2px 10px rgba(0,0,0,.3)'; document.body.appendChild(bar); }
  bar.innerHTML = `<span>👁 Aap dekh rahi hain: ${esc(s.name)} (sirf dekhein, kuch na badlein)</span><button class="btn sm" type="button" id="view-back">Wapas Super Admin</button>`;
  $('#view-back').onclick = backToAdmin;
}

function renderModules() {
  $('#m-list').innerHTML = A.mods.map(m => {
    const ls = A.realLic.filter(l => l.module_code === m.code), unpaid = ls.filter(l => licState(l).k === 'unpaid').length;
    return `<button class="mod ${curMod === m.code ? 'sel' : ''}" data-mfilter="${esc(m.code)}"><span class="mi">${esc(MOD_ICON[m.code])}</span><span><b>${esc(m.name)}</b><small>${ls.length} clients${unpaid ? ` · <span class="st-expired">${unpaid} unpaid</span>` : ''}</small></span></button>`;
  }).join('');
  if (!curMod) { $('#m-detail').innerHTML = ''; return; }
  const ls = A.realLic.filter(l => l.module_code === curMod);
  const mo = A.mods.find(x => x.code === curMod);
  $('#m-detail').innerHTML = `<div class="card"><div class="card-h"><h3>${esc(A.modName[curMod])}: clients</h3>${mo?.app_url ? `<a class="btn sm" href="${esc(mo.app_url)}">📊 App ka Admin kholo</a>` : ''}</div>${mo?.app_url ? `<p class="small" style="margin:0 0 8px">🔗 Alag app ka link (paid client ki marzi par): <b style="user-select:all;word-break:break-all">${esc(location.origin + '/' + (curMod === 'ms' ? 'ms/app.html' : '?app=' + curMod))}</b></p>` : ''}<p class="muted" style="margin:0 0 8px">App ke Admin mein: kitne client, kis ne aakhri dafa kab app kholi, aakhri entry kab.</p>${ls.length ? `<div class="list">${ls.map(l => licRow(l, true)).join('')}</div>` : '<p class="muted">Is module ka abhi koi client nahi.</p>'}</div>`;
}

boot();

// ---------- Phone ka Back button: app se bahar na nikle ----------
let exitArm = false;
const backGuard = () => history.pushState({ qsh: 1 }, '');
window.addEventListener('popstate', () => {
  const vis = id => !$('#' + id).hidden;
  if (vis('v-login') && !$('#free-form').hidden) { closeFree(); window.scrollTo(0, 0); return; }
  if (vis('v-login') && !$('#signup-area').hidden) { closeDemo(); window.scrollTo(0, 0); return; }
  if (vis('v-lock') && !$('#lock-back').hidden) { show('v-home'); backGuard(); return; }
  if (vis('v-admin') && !$('#cd-back').closest('[data-pane]')?.hidden) { $('#cd-back').click(); backGuard(); return; }
  if (exitArm) { history.back(); return; }
  exitArm = true; backGuard(); toast('Press Back again to exit');
  setTimeout(() => { exitArm = false; }, 2500);
});
backGuard();
}
