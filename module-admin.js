// Qureshi Software Hub: har module ke andar Super Admin ka "Admin" page (Irum, 9 Dec 2026).
// Super Admin (qureshi) jab koi module kholta hai to ye page khulta hai:
// is module ke kitne client hain, kis ne aakhri dafa kab khola, aakhri entry kab ki, kitni entries.
// Client ka asal data (naam, bill, hisaab) yahan NAHI dikhta: sirf ginti aur waqt.
// Istemal (module ke super_admin wale hisse mein):
//   return import('../module-admin.js').then(m => m.show(sb, 'bk'));
// Naye module mein bhi yehi ek line. Data: RPC hub_module_admin (supabase/014).

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = t => {
  if (!t) return 'never';
  const m = (Date.now() - new Date(t)) / 6e4;
  if (m < 2) return 'just now';
  if (m < 60) return Math.floor(m) + ' min ago';
  if (m < 1440) { const h = Math.floor(m / 60); return h + (h === 1 ? ' hour ago' : ' hours ago'); }
  const d = Math.floor(m / 1440); return d === 1 ? 'yesterday' : d + ' days ago';
};
const when = t => t ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) : '';
const fresh = (t, days) => t && (Date.now() - new Date(t)) < days * 864e5;

// Client ke ON/OFF switches (Irum 10 Dec): hub_licenses.features.hide_<key> = true matlab OFF.
const FEATURES = {
  ms: [['installments', 'Installments (Qist)'], ['investors', 'Investors'], ['dealers', 'Dealers'], ['staff', 'Staff (Salesman)'], ['accessories', 'Accessories'], ['udhaar', 'Shopkeeper udhaar']],
  // 3rd 'optin' = shuru mein OFF; tick par features.on_<key> = true (Tailor design photo, Irum 23 Dec: storage ka load)
  tb: [['photos', 'Design photos (storage use)', 'optin']],
  uc: [['cities', 'Cities (many cities, staff city wise)', 'optin']], bc: [['cities', 'Cities (many cities, staff city wise)', 'optin']],
  ww: [['photos', 'Design photos (storage use)']],
  ws: [['bottle', 'Bottle supply'], ['plant', 'RO plant & counter sale'], ['tank', 'Suzuki supply', 'optin'], ['staff', 'Staff (delivery boy, driver, rider)']],
  gc: [['fleet', 'Vehicles & drivers', 'optin'], ['fill', 'Gas filling by kg'], ['deposit', 'Security deposit'], ['wages', 'Daily wages (driver, labour)']],
  es: [['repair', 'Repairing'], ['make', 'Making goods'], ['wholesale', 'Wholesale rate'], ['cash', 'Daily cash count'], ['branch', 'More than one shop'], ['points', 'Customer points'], ['store', 'Online store']],
  mr: [['sale', 'Accessories sale']],
  gm: [['ladiesgym', 'Ladies gym only (no men option)', 'optin'], ['trainer', 'Trainers & trainer fee'], ['shop', 'Gym shop (water, protein)'], ['measure', 'Weight & body size'], ['freeze', 'Stop membership for some days'], ['locker', 'Locker number'], ['ladies', 'Ladies time (mixed gym)'], ['photo', 'Member photo']],
  mk: [['make', 'Making dahi, lassi, ghee'], ['fat', 'Milk fat & LR']],
  sk: [['size', 'Size & Colour'], ['expiry', 'Expiry date'], ['serial', 'Serial / IMEI / Warranty'], ['weight', 'Sale by weight (kg / gram)'], ['wholesale', 'Wholesale rate'], ['branch', 'Branches'], ['udhaar', 'Customer Udhaar'], ['expenses', 'Expenses'], ['loyalty', 'Loyalty points'], ['store', 'Online store']],
};

const CSS = `
#qma{position:fixed;inset:0;z-index:99999;overflow:auto;background:#eef3fb;color:#0d1b2e;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#qma *{box-sizing:border-box}
#qma header{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#1a82ff,#06132a);color:#fff;box-shadow:0 2px 10px #0003}
#qma header b{font-size:17px;display:block}#qma header small{opacity:.8}
#qma .hb{border:1px solid #ffffff55;background:#ffffff1f;color:#fff;border-radius:10px;padding:7px 11px;font:inherit;font-size:13px;font-weight:700;text-decoration:none;cursor:pointer;white-space:nowrap}
#qma main{max-width:760px;margin:0 auto;padding:14px}
#qma .note{background:#fff8e1;border:1px solid #f3d27a;border-radius:12px;padding:9px 12px;font-size:13px;margin-bottom:12px}
#qma .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
#qma .stat{background:#fff;border-radius:14px;padding:10px 6px;text-align:center;box-shadow:0 1px 4px #0001}
#qma .stat b{display:block;font-size:22px;color:#1a5fd0}#qma .stat span{font-size:12px;color:#556}
#qma .bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
#qma input{flex:1;min-width:160px;border:1px solid #c9d6ea;border-radius:10px;padding:9px 11px;font:inherit;background:#fff}
#qma .chip{border:1px solid #c9d6ea;background:#fff;border-radius:99px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer}
#qma .chip.on{background:#1a82ff;border-color:#1a82ff;color:#fff;font-weight:700}
#qma .sw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid #eef2f8}#qma .sw input{width:22px;height:22px;flex:0 0 auto;min-width:0}
#qma .card{background:#fff;border-radius:14px;padding:12px 14px;margin-bottom:10px;box-shadow:0 1px 4px #0001}
#qma .top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
#qma .nm{font-weight:800;font-size:16px}#qma .sub{color:#667;font-size:13px}
#qma .tag{display:inline-block;font-size:11px;font-weight:800;border-radius:99px;padding:2px 8px;margin:0 3px 3px 0;background:#e6efff;color:#1a5fd0}
#qma .tag.t{background:#fff1dc;color:#9a5a00}#qma .tag.d{background:#eee;color:#555}#qma .tag.bad{background:#ffe3e3;color:#b42318}#qma .tag.ok{background:#dcf7e6;color:#137a3a}
#qma .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-top:8px;font-size:13px}
#qma .grid div span{color:#667;display:block;font-size:12px}#qma .grid b{font-weight:700}
#qma details{margin-top:8px;font-size:13px}#qma summary{cursor:pointer;color:#1a5fd0;font-weight:700}
#qma .lg{display:flex;justify-content:space-between;gap:8px;border-top:1px dashed #dde5f2;padding:6px 0}
#qma .muted{color:#667}#qma .err{color:#b42318}
@media(max-width:520px){#qma .stats{grid-template-columns:repeat(2,1fr)}}
`;

// Saanjha demo (demo / 12345): namoona data roz khud apni asli haalat par (Irum, 22 Dec 2026).
// Pakistan ka naya din ho to is module ki sirf di hui demo keys phone se saaf; module phir apna namoona khud daalta hai.
// Asli client aur 7 din wale demo (trial) par kuch nahi karta. Key ke aakhir mein * = is se shuru hone wali saari keys.
// true = saaf kiya (module apni memory wala purana data bhi chhor de).
const pkDay = () => new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);
export function demoNewDay(code, ctx, keys = []) {
  const b = ctx && ctx.business;
  if (!b || !b.demo || b.trial) return false;
  const day = pkDay(), stamp = 'qsh_demo_day_' + code;
  // App raat bhar khuli rahe to agle din saamne aate hi dobara khule
  document.addEventListener('visibilitychange', () => { if (!document.hidden && pkDay() !== day) location.reload(); });
  try {
    if (localStorage.getItem(stamp) === day) return false;
    localStorage.setItem(stamp, day);
    if (localStorage.getItem(stamp) !== day) return false;
    for (const k of [...keys, 'qsh_demo_saaf_' + code + '_*']) {
      if (!k.endsWith('*')) { localStorage.removeItem(k); continue; }
      const p = k.slice(0, -1);
      Object.keys(localStorage).filter(x => x.startsWith(p)).forEach(x => localStorage.removeItem(x));
    }
    return true;
  } catch (e) { return false; }
}

export async function show(sb, code) {
  document.title = 'Admin · Qureshi Software Hub';
  let st = document.getElementById('qma-css');
  if (!st) { st = document.createElement('style'); st.id = 'qma-css'; st.textContent = CSS; document.head.appendChild(st); }
  let root = document.getElementById('qma');
  if (!root) { root = document.createElement('div'); root.id = 'qma'; document.body.appendChild(root); }
  document.body.style.overflow = 'hidden';
  root.innerHTML = `<header><a class="hb" href="../">‹ Hub</a><div style="flex:1;min-width:0"><b id="qma-t">Admin</b><small>Super Admin · only you can see this</small></div><button class="hb" id="qma-out">Logout</button></header><main id="qma-m"><p class="muted">Loading...</p></main>`;
  root.querySelector('#qma-out').onclick = async () => { try { await sb.auth.signOut(); } catch (e) {} location.replace('../'); };

  let data;
  try {
    const r = await sb.rpc('hub_module_admin', { p_code: code });
    if (r.error) throw r.error;
    data = r.data;
  } catch (e) {
    root.querySelector('#qma-m').innerHTML = `<div class="card"><p class="err">Could not load: ${esc(e.message || e)}</p><button class="chip on" id="qma-retry">Try again</button></div>`;
    root.querySelector('#qma-retry').onclick = () => show(sb, code);
    return;
  }
  root.querySelector('#qma-t').textContent = (data.name || code) + ' · Admin';
  const FL = FEATURES[code] || [];
  const feats = {};
  if (FL.length) { try { const r = await sb.from('hub_licenses').select('business_id,features').eq('module_code', code); (r.data || []).forEach(x => feats[x.business_id] = x.features || {}); } catch (e) {} }
  const all = data.clients || [];
  const kind = c => c.demo ? 'demo' : c.trial ? 'trial' : 'client';
  const real = all.filter(c => kind(c) === 'client'), trials = all.filter(c => kind(c) === 'trial');
  const last = c => c.last_any || c.last_login;
  let filter = 'client', q = '';

  const card = c => {
    const k = kind(c);
    const tags = [
      k === 'client' ? '<span class="tag">Client</span>' : k === 'trial' ? '<span class="tag t">7-day demo</span>' : '<span class="tag d">Demo account</span>',
      !c.active || !c.lic_on ? '<span class="tag bad">Off</span>' : '',
      c.expires_on && c.expires_on < new Date().toISOString().slice(0, 10) ? '<span class="tag bad">License ended</span>' : '',
      fresh(last(c), 1) ? '<span class="tag ok">Used today</span>' : '',
    ].join('');
    const logins = (c.logins || []).map(l => `<div class="lg"><div><b>${esc(l.name || l.username)}</b> <span class="muted">${esc(l.username)} · ${l.role === 'owner' ? 'Owner' : 'Staff'}${l.active ? '' : ' · off'}</span></div><div class="muted" style="text-align:right">Opened app: ${esc(ago(l.last_open))}<br>Last login: ${esc(ago(l.last_seen))}</div></div>`).join('');
    return `<div class="card"><div class="top"><div><div class="nm">${esc(c.name)}</div><div class="sub">${esc([c.owner_name, c.phone, c.city].filter(Boolean).join(' · ') || '-')}</div></div><div style="text-align:right">${tags}</div></div>
      <div class="grid">
        <div><span>Last used this app</span><b>${esc(ago(c.last_open))}</b> <small class="muted">${esc(when(c.last_open))}</small></div>
        <div><span>Last entry</span><b>${esc(ago(c.last_entry))}</b> <small class="muted">${esc(when(c.last_entry))}</small></div>
        <div><span>Total entries (online)</span><b>${Number(c.entries || 0).toLocaleString('en-PK')}</b></div>
        <div><span>Last login (Hub)</span><b>${esc(ago(c.last_login))}</b></div>
      </div>
      ${FL.length ? `<details><summary>Features ON/OFF</summary><p class="muted" style="margin:6px 0">Tick = client ko nazar aaye. Untick = chhup jaye.</p>${FL.map(([k, n, o]) => `<label class="sw"><span>${esc(n)}</span><input type="checkbox" data-sw="${esc(c.id)}" data-k="${k}" ${o ? 'data-optin="1"' : ''} ${o ? ((feats[c.id] || {})['on_' + k] ? 'checked' : '') : (feats[c.id] || {})['hide_' + k] ? '' : 'checked'}></label>`).join('')}</details>` : ''}
      ${logins ? `<details><summary>Logins (${(c.logins || []).length})</summary>${logins}</details>` : ''}</div>`;
  };

  const render = () => {
    const list = all.filter(c => filter === 'all' || kind(c) === filter)
      .filter(c => !q || [c.name, c.owner_name, c.phone, c.city, ...(c.logins || []).map(l => l.username)].join(' ').toLowerCase().includes(q));
    root.querySelector('#qma-list').innerHTML = list.length ? list.map(card).join('') : '<p class="muted">Nothing here yet.</p>';
    root.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
  };

  root.querySelector('#qma-m').innerHTML = `
    <div class="note">Only counts and times are shown here, not the client's own records. For showing the app to a new client, log in with the <b>demo</b> account (password <b>12345</b>).</div>
    <div class="stats">
      <div class="stat"><b>${real.length}</b><span>Clients</span></div>
      <div class="stat"><b>${real.filter(c => fresh(last(c), 1)).length}</b><span>Used today</span></div>
      <div class="stat"><b>${real.filter(c => fresh(last(c), 7)).length}</b><span>Used this week</span></div>
      <div class="stat"><b>${trials.length}</b><span>7-day demos</span></div>
    </div>
    <div class="bar"><input id="qma-q" type="search" placeholder="Search name, phone, username"><button class="chip" data-f="client">Clients</button><button class="chip" data-f="trial">7-day demos</button><button class="chip" data-f="all">All</button></div>
    <div id="qma-list"></div>`;
  root.querySelector('#qma-list').addEventListener('change', async e => {
    const cb = e.target.closest('[data-sw]'); if (!cb) return;
    const id = cb.dataset.sw, f = { ...(feats[id] || {}) };
    if (cb.dataset.optin) { if (cb.checked) f['on_' + cb.dataset.k] = true; else delete f['on_' + cb.dataset.k]; }
    else if (cb.checked) delete f['hide_' + cb.dataset.k]; else f['hide_' + cb.dataset.k] = true;
    cb.disabled = true;
    const { error } = await sb.from('hub_licenses').update({ features: f }).eq('business_id', id).eq('module_code', code);
    cb.disabled = false;
    if (error) { cb.checked = !cb.checked; alert('Save nahi hua: ' + error.message); return; }
    feats[id] = f;
  });
  root.querySelector('#qma-q').oninput = e => { q = e.target.value.trim().toLowerCase(); render(); };
  root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; render(); });
  render();
}
