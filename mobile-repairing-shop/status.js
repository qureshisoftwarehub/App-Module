/* Customer ka link (bina login): us ke mobile ki live halat, andazan bill, tareekh, dead risk par "Manzoor hai".
   RPC mobile_repairing_shop_status(tok) / mobile_repairing_shop_agree(tok). Customer ka number, taala, ustad, parts, laagat server se aate hi nahi.
   Demo ka link (tok 'demo...' ya isi phone ka) localStorage 'qsh_mrs_demo_links' se: wahan data online nahi hota. */
'use strict';
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), TOK = Q.get('t') || '';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return isFinite(n) ? n : 0; }, money = n => QshRs(LG, 'Rs ' + Math.round(num(n)).toLocaleString('en-PK'));
const MON = new Proxy([], { get: (_, i) => QshMonths(LG)[i] }), day = s => { const [y, m, d] = String(s).split('-'); return +d + ' ' + MON[+m - 1] + ' ' + y; };
const pad = n => String(n).padStart(2, '0'), when = at => { const d = new Date(num(at)); return d.getDate() + ' ' + MON[d.getMonth()] + ', ' + (d.getHours() % 12 || 12) + ':' + pad(d.getMinutes()) + (d.getHours() < 12 ? ' AM' : ' PM'); };
let LG = { 1: 'ro', 2: 'ur' }[Q.get('u')] || 'en', D = null, sb = null, err = '', busy = false;
const t = (e, u) => QshSay(LG, e, u);
const demoAll = () => { try { return JSON.parse(localStorage.getItem('qsh_mrs_demo_links')) || {}; } catch (e) { return {}; } };
async function client() {
  if (!sb) { const c = await (await fetch('../config.json')).json(), m = (c.modules && c.modules.mr && c.modules.mr.url && c.modules.mr) || c.core; sb = window.supabase.createClient(m.url, m.key, { auth: { persistSession: false, autoRefreshToken: false } }); }
  return sb;
}
async function load() {
  const d = demoAll()[TOK]; if (d) { D = d; err = ''; return draw(); }
  try { const { data, error } = await (await client()).rpc('mobile_repairing_shop_status', { tok: TOK }); if (error) throw error; D = data; err = data ? '' : 'none'; } catch (e) { if (!D) err = 'net'; }
  draw();
}
function draw() {
  $('lng').textContent = QshLangName(LG); QshDir(LG, ['main']);
  if (!D) { $('main').innerHTML = `<div class="card"><p class="empty">${!err ? t('Loading...', 'Khul raha hai...') : err === 'net' ? t('Please check your internet and open again.', 'Internet dekhein aur dobara kholein.') : t('This link is not ready or has ended. Open again after a few minutes, or ask the shop.', 'Ye link abhi tayyar nahi ya khatam ho chuka. Kuch minute baad dobara kholein, ya dukan se poochein.')}</p></div>`; return; }
  const s = D.status, sum = (D.lines || []).reduce((a, l) => a + num(l.amt), 0) - num(D.disc), left = sum - num(D.paid), name = [D.brand, D.thing !== 'Mobile' ? D.thing : ''].filter(Boolean).join(' · ') || D.thing, end = s === 'given' || s === 'back';
  $('shop').textContent = D.shop || 'Mobile Repairing'; $('tok').textContent = t('Token', 'Token') + ' #' + D.no; document.title = (D.brand || 'Mobile') + ' #' + D.no;
  const N = { got: ['📥', '', t('Mobile received', 'Mobile mil gaya'), t('Work will start soon.', 'Kaam jald shuru hoga.')], work: ['🛠️', '', t('In process', 'Kaam ho raha hai'), t('Your mobile is being repaired.', 'Aap ke mobile par kaam ho raha hai.')],
    wait: ['⏳', 'wait', D.waitFor === 'part' ? t('Spare part is coming', 'Spare part aa raha hai') : D.waitFor === 'test' ? t('Mobile is being tested', 'Mobile check ho raha hai') : t('Waiting', 'Intezar'), D.waitFor === 'part' ? t('Work will start again when the part comes.', 'Part aate hi kaam dobara shuru hoga.') : ''],
    ready: ['✅', 'ready', t('Your mobile is ready', 'Aap ka mobile tayyar hai'), t('Please come to the shop and take it.', 'Dukan par aa kar le jayein.')], no: ['⚠️', 'no', t('Could not be repaired', 'Theek nahi ho saka'), t('Please come to the shop and take it.', 'Dukan par aa kar le jayein.')],
    given: ['🤝', 'ready', t('Mobile given to you', 'Mobile aap ko de diya gaya'), D.wdays ? t('Repair warranty: ', 'Repair ki warranty: ') + D.wdays + t(' days', ' din') : t('Thank you!', 'Shukriya!')], back: ['↩️', 'no', t('Returned without repair', 'Baghair repair wapas'), ''] }[s] || ['📱', '', s, ''];
  const at = { got: 0, work: 1, wait: 1, ready: 2, no: 2, given: 3, back: 3 }[s] || 0, st = [t('Received', 'Mil gaya'), t('In process', 'Kaam jari'), s === 'no' || s === 'back' ? t('Not repaired', 'Theek nahi') : t('Ready', 'Tayyar'), t('Given', 'De diya')], last = (D.dues || []).slice(-1)[0];
  $('main').innerHTML = `<div class="now ${N[1]}"><i>${N[0]}</i><h2>${N[2]}</h2><p>${esc(N[3])}</p>${(s === 'no' || s === 'back') && D.cant ? `<p>${t('Reason', 'Wajah')}: ${esc(D.cant)}</p>` : ''}</div>
  ${D.risk === 'yes' && !end ? `<div class="card"><h2>⚠️ ${t('Please read', 'Ye zaroor parhein')}</h2><p class="risk">${esc(D.riskText)}</p>${D.riskOk ? `<div class="okd">✅ ${t('You agreed', 'Aap ne manzoor kiya')}<small>${when(D.riskOk)}</small></div>` : `<button class="btn full green" id="agree" ${busy ? 'disabled' : ''}>✓ ${t('I agree', 'Manzoor hai')}</button>`}</div>` : ''}
  <div class="card"><h2>📱 ${esc(name)}</h2><div class="stp">${st.map((x, i) => `<div class="${i <= at ? 'on' : ''} ${i === at ? 'cur' : ''}">${x}</div>`).join('')}</div><p class="fault">🔧 ${esc(D.fault)}</p>
    ${!end && s !== 'ready' && s !== 'no' && D.due ? `<div class="dt"><span>📅 ${t('Expected date', 'Milne ki tareekh')}</span><b>${day(D.due)}</b></div>${last ? `<p class="old">${t('Date was changed from', 'Tareekh badli gayi, pehle thi')} ${day(last.old)}${last.why ? '. ' + t('Reason', 'Wajah') + ': ' + esc(last.why) : ''}</p>` : ''}` : ''}</div>
  <div class="card"><h2>🧾 ${end || s === 'ready' ? t('Bill', 'Bill') : t('Expected bill', 'Andazan bill')}</h2>${D.warr === 'yes' ? `<p>${t('Under warranty, nothing to pay.', 'Warranty mein hai, kuch nahi dena.')}</p>` : `${(D.lines || []).map(l => `<div class="tot"><span>${esc(l.t)}</span><b>${money(l.amt)}</b></div>`).join('')}${num(D.disc) ? `<div class="tot"><span>${t('Discount', 'Riayat')}</span><b>-${money(D.disc)}</b></div>` : ''}<div class="tot gt"><span>${t('Total', 'Kul')}</span><b>${money(sum)}</b></div>${num(D.paid) ? `<div class="tot"><span>${t('Paid', 'Diye')}</span><b class="g">${money(D.paid)}</b></div>` : ''}${left > 0 && num(D.paid) ? `<div class="tot"><span>${t('Left to pay', 'Baaqi')}</span><b class="rd">${money(left)}</b></div>` : ''}`}</div>
  ${D.phone ? `<a class="btn call" href="tel:${esc(String(D.phone).replace(/[^\d+]/g, ''))}">📞 ${t('Call the shop', 'Dukan ko call karein')} · ${esc(D.phone)}</a>` : ''}`;
  const b = $('agree'); if (b) b.onclick = agree;
}
async function agree() {
  busy = true; draw(); const a = demoAll();
  if (a[TOK]) { a[TOK].riskOk = Date.now(); localStorage.setItem('qsh_mrs_demo_links', JSON.stringify(a)); }
  else try { const { data, error } = await (await client()).rpc('mobile_repairing_shop_agree', { tok: TOK }); if (error || !data) throw error || new Error('link'); } catch (e) { alert(t('Not saved. Please check your internet and press again.', 'Save nahi hua. Internet dekh kar dobara dabayein.')); }
  busy = false; await load();
}
$('lng').onclick = () => QshPick(LG, l => { LG = l; draw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
setInterval(() => { if (!document.hidden) load(); }, 60000);
draw(); load();
