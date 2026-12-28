/* Pakke customer ka order link: order.html?o=<tok> (bina login). Server: supabase/036. Baqaya / khata / rate yahan NAHI aata.
   Demo ka link (tok "demo-<customer id>"): order sirf isi phone par, demo app khud utha leti hai (localStorage DEMO_KEY). */
(() => {
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), tok = q.get('o') || '', demo = tok.startsWith('demo-');
  const SHOP_KEY = 'qsh_gas_cylinder_demo_shop', DEMO_KEY = 'qsh_gas_cylinder_demo_orders';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UR = {
    'How many cylinders do you need?': 'Kitne cylinder chahiye?', 'When do you need them?': 'Kab chahiye?', 'Message (not necessary)': 'Paigham (zaroori nahi)', 'Send order': 'Order bhejein', 'Sending...': 'Bhej rahe hain...',
    'Your order has been sent.': 'Aap ka order pohanch gaya.', 'Send another order': 'Ek aur order bhejein', 'Orders already sent': 'Pehle bheje hue order', 'Call the shop': 'Dukan ko call karein', 'Choose how many cylinders': 'Cylinder ki tadaad likhein',
    'This link is not working. Please contact the shop.': 'Ye link nahi chal raha. Dukan se rabta karein.', 'You have already sent 3 orders. Please wait for the shop.': 'Aap 3 order bhej chuke hain. Dukan ke jawab ka intezar karein.',
    'Order not sent. Check your internet and try again.': 'Order nahi gaya. Internet dekh kar dobara koshish karein.', 'Check your internet': 'Internet dekhein', 'Try again': 'Dobara koshish karein', 'Loading...': 'Khul raha hai...', 'Demo: this order is saved only on this phone.': 'Demo: ye order sirf isi phone par hai.'
  };
  let lang = { ur: 'ro', pk: 'ur' }[q.get('l')] || 'en', d = null, sb = null, qty = {}, due = '', note = '', view = 'load';
  const T = s => UR[s] ? QshSay(lang, s, UR[s]) : s, get = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) || x; } catch (e) { return x; } };
  const day = n => { const t = new Date(Date.now() + 5 * 36e5 + (n || 0) * 864e5); return t.toISOString().slice(0, 10); }; // Pakistan ki tareekh
  const nice = s => { const [y, m, x] = String(s).split('-'); return x ? +x + '-' + m + '-' + y : ''; };
  const toast = t => { const e = $('toast'); e.textContent = T(t); e.style.display = 'block'; clearTimeout(e._t); e._t = setTimeout(() => e.style.display = 'none', 3200); };
  const pn = id => (d.products.find(p => p.id === id) || {}).name || '';
  async function load() {
    view = 'load'; draw();
    try {
      if (demo) { const s = get(SHOP_KEY, { shop: 'Madina Gas Traders', phone: '0300-1234567', names: {}, products: [{ id: 'p45', name: '45.4 kg' }] }), id = tok.slice(5); d = { shop: s.shop, phone: s.phone, name: s.names[id] || '', products: s.products, orders: get(DEMO_KEY, []).filter(o => o.custId === id) }; }
      else {
        if (!sb) { const c = await (await fetch('../config.json')).json(), m = (c.modules && c.modules.gc && c.modules.gc.url && c.modules.gc) || c.core; sb = window.supabase.createClient(m.url, m.key, { auth: { persistSession: false, autoRefreshToken: false } }); }
        const { data, error } = await sb.rpc('gas_cylinder_order_page', { tok }); if (error) throw error; d = data;
      }
      view = d ? 'form' : 'bad';
    } catch (e) { console.log(e); view = 'net'; }
    draw();
  }
  function draw() {
    $('lng').textContent = QshLangName(lang); QshDir(lang, ['main', 'toast']);
    if (d) { $('shop').textContent = document.title = d.shop || 'Gas Cylinder'; $('cust').textContent = d.name || ''; }
    const m = $('main'), call = d && d.phone ? `<a class="btn ghost full call" href="tel:${esc(d.phone.replace(/[^\d+]/g, ''))}">📞 ${T('Call the shop')}</a>` : '';
    if (view === 'load') return m.innerHTML = `<div class="card empty">${T('Loading...')}</div>`;
    if (view === 'bad') return m.innerHTML = `<div class="card empty">${T('This link is not working. Please contact the shop.')}</div>`;
    if (view === 'net') { m.innerHTML = `<div class="card empty">${T('Check your internet')}<br><br><button class="btn" id="again">${T('Try again')}</button></div>`; $('again').onclick = load; return; }
    if (view === 'done') { m.innerHTML = `<div class="card ok"><i>✅</i><p><b>${T('Your order has been sent.')}</b></p>${demo ? `<p class="hint">${T('Demo: this order is saved only on this phone.')}</p>` : ''}<button class="btn full" id="more">${T('Send another order')}</button></div>${call}`; $('more').onclick = load; return; }
    m.innerHTML = `${d.orders.length ? `<div class="card"><h2>${T('Orders already sent')}</h2>${d.orders.map(o => `<div class="row"><div class="l"><b>${esc((o.items || []).map(i => i.qty + ' × ' + pn(i.prodId)).join(', '))}</b><small>${esc(o.note || '')}</small></div><div class="r">${nice(o.due)}</div></div>`).join('')}</div>` : ''}
      <div class="card"><h2>${T('How many cylinders do you need?')}</h2>${d.products.map((p, n) => `<div class="sz"><b>${esc(p.name)}</b><button data-n="${n}" data-s="-1" aria-label="-">−</button><input data-n="${n}" type="number" inputmode="numeric" min="0" max="999" aria-label="${esc(p.name)}" value="${qty[p.id] || 0}"><button data-n="${n}" data-s="1" aria-label="+">＋</button></div>`).join('')}
        <div class="fld" style="margin-top:14px"><label for="due">${T('When do you need them?')}</label><input id="due" type="date" min="${day()}" max="${day(60)}" value="${due || day()}"></div>
        <div class="fld"><label for="note">${T('Message (not necessary)')}</label><textarea id="note" maxlength="200">${esc(note)}</textarea></div>
        <button class="btn full" id="send">${T('Send order')}</button></div>${call}`;
    m.querySelectorAll('.sz button').forEach(b => b.onclick = () => { const p = d.products[b.dataset.n]; qty[p.id] = Math.min(999, Math.max(0, (qty[p.id] || 0) + +b.dataset.s)); m.querySelector(`input[data-n="${b.dataset.n}"]`).value = qty[p.id]; });
    m.querySelectorAll('.sz input').forEach(i => i.oninput = () => { qty[d.products[i.dataset.n].id] = Math.min(999, Math.max(0, Math.floor(Number(i.value) || 0))); });
    $('due').onchange = () => due = $('due').value; $('note').oninput = () => note = $('note').value; $('send').onclick = send;
  }
  async function send() {
    const items = d.products.filter(p => qty[p.id] > 0).map(p => ({ prodId: p.id, qty: qty[p.id] })); if (!items.length) return toast('Choose how many cylinders');
    const b = $('send'); b.disabled = true; b.textContent = T('Sending...'); let r = null;
    try {
      if (demo) { const a = get(DEMO_KEY, []); a.push({ custId: tok.slice(5), items, due: due || day(), note: note.trim(), at: Date.now() }); localStorage.setItem(DEMO_KEY, JSON.stringify(a)); r = { ok: true }; }
      else { const { data, error } = await sb.rpc('gas_cylinder_order', { tok, items, due: due || day(), note: note.trim() }); if (error) throw error; r = data; }
    } catch (e) { console.log(e); }
    if (r && r.ok) { qty = {}; due = note = ''; view = 'done'; return draw(); }
    b.disabled = false; b.textContent = T('Send order');
    toast(!r ? 'Order not sent. Check your internet and try again.' : r.err === 'many' ? 'You have already sent 3 orders. Please wait for the shop.' : r.err === 'qty' ? 'Choose how many cylinders' : 'This link is not working. Please contact the shop.');
  }
  $('lng').onclick = () => QshPick(lang, l => { lang = l; draw(); });
  load();
})();
