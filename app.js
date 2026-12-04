/* Qureshi Software Hub: Core app (login, client home, license lock, super admin) */
{
const VERSION = 'Version 1.2';
const EMAIL_DOMAIN = 'users.qureshibrothers.digital';
const CFG_KEY = 'qsh_cfg_v1';
const MOD_ICON = { jw:'JW', ms:'MS', kh:'MA', sc:'SC', ws:'WS', pt:'PT', ss:'SS', dc:'DC', qn:'QN' };
const DEFAULT_MODULES = [
  ['jw','Jewellers'],['ms','Mobile Shop & Installment'],['kh','My Account (Khata)'],['sc','School Management System'],
  ['ws','Water Supply Application'],['pt','Profit Tracker (Easy Paisa)'],['ss','Silver Store'],['dc','Death Committee'],['qn','Qaza Namaz Tracker']];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtD = s => { const d = parseD(s); return d ? d.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '-'; };
const isoD = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const daysLeft = s => Math.round((parseD(s) - today()) / 864e5);
const money = n => 'Rs ' + Number(n || 0).toLocaleString('en-PK');
const ago = t => { if (!t) return 'kabhi nahi'; const m = (Date.now() - new Date(t)) / 6e4; if (m < 60) return 'abhi'; if (m < 1440) return Math.floor(m/60) + ' ghante pehle'; const d = Math.floor(m/1440); return d === 1 ? 'kal' : d + ' din pehle'; };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 3200); }
function show(id) { $$('.view').forEach(v => v.hidden = v.id !== id); window.scrollTo(0, 0); }
function busy(btn, on) { if (btn) btn.disabled = on; }

// Dialog (alert/confirm ki jagah)
function ask(title, html, okText = 'Theek') {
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
  $$('.ver').forEach(e => e.textContent = VERSION);
  $('#login-chips').innerHTML = DEFAULT_MODULES.map(([c, n]) => `<button type="button" class="chip" data-chip="${c}"><i>${MOD_ICON[c]}</i>${esc(n)}</button>`).join('');
  cfg = await loadConfig();
  if (!cfg?.core?.url || !cfg?.core?.key || !window.supabase) { show('v-lock'); $('#lock-title').textContent = 'Internet check karein'; $('#lock-msg').textContent = 'App ki setting load nahi hui. Internet on kar ke dobara kholein.'; return; }
  sb = supabase.createClient(cfg.core.url, cfg.core.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data } = await sb.auth.getSession();
  if (data.session) await enter(); else show('v-login');
}

// ---------- Login ----------
$('#login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('#li-btn'), err = $('#li-err'); err.hidden = true; busy(btn, true);
  let u = $('#li-user').value.trim().toLowerCase();
  const email = u.includes('@') ? u : `${u}@${EMAIL_DOMAIN}`;
  const { error } = await sb.auth.signInWithPassword({ email, password: $('#li-pass').value });
  busy(btn, false);
  if (error) { err.textContent = /invalid/i.test(error.message) ? 'Username ya password ghalat hai.' : 'Login nahi hua: ' + error.message; err.hidden = false; return; }
  $('#li-pass').value = '';
  await enter();
});
// Har password field ke saath "Dikhao" (aankh) button
function addEyes(root = document) {
  $$('input[type=password]', root).forEach(i => {
    if (i.parentElement.classList.contains('pw')) return;
    const w = document.createElement('div'); w.className = 'pw'; i.before(w); w.append(i);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'eye'; b.dataset.eye = i.id; b.textContent = 'Dikhao'; w.append(b);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-eye]'); if (!b) return;
  const i = $('#' + b.dataset.eye); i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Dikhao' : 'Chhupao';
});
addEyes();
// Login page ke module button: demo account se seedha wo module
let pendingModule = null;
$('#login-chips').addEventListener('click', async e => {
  const c = e.target.closest('[data-chip]'); if (!c) return;
  pendingModule = c.dataset.chip; show('v-loading');
  const { error } = await sb.auth.signInWithPassword({ email: `demo@${EMAIL_DOMAIN}`, password: '12345' });
  if (error) { pendingModule = null; show('v-login'); toast('Demo nahi khula: ' + error.message); return; }
  await enter();
});
// Demo: username khud "demo", password likhte waqt nazar aaye
$('#demo-btn').addEventListener('click', () => {
  $('#li-user').value = 'demo'; const p = $('#li-pass'); p.value = ''; p.type = 'text';
  const eb = $('[data-eye=li-pass]'); if (eb) eb.textContent = 'Chhupao';
  p.placeholder = '12345 likhein'; p.focus();
});
document.addEventListener('click', async e => { if (e.target.closest('[data-logout]')) { await sb.auth.signOut(); ctx = A = null; show('v-login'); } });

function lock(title, msg, back) {
  $('#lock-title').textContent = title; $('#lock-msg').textContent = msg;
  $('#lock-back').hidden = !back; show('v-lock');
}
$('#lock-back').addEventListener('click', () => show('v-home'));

async function enter() {
  show('v-loading');
  const { data, error } = await sb.rpc('hub_my_context');
  if (error) { lock('Masla aa gaya', 'Dobara koshish karein. (' + error.message + ')'); return; }
  ctx = data;
  if (ctx.super_admin) return openAdmin();
  if (ctx.no_account) return lock('Account nahi mila', 'Ye login kisi business se juda nahi. Qureshi Software Hub se rabta karein.');
  if (!ctx.business.active || !ctx.member_active) return lock('Account band hai', 'Aap ka account abhi band hai. Qureshi Software Hub se rabta karein.');
  const mine = ctx.modules.filter(m => m.licensed);
  if (!mine.length) return lock('Koi module nahi', 'Aap ke account mein abhi koi module nahi diya gaya.');
  if (!mine.some(m => m.status === 'active')) return lock('License khatam', 'Apni fee jama karwa kar license renew karwayein.');
  renderHome();
}

// ---------- Client home ----------
function modCard(m, extra = '') {
  const st = { active: `${fmtD(m.expires_on)} tak`, expired: 'License khatam', off: 'Band hai', none: 'License nahi' }[m.status];
  return `<button class="mod ${m.status === 'active' ? '' : 'dim'}" data-mod="${esc(m.code)}"><span class="mi">${esc(MOD_ICON[m.code] || m.code.toUpperCase())}</span><span><b>${esc(m.name)}</b><small class="st-${esc(m.status)}">${esc(st)}</small>${extra}</span></button>`;
}
function renderHome() {
  $('#h-biz').textContent = ctx.business.name;
  $('#h-user').textContent = `${ctx.full_name || ctx.username} · ${ctx.role === 'owner' ? 'Malik' : 'Staff'}`;
  const mine = ctx.modules.filter(m => m.licensed), rest = ctx.modules.filter(m => !m.licensed);
  $('#h-mods').innerHTML = mine.map(m => modCard(m)).join('');
  $('#h-more-wrap').hidden = !rest.length;
  $('#h-more').innerHTML = rest.map(m => modCard(m)).join('');
  const demo = !!ctx.business.demo;
  $('#h-demo').hidden = !demo; $('#h-pw').hidden = demo;
  $('#h-staff').hidden = ctx.role !== 'owner' || demo;
  if (ctx.role === 'owner' && !demo) loadStaff();
  show('v-home');
  if (pendingModule) { const b = $(`#v-home [data-mod="${pendingModule}"]`); pendingModule = null; if (b) { b.scrollIntoView({ block: 'center' }); b.classList.add('sel'); b.click(); } }
}
$('#v-home').addEventListener('click', e => {
  const b = e.target.closest('[data-mod]'); if (!b) return;
  const m = ctx.modules.find(x => x.code === b.dataset.mod);
  if (m.status === 'active') { if (m.app_url) location.href = m.app_url; else toast('Is module ke features jald yahan lag rahe hain.'); }
  else if (m.status === 'none') toast('Ye module lene ke liye Qureshi Software Hub se rabta karein.');
  else lock(m.status === 'off' ? 'Module band hai' : 'License khatam', m.status === 'off' ? 'Ye module abhi band hai. Qureshi Software Hub se rabta karein.' : 'Apni fee jama karwa kar license renew karwayein.', true);
});

async function fn(body) {
  const { data, error } = await sb.functions.invoke('hub-admin', { body });
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch {} throw new Error(m); }
  if (data?.error) throw new Error(data.error);
  return data;
}

async function loadStaff() {
  try {
    const { members } = await fn({ action: 'list_staff' });
    $('#st-list').innerHTML = `<div class="list">${members.map(u => `<div class="li"><div>${esc(u.full_name || u.username)} ${u.role === 'owner' ? '<span class="tag mute">Malik</span>' : ''}<small>${esc(u.username)} · aakhri login: ${esc(ago(u.last_seen_at))}</small></div>
      ${u.role === 'staff' ? `<div class="acts"><button class="btn sm ghost" data-pw="${esc(u.user_id)}">Password</button><button class="sw ${u.is_active ? 'on' : ''}" data-act="${esc(u.user_id)}" aria-label="On/Off"></button></div>` : '<span></span>'}</div>`).join('')}</div>`;
  } catch (e) { $('#st-list').innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
$('#st-add-btn').addEventListener('click', () => $('#st-form').hidden = !$('#st-form').hidden);
$('#st-form').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  try { await fn({ action: 'create_user', full_name: $('#st-name').value, username: $('#st-user').value, password: $('#st-pass').value }); e.target.reset(); e.target.hidden = true; toast('Staff ban gaya'); loadStaff(); }
  catch (x) { toast(x.message); } busy(b, false);
});
async function memberActions(e, reload) {
  const p = e.target.closest('[data-pw]'), a = e.target.closest('[data-act]');
  if (p) { const r = await ask('Naya password', '<label for="np">Naya password (6+ harf)</label><input id="np" type="password" minlength="6" required>', 'Badlo'); if (!r) return;
    try { await fn({ action: 'reset_password', user_id: p.dataset.pw, password: r.np }); toast('Password badal gaya'); } catch (x) { toast(x.message); } }
  if (a) { try { await fn({ action: 'set_active', user_id: a.dataset.act, active: !a.classList.contains('on') }); reload(); } catch (x) { toast(x.message); } }
}
$('#st-list').addEventListener('click', e => memberActions(e, loadStaff));

async function changePw(e, inputSel) {
  e.preventDefault(); const b = e.submitter; busy(b, true);
  const { error } = await sb.auth.updateUser({ password: $(inputSel).value });
  busy(b, false); toast(error ? 'Nahi badla: ' + error.message : 'Password badal gaya'); if (!error) e.target.reset();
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
async function loadAdmin() {
  const [b, l, m, mo, p] = await Promise.all([
    sb.from('hub_businesses').select('*').order('created_at', { ascending: false }),
    sb.from('hub_licenses').select('*'),
    sb.from('hub_members').select('user_id,business_id,role,full_name,username,is_active,last_seen_at'),
    sb.from('hub_modules').select('*').order('sort'),
    sb.from('hub_payments').select('*').order('paid_on', { ascending: false }).limit(500),
  ]);
  const e = [b, l, m, mo, p].find(x => x.error); if (e) throw e.error;
  A = { biz: b.data, lic: l.data, mem: m.data, mods: mo.data, pay: p.data };
  A.modName = Object.fromEntries(A.mods.map(x => [x.code, x.name]));
  A.bizById = Object.fromEntries(A.biz.map(x => [x.id, x]));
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
  ({ dash: renderDash, clients: renderClients, client: renderClient, modules: renderModules, me: renderMe })[t]();
}
$('#a-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
async function refresh() { await loadAdmin(); tab(curTab); }

function renderDash() {
  const st = A.lic.map(licState);
  const n = k => st.filter(s => s.k === k).length;
  const stats = [[A.biz.length, 'Clients'], [n('paid') + n('soon'), 'Chalte license'], [n('unpaid'), 'Fee baaqi'], [n('soon'), 'Jald khatam'], [n('off'), 'Band']];
  $('#a-stats').innerHTML = stats.map(([v, t]) => `<div class="stat"><b>${v}</b><span>${t}</span></div>`).join('');
  const due = A.lic.filter(l => ['unpaid', 'soon'].includes(licState(l).k)).sort((a, b) => a.expires_on.localeCompare(b.expires_on));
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
  const list = A.biz.filter(b => !q || [b.name, b.owner_name, b.phone, b.city].join(' ').toLowerCase().includes(q));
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
    <div class="list" id="cd-mem">${mem.map(u => `<div class="li"><div>${esc(u.full_name || u.username)} <span class="tag mute">${u.role === 'owner' ? 'Malik' : 'Staff'}</span><small>Username: ${esc(u.username)} · aakhri login: ${esc(ago(u.last_seen_at))}</small></div><div class="acts"><button class="btn sm ghost" data-pw="${esc(u.user_id)}">Password</button><button class="sw ${u.is_active ? 'on' : ''}" data-act="${esc(u.user_id)}" aria-label="On/Off"></button></div></div>`).join('') || '<p class="muted">Abhi koi login nahi.</p>'}</div>
    <form id="cd-uform" class="grid2">
      <div><label for="u-name">Naam</label><input id="u-name" required></div>
      <div><label for="u-user">Username</label><input id="u-user" autocapitalize="none" required placeholder="ali.mobiles"></div>
      <div><label for="u-pass">Password</label><input id="u-pass" minlength="6" required></div>
      <div><label for="u-role">Kaun</label><select id="u-role"><option value="owner">Malik</option><option value="staff">Staff</option></select></div>
      <div class="end"><button class="btn primary">Login banao</button></div></form>
  </div>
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
  const mb = t.closest('[data-mfilter]'); if (mb) { curMod = mb.dataset.mfilter; return renderModules(); }
});
$('#v-admin').addEventListener('submit', async e => {
  if (e.target.id === 'cd-lform') {
    e.preventDefault(); const b = e.submitter; busy(b, true);
    const { error } = await sb.from('hub_licenses').insert({ business_id: curClient, module_code: $('#l-mod').value, plan: $('#l-plan').value, fee_amount: Number($('#l-fee').value || 0), expires_on: $('#l-exp').value });
    busy(b, false); if (error) return toast(error.message); toast('Module de diya'); refresh();
  }
  if (e.target.id === 'cd-uform') {
    e.preventDefault(); const b = e.submitter; busy(b, true);
    try { await fn({ action: 'create_user', business_id: curClient, full_name: $('#u-name').value, username: $('#u-user').value, password: $('#u-pass').value, role: $('#u-role').value });
      toast('Login ban gaya. Username aur password client ko de dein.'); refresh(); } catch (x) { toast(x.message); }
    busy(b, false);
  }
});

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

function renderModules() {
  $('#m-list').innerHTML = A.mods.map(m => {
    const ls = A.lic.filter(l => l.module_code === m.code), unpaid = ls.filter(l => licState(l).k === 'unpaid').length;
    return `<button class="mod ${curMod === m.code ? 'sel' : ''}" data-mfilter="${esc(m.code)}"><span class="mi">${esc(MOD_ICON[m.code])}</span><span><b>${esc(m.name)}</b><small>${ls.length} clients${unpaid ? ` · <span class="st-expired">${unpaid} unpaid</span>` : ''}</small></span></button>`;
  }).join('');
  if (!curMod) { $('#m-detail').innerHTML = ''; return; }
  const ls = A.lic.filter(l => l.module_code === curMod);
  $('#m-detail').innerHTML = `<div class="card"><div class="card-h"><h3>${esc(A.modName[curMod])}: clients</h3></div>${ls.length ? `<div class="list">${ls.map(l => licRow(l, true)).join('')}</div>` : '<p class="muted">Is module ka abhi koi client nahi.</p>'}</div>`;
}

boot();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
