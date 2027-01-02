/* Online store: gahak ka safha. ?s=<slug> (SQL 040); ?s=demo = isi phone ke demo ka namoona. Login nahi, sirf 3 RPC. */
'use strict';
const $ = id => document.getElementById(id), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SLUG = (new URLSearchParams(location.search).get('s') || '').toLowerCase(), DEMO = SLUG === 'demo';
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
let L = ls('qsh_store_lang', 'en'), sb, SHOP, ITEMS = [], BY = {}, PH = {}, CART = ls('qsh_store_cart_' + SLUG, {}), CAT = '', Q = '', PICK = {}, ask = new Set(), tm;
const T = (en, ro) => QshSay(L, en, ro), rs = n => QshRs(L, 'Rs ' + Math.round(n).toLocaleString('en-PK')), total = () => Object.entries(CART).reduce((t, [id, q]) => t + (BY[id] ? BY[id].r * q : 0), 0), count = () => Object.values(CART).reduce((a, b) => a + b, 0);
const digits = p => { p = String(p || '').replace(/\D/g, '').replace(/^00/, ''); return p[0] === '0' ? '92' + p.slice(1) : p; };
async function boot() {
  try {
    let d;
    if (DEMO) { d = ls('qsh_store_demo', null); if (d) d.items.forEach(i => { if (i.ph) { PH[i.id] = i.ph; i.p = true; } }); }
    else { const c = await (await fetch('../config.json', { cache: 'no-store' })).json(), m = c.core; sb = supabase.createClient(m.url, m.key, { auth: { persistSession: false, storageKey: 'qsh_store_guest' } }); const r = await sb.rpc('online_store_page', { s: SLUG }); if (r.error) throw r.error; d = r.data; }
    if (!d) return msg(T('This store is closed right now.', 'Ye store abhi band hai.'));
    SHOP = d.shop; ITEMS = d.items; ITEMS.forEach(i => BY[i.id] = i); Object.keys(CART).forEach(id => { if (!BY[id] || !BY[id].s) delete CART[id]; }); draw();
  } catch (e) { console.log(e); msg(T('Check your internet and open again.', 'Internet dekh kar dobara kholein.')); }
}
const msg = t => { $('main').innerHTML = `<p class="msg">${t}</p>`; $('lang').textContent = '🌐 ' + { en: 'English', ro: 'Roman Urdu', ur: 'اردو' }[L]; };
function groups() {
  const q = Q.trim().toLowerCase(), m = new Map(); ITEMS.forEach(i => { if (CAT && i.c !== CAT || q && !(i.n + ' ' + i.c).toLowerCase().includes(q)) return; const k = i.g || i.id; if (!m.has(k)) m.set(k, []); m.get(k).push(i); });
  return [...m.values()].sort((a, b) => b.some(x => x.s) - a.some(x => x.s));
}
const stepper = id => `<div class="st"><button type="button" data-d="-1" data-id="${esc(id)}" aria-label="-">−</button><b>${CART[id]}</b><button type="button" data-d="1" data-id="${esc(id)}" aria-label="+">+</button></div>`;
function grid() {
  const a = groups();
  $('grid').innerHTML = a.map(g => { const i = g.find(x => x.id === PICK[g[0].g]) || g.find(x => x.s) || g[0], pid = PH[i.id] || i.p ? i.id : (g.find(x => x.p) || {}).id, name = i.g || i.n; return `<div class="it"><div class="im notr" data-ph="${esc(pid || '')}">${pid && PH[pid] ? `<img src="${esc(PH[pid])}" alt="">` : `<span class="sy" style="background:${QshSymbol.color(name) || '#5b6b8c'}">${QshSymbol.svg(name)}</span>`}</div><div class="in"><b class="notr">${esc(name)}</b>${g.length > 1 ? `<select class="notr" data-g="${esc(i.g)}" aria-label="${T('Size or colour', 'Size ya rang')}">${g.map(x => `<option value="${esc(x.id)}"${x === i ? ' selected' : ''}>${esc(x.v || x.n)}</option>`).join('')}</select>` : ''}<span class="pr">${rs(i.r)}${i.u ? ' / ' + esc(i.u) : ''}</span>${!i.s ? `<button class="add" disabled>${T('Out of stock', 'Khatam ho gaya')}</button>` : CART[i.id] ? stepper(i.id) : `<button class="add" type="button" data-d="1" data-id="${esc(i.id)}">${T('Add to order', 'Order mein daalein')}</button>`}</div></div>`; }).join('') || `<p class="msg">${T('Nothing found', 'Kuch nahi mila')}</p>`;
  watch(); bar();
}
/* Photo sirf un cheezon ki jo screen par aayein, 12 ek saath */
const eye = new IntersectionObserver(es => { es.forEach(e => { const id = e.target.dataset.ph; if (e.isIntersecting && id && !PH[id]) ask.add(id); }); clearTimeout(tm); if (ask.size) tm = setTimeout(fetchPh, 120); }, { rootMargin: '300px' });
function watch() { eye.disconnect(); document.querySelectorAll('[data-ph]').forEach(e => { if (e.dataset.ph && !PH[e.dataset.ph]) eye.observe(e); }); }
async function fetchPh() { const a = [...ask].slice(0, 12); a.forEach(x => ask.delete(x)); if (!a.length || !sb) return; const r = await sb.rpc('online_store_photos', { s: SLUG, ids: a }); if (!r.error) { Object.assign(PH, r.data); document.querySelectorAll('[data-ph]').forEach(e => { const p = PH[e.dataset.ph]; if (p && !e.querySelector('img')) e.innerHTML = `<img src="${esc(p)}" alt="">`; }); } if (ask.size) fetchPh(); }
function bar() { const n = count(); $('cart').hidden = !n; $('cart').innerHTML = `<span>🛍️ ${T('See order', 'Order dekhein')} (${n})</span><span>${rs(total())}</span>`; keep('qsh_store_cart_' + SLUG, CART); }
function draw() {
  QshDir(L, ['main', 'sheet', 'cart']); msg(''); document.title = SHOP.name; $('name').textContent = SHOP.name; $('addr').textContent = [SHOP.address, SHOP.phone].filter(Boolean).join(' · '); $('note').textContent = SHOP.note || '';
  const cs = [...new Set(ITEMS.map(i => i.c).filter(Boolean))].sort();
  $('main').innerHTML = `<input class="q" id="q" type="search" placeholder="${T('Search', 'Talash karein')}..." value="${esc(Q)}">${cs.length ? `<div class="cats">${['', ...cs].map(c => `<button type="button" class="${c ? 'notr ' : ''}${CAT === c ? 'on' : ''}" data-c="${esc(c)}">${c ? esc(c) : T('All', 'Sab')}</button>`).join('')}</div>` : ''}<div class="grid" id="grid"></div>`;
  $('q').oninput = () => { Q = $('q').value; grid(); }; grid();
}
let F = ls('qsh_store_me', {});
function sheet(err) {
  const b = $('box'), a = Object.entries(CART).filter(([id]) => BY[id]); if (!a.length) return shut();
  b.innerHTML = `<div class="hd"><b>${T('Your order', 'Aap ka order')}</b><button type="button" data-x aria-label="${T('Close', 'Band karein')}">✕</button></div>${err ? `<p class="err">${err}</p>` : ''}${a.map(([id]) => `<div class="ln"><div><b class="notr">${esc(BY[id].n)}</b><small>${rs(BY[id].r)}</small></div>${stepper(id)}</div>`).join('')}<div class="tt"><span>${T('Total', 'Kul')}</span><span>${rs(total())}</span></div>
  <form id="f"><label>${T('Your name', 'Aap ka naam')} *<input id="fn" value="${esc(F.name)}" autocomplete="name" maxlength="80"></label><label>${T('Mobile number', 'Mobile number')} *<input id="fp" type="tel" value="${esc(F.phone)}" placeholder="03XX XXXXXXX" autocomplete="tel" maxlength="20"></label><label>${T('Address (for delivery)', 'Pata (delivery ke liye)')}<textarea id="fa" rows="2" maxlength="300">${esc(F.address)}</textarea></label><label>${T('Message for the shop', 'Dukan ke liye paigham')}<input id="fo" maxlength="300" value="${esc(F.note)}"></label><button class="go" id="go">${T('Send order', 'Order bhejein')}</button></form>`;
  $('sheet').hidden = false; $('f').oninput = () => { F = { name: $('fn').value, phone: $('fp').value, address: $('fa').value, note: $('fo').value }; }; $('f').onsubmit = send;
}
const shut = () => { $('sheet').hidden = true; };
async function send(e) {
  e.preventDefault(); const er = { name: T('Write your name', 'Apna naam likhein'), phone: T('Write your mobile number', 'Apna mobile number likhein'), items: T('Check the items in your order', 'Order ki cheezein dekhein'), many: T('You have sent many orders. Please call the shop.', 'Aap kai order bhej chuke hain. Dukan par call karein.'), closed: T('This store is closed right now.', 'Ye store abhi band hai.'), gone: T('One item has just finished. It was taken out of your order.', 'Ek cheez abhi khatam ho gayi. Wo order se hata di gayi.') };
  F = { name: $('fn').value.trim(), phone: $('fp').value.trim(), address: $('fa').value.trim(), note: $('fo').value.trim() }; if (F.name.length < 2) return sheet(er.name); if (digits(F.phone).length < 10) return sheet(er.phone);
  $('go').disabled = true; const its = Object.entries(CART).map(([id, q]) => ({ id, q })), lines = its.map(i => `${BY[i.id].n} × ${i.q}`), tt = total(); let d;
  if (DEMO) d = { ok: true, no: 13 }; else { const r = await sb.rpc('online_store_order', { s: SLUG, name: F.name, phone: F.phone, address: F.address, note: F.note, items: its }).then(x => x, () => ({ error: 1 })); if (r.error) return sheet(T('The order was not sent. Check your internet.', 'Order nahi gaya. Internet dekhein.')); d = r.data; }
  if (!d.ok) { if (d.err === 'gone' && d.id) { delete CART[d.id]; if (BY[d.id]) BY[d.id].s = 0; grid(); if (!count()) { shut(); return alert(er.gone); } } return sheet(er[d.err] || er.items); }
  keep('qsh_store_me', { name: F.name, phone: F.phone, address: F.address }); CART = {}; const nt = F.note; F.note = ''; grid();
  const wa = digits(SHOP.phone), t = `${T('Order', 'Order')} #${d.no}\n${lines.join('\n')}\n${T('Total', 'Kul')}: ${rs(tt)}\n\n${F.name}\n${F.phone}${F.address ? '\n' + F.address : ''}${nt ? '\n' + nt : ''}`;
  $('box').innerHTML = `<div class="ok"><i>✅</i><h2>${T('Order sent', 'Order chala gaya')} #${d.no}</h2><p>${T('The shop will call or message you.', 'Dukan wale aap ko call ya message karenge.')}</p>${wa ? `<button class="go wa" type="button" id="wa">💬 ${T('Tell the shop on WhatsApp', 'Dukan ko WhatsApp par batayein')}</button>` : ''}<button class="go soft" type="button" data-x style="margin-top:10px">${T('Close', 'Band karein')}</button></div>`;
  if (wa) $('wa').onclick = () => window.open(`https://wa.me/${wa}?text=${encodeURIComponent(t)}`);
}
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) { if (e.target === $('sheet')) shut(); return; }
  if (t.dataset.d) { const id = t.dataset.id, n = Math.min(999, (CART[id] || 0) + +t.dataset.d); if (n > 0) CART[id] = n; else delete CART[id]; grid(); if (!$('sheet').hidden) sheet(); return; }
  if (t.dataset.c !== undefined) { CAT = t.dataset.c; return draw(); } if ('x' in t.dataset) return shut(); if (t.id === 'cart') return sheet();
  if (t.id === 'lang') { L = { en: 'ro', ro: 'ur', ur: 'en' }[L] || 'en'; keep('qsh_store_lang', L); return SHOP ? draw() : boot(); }
});
document.addEventListener('change', e => { if (e.target.dataset.g) { PICK[e.target.dataset.g] = e.target.value; grid(); } });
boot();
