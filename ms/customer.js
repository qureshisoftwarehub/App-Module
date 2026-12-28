// Mobile Shop: Customer panel (10 Dec 2026)
// form(): 4 panel screen ka Customer card (Log in / apna login banao / password bhool gaye)
// show(): login ke baad customer ka apna panel: sirf apni qisten, ada, baqaya, agli qist.
const DOMAIN = 'users.qureshibrothers.digital';
const LKEY = 'mobileShopLang';
let L = 'en'; try { L = localStorage.getItem(LKEY) || 'en' } catch (e) {}
const T = {
  en: {
    login: 'Customer login', mobile: 'Mobile number', pw: 'Password', go: 'Log in', wait: 'Please wait…',
    create: 'First time? Create my login', forgot: 'Forgot password?', back: '← Back',
    cTitle: 'Create my login', fTitle: 'Set a new password',
    cHelp: 'Write the mobile number and CNIC that you gave to the shop. Then choose a password.',
    cnic: 'CNIC number (13 digits)', npw: 'New password (at least 6)', rpw: 'Repeat password', save: 'Save and log in',
    notFound: 'This mobile number and CNIC were not found. Please ask the shop to save your mobile number and CNIC first.',
    wrong: 'Wrong mobile number or password.', notCust: 'This is not a customer login. Please use another card.',
    noMatch: 'Both passwords are not the same.', net: 'Could not connect. Check internet and try again.',
    hello: 'Assalam o Alaikum', total: 'Total price', adv: 'Advance', paid: 'Paid so far', left: 'Balance',
    next: 'Next installment', due: 'Due date', done: 'Completed ✓', late: 'Late', lateAmt: 'Late amount',
    sched: 'Installment schedule', hist: 'Payment history', noPay: 'No payment yet', noPlan: 'No installment account yet.',
    my: 'My installments', pwT: 'Change password', call: 'Call shop', logout: 'Logout',
    all: 'All accounts', allLeft: 'Total balance', fine: 'fine', item: 'Mobile', imei: 'IMEI', month: 'Month',
    date: 'Date', amount: 'Amount', status: 'Status', paidS: 'Paid', partS: 'Part paid', pending: 'Pending', changed: 'Password changed',
    offline: 'No internet. Showing last saved data.', menu: 'Menu', empty: 'No account found. Please contact the shop.',
  },
  ro: {
    login: 'Gahak ka login', mobile: 'Mobile number', pw: 'Password', go: 'Log in', wait: 'Intezar karein…',
    create: 'Pehli dafa? Apna login banayein', forgot: 'Password bhool gaye?', back: '← Wapas',
    cTitle: 'Apna login banayein', fTitle: 'Naya password rakhein',
    cHelp: 'Wo mobile number aur CNIC likhein jo aap ne dukan ko diya tha. Phir password chunein.',
    cnic: 'CNIC number (13 hindse)', npw: 'Naya password (kam az kam 6)', rpw: 'Password dobara', save: 'Save kar ke login',
    notFound: 'Ye mobile number aur CNIC nahi mila. Dukan se kahein ke pehle aap ka mobile number aur CNIC save karein.',
    wrong: 'Mobile number ya password ghalat hai.', notCust: 'Ye customer login nahi hai. Doosra card istemal karein.',
    noMatch: 'Dono password ek jaise nahi.', net: 'Rabta nahi hua. Internet check kar ke dobara koshish karein.',
    hello: 'Assalam o Alaikum', total: 'Kul qeemat', adv: 'Advance', paid: 'Ab tak ada', left: 'Baqaya',
    next: 'Agli qist', due: 'Tareekh', done: 'Mukammal ✓', late: 'Late', lateAmt: 'Late raqam',
    sched: 'Qiston ka schedule', hist: 'Adaigi ki history', noPay: 'Abhi koi adaigi nahi', noPlan: 'Abhi koi qist wala account nahi.',
    my: 'Meri qisten', pwT: 'Password badlein', call: 'Dukan ko call', logout: 'Logout',
    all: 'Saare accounts', allLeft: 'Kul baqaya', fine: 'jurmana', item: 'Mobile', imei: 'IMEI', month: 'Mahina',
    date: 'Tareekh', amount: 'Raqam', status: 'Haalat', paidS: 'Ada', partS: 'Kuch ada', pending: 'Baaqi', changed: 'Password badal gaya',
    offline: 'Internet nahi. Aakhri save data dikh raha hai.', menu: 'Menu', empty: 'Koi account nahi mila. Dukan se rabta karein.',
  },
};
const t = (k) => L === 'en' ? T.en[k] : QshSay(L === 'ur' ? 'ur' : 'ro', T.en[k], T.ro[k] || T.en[k]); // L: en | ro | ur (../urdu.js)
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rs = (n) => QshRs(L, 'Rs ' + Math.round(+n || 0).toLocaleString('en-PK'));
const fd = (d) => { if (!d) return ''; const x = new Date(d + 'T00:00:00'); return isNaN(x) ? esc(d) : x.getDate() + ' ' + QshMonths(L)[x.getMonth()] + ' ' + x.getFullYear() };
const today = () => { const d = new Date(Date.now() + 5 * 3600e3); return d.toISOString().slice(0, 10) };
const normPhone = (u) => u.replace(/[^0-9]/g, '').replace(/^92/, '0');
const CACHE = 'qsh_ms_customer_panel';

const PERSON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>';

// ---------------- Login card ----------------
export function form(sb, mode) {
  const box = $('pt-body'); mode = mode || 'login';
  if (mode === 'login') {
    box.innerHTML = `<form class="pt-f" id="pc-f"><h2><span class="pt-ic">${PERSON}</span>${t('login')}</h2>
<label for="pc-u">${t('mobile')}</label><input id="pc-u" inputmode="tel" autocomplete="username" placeholder="03001234567" required>
<label for="pc-p">${t('pw')}</label><input id="pc-p" type="password" autocomplete="current-password" required>
<button class="go" id="pc-go">${t('go')}</button><p class="pt-err" id="pc-err" hidden></p>
<div><button type="button" class="lnk" id="pc-new">${t('create')}</button></div>
<div><button type="button" class="lnk" id="pc-fg">${t('forgot')}</button></div>
<div><button type="button" class="lnk" onclick="portalCards()">${t('back')}</button></div></form>`;
    $('pc-new').onclick = () => form(sb, 'create');
    $('pc-fg').onclick = () => form(sb, 'forgot');
    $('pc-f').onsubmit = async (e) => {
      e.preventDefault(); const b = $('pc-go'), er = $('pc-err'); er.hidden = true; b.disabled = true; b.textContent = t('wait');
      try {
        const ph = normPhone($('pc-u').value);
        const { error } = await sb.auth.signInWithPassword({ email: 'c' + ph + '@' + DOMAIN, password: $('pc-p').value });
        if (error) throw new Error(/invalid/i.test(error.message) ? t('wrong') : error.message);
        location.replace(location.pathname+(window.CLIENT_APP?'?shop='+window.CLIENT_APP.shop:''));
      } catch (x) { er.textContent = /fetch/i.test(x.message) ? t('net') : x.message; er.hidden = false; b.disabled = false; b.textContent = t('go') }
    };
    setTimeout(() => $('pc-u') && $('pc-u').focus(), 150);
    return;
  }
  box.innerHTML = `<form class="pt-f" id="pc-f"><h2><span class="pt-ic">${PERSON}</span>${t(mode === 'create' ? 'cTitle' : 'fTitle')}</h2>
<p class="pt-msg">${t('cHelp')}</p>
<label for="pc-u">${t('mobile')}</label><input id="pc-u" inputmode="tel" placeholder="03001234567" required>
<label for="pc-c">${t('cnic')}</label><input id="pc-c" inputmode="numeric" placeholder="35202-1234567-1" required>
<label for="pc-p">${t('npw')}</label><input id="pc-p" type="password" autocomplete="new-password" minlength="6" required>
<label for="pc-p2">${t('rpw')}</label><input id="pc-p2" type="password" autocomplete="new-password" minlength="6" required>
<button class="go" id="pc-go">${t('save')}</button><p class="pt-err" id="pc-err" hidden></p>
<div><button type="button" class="lnk" id="pc-bk">${t('back')}</button></div></form>`;
  $('pc-bk').onclick = () => form(sb, 'login');
  $('pc-f').onsubmit = async (e) => {
    e.preventDefault(); const b = $('pc-go'), er = $('pc-err'); er.hidden = true;
    const show = (m) => { er.textContent = m; er.hidden = false; b.disabled = false; b.textContent = t('save') };
    if ($('pc-p').value !== $('pc-p2').value) return show(t('noMatch'));
    b.disabled = true; b.textContent = t('wait');
    const ph = normPhone($('pc-u').value);
    try {
      const { data, error } = await sb.functions.invoke('ms-customer-signup', { body: { phone: ph, cnic: $('pc-c').value, password: $('pc-p').value } });
      let m = data && data.error;
      if (error) { m = t('net'); try { m = (await error.context.json()).error || m } catch (_) {} }
      if (m) return show(m === 'not_found' ? t('notFound') : m);
      const r = await sb.auth.signInWithPassword({ email: 'c' + ph + '@' + DOMAIN, password: $('pc-p').value });
      if (r.error) return show(r.error.message);
      location.replace(location.pathname+(window.CLIENT_APP?'?shop='+window.CLIENT_APP.shop:''));
    } catch (x) { show(t('net')) }
  };
}

// ---------------- Panel ----------------
let SB = null, DATA = null, OPEN = null;
function css() {
  if ($('pc-css')) return; const s = document.createElement('style'); s.id = 'pc-css'; s.textContent = `
.pc{min-height:100vh;background:#f1f5f9;color:#0f172a;font-family:system-ui,sans-serif}
.pc-h{background:linear-gradient(160deg,#1e1b4b,#312e81 55%,#4f46e5);color:#fff;padding:12px 12px 22px;display:flex;align-items:flex-start;gap:10px}
.pc-h .qb{width:42px;height:42px;border:0;border-radius:12px;background:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;cursor:pointer;flex:none}
.pc-h .qb i{display:block;width:20px;height:2.5px;border-radius:2px;background:#312e81}
.pc-t{flex:1;min-width:0}.pc-t small{opacity:.85}.pc-t b{display:block;font-size:20px;margin:2px 0}.pc-t span{opacity:.85;font-size:13px}
.pc-r{display:flex;flex-direction:column;gap:6px}.pc-r button{border:1px solid #ffffff66;background:#ffffff1f;color:#fff;border-radius:10px;padding:6px 10px;font:600 13px system-ui;cursor:pointer}
.pc-m{max-width:720px;margin:-12px auto 0;padding:0 12px 30px}
.pc-c{background:#fff;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 2px 10px #0f172a14}
.pc-c h2{font-size:17px;margin:0 0 10px}.pc-c h3{font-size:15px;margin:14px 0 6px}
.pc-s{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pc-s div{background:#f8fafc;border-radius:12px;padding:10px}
.pc-s span{display:block;font-size:12px;color:#64748b}.pc-s b{font-size:17px}
.pc-nx{background:#eef2ff;border-radius:12px;padding:12px;margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.pc-nx.late{background:#fef2f2}.pc-nx.ok{background:#f0fdf4}.pc-nx span{font-size:12px;color:#475569;display:block}.pc-nx b{font-size:18px}
.pc-tg{display:inline-block;font-size:12px;border-radius:20px;padding:2px 9px;background:#e0e7ff;color:#3730a3;margin-left:6px;vertical-align:middle}
.pc-tg.late{background:#fee2e2;color:#991b1b}.pc-tg.ok{background:#dcfce7;color:#166534}
.pc-tb{width:100%;border-collapse:collapse;font-size:14px}.pc-tb td,.pc-tb th{padding:7px 4px;border-bottom:1px solid #eef2f7;text-align:left}.pc-tb th{color:#64748b;font-weight:500;font-size:12px}
.pc-tb td:last-child,.pc-tb th:last-child{text-align:right}
.pc-more{border:0;background:none;color:#4f46e5;font:600 14px system-ui;padding:8px 0 0;cursor:pointer}
.pc-mu{color:#64748b;font-size:13px}.pc-btn{border:0;border-radius:12px;background:#4f46e5;color:#fff;font:600 15px system-ui;padding:11px 16px;cursor:pointer}
.pc-c label{display:block;font-size:13px;color:#475569;margin:10px 0 4px}.pc-c input{width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:10px;font-size:16px;box-sizing:border-box}
.pc-dw{position:fixed;inset:0;background:#0f172a80;display:none;z-index:50}.pc-dw.show{display:block}
.pc-dw nav{background:#fff;width:270px;max-width:80%;height:100%;padding:16px 10px;box-sizing:border-box}
.pc-dw nav b{display:block;padding:4px 10px 12px;font-size:16px}.pc-dw nav button,.pc-dw nav a{display:block;width:100%;text-align:left;border:0;background:none;padding:13px 10px;border-radius:10px;font:500 15px system-ui;color:#0f172a;cursor:pointer;text-decoration:none;box-sizing:border-box}
.pc-dw nav button:hover,.pc-dw nav a:hover{background:#eef2ff}`; document.head.appendChild(s);
}

function calc(p) {
  const sch = Array.isArray(p.schedule) ? p.schedule : [];
  const left = sch.reduce((a, s) => a + Math.max(0, (+s.amount || 0) - (+s.paid || 0)), 0);
  const paid = (+p.advance || 0) + (+p.opening_paid || 0) + (p.payments || []).reduce((a, x) => a + (+x.amount || 0), 0);
  const nx = sch.find((s) => (+s.paid || 0) < (+s.amount || 0));
  const td = today(); const late = sch.filter((s) => (+s.paid || 0) < (+s.amount || 0) && s.due < td);
  const lateAmt = late.reduce((a, s) => a + (+s.amount || 0) - (+s.paid || 0), 0);
  return { sch, left: p.status === 'completed' && !nx ? 0 : left, paid, nx, late, lateAmt, done: !nx };
}

function planCard(p, i) {
  const c = calc(p), open = OPEN === i;
  const tag = c.done ? `<span class="pc-tg ok">${t('done')}</span>` : c.late.length ? `<span class="pc-tg late">${c.late.length} ${t('late')}</span>` : '';
  const nx = c.done ? '' : c.late.length
    ? `<div class="pc-nx late"><div><span>${t('lateAmt')}</span><b>${rs(c.lateAmt)}</b></div><div style="text-align:right"><span>${t('due')}</span><b style="font-size:15px">${fd(c.late[0].due)}</b></div></div>`
    : `<div class="pc-nx"><div><span>${t('next')}</span><b>${rs((+c.nx.amount || 0) - (+c.nx.paid || 0))}</b></div><div style="text-align:right"><span>${t('due')}</span><b style="font-size:15px">${fd(c.nx.due)}</b></div></div>`;
  const det = !open ? '' : `<h3>${t('sched')}</h3><table class="pc-tb"><tr><th>#</th><th>${t('due')}</th><th>${t('amount')}</th><th>${t('status')}</th></tr>${c.sch.map((s) => {
    const pd = +s.paid || 0, am = +s.amount || 0;
    const st = pd >= am ? `<span class="pc-tg ok">${t('paidS')}</span>` : pd > 0 ? `<span class="pc-tg">${t('partS')} ${rs(pd)}</span>` : s.due < today() ? `<span class="pc-tg late">${t('late')}</span>` : `<span class="pc-mu">${t('pending')}</span>`;
    return `<tr><td>${esc(s.no)}</td><td>${fd(s.due)}</td><td>${rs(am)}</td><td>${st}</td></tr>`
  }).join('')}</table>
<h3>${t('hist')}</h3>${(p.payments || []).length ? `<table class="pc-tb"><tr><th>${t('date')}</th><th>${t('amount')}</th></tr>${p.payments.map((x) => `<tr><td>${fd(x.date)}</td><td>${rs(x.amount)}${+x.fine ? ` <span class="pc-mu">+ ${rs(x.fine)} ${t('fine')}</span>` : ''}</td></tr>`).join('')}</table>` : `<p class="pc-mu">${t('noPay')}</p>`}`;
  return `<div class="pc-c" id="pc-p${i}"><h2>📱 ${esc(p.item || t('item'))}${tag}</h2>${p.imei ? `<p class="pc-mu" style="margin:-6px 0 8px">${t('imei')}: ${esc(p.imei)}</p>` : ''}
<div class="pc-s"><div><span>${t('total')}</span><b>${rs(p.total)}</b></div><div><span>${t('adv')}</span><b>${rs(p.advance)}</b></div>
<div><span>${t('paid')}</span><b style="color:#166534">${rs(c.paid)}</b></div><div><span>${t('left')}</span><b style="color:${c.left > 0 ? '#b91c1c' : '#166534'}">${rs(c.left)}</b></div></div>${nx}
<button class="pc-more" onclick="__msCust.toggle(${i})">${open ? '▲' : '▼'} ${t('sched')} · ${t('hist')}</button>${det}</div>`;
}

function render(note) {
  const app = $('app'); const shops = DATA || [];
  const first = shops[0] || {}; const name = (first.customer && first.customer.name) || '';
  const shopName = shops.map((s) => s.shop && s.shop.name).filter(Boolean).join(', ');
  const phone = (first.shop && first.shop.phone) || '';
  const plans = []; shops.forEach((s) => (s.plans || []).forEach((p) => plans.push({ ...p, _shop: s.shop })));
  const totalLeft = plans.reduce((a, p) => a + calc(p).left, 0);
  app.innerHTML = `<div class="pc"><div class="pc-h"><button class="qb" aria-label="${t('menu')}" onclick="__msCust.menu(true)"><i></i><i></i><i></i></button>
<div class="pc-t"><small>${t('hello')},</small><b>${esc(name)} 👋</b><span>${esc(shopName)}</span></div>
<div class="pc-r"><button class="langNo" onclick="__msCust.lang()">${QshLangName(L)}</button></div></div>
<div class="pc-m">${note ? `<div class="pc-c pc-mu">${esc(note)}</div>` : ''}
${!shops.length ? `<div class="pc-c"><p>${t('empty')}</p></div>` : !plans.length ? `<div class="pc-c"><p>${t('noPlan')}</p></div>` : `
${plans.length > 1 ? `<div class="pc-c"><h2>${t('all')}</h2><div class="pc-s"><div><span>${t('my')}</span><b>${plans.length}</b></div><div><span>${t('allLeft')}</span><b style="color:#b91c1c">${rs(totalLeft)}</b></div></div></div>` : ''}
${plans.map(planCard).join('')}`}
<div class="pc-c" id="pc-pw" hidden><h2>🔑 ${t('pwT')}</h2><label>${t('npw')}</label><input id="pc-n1" type="password" autocomplete="new-password"><label>${t('rpw')}</label><input id="pc-n2" type="password" autocomplete="new-password"><p class="pt-err" id="pc-pe" hidden style="color:#b91c1c"></p><button class="pc-btn" style="margin-top:12px" onclick="__msCust.pw()">${t('pwT')}</button></div>
</div>
<div class="pc-dw" id="pc-dw" onclick="if(event.target===this)__msCust.menu(false)"><nav><b>${esc(shopName || t('menu'))}</b>
<button onclick="__msCust.menu(false);scrollTo(0,0)">📱 ${t('my')}</button>
<button onclick="__msCust.showPw()">🔑 ${t('pwT')}</button>
${phone ? `<a href="tel:${esc(String(phone).replace(/[^0-9+]/g, ''))}">📞 ${t('call')}</a>` : ''}
<button onclick="__msCust.lang()">${QshLangName(L)}</button>
<button onclick="__msCust.logout()">🚪 ${t('logout')}</button></nav></div></div>`;
}

async function load() {
  try {
    const { data, error } = await SB.rpc('ms_customer_panel');
    if (error) throw error;
    DATA = data || []; try { localStorage.setItem(CACHE, JSON.stringify(DATA)) } catch (e) {}
    render();
  } catch (e) {
    let c = null; try { c = JSON.parse(localStorage.getItem(CACHE) || 'null') } catch (_) {}
    if (c) { DATA = c; render(t('offline')) } else { DATA = []; render(t('net')) }
  }
}

export async function show(sb) {
  SB = sb; css();
  window.__msCust = {
    toggle(i) { OPEN = OPEN === i ? null : i; render(); const el = $('pc-p' + i); if (el) el.scrollIntoView({ block: 'start' }) },
    menu(on) { const d = $('pc-dw'); if (d) d.classList.toggle('show', !!on) },
    lang() { QshPick(L, (l) => { L = l; try { localStorage.setItem(LKEY, L) } catch (e) {} QshDir(L, ['app']); render() }) },
    showPw() { this.menu(false); const c = $('pc-pw'); c.hidden = false; c.scrollIntoView({ block: 'start' }) },
    async pw() {
      const a = $('pc-n1').value, b = $('pc-n2').value, er = $('pc-pe'); er.hidden = true;
      const bad = (m) => { er.textContent = m; er.hidden = false };
      if (a.length < 6) return bad(t('npw')); if (a !== b) return bad(t('noMatch'));
      const { error } = await SB.auth.updateUser({ password: a }); if (error) return bad(error.message);
      $('pc-n1').value = $('pc-n2').value = ''; $('pc-pw').hidden = true; alert(t('changed'));
    },
    async logout() { try { localStorage.removeItem(CACHE) } catch (e) {} await SB.auth.signOut({ scope: 'local' }); location.replace(location.pathname+(window.CLIENT_APP?'?shop='+window.CLIENT_APP.shop:'')) },
    back() { const d = $('pc-dw'); if (d && d.classList.contains('show')) { this.menu(false); return true } if (OPEN !== null) { OPEN = null; render(); return true } return false },
  };
  document.title = 'My installments';
  const app = $('app'); app.innerHTML = '<div class="pc"><p style="padding:30px;text-align:center">⏳</p></div>';
  await load();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') load() });
}
