/* Electric Shop & Repairing: Zobaze wale features (Irum, 1 Jan 2027). app.js ke baad load hoti hai, uske hi functions istemal karti hai.
   Barcode (camera, USB scanner, label), photo, category, size / rang, Excel, bill ki talash, cash hisaab, staff ki ijazat, dukanein (branches), points, reports, online store, backup. */
'use strict';
Object.assign(UR, {
  'Write any name you like. You can change or delete it any time.': 'Apni marzi ka koi bhi naam likhein. Baad mein badal ya mita bhi sakte hain.', 'Add many items': 'Ek saath kai cheezein', 'Delete items': 'Cheezein mitayein', 'New item': 'Nayi cheez', 'More work': 'Aur kaam', 'Go to bill': 'Bill par jayein', 'Add more': 'Aur cheez', 'One less': 'Ek kam', 'Show as boxes': 'Dabbon mein dikhayein', 'Show as a list': 'List mein dikhayein', 'Hidden items': 'Chhupi hui cheezein', 'Write it yourself': 'Khud likhein', 'Name of the new item': 'Nayi cheez ka naam', 'New item (write the name)': 'Nayi cheez (naam khud likhein)', 'Write the name of the new item': 'Nayi cheez ka naam likhein', 'How many in stock': 'Kitni maujood hain',
  'Buying rate': 'Khareed ka rate', 'Leave empty what you do not know. It can be written later.': 'Jo pata na ho khaali chhor dein. Baad mein bhi likh sakte hain.', 'Write the sale rate of': 'Is ka bechne ka rate likhein', 'Write the name of every item': 'Har cheez ka naam likhein', 'items added': 'cheezein add ho gayin', 'Choose all': 'Sab chunein', 'Choose the items to delete': 'Jo cheezein mitani hain un par nishaan lagayein', 'Delete chosen': 'Chuni hui mitayein', 'items will be deleted. Are you sure?': 'cheezein mit jayengi. Pakka?', 'items deleted': 'cheezein mit gayin',
  'This item is in old bills or entries. It will be hidden from your lists, old bills stay correct.': 'Ye cheez purane bill ya entry mein hai. Ye list se hat jayegi, purane bill theek rahenge.',
  'Scan': 'Scan karein', 'Barcode': 'Barcode', 'Barcode (if any)': 'Barcode (agar ho)', 'Category': 'Shoba', 'Chargers': 'Chargers', 'Name or barcode': 'Naam ya barcode', 'Make a barcode': 'Barcode banayein', 'Scan barcode': 'Barcode scan karein', 'Not in your stock list': 'Aap ke stock mein nahi', 'This barcode is already on': 'Ye barcode pehle se is par hai', 'Add a new item with this barcode?': 'Is barcode se nayi cheez add karein?',
  'Photo': 'Photo', 'Take or choose a photo': 'Photo lein ya chunein', 'Remove photo': 'Photo hatayein', 'This picture did not open': 'Ye tasveer nahi khuli',
  'Size / colour': 'Size / rang', 'Sizes and colours': 'Size aur rang', 'This one is': 'Ye wali kaun si hai', 'New sizes or colours (put a comma between them)': 'Naye size ya rang (beech mein comma lagayein)', 'Each one gets its own stock, barcode and rate.': 'Har ek ka stock, barcode aur rate alag hoga.', 'kinds': 'qismein', 'Choose size or colour': 'Size ya rang chunein',
  'Barcode label': 'Barcode label', 'How many labels?': 'Kitne label?', 'Label paper': 'Label ka kaghaz', 'A4 paper (many labels)': 'A4 kaghaz (kai label)', 'Label printer 50 x 25 mm': 'Label printer 50 x 25 mm', 'Label printer 40 x 30 mm': 'Label printer 40 x 30 mm', 'Show the rate': 'Rate likhein', 'This barcode cannot be printed. Use English letters or numbers.': 'Ye barcode chhap nahi sakta. English harf ya hindse likhein.',
  'Add from Excel': 'Excel se daalein', 'added': 'nayi aayin', 'updated': 'ka rate badla', 'Stock of old items was not changed.': 'Purani cheezon ka stock nahi badla.',
  'Date or amount': 'Tareekh ya raqam', 'Find a bill': 'Bill dhoondein', 'From amount': 'Kam se kam raqam', 'To amount': 'Zyada se zyada raqam', 'Written by (person)': 'Kis ne likha', 'Everyone': 'Sab', 'Clear': 'Hatayein', 'bills found': 'bill mile',
  'Cash count': 'Cash ka hisaab', 'Cash at start': 'Shuru ka cash', 'Cash received': 'Cash mila', 'Cash paid out': 'Cash diya', 'Should be in the drawer': 'Galle mein hona chahiye', 'Counted cash': 'Gina hua cash', 'Taken out after counting': 'Ginne ke baad nikala', 'Short': 'Kam', 'Extra': 'Zyada', 'Correct': 'Barabar', 'Count and close the day': 'Cash gin kar din band karein', 'Change the count': 'Ginti badlein', 'Day closed': 'Din band ho gaya', 'Left for next day': 'Agle din ke liye bacha', 'Old counts': 'Purani ginti', 'The owner sees the difference.': 'Farq malik ko nazar aata hai.', 'Customers': 'Customers', 'Stock bought': 'Maal khareeda', 'Taken out is more than the counted cash': 'Nikala hua cash gine hue se zyada hai',
  'Main shop': 'Main dukan', 'All shops': 'Saari dukanein', 'Shops': 'Dukanein', 'Shop': 'Dukan', 'More than one shop': 'Ek se zyada dukan', 'Add shop': 'Dukan add karein', 'Name of first shop': 'Pehli dukan ka naam', 'Move stock': 'Maal bhejein', 'From shop': 'Is dukan se', 'To shop': 'Is dukan mein', 'Moved': 'Dukan badli', 'Choose two different shops': 'Do alag dukanein chunein', 'Turn on "More than one shop" in Settings first.': 'Pehle Settings mein "Ek se zyada dukan" chalu karein.', 'Each shop has its own stock, sales and cash. Customers and items are shared.': 'Har dukan ka stock, bikri aur cash alag hai. Customers aur cheezein saanjhi hain.', 'You are working in': 'Aap is dukan mein kaam kar rahe hain',
  'Staff': 'Staff', 'Not chosen': 'Nahi chuna', 'What can this person do?': 'Ye banda kya kar sakta hai?', 'Make bills': 'Bill banana', 'Repairing work': 'Repairing ka kaam', 'Write stock in': 'Aaya maal likhna', 'Write goods made': 'Bana maal likhna', 'Count cash': 'Cash ginna', 'Give discount': 'Riayat dena', 'Change the rate': 'Rate badalna', 'Sell on credit': 'Udhaar dena', 'New login': 'Naya login', 'Username (small English letters)': 'Username (chhote English harf)', 'Password (6 or more)': 'Password (6 ya zyada)', 'No login yet': 'Abhi koi login nahi', 'Loading...': 'Khul raha hai...', 'Logins cannot be made in the demo.': 'Demo mein login nahi bante.', 'Internet is needed for this page': 'Is safhe ke liye internet chahiye', 'Staff never see buying rates, cost or profit.': 'Staff ko khareed ka rate, laagat ya munafa kabhi nazar nahi aata.', 'The owner has not allowed this': 'Malik ne iski ijazat nahi di', 'Off': 'Band', 'Username': 'Username', 'Everything': 'Sab kuch', 'Not allowed': 'Ijazat nahi', 'Turn off': 'Band karein', 'Turn on': 'Chalu karein', 'New password': 'Naya password',
  'Points for customers': 'Customers ko points', 'Rupees for 1 point': 'Kitne rupay par 1 point', '1 point is worth (rupees)': '1 point kitne rupay ka', 'Points': 'Points', 'Use points': 'Points istemal karein', 'Points used': 'Points istemal', 'Not that many points': 'Itne points nahi hain', 'Count cash every day': 'Roz cash ginna',
  'Order list': 'Mangwane ki list', 'What to order': 'Kya mangwana hai', 'Send to': 'Kis ko bhejein', 'Please send these items': 'Ye cheezein bhej dein', 'Send on WhatsApp': 'WhatsApp par bhejein',
  'Backup (Excel)': 'Backup (Excel)', 'More settings': 'Aur settings', 'File saved': 'File save ho gayi', 'File was not made. Turn on internet and try again.': 'File nahi bani. Internet chala kar dobara koshish karein.',
  'All reports': 'Saari reports', 'Reports': 'Reports', 'Change dates': 'Tareekh badlein', 'Excel': 'Excel', 'REPORT': 'REPORT', 'Report': 'Report', 'Selling': 'Bikri', 'Money': 'Paisa', 'People': 'Log', 'Repair and making': 'Repairing aur banana',
  'Sale day by day': 'Din ke hisaab se bikri', 'Sale month by month': 'Mahine ke hisaab se', 'All bills': 'Saare bill', 'Item wise sale': 'Cheez ke hisaab se bikri', 'Top selling items': 'Sab se zyada bikne wali cheezein', 'Items that do not sell': 'Na bikne wala maal', 'Category wise sale': 'Shobe ke hisaab se bikri', 'Busy days of the week': 'Hafte ke masroof din', 'Retail and wholesale': 'Retail aur wholesale', 'Discounts given': 'Di hui riayat', 'Cancelled bills': 'Cancel hue bill', 'Who sold how much': 'Kis ne kitna becha', 'Best customers': 'Sab se ache customers', 'Who owes money': 'Kis se paise lene hain', 'Payment methods': 'Payment ke tareeqe', 'Expenses by type': 'Kharche qism ke hisaab se', 'Cash counts': 'Cash ki ginti', 'Profit month by month': 'Mahine ka munafa', 'Value of stock': 'Stock ki maaliyat', 'Stock running low': 'Khatam hone wala maal', 'Stock movement': 'Maal ka aana jana', 'Goods bought': 'Khareeda hua maal', 'Supplier accounts': 'Suppliers ka hisaab', 'Repair work by worker': 'Karigar ke hisaab se repairing', 'Repair work by item': 'Cheez ke hisaab se repairing', 'Free repairs in warranty': 'Warranty mein muft repairing', 'Goods made': 'Bana hua maal', 'Shop wise': 'Dukan ke hisaab se',
  'Month': 'Mahina', 'Day': 'Din', 'Bill no.': 'Bill no.', 'Cost': 'Laagat', 'Sold': 'Bika', 'Last sold': 'Aakhri bikri', 'Never': 'Kabhi nahi', 'Value': 'Maaliyat', 'Value at sale rate': 'Bechne ke rate par', 'Start': 'Shuru', 'Came': 'Aaya', 'Used': 'Laga', 'End': 'Aakhir', 'Other changes': 'Baqi farq', 'Person': 'Banda', 'Received': 'Mile', 'Repairs taken': 'Repair jama ki', 'Repairs': 'Repairing', 'Last payment': 'Aakhri payment', 'Should be': 'Hona chahiye tha', 'Counted': 'Gina', 'Difference': 'Farq', 'Work': 'Kaam', 'Cost of one': 'Ek ki laagat', 'Bought': 'Khareeda', 'To pay': 'Dena hai', 'No category': 'Baghair shobe ke', 'Stock that was there but did not sell in these dates.': 'Jo maal maujood tha magar in tareekhon mein nahi bika.', 'rows': 'lines',
  'Online store': 'Online store', 'Online orders': 'Online orders', 'Online store is on': 'Online store chalu', 'Link name (small English letters)': 'Link ka naam (chhote English harf)', 'Message for customers': 'Customers ke liye paigham', 'Free delivery in the city': 'Shehr mein muft delivery', 'This link name is taken. Write another one.': 'Ye link naam kisi aur ka hai. Doosra likhein.', 'Use 3 or more small English letters, numbers or -': '3 ya zyada chhote English harf, hindse ya - likhein', 'Your store link': 'Aap ke store ka link', 'Open store': 'Store kholein', 'Share link': 'Link bhejein', 'Copy link': 'Link copy karein', 'Link copied': 'Link copy ho gaya', 'Customers see item names, photos and retail rates. They never see cost, stock count or accounts.': 'Customers ko cheezon ke naam, photo aur retail rate nazar aate hain. Laagat, stock ki ginti ya khata kabhi nahi.', 'Items in store': 'Store mein cheezein', 'Show in online store': 'Online store mein dikhayein', 'New orders': 'Naye order', 'Old orders': 'Purane order', 'No online order yet': 'Abhi koi online order nahi', 'Make the bill': 'Bill banayein', 'Say no': 'Mana karein', 'Order': 'Order', 'Bill made': 'Bill ban gaya', 'Refused': 'Mana kiya', 'new online orders': 'naye online order', 'We got your order and are getting it ready.': 'Aap ka order mil gaya, hum tayyar kar rahe hain.', 'Order from our shop online': 'Hamari dukan se online order karein', 'Set up online store': 'Online store lagayein', 'This order is refused. Continue?': 'Ye order mana ho jayega. Theek hai?', 'In the demo the store opens only on this phone.': 'Demo mein store sirf is phone par khulta hai.', 'The store could not be saved. Check your internet.': 'Store save nahi hua. Internet dekhein.', 'Some items of this order are not in your list now': 'Is order ki kuch cheezein ab aap ki list mein nahi', 'City': 'Shehr'
});
const noMay = () => toast('The owner has not allowed this');
const keepY = () => { const y = scrollY; render(); scrollTo(0, y); };

/* ---------- Dukan (branch) chunna ---------- */
function brBar(all) { if (!brOn() || !isOwner()) return ''; const on = all ? VB : curBr(); return `<div class="chips brs">${[...(all ? [{ id: '*', n: T('All shops') }] : []), ...brAll()].map(b => `<button data-br="${esc(b.id)}" class="${on === b.id ? 'on' : ''}">🏪 ${esc(b.n)}</button>`).join('')}</div>`; }
function setBr(id) { if (id !== '*') lsS(LS + 'br_' + HUB.bid, id); VB = id; keepY(); }
function moveForm(id) {
  const o = brAll().map(b => [b.id || '0', b.n]), un = v => v === '0' ? '' : v;
  openForm(T('Move stock'), [{ k: 'itemId', l: 'Item', type: 'select', opts: itemOpts(), blank: 'Select', req: true }, { row: [{ k: 'a', l: 'From shop', type: 'select', opts: o }, { k: 'b', l: 'To shop', type: 'select', opts: o }] }, { row: [{ k: 'qty', l: 'Quantity', type: 'number', req: true }, { k: 'date', l: 'Date', type: 'date', req: true }] }], { itemId: id || '', a: curBr() || '0', b: (o.find(x => un(x[0]) !== curBr()) || o[0])[0], date: dayKey() }, v => {
    if (v.a === v.b) { toast('Choose two different shops'); return false; } if (!enough([{ itemId: v.itemId, qty: v.qty }], [], un(v.a))) return false;
    const tr = uid(), note = brName(un(v.a)) + ' → ' + brName(un(v.b)); put('adjust', { itemId: v.itemId, qty: -v.qty, date: v.date, note, tr, br: un(v.a) }); put('adjust', { itemId: v.itemId, qty: v.qty, date: v.date, note, tr, br: un(v.b) });
  });
}
PAGES.branches = () => `<div class="card"><h2><span>🏪 ${T('Shops')}</span>${btn('brAdd', '＋ ' + T('Add shop'), 'sm')}</h2><p class="hint">${T('Each shop has its own stock, sales and cash. Customers and items are shared.')}</p>${brAll().map(b => row(`data-x="brEdit:${esc(b.id)}"`, '🏪 ' + esc(b.n), [], btn('brEdit:' + esc(b.id), T('Edit'), 'sm ghost'))).join('')}</div>`;
function brForm(id) {
  const main = id === '', b = id === null ? null : brAll().find(x => x.id === id);
  openForm(T(main ? 'Name of first shop' : b ? 'Edit' : 'Add shop'), [{ k: 'n', l: 'Name', req: true }], b || {}, v => {
    const s = db.setting; if (main) s.brMain = v.n; else if (b) s.branches = s.branches.map(x => x.id === id ? { id, n: v.n } : x); else s.branches = [...(s.branches || []), { id: 'b' + uid(), n: v.n }]; putSetting();
  }, b && !main ? () => { if (BRK.concat('close').some(k => list(k).some(o => brOf(o) === id))) return noDel(); db.setting.branches = db.setting.branches.filter(x => x.id !== id); if (VB === id) VB = '*'; putSetting(); } : null);
}

/* ---------- Photo ---------- */
const photoOf = p => { let f = db.photo[p.id]; if (!f && p.grp) { const s = list('item').find(x => x.grp === p.grp && db.photo[x.id]); f = s && db.photo[s.id]; } return f ? f.p : ''; };
const pic = p => { const s = photoOf(p); return s ? `<img class="ph" src="${esc(s)}" alt="" loading="lazy">` : symOf(p.name, 'sm'); };
const bigPic = p => { const s = photoOf(p); return s ? `<img class="phB" src="${esc(s)}" alt="">` : symOf(p.name, 'bg'); };
/* Photo na ho to naam se symbol (item-symbols.js). Form mein naam likhte hi nazar aata hai */
const symOf = (n, c) => `<span class="cr ${c}" style="background:${QshSymbol.color(n) || colOf(n)}">${QshSymbol.svg(n)}</span>`;
const symLive = () => { const f = $('f_name'), b = document.createElement('div'); if (!f) return; b.className = 'symL'; f.before(b); b.append(f); const d = () => { const o = b.querySelector('.cr'); if (o) o.remove(); f.insertAdjacentHTML('beforebegin', symOf(f.value, 'sm')); }; f.addEventListener('input', d); d(); };
function photoForm(id) {
  const p = I(id), s = photoOf(p); openSheet(T('Photo') + ' · ' + p.name, `${s ? `<img class="phB" src="${esc(s)}" alt="">` : ''}<label class="btn full" style="text-align:center;display:block">📷 ${T('Take or choose a photo')}<input type="file" id="phF" accept="image/*" hidden></label>${db.photo[id] ? `<div class="btns"><button class="btn red" id="phD">${T('Remove photo')}</button></div>` : ''}`);
  $('phF').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = await QshPhoto.small(f); put('photo', { id, p: d }); closeSheet(); toast('Saved'); render(); } catch (x) { toast('This picture did not open'); } };
  if ($('phD')) $('phD').onclick = () => { del('photo', id); closeSheet(); render(); };
}

/* ---------- Category, size / rang ---------- */
let CAT = '', OPENG = {}, LNS = null;
let OFFT = false, MOREB = false;
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('more')) MOREB = e.target.open; }, true);
/* Nayi cheez apni marzi se: naam, rate, tadaad. Bill, maal banana, aur aamad ke beech mein bhi (Irum, 2 Jan) */
const quickPut = (name, type, v = {}) => { const n = put('item', { name: name.trim(), type, unit: 'pcs', rate: v.rate || '', wrate: '', wty: '', openQty: v.openQty || '', low: '', cat: '', code: '', active: 'yes', recipe: [] }); if (num(v.openRate)) setCost(n.id, { openRate: num(v.openRate) }); return n; };
function quickItem(type, then, name) {
  const part = type === 'part'; openForm(T('New item'), [{ k: 'name', l: 'Name', req: true }, { row: [{ k: 'rate', l: 'Sale rate', type: 'number', req: !part }, { k: 'openQty', l: 'How many in stock', type: 'number' }] }, { k: 'openRate', l: 'Buying rate (if known)', type: 'number' }], { name: name || '' }, v => { const n = quickPut(v.name, type, v); setTimeout(() => then(n), 0); });
  symLive(); if (!name) $('f_name').focus();
}
function manyForm() {
  const ty = Object.entries(typesOn()).filter(([k]) => k !== 'old'), t0 = ty.some(([k]) => k === STAB) ? STAB : 'bought', nw = t => ({ name: '', type: t, rate: '', openQty: '', openRate: '' }), arr = [1, 2, 3, 4].map(() => nw(t0));
  openForm(T('Add many items'), [{ html: `<p class="hint" style="margin-bottom:10px">${T('Leave empty what you do not know. It can be written later.')}</p><div id="mny"></div>` }], {}, () => {
    const a = arr.filter(x => x.name.trim() || x.rate !== '' || x.openQty !== '' || x.openRate !== ''); if (!a.length || a.some(x => !x.name.trim())) { toast('Write the name of every item'); return false; }
    if (a.some(x => [x.rate, x.openQty, x.openRate].some(y => num(y) < 0))) { toast('Amount cannot be negative'); return false; }
    const m = a.find(x => x.type !== 'part' && !(num(x.rate) > 0)); if (m) { alert(T('Write the sale rate of') + ': ' + m.name); return false; }
    a.forEach(x => quickPut(x.name, x.type, { rate: num(x.rate) || '', openQty: num(x.openQty) || '', openRate: x.openRate })); PAGE = 'stock'; STAB = ''; QRY = CAT = ''; setTimeout(() => toast(a.length + ' ' + T('items added')), 0);
  });
  const draw = () => {
    $('mny').innerHTML = arr.map((x, n) => `<div class="mn"><b>${n + 1}</b><input data-n="${n}" data-k="name" value="${esc(x.name)}" placeholder="${T('Name')}" aria-label="${T('Name')}"><select data-n="${n}" data-k="type" aria-label="${T('Type')}">${opts(ty.map(([k, l]) => [k, T(l)]), x.type)}</select>${[['rate', 'Sale rate'], ['openQty', 'Quantity'], ['openRate', 'Buying rate']].map(([k, l]) => `<label>${T(l)}<input data-n="${n}" data-k="${k}" type="number" inputmode="decimal" min="0" step="any" value="${esc(x[k])}"></label>`).join('')}</div>`).join('') + `<button type="button" class="lnk" id="mnyM">＋ ${T('Add one more')}</button>`;
    $('mny').querySelectorAll('[data-k]').forEach(el => el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { arr[+el.dataset.n][el.dataset.k] = el.value; }); $('mnyM').onclick = () => { arr.push(nw(arr.at(-1).type)); draw(); $('mny').querySelector(`[data-n="${arr.length - 1}"]`).focus(); };
  }; draw();
}
/* Mitana: bill / entry mein ho to sirf chhupti hai (active: no), warna poori mit jati hai */
const usedItem = id => { const h = (kd, f) => list(kd).some(o => (o[f] || []).some(i => i.itemId === id)); return h('sale', 'items') || h('ret', 'items') || h('repair', 'parts') || h('stockin', 'items') || h('make', 'used') || h('item', 'recipe') || ['make', 'adjust'].some(x => list(x).some(o => o.itemId === id)); };
const wipeItem = id => { if (usedItem(id)) { put('item', Object.assign({}, I(id), { active: 'no' })); return; } del('item', id); delCost(id); if (db.photo[id]) del('photo', id); };
function dropItem(id) { if (usedItem(id) && !confirm(T('This item is in old bills or entries. It will be hidden from your lists, old bills stay correct.'))) return false; wipeItem(id); return true; }
function delManyForm() {
  const ch = new Set(); openSheet(T('Delete items'), `<p class="hint">${T('Choose the items to delete')}</p><input class="search" id="dmQ" placeholder="${T('Search')}..." aria-label="${T('Search')}"><label class="ck"><input type="checkbox" id="dmA"> <b>${T('Choose all')}</b></label><div id="dmL"></div><div class="btns dmB"><button class="btn red" id="dmGo" disabled></button></div>`);
  const shown = () => items(p => p.name.toLowerCase().includes($('dmQ').value.trim().toLowerCase())), lab = () => { $('dmGo').textContent = `🗑️ ${T('Delete chosen')} (${ch.size})`; $('dmGo').disabled = !ch.size; const a = shown(); $('dmA').checked = a.length > 0 && a.every(p => ch.has(p.id)); };
  const draw = () => { $('dmL').innerHTML = shown().map(p => `<label class="ck"><input type="checkbox" value="${p.id}" ${ch.has(p.id) ? 'checked' : ''}> <span>${esc(p.name)} <small class="mu">${T(ITYPES[p.type])} · ${fmtQ(stockOf(p.id))} ${unitOf(p)}</small></span></label>`).join('') || empty(); $('dmL').querySelectorAll('input').forEach(c => c.onchange = () => { c.checked ? ch.add(c.value) : ch.delete(c.value); lab(); }); lab(); };
  $('dmQ').oninput = draw; $('dmA').onchange = () => { const on = $('dmA').checked; shown().forEach(p => on ? ch.add(p.id) : ch.delete(p.id)); draw(); };
  $('dmGo').onclick = () => { if (!confirm(ch.size + ' ' + T('items will be deleted. Are you sure?') + ([...ch].some(usedItem) ? '\n' + T('This item is in old bills or entries. It will be hidden from your lists, old bills stay correct.') : ''))) return; const n = ch.size, ids = [...ch].sort((a, b) => (I(b).recipe || []).length - (I(a).recipe || []).length); ids.forEach(wipeItem); closeSheet(); go('stock'); toast(n + ' ' + T('items deleted')); }; draw();
}
const catsOf = t => [...new Set(items(p => p.type !== 'old' && (!t || p.type === t) && p.cat).map(p => p.cat))].sort();
const catChips = a => { if (CAT && !a.includes(CAT)) CAT = ''; return a.length ? `<div class="chips cats">${['', ...a].map(c => `<button data-cat="${esc(c)}" class="${CAT === c ? 'on' : ''}">${c ? esc(c) : T('All')}</button>`).join('')}</div>` : ''; };
/* Ek cheez ke kai size ek line mein; talash ho to sab alag */
function groups(a) { if (QRY.trim()) return a.map(p => [p]); const m = new Map(); a.forEach(p => { const k = p.grp || p.id; if (m.has(k)) m.get(k).push(p); else m.set(k, [p]); }); return [...m.values()]; }
const rng = g => { const r = g.map(p => num(p.rate)), a = Math.min(...r), b = Math.max(...r); return a === b ? money(a) : money(a) + ' - ' + money(b); };
const groupRows = a => groups(a).map(g => g.length < 2 ? itemRow(g[0]) : `<div class="pw">${pic(g[0])}${row(`data-x="grp:${g[0].grp}"`, (OPENG[g[0].grp] ? '▾ ' : '▸ ') + esc(g[0].base), [rng(g) + ' · ' + g.length + ' ' + T('kinds')], `<b class="${g.some(lowP) ? 'rd' : 'g'}">${fmtQ(sum(g, p => stkV(p.id)))} ${unitOf(g[0])}</b>`)}</div>${OPENG[g[0].grp] ? `<div class="sub">${g.map(itemRow).join('')}</div>` : ''}`).join('');
/* Cheezein gol dabbon mein (Irum, 2 Jan, client ke Zobaze jaisa): photo, warna naam se symbol (item-symbols.js); bill mein ho to us par "x 2" */
const COLS = ['#e2574c', '#2f80c2', '#1f9d61', '#c27a12', '#8256c8', '#138d90', '#c2477f', '#5b6b8c'], colOf = n => COLS[[...String(n)].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 9973, 7) % COLS.length];
const cntOf = f => r3(sum(SL.items.filter(i => f(I(i.itemId))), i => num(i.qty)));
const tile = (p, n, rate, q, attr, cnt, less) => { const f = photoOf(p); return `<div class="tl ${cnt ? 'on' : ''}"><button ${attr}><span class="cr"${f ? '' : ` style="background:${QshSymbol.color(p.name) || colOf(p.base || p.name)}"`}>${f ? `<img src="${esc(f)}" alt="" loading="lazy">` : QshSymbol.svg(p.name)}${cnt ? `<em>x ${fmtQ(cnt)}</em>` : ''}</span><b>${esc(n)}</b><strong>${rate}</strong>${q}</button>${less ? `<button class="ls" data-less="${less}" aria-label="${T('One less')}">−</button>` : ''}</div>`; };
const qtyS = (q, low) => `<small class="${low || q < 0 ? 'rd' : ''}">${T('In stock')}: ${fmtQ(q)}</small>`, rateS = r => num(r) ? money(r) : '';
const stockTiles = a => groups(a).map(g => g.length < 2 ? tile(g[0], g[0].name, rateS(g[0].rate), qtyS(stkV(g[0].id), lowP(g[0])), `data-x="item:${g[0].id}"`) : tile(g[0], g[0].base, rng(g), qtyS(sum(g, p => stkV(p.id)), g.some(lowP)), `data-x="grpS:${g[0].grp}"`));
let LISTV = !!lsJ(LS + 'listv', 0);
const sellTile = (p, n, attr) => { const c = cntOf(x => x.id === p.id); return tile(p, n, rateS(rateFor(p, SL.whole)), qtyS(stockOf(p.id, curBr())), attr, c, c && attr.startsWith('data-pick') ? p.id : ''); };
const groupTiles = a => groups(a).map(g => g.length < 2 ? sellTile(g[0], g[0].name, `data-pick="${g[0].id}"`) : tile(g[0], g[0].base, rng(g), `<small>${g.length} ${T('kinds')}</small>`, `data-x="pickG:${g[0].grp}"`, cntOf(x => x.grp === g[0].grp)));
const sibs = p => { const g = p.grp ? items(x => x.grp === p.grp && x.id !== p.id, 1) : []; return g.length ? card(T('Sizes and colours'), g.map(itemRow).join('')) : ''; };
function varForm(id) {
  const p = I(id);
  openForm(T('Size / colour') + ' · ' + (p.base || p.name), [...(p.grp ? [] : [{ k: 'vn', l: 'This one is', req: true, ph: '1 meter' }]), { k: 'more', l: 'New sizes or colours (put a comma between them)', req: true, ph: '2 meter, 3 meter' }, { html: `<p class="hint" style="margin-bottom:10px">${T('Each one gets its own stock, barcode and rate.')}</p>` }], {}, v => {
    const base = p.base || p.name, grp = p.grp || 'g' + uid(), have = new Set(list('item').filter(x => p.grp && x.grp === grp).map(x => x.vn.toLowerCase()).concat(v.vn ? v.vn.toLowerCase() : []));
    const a = [...new Set(v.more.split(/[,،\n]/).map(x => x.trim()).filter(Boolean))].filter(x => !have.has(x.toLowerCase())); if (!a.length) { toast('Fill required fields'); return false; }
    if (!p.grp) put('item', Object.assign({}, p, { grp, base, vn: v.vn, name: base + ' · ' + v.vn }));
    a.forEach(vn => { const n = put('item', { name: base + ' · ' + vn, base, vn, grp, type: p.type, unit: p.unit, rate: p.rate, wrate: p.wrate || '', wty: p.wty || '', cat: p.cat || '', code: '', low: p.low || '', openQty: 0, active: 'yes', recipe: JSON.parse(JSON.stringify(p.recipe || [])), web: p.web || '' }); if (K(id).lab) setCost(n.id, { lab: K(id).lab }); });
  });
}

/* ---------- Barcode ---------- */
const byCode = c => { c = String(c || '').trim(); if (!c) return null; const q = QshScan.clean(c).toLowerCase(), a = list('item').filter(p => p.code && QshScan.clean(p.code).toLowerCase() === q); return a.find(live) || a[0] || null; };
function newCode() { let c; do c = '2' + String(Math.floor(Math.random() * 1e7)).padStart(7, '0'); while (byCode(c)); return c; }
function codeTaken(c, id) { const p = byCode(c); if (!p || p.id === id) return false; $('f_code').focus(); alert(T('This barcode is already on') + ': ' + p.name); return true; }
const codeBtns = () => `<div class="btns cdb"><button type="button" class="btn sm ghost" id="cdS">📷 ${T('Scan barcode')}</button><button type="button" class="btn sm ghost" id="cdN">🏷️ ${T('Make a barcode')}</button></div>`;
function wireCode() {
  if (!$('cdS')) return; $('cdS').onclick = () => QshScan.open({ lang: LG(), on: c => { if ($('f_code')) $('f_code').value = c; } }); $('cdN').onclick = () => { if (!$('f_code').value) $('f_code').value = newCode(); };
  $('f_cat').setAttribute('list', 'cats'); $('frm').insertAdjacentHTML('beforeend', `<datalist id="cats">${catsOf('').map(c => `<option value="${esc(c)}">`).join('')}</datalist>`);
}
const addSell = c => { const p = byCode(c); if (!p || p.type === 'old' || !live(p)) return null; pickItem(p.id); return p; };
function unknown(c) { if (isOwner() && confirm(T('Not in your stock list') + ': ' + c + '\n' + T('Add a new item with this barcode?'))) itemForm(null, { code: c, type: 'bought' }); else toast(T('Not in your stock list') + ': ' + c); }
/* USB / Bluetooth scanner: jo screen khuli ho usi ka kaam */
QshScan.keys(c => {
  if (!KEY || document.querySelector('.qshScan,.qshExcel,.billWrap.show')) return false;
  if ($('sheet').classList.contains('show')) { if ($('f_code')) { $('f_code').value = c; return true; } if (LNS) { const p = LNS(c); toast(p ? '✓ ' + p.name : T('Not in your stock list') + ': ' + c); return true; } return false; }
  if (PAGE === 'sell') { QRY = ''; const p = addSell(c); if (p) keepY(); else unknown(c); return true; }
  const p = byCode(c); if (p) go('item', p.id); else unknown(c); return true;
});
/* Label: A4 par kai, ya label printer */
const LABS = { a4: { w: 63, h: 33, px: 794 }, l50: { w: 50, h: 25, px: 220 }, l40: { w: 40, h: 30, px: 190 } };
function labelForm(id) {
  const p = I(id); if (!p.code && !isOwner()) return noMay();
  openForm(T('Barcode label') + ' · ' + p.name, [{ row: [{ k: 'n', l: 'How many labels?', type: 'number', req: true }, { k: 'rate', l: 'Show the rate', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }] }, { k: 'pg', l: 'Label paper', type: 'select', opts: [['a4', T('A4 paper (many labels)')], ['l50', T('Label printer 50 x 25 mm')], ['l40', T('Label printer 40 x 30 mm')]] }], { n: Math.min(200, Math.max(1, Math.round(stockOf(id)))), pg: lsJ(LS + 'lab', 'a4'), rate: 'yes' }, v => {
    if (!p.code) put('item', Object.assign(p, { code: newCode() })); const svg = QshScan.svg(p.code, { h: 46 }); if (!svg) { toast('This barcode cannot be printed. Use English letters or numbers.'); return false; }
    lsS(LS + 'lab', v.pg); const L = LABS[v.pg], one = `<div class="lab" style="width:${L.w}mm;height:${L.h}mm"><b>${esc(p.name)}</b>${svg}<small>${esc(p.code)}</small>${v.rate === 'yes' ? `<strong>${esc(money(p.rate))}</strong>` : ''}</div>`;
    setTimeout(() => { DOC = { lab: L, k: v.pg }; labMode(true); $('billPage').className = 'billPage labs ' + v.pg; $('billPage').innerHTML = one.repeat(Math.min(300, Math.max(1, Math.round(v.n)))); $('billWrap').classList.add('show'); $('billWrap').scrollTop = 0; fitBill(); armBack(); }, 40);
  });
}
function labMode(on) { ['billWa', 'billPic'].forEach(i => $(i).style.display = on || (DOC && DOC.rep) ? 'none' : ''); }
const labPage = d => `@media print{@page{size:${d.k === 'a4' ? 'A4' : d.lab.w + 'mm ' + d.lab.h + 'mm'};margin:0}}`;

/* ---------- Excel ---------- */
function excelIn() {
  const ty = s => { s = String(s).toLowerCase(); return /part|purza/.test(s) ? 'part' : /made|bana|our/.test(s) ? 'made' : /old|puran/.test(s) ? 'old' : s ? 'bought' : !STAB || STAB === 'old' ? 'bought' : STAB; }, un = s => { s = String(s).toLowerCase(); return Object.keys(UNITS).find(u => s.includes(u)) || (/^m(tr)?$|gaz/.test(s) ? 'meter' : 'pcs'); };
  QshExcel.open({ lang: LG(), name: 'items', fields: [
    { k: 'name', en: 'Name', ro: 'Naam', req: true, names: ['item', 'item name', 'product', 'product name', 'description', 'title'], ex: ['LED bulb 12W', 'Copper cable'] }, { k: 'code', en: 'Barcode', ro: 'Barcode', names: ['code', 'sku', 'item code', 'upc', 'ean'], ex: ['8964000123456', ''] }, { k: 'cat', en: 'Category', ro: 'Category', names: ['group', 'department', 'brand'], ex: ['Lights', 'Cables'] }, { k: 'type', en: 'Type', ro: 'Qism', names: ['kind'], ex: ['Ready goods', 'Part'] },
    { k: 'rate', en: 'Sale rate', ro: 'Bechne ka rate', num: 1, names: ['price', 'selling price', 'sale price', 'retail', 'retail price', 'mrp', 'rate'], ex: [280, 60] }, { k: 'wrate', en: 'Wholesale rate', ro: 'Wholesale rate', num: 1, names: ['wholesale', 'wholesale price', 'dealer'], ex: [230, ''] }, { k: 'buy', en: 'Buying rate', ro: 'Khareed ka rate', num: 1, names: ['cost', 'cost price', 'purchase', 'purchase price', 'buying price'], ex: [170, 32] },
    { k: 'qty', en: 'Stock', ro: 'Stock', num: 1, names: ['quantity', 'qty', 'in stock', 'opening stock', 'current stock', 'available'], ex: [60, 200] }, { k: 'low', en: 'Warn when less than', ro: 'Is se kam ho to batao', num: 1, names: ['low stock', 'reorder', 'minimum', 'alert'], ex: [20, 50] }, { k: 'wty', en: 'Warranty (months)', ro: 'Warranty (mahine)', num: 1, names: ['warranty'], ex: [12, ''] }, { k: 'unit', en: 'Unit', ro: 'Paimana', names: ['uom'], ex: ['pcs', 'meter'] }],
    save: rows => {
      const nm = new Map(list('item').map(p => [p.name.trim().toLowerCase(), p])), seen = new Set(); let a = 0, u = 0;
      const was = SEEDING; SEEDING = true; // ek hi dafa save, har line par nahi
      try {
        rows.forEach(r => {
          const byC = r.code && byCode(r.code), p = byC || nm.get(r.name.toLowerCase()); if (p && seen.has(p.id)) return;
          const v = {}; if (r.code && !byC) v.code = r.code; if (r.cat) v.cat = r.cat;['rate', 'wrate', 'low', 'wty'].forEach(k => { if (r[k] !== '') v[k] = r[k]; });
          if (p) { put('item', Object.assign({}, p, v)); if (r.buy && !K(p.id).openRate) setCost(p.id, { openRate: r.buy }); seen.add(p.id); u++; }
          else { const n = put('item', Object.assign({ name: r.name, type: ty(r.type), unit: un(r.unit), rate: '', wrate: '', wty: '', low: '', code: '', cat: '', openQty: r.qty || 0, active: 'yes', recipe: [] }, v)); if (r.buy) setCost(n.id, { openRate: r.buy }); nm.set(n.name.toLowerCase(), n); seen.add(n.id); a++; }
        });
      } finally { SEEDING = was; save(); }
      render(); return `${a} ${T('added')}, ${u} ${T('updated')}. ${u ? T('Stock of old items was not changed.') : ''}`;
    }
  });
}
async function toExcel(file, sheets) { try { await QshExcel.save(file, sheets); toast('File saved'); } catch (e) { toast('File was not made. Turn on internet and try again.'); } }
function backup() {
  const nm = (k, id) => id ? (db[k][id] || {}).name || '' : '', H = (...a) => a.map(T), X = [], add = (n, h, rows) => X.push({ name: n, rows: [h, ...rows] }), d = k => list(k).sort((a, b) => String(a.date).localeCompare(b.date)), lines = a => (a || []).map(lineTxt).join(', ');
  add('Items', H('Name', 'Type', 'Category', 'Barcode', 'Unit', 'Sale rate', 'Wholesale rate', 'In stock', 'Average cost', 'Warranty (months)'), items(null, 1).map(p => [p.name, T(ITYPES[p.type]), p.cat, p.code, unitOf(p), p.rate, p.wrate, stockOf(p.id), r2(cx().avg[p.id]), p.wty]));
  add('Customers', H('Name', 'Phone', 'Address', 'Type', 'Balance'), list('customer').sort(byName).map(c => [c.name, c.phone, c.address, T(CTYPES[c.type] || 'Retail'), Math.round(custBal(c.id))]));
  add('Sales', H('Bill no.', 'Date', 'Customer', 'Items', 'Discount', 'Total', 'Received', 'Written by', 'Note'), d('sale').map(o => [o.no, o.date, nm('customer', o.custId), lines(o.items), num(o.disc), done(o) ? o.total : T('Cancelled'), paidOf(o), o.by, o.note]));
  add('Repairing', H('Token', 'Received on', 'Customer', 'What is it?', 'Problem', 'Parts used', 'Total', 'Received', 'Details', 'Given on', 'Worker'), d('repair').map(r => [r.no, r.date, nm('customer', r.custId), rname(r), r.fault, lines(r.parts), repTotal(r), repPaid(r), T(ST[r.status]), r.doneDate, nm('worker', r.workerId)]));
  add('Payments', H('Date', 'Customer', 'Amount', 'Method', 'Note'), d('payment').map(p => [p.date, nm('customer', p.custId), p.amount, T(p.method || 'Cash'), p.note]));
  add('Returned', H('Date', 'Customer', 'Items', 'Amount', 'Note'), d('ret').map(o => [o.date, nm('customer', o.custId), lines(o.items), o.amount, o.note]));
  add('Stock In', H('Date', 'Supplier', 'Items', 'Amount', 'Note'), d('stockin').map(o => [o.date, nm('supplier', o.suppId) || T('Market'), lines(o.items), inTotal(o), o.note]));
  add('Making', H('Date', 'Item', 'Quantity', 'Parts used', 'Worker', 'Cost'), d('make').map(o => [o.date, I(o.itemId).name, o.qty, lines(o.used), nm('worker', o.workerId), Math.round(cx().make[o.id] || 0)]));
  add('Suppliers', H('Name', 'Phone', 'To pay'), list('supplier').map(s => [s.name, s.phone, Math.round(suppBal(s.id))])); add('Workers', H('Name', 'Phone', 'To pay'), list('worker').map(w => [w.name, w.phone, Math.round(wkBal(w.id))]));
  add('Expenses', H('Date', 'Type', 'Amount', 'Method', 'Note'), d('expense').map(e => [e.date, T(e.type), e.amount, T(e.method || 'Cash'), e.note]));
  add('Cash count', H('Date', 'Shop', 'Counted', 'Taken out after counting', 'Note'), d('close').map(c => [c.date, brName(c.br), c.counted, c.took, c.note])); toExcel('backup-' + dayKey(), X);
}

/* ---------- Bill ki talash: tareekh, raqam, banda ---------- */
let SF = {};
const sfOn = () => Object.values(SF).some(Boolean), sfHit = o => (!SF.a || o.date >= SF.a) && (!SF.b || o.date <= SF.b) && (!SF.min || num(o.total) >= num(SF.min)) && (!SF.max || num(o.total) <= num(SF.max)) && (!SF.by || (o.by || '') === SF.by);
const sfNote = os => sfOn() ? `<div class="sync">${[SF.a || SF.b ? [SF.a ? niceDay(SF.a) : '', SF.b ? niceDay(SF.b) : ''].join(' - ') : '', SF.min || SF.max ? 'Rs ' + [SF.min || 0, SF.max || '...'].join(' - ') : '', SF.by].filter(Boolean).map(esc).join(' · ')}<br>${os.length} ${T('bills found')} · ${money(sum(os.filter(done), o => o.total))} <button class="lnk" data-x="sfClear">✕ ${T('Clear')}</button></div>` : '';
const people = () => [...new Set(['sale', 'payment', 'repair'].flatMap(k => list(k).map(o => o.by)))].filter(Boolean).sort();
function sfForm() { openForm(T('Find a bill'), [{ row: [{ k: 'a', l: 'From date', type: 'date' }, { k: 'b', l: 'To date', type: 'date' }] }, { row: [{ k: 'min', l: 'From amount', type: 'number' }, { k: 'max', l: 'To amount', type: 'number' }] }, { k: 'by', l: 'Written by (person)', type: 'select', opts: people().map(x => [x, x]), blank: 'Everyone' }], SF, v => { if (v.a && v.b && v.b < v.a) { toast('Dates are not correct'); return false; } SF = v; FILTER = ''; closeSheet(); render(); return false; }); $('frm').querySelector('[type=submit]').textContent = T('Show'); }

/* ---------- Din ka cash hisaab: kind close, id = tareekh_dukan ---------- */
const clId = (d, br) => d + '_' + (br || 'main'), cashIs = p => (p.method || 'Cash') === 'Cash';
function cashDay(d, br) {
  const ok = o => o.date === d && (!brOn() || brOf(o) === br), last = list('close').filter(c => (c.br || '') === (brOn() ? br : c.br || '') && c.date < d).sort(byDate)[0], me = db.close[clId(d, brOn() ? br : '')], open = me && me.open !== undefined && me.open !== '' ? num(me.open) : last ? num(last.counted) - num(last.took) : 0;
  const inn = sum(list('payment').filter(p => ok(p) && cashIs(p)), p => p.amount), ex = sum(list('expense').filter(p => ok(p) && cashIs(p)), p => p.amount), sp = sum(list('spay').filter(p => ok(p) && cashIs(p)), p => p.amount), wp = sum(list('wpay').filter(p => ok(p) && cashIs(p)), p => p.amount), mk = isOwner() ? sum(list('stockin').filter(o => ok(o) && !o.suppId), inTotal) : 0, out = ex + sp + wp + mk;
  return { open, inn, ex, sp, wp, mk, out, exp: open + inn - out, me, diff: me ? num(me.counted) - (open + inn - out) : 0 };
}
const diffTot = n => Math.round(n) ? tot(n < 0 ? 'Short' : 'Extra', money(Math.abs(n)), n < 0 ? 'rd' : 'g', 1) : tot('Correct', '✓', 'g', 1);
let CD = '';
PAGES.cash = () => {
  const d = CD || dayKey(), br = curBr(), c = cashDay(d, br), own = isOwner(), old = list('close').filter(x => !brOn() || (x.br || '') === br).sort(byDate);
  return `${brBar(0)}<div class="mn"><button data-x="cday:-1" aria-label="‹">‹</button><b>${niceDay(d)}</b><button data-x="cday:1" aria-label="›">›</button></div>
  <div class="card">${tot('Cash at start', money(c.open))}${tot('Cash received', money(c.inn), 'g')}${own ? [['Expenses', c.ex], ['Suppliers', c.sp], ['Stock bought', c.mk], ['Paid to workers', c.wp]].filter(x => x[1]).map(x => tot(x[0], neg(x[1]))).join('') + tot('Should be in the drawer', money(c.exp), '', 1) : ''}${c.me ? tot('Counted cash', money(c.me.counted)) + (own ? diffTot(c.diff) : '') + (num(c.me.took) ? tot('Taken out after counting', neg(c.me.took)) : '') + tot('Left for next day', money(num(c.me.counted) - num(c.me.took))) + kv([['Written by', c.me.by], ['Note', c.me.note]]) : ''}
  ${own ? '' : `<p class="hint">${T('The owner sees the difference.')}</p>`}<div class="btns">${btn('cclose', T(c.me ? 'Change the count' : 'Count and close the day'), c.me ? 'ghost' : 'green full')}</div></div>
  ${old.length ? card(T('Old counts'), old.slice(0, 40).map(x => { const k = own ? cashDay(x.date, x.br || '').diff : 0; return row(`data-x="cgo:${x.date}"`, niceDay(x.date), [esc(x.by || '')], `<b>${money(x.counted)}</b>`, own ? Math.round(k) ? `<small class="${k < 0 ? 'rd' : 'g'}">${T(k < 0 ? 'Short' : 'Extra')} ${money(Math.abs(k))}</small>` : '<small class="g">✓</small>' : ''); }).join('')) : ''}`;
};
function closeForm() {
  const d = CD || dayKey(), br = brOn() ? curBr() : '', c = cashDay(d, br), own = isOwner();
  openForm(T('Cash count') + ' · ' + niceDay(d), [{ row: [{ k: 'open', l: 'Cash at start', type: 'number' }, { k: 'counted', l: 'Counted cash', type: 'number', req: true, zero: true }] }, { k: 'took', l: 'Taken out after counting', type: 'number' }, { html: '<div id="clD"></div>' }, { k: 'note', l: 'Note' }], c.me ? Object.assign({}, c.me, { open: c.open }) : { open: Math.round(c.open) || '' }, v => { if (num(v.took) > num(v.counted)) { toast('Taken out is more than the counted cash'); return false; } put('close', Object.assign({}, c.me || {}, v, { id: clId(d, br), date: d, br })); });
  const f = () => { if (own) $('clD').innerHTML = $('f_counted').value === '' ? '' : diffTot(num($('f_counted').value) - (c.exp - c.open + num($('f_open').value))); }; $('f_open').oninput = $('f_counted').oninput = f; f();
}

/* ---------- Points ---------- */
const ptsOf = (id, no) => { const ev = num(db.setting.ptEvery) || 100; return Math.max(0, sum(list('sale').filter(o => o.custId === id && done(o) && o.id !== no), o => (o.date >= (db.setting.ptFrom || '') ? Math.floor(Math.max(0, netOf(o)) / ev) : 0) - num(o.pts))); };
const ptsRs = () => (ptsOn() || SL.id) ? Math.round(num(SL.pts) * num(db.setting.ptWorth)) : 0;
const ptsBox = () => { if (!ptsOn() || !SL.custId) return ''; const n = ptsOf(SL.custId, SL.id); return n || num(SL.pts) ? `<div class="fld"><label for="slPts">${T('Use points')} (${fmt(n)} = ${money(n * num(db.setting.ptWorth))})</label><input id="slPts" type="number" inputmode="numeric" min="0" value="${esc(SL.pts)}"></div>` : ''; };
const ptsBad = () => { if (!num(SL.pts)) return false; if (SL.custId && num(SL.pts) >= 0 && num(SL.pts) <= ptsOf(SL.custId, SL.id)) return false; toast('Not that many points'); return true; };

/* ---------- Mangwane ki list ---------- */
function orderForm() {
  const arr = items(lowP).map(p => ({ itemId: p.id, qty: Math.max(1, Math.ceil(num(p.low) * 2 - Math.max(0, stkV(p.id)))) })); if (!arr.length) arr.push({ itemId: '', qty: '' });
  openForm(T('Order list'), [hidden(['lines', 'What to order']), { k: 's', l: 'Send to', type: 'select', opts: list('supplier').sort(byName).map(s => [s.id, s.name]), blank: 'Select' }], {}, v => { const a = cleanLines(arr); if (!a || !a.length) return false; const s = SP(v.s); closeSheet(); wa(s.phone, hello(s.name) + T('Please send these items') + ':\n\n' + a.map((i, n) => (n + 1) + '. ' + lineTxt(i)).join('\n')); return false; });
  linesEd($('lines'), arr, null); $('frm').querySelector('[type=submit]').textContent = T('Send on WhatsApp');
}

/* ---------- Settings ke nichle hisse ---------- */
const moreSet = yn => [...(HIDE.hide_cash ? [] : [{ k: 'cash', l: 'Count cash every day', type: 'select', opts: yn }]), ...(HIDE.hide_branch ? [] : [{ k: 'branch', l: 'More than one shop', type: 'select', opts: yn }]), ...(HIDE.hide_points ? [] : [{ k: 'points', l: 'Points for customers', type: 'select', opts: yn }, ...(ptsOn() ? [{ k: 'ptEvery', l: 'Rupees for 1 point', type: 'number' }, { k: 'ptWorth', l: '1 point is worth (rupees)', type: 'number' }] : [])])];
const setLinks = () => card(T('More settings'), `<button class="lopt" data-x="go:staff">🔑 ${T('Staff')}</button>${!HIDE.hide_branch && db.setting.branch === 'yes' ? `<button class="lopt" data-x="go:branches">🏪 ${T('Shops')}</button>` : ''}${HIDE.hide_store ? '' : `<button class="lopt" data-x="go:store">🛍️ ${T('Online store')}</button>`}<button class="lopt" data-x="backup">💾 ${T('Backup (Excel)')}</button>`);

/* ---------- Staff: login, dukan, ijazat ---------- */
const MAY = { sale: 'Make bills', repair: 'Repairing work', stockin: 'Write stock in', make: 'Write goods made', close: 'Count cash', disc: 'Give discount', rate: 'Change the rate', credit: 'Sell on credit' };
let STAFF = null;
PAGES.staff = () => {
  if (!STAFF && !DEMO) setTimeout(loadStaff, 0); const x = STAFF;
  const who = m => { const s = db.staff[m.user_id] || {}, no = s.no || []; return `<div class="item"><div class="ih"><b>👤 ${esc(m.full_name || m.username)}</b>${m.is_active ? '' : `<span class="tag t-cancelled">${T('Off')}</span>`}</div><small class="mu">${T('Username')}: ${esc(m.username)}${brOn() ? ' · 🏪 ' + esc(brName(s.br)) : ''}</small><p class="hint">${no.length ? T('Not allowed') + ': ' + Object.keys(MAY).filter(k => no.includes(k)).map(k => T(MAY[k])).join(', ') : '✓ ' + T('Everything')}</p><div class="btns">${btn('stEdit:' + m.user_id, T('What can this person do?'), 'sm')}${btn('stPw:' + m.user_id, T('New password'), 'sm ghost')}${btn('stOn:' + m.user_id, T(m.is_active ? 'Turn off' : 'Turn on'), 'sm ' + (m.is_active ? 'red' : 'green'))}</div></div>`; };
  return `<div class="card"><h2><span>🔑 ${T('Staff')}</span>${DEMO ? '' : btn('stNew', '＋ ' + T('New login'), 'sm')}</h2><p class="hint" style="margin-bottom:10px">${T('Staff never see buying rates, cost or profit.')}</p>${DEMO ? `<p class="hint">${T('Logins cannot be made in the demo.')}</p>` + who({ user_id: 'demo1', username: 'asif', full_name: 'Asif', is_active: true }).replace(/<button[^>]*data-x="st(Pw|On)[^]*?<\/button>/g, '') : !x ? empty('Loading...') : x.err ? empty(x.err) : x.mem.map(who).join('') || empty('No login yet')}</div>`;
};
async function hubFn(body) { const { data, error } = await sb.functions.invoke('hub-admin', { body }); let m = data && data.error; if (error) { m = error.message; try { m = (await error.context.json()).error || m; } catch (e) { } } if (m) throw new Error(m); return data; }
async function loadStaff() { try { const a = await hubFn({ action: 'list_staff' }); STAFF = { mem: (a.members || []).filter(m => m.role === 'staff') }; } catch (e) { STAFF = { err: navigator.onLine ? e.message : 'Internet is needed for this page', mem: [] }; setTimeout(() => STAFF = null, 4000); } if (PAGE === 'staff') render(); }
function putStaff(id, v) { db.staff = Object.assign({}, db.staff, { [id]: v }); db.sync.dirty['setting|staff'] = Date.now(); save(); }
function staffForm(id) {
  const s = db.staff[id] || {}, no = s.no || [];
  openForm(T('What can this person do?'), [...(brOn() ? [{ k: 'br', l: 'Shop', type: 'select', opts: brAll().map(b => [b.id || '0', b.n]) }] : []), { html: Object.keys(MAY).filter(k => (k !== 'repair' || repOn()) && (k !== 'make' || makeOn()) && (k !== 'close' || cashOn())).map(k => `<label class="chk"><input type="checkbox" data-may="${k}"${no.includes(k) ? '' : ' checked'}> ${T(MAY[k])}</label>`).join('') }], { br: s.br || '0' }, v => { const off = new Set(no); document.querySelectorAll('[data-may]').forEach(c => { if (c.checked) off.delete(c.dataset.may); else off.add(c.dataset.may); }); putStaff(id, { br: v.br === undefined ? s.br || '' : v.br === '0' ? '' : v.br, no: [...off] }); });
}
function staffNew() {
  openForm(T('New login'), [{ k: 'name', l: 'Name', req: true }, { k: 'user', l: 'Username (small English letters)', req: true, ph: 'asif' }, { k: 'pw', l: 'Password (6 or more)', req: true }], {}, v => { const b = $('frm').querySelector('[type=submit]'); b.disabled = true; hubFn({ action: 'create_user', role: 'staff', full_name: v.name, username: v.user, password: v.pw }).then(d => { closeSheet(); toast('Saved'); loadStaff(); if (d && d.user_id) staffForm(d.user_id); }).catch(x => { b.disabled = false; alert(x.message); }); return false; }); $('f_user').setAttribute('autocapitalize', 'none');
}

/* ---------- Reports ---------- */
/* c: n = tadaad / raqam wala khana (jama hota hai), m = raqam. f(a, b) -> rows; qeemat kachi (number), likhte waqt sajti hai */
const inP = (d, a, b) => d >= a && d <= b, M_ = l => ({ l, m: 1 }), N_ = l => ({ l, n: 1 }), L_ = l => ({ l }), X_ = (l, t) => ({ l, m: 1, x: 1, t }); // x: jama nahi hota
const salesIn = (a, b) => list('sale').filter(o => done(o) && inP(o.date, a, b) && inBr(o)), retsIn = (a, b) => list('ret').filter(o => inP(o.date, a, b) && inBr(o)), repsIn = (a, b) => list('repair').filter(r => closed(r) && inP(r.doneDate, a, b) && inBr(r)), kIn = (k, a, b) => list(k).filter(o => inP(o.date, a, b) && inBr(o));
const tally = () => { const m = new Map(); return { g: (k, n) => { if (!m.has(k)) m.set(k, Array(n).fill(0)); return m.get(k); }, rows: f => [...m].map(([k, v]) => f(k, v)) }; }, desc = i => (a, b) => b[i] - a[i];
/* Bike hue maal ka hisaab cheez ke hisaab se: [tadaad, bikri, laagat]; riayat baant kar, wapsi nikaal kar */
function byItem(a, b) {
  const t = tally(), x = cx();
  salesIn(a, b).forEach(o => { const s = sum(o.items, amtOf); o.items.forEach((i, n) => { const v = t.g(i.itemId, 3), am = amtOf(i); v[0] += num(i.qty); v[1] += am - (s ? am / s * num(o.disc) : 0); v[2] += x.line[o.id + '|' + n] || 0; }); });
  retsIn(a, b).forEach(o => { const s = sum(o.items, amtOf), q = sum(o.items, i => i.qty); o.items.forEach(i => { const v = t.g(i.itemId, 3), sh = s ? amtOf(i) / s : num(i.qty) / q; v[0] -= num(i.qty); v[1] -= num(o.amount) * sh; v[2] -= (x.ret[o.id] || 0) * sh; }); });
  return t;
}
function plOf(a, b) {
  const x = cx(), sl = salesIn(a, b), rt = retsIn(a, b), rp = repsIn(a, b), sale = sum(sl, o => o.total) - sum(rt, o => o.amount), gp = sale - sum(sl, o => x.sale[o.id]) + sum(rt, o => x.ret[o.id]), rep = sum(rp, repTotal), rpf = rep - sum(rp, r => repCost(r).all), ex = sum(kIn('expense', a, b), o => o.amount) + sum(kIn('wearn', a, b), o => o.amount), adj = sum(kIn('adjust', a, b).filter(o => !o.tr), o => x.adj[o.id]);
  return { sale, gp, rep, rpf, ex, adj, net: gp + rpf + adj - ex };
}
const months = (a, b) => { const r = []; for (let m = monthOf(a); m <= monthOf(b) && r.length < 60; m = addMonth(m, 1)) r.push(m); return r; }, clip = (m, a, b) => [m + '-01' < a ? a : m + '-01', monthEnd(m) > b ? b : monthEnd(m)];
const lastSale = () => { const m = {}; list('sale').forEach(o => { if (done(o)) o.items.forEach(i => { if (!(m[i.itemId] > o.date)) m[i.itemId] = o.date; }); }); list('repair').forEach(r => (r.parts || []).forEach(i => { const d = i.date || r.date; if (i.itemId && !(m[i.itemId] > d)) m[i.itemId] = d; })); list('make').forEach(o => (o.used || []).forEach(i => { if (!(m[i.itemId] > o.date)) m[i.itemId] = o.date; })); return m; };
const REPS = {
  daily: { g: 'Selling', t: 'Sale day by day', c: [L_('Date'), N_('Bills'), M_('Total'), M_('Returned'), M_('Received')], f: (a, b) => { const t = tally(); salesIn(a, b).forEach(o => { const v = t.g(o.date, 4); v[0]++; v[1] += num(o.total); }); retsIn(a, b).forEach(o => { t.g(o.date, 4)[2] += num(o.amount); }); kIn('payment', a, b).forEach(p => { t.g(p.date, 4)[3] += num(p.amount); }); return t.rows((k, v) => [k, ...v]).sort((x, y) => y[0].localeCompare(x[0])).map(r => [niceDay(r[0]), ...r.slice(1)]); } },
  monthly: { g: 'Selling', t: 'Sale month by month', c: [L_('Month'), N_('Bills'), M_('Total'), M_('Received')], y: 1, f: (a, b) => months(a, b).reverse().map(m => { const [p, q] = clip(m, a, b), s = salesIn(p, q); return [niceMonth(m), s.length, sum(s, o => o.total) - sum(retsIn(p, q), o => o.amount), sum(kIn('payment', p, q), o => o.amount)]; }) },
  bills: { g: 'Selling', t: 'All bills', c: [L_('Bill no.'), L_('Date'), L_('Customer'), M_('Total'), M_('Received')], f: (a, b) => salesIn(a, b).sort(byNo).map(o => ['#' + o.no, niceDay(o.date), cname(o), num(o.total), paidOf(o)]) },
  items: { g: 'Selling', t: 'Item wise sale', c: [L_('Item'), N_('Quantity'), M_('Total'), M_('Cost'), M_('Profit')], f: (a, b) => byItem(a, b).rows((k, v) => [I(k).name || '-', ...v, v[1] - v[2]]).sort(desc(4)) },
  top: { g: 'Selling', t: 'Top selling items', c: [L_('Item'), N_('Sold'), M_('Total')], f: (a, b) => byItem(a, b).rows((k, v) => [I(k).name || '-', v[0], v[1]]).filter(r => r[1] > 0).sort(desc(1)).slice(0, 25) },
  dead: { g: 'Selling', t: 'Items that do not sell', h: 'Stock that was there but did not sell in these dates.', d: 60, c: [L_('Item'), N_('In stock'), L_('Last sold'), M_('Value')], f: (a, b) => { const m = lastSale(); return items(p => stkV(p.id) > 0 && !(m[p.id] >= a), 1).map(p => [p.name, stkV(p.id), m[p.id] ? niceDay(m[p.id]) : T('Never'), stkV(p.id) * (cx().avg[p.id] || 0)]).sort(desc(3)); } },
  cats: { g: 'Selling', t: 'Category wise sale', c: [L_('Category'), N_('Quantity'), M_('Total'), M_('Profit')], f: (a, b) => { const t = tally(); byItem(a, b).rows((k, v) => { const g = t.g(I(k).cat || T('No category'), 3); g[0] += v[0]; g[1] += v[1]; g[2] += v[1] - v[2]; }); return t.rows((k, v) => [k, ...v]).sort(desc(2)); } },
  week: { g: 'Selling', t: 'Busy days of the week', c: [L_('Day'), N_('Bills'), M_('Total')], f: (a, b) => { const t = Array.from({ length: 7 }, () => [0, 0]); salesIn(a, b).forEach(o => { const [y, m, d] = o.date.split('-').map(Number), w = new Date(y, m - 1, d).getDay(); t[w][0]++; t[w][1] += num(o.total); }); return [1, 2, 3, 4, 5, 6, 0].map(w => [LX(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][w], ['Itwar', 'Peer', 'Mangal', 'Budh', 'Jumerat', 'Juma', 'Hafta'][w]), ...t[w]]); } },
  whole: { g: 'Selling', t: 'Retail and wholesale', on: wholeOn, c: [L_('Type'), N_('Bills'), M_('Total'), M_('Profit')], f: (a, b) => [0, 1].map(w => { const s = salesIn(a, b).filter(o => !!o.whole === !!w), r = retsIn(a, b).filter(o => !!S(o.saleId).whole === !!w), n = sum(s, o => o.total) - sum(r, o => o.amount); return [T(w ? 'Wholesale' : 'Retail'), s.length, n, n - sum(s, o => cx().sale[o.id]) + sum(r, o => cx().ret[o.id])]; }) },
  disc: { g: 'Selling', t: 'Discounts given', c: [L_('Bill no.'), L_('Date'), L_('Customer'), L_('Person'), M_('Discount')], f: (a, b) => [...salesIn(a, b).filter(o => num(o.disc)).map(o => [o.date, '#' + o.no, cname(o), o.by || '', num(o.disc)]), ...repsIn(a, b).filter(r => num(r.disc) && r.warr !== 'yes').map(r => [r.doneDate, T('Repair') + ' #' + r.no, cname(r), r.by || '', num(r.disc)])].sort((x, y) => y[0].localeCompare(x[0])).map(r => [r[1], niceDay(r[0]), ...r.slice(2)]) },
  cancel: { g: 'Selling', t: 'Cancelled bills', c: [L_('Bill no.'), L_('Date'), L_('Customer'), L_('Reason'), M_('Total')], f: (a, b) => list('sale').filter(o => o.status === 'cancelled' && inP(o.date, a, b) && inBr(o)).sort(byNo).map(o => ['#' + o.no, niceDay(o.date), cname(o), o.reason || '', num(o.total)]) },
  rets: { g: 'Selling', t: 'Returned items', c: [L_('Date'), L_('Customer'), L_('Items'), L_('Reason'), M_('Amount')], f: (a, b) => retsIn(a, b).sort(byDate).map(o => [niceDay(o.date), cname(o), listTxt(o.items), o.note || '', num(o.amount)]) },
  staff: { g: 'People', t: 'Who sold how much', c: [L_('Person'), N_('Bills'), M_('Total'), M_('Discount'), M_('Received'), N_('Repairs taken')], f: (a, b) => { const t = tally(), w = o => o.by || '-'; salesIn(a, b).forEach(o => { const v = t.g(w(o), 5); v[0]++; v[1] += num(o.total); v[2] += num(o.disc); }); retsIn(a, b).forEach(o => { t.g(w(S(o.saleId)), 5)[1] -= num(o.amount); }); kIn('payment', a, b).forEach(p => { t.g(w(p), 5)[3] += num(p.amount); }); kIn('repair', a, b).forEach(r => { t.g(w(r), 5)[4]++; }); return t.rows((k, v) => [k, ...v]).sort(desc(2)); } },
  cust: { g: 'People', t: 'Best customers', c: [L_('Customer'), N_('Bills'), M_('Total'), M_('Repairs'), X_('Balance')], f: (a, b) => { const t = tally(); salesIn(a, b).forEach(o => { if (o.custId) { const v = t.g(o.custId, 3); v[0]++; v[1] += num(o.total); } }); retsIn(a, b).forEach(o => { if (o.custId) t.g(o.custId, 3)[1] -= num(o.amount); }); repsIn(a, b).forEach(r => { t.g(r.custId, 3)[2] += repTotal(r); }); return t.rows((k, v) => [C(k).name || '-', ...v, custBal(k)]).sort((x, y) => y[2] + y[3] - x[2] - x[3]); } },
  due: { g: 'People', t: 'Who owes money', now: 1, c: [L_('Customer'), L_('Phone'), L_('Last payment'), M_('Balance')], f: () => { const lp = {}; list('payment').forEach(p => { if (num(p.amount) > 0 && !(lp[p.custId] > p.date)) lp[p.custId] = p.date; }); return list('customer').filter(c => custBal(c.id) > 0).map(c => [c.name, c.phone || '', lp[c.id] ? niceDay(lp[c.id]) : T('Never'), custBal(c.id)]).sort(desc(3)); } },
  supp: { g: 'People', t: 'Supplier accounts', c: [L_('Supplier'), M_('Bought'), M_('Paid'), X_('To pay')], f: (a, b) => list('supplier').map(s => [s.name, sum(kIn('stockin', a, b).filter(o => o.suppId === s.id), inTotal), sum(kIn('spay', a, b).filter(o => o.suppId === s.id), o => o.amount), suppBal(s.id)]).sort(desc(3)) },
  profit: { g: 'Money', t: 'Profit month by month', y: 1, c: [L_('Month'), M_('Goods sold'), M_('Repairing'), M_('Shop costs'), M_('Net profit')], f: (a, b) => months(a, b).reverse().map(m => { const p = plOf(...clip(m, a, b)); return [niceMonth(m), p.gp + p.adj, p.rpf, -p.ex, p.net]; }) },
  method: { g: 'Money', t: 'Payment methods', c: [L_('Method'), M_('Sales'), M_('Repairing'), M_('Other'), M_('Total')], f: (a, b) => { const t = tally(); kIn('payment', a, b).forEach(p => { const v = t.g(p.method || 'Cash', 4), n = num(p.amount); v[p.saleId ? 0 : p.repairId ? 1 : 2] += n; v[3] += n; }); return t.rows((k, v) => [T(k), ...v]).sort(desc(4)); } },
  exp: { g: 'Money', t: 'Expenses by type', c: [L_('Type'), N_('Quantity'), M_('Amount')], f: (a, b) => { const t = tally(); kIn('expense', a, b).forEach(e => { const v = t.g(e.type, 2); v[0]++; v[1] += num(e.amount); }); return t.rows((k, v) => [T(k), ...v]).sort(desc(2)); } },
  cash: { g: 'Money', t: 'Cash counts', on: cashOn, c: [L_('Date'), X_('Should be'), X_('Counted'), M_('Difference'), L_('Written by')], f: (a, b) => list('close').filter(c => inP(c.date, a, b) && inBr(c)).sort(byDate).map(c => { const k = cashDay(c.date, c.br || ''); return [niceDay(c.date) + (brOn() ? ' · ' + brName(c.br) : ''), k.exp, num(c.counted), k.diff, c.by || '']; }) },
  shops: { g: 'Money', t: 'Shop wise', on: brOn, c: [L_('Shop'), M_('Sales'), M_('Repairs'), M_('Expenses'), M_('Profit')], f: (a, b) => { const was = VB; try { return brAll().map(x => { VB = x.id; const p = plOf(a, b); return [x.n, p.sale, p.rep, p.ex, p.net]; }); } finally { VB = was; } } },
  value: { g: 'Stock', t: 'Value of stock', now: 1, c: [L_('Item'), N_('In stock'), X_('Average cost'), M_('Value'), M_('Value at sale rate')], f: () => items(p => stkV(p.id) > 0, 1).map(p => [p.name, stkV(p.id), cx().avg[p.id] || 0, stkV(p.id) * (cx().avg[p.id] || 0), stkV(p.id) * num(p.rate)]).sort(desc(3)) },
  low: { g: 'Stock', t: 'Stock running low', now: 1, c: [L_('Item'), N_('In stock'), N_('Warn when less than')], f: () => items(lowP).map(p => [p.name, stkV(p.id), num(p.low)]) },
  move: { g: 'Stock', t: 'Stock movement', c: [L_('Item'), N_('Start'), N_('Came'), N_('Made'), N_('Sold'), N_('Used'), N_('Other changes'), N_('End')], f: (a, b) => {
    const t = tally(), after = {}, e = (o, d, i, k, q) => { if (!i || !inBr(o)) return; if (d > b) after[i] = (after[i] || 0) + num(q); else if (d >= a) t.g(i, 5)[k] += num(q); };
    list('stockin').forEach(o => o.items.forEach(i => e(o, o.date, i.itemId, 0, i.qty))); list('make').forEach(o => { e(o, o.date, o.itemId, 1, o.qty); (o.used || []).forEach(i => e(o, o.date, i.itemId, 3, -i.qty)); }); list('sale').forEach(o => { if (done(o)) o.items.forEach(i => e(o, o.date, i.itemId, 2, -i.qty)); }); list('ret').forEach(o => { if (o.good !== 'no') o.items.forEach(i => e(o, o.date, i.itemId, 2, i.qty)); }); list('repair').forEach(r => (r.parts || []).forEach(i => e(r, i.date || r.date, i.itemId, 3, -i.qty))); list('adjust').forEach(o => e(o, o.date, o.itemId, 4, o.qty));
    return t.rows((k, v) => { const end = stkV(k) - (after[k] || 0); return [I(k).name || '-', r3(end - sum(v, x => x)), r3(v[0]), r3(v[1]), r3(-v[2]), r3(-v[3]), r3(v[4]), r3(end)]; }).sort((x, y) => String(x[0]).localeCompare(y[0])); } },
  buy: { g: 'Stock', t: 'Goods bought', c: [L_('Item'), N_('Quantity'), M_('Amount')], f: (a, b) => { const t = tally(); kIn('stockin', a, b).forEach(o => { const r = K('in_' + o.id).rates || {}; o.items.forEach(i => { const v = t.g(i.itemId, 2); v[0] += num(i.qty); v[1] += num(i.qty) * num(r[i.itemId]); }); }); return t.rows((k, v) => [I(k).name || '-', ...v]).sort(desc(2)); } },
  rwork: { g: 'Repair and making', t: 'Repair work by worker', on: repOn, c: [L_('Worker'), N_('Work'), M_('Total'), M_('Worker share'), M_('Profit')], f: (a, b) => { const t = tally(); repsIn(a, b).forEach(r => { const v = t.g(r.workerId || '', 4), k = repCost(r); v[0]++; v[1] += repTotal(r); v[2] += k.s; v[3] += repTotal(r) - k.all; }); return t.rows((k, v) => [W(k).name || '-', ...v]).sort(desc(2)); } },
  rthing: { g: 'Repair and making', t: 'Repair work by item', on: repOn, c: [L_('Item'), N_('Work'), M_('Total'), M_('Profit')], f: (a, b) => { const t = tally(); repsIn(a, b).forEach(r => { const v = t.g(r.thing || '-', 3); v[0]++; v[1] += repTotal(r); v[2] += repTotal(r) - repCost(r).all; }); return t.rows((k, v) => [k, ...v]).sort(desc(1)); } },
  rfree: { g: 'Repair and making', t: 'Free repairs in warranty', on: repOn, c: [L_('Token'), L_('Customer'), L_('Item'), L_('Problem'), M_('Cost')], f: (a, b) => repsIn(a, b).filter(r => r.warr === 'yes').sort(byNo).map(r => ['#' + r.no, cname(r), rname(r), r.fault || '', repCost(r).all]) },
  made: { g: 'Repair and making', t: 'Goods made', on: makeOn, c: [L_('Item'), N_('Quantity'), X_('Cost of one'), M_('Cost')], f: (a, b) => { const t = tally(); kIn('make', a, b).forEach(o => { const v = t.g(o.itemId, 2); v[0] += num(o.qty); v[1] += cx().make[o.id] || 0; }); return t.rows((k, v) => [I(k).name || '-', v[0], v[0] ? v[1] / v[0] : 0, v[1]]).sort(desc(1)); } }
};
let RP = null;
PAGES.replist = () => { const g = {}; Object.entries(REPS).forEach(([k, r]) => { if (!r.on || r.on()) (g[r.g] = g[r.g] || []).push([k, r.t]); }); return `<button class="btn full tb0 ghost" data-x="go:reports">📈 ${T('Profit Report')}</button>` + Object.entries(g).map(([h, a]) => card(T(h === 'Repair and making' && !repOn() ? 'Making' : h), a.map(([k, t]) => row(`data-x="rep:${k}"`, T(t), [], '›')).join(''))).join(''); };
const repPer = k => { const r = REPS[k], t = dayKey(); return RP && RP.k === k ? RP : RP = { k, a: r.y ? addMonth(t.slice(0, 7), -11) + '-01' : addDays(t, -(r.d || 29)), b: t }; };
const cell = (c, v) => typeof v !== 'number' ? v : c.m ? money(v) : fmtQ(v), cellS = (c, v) => typeof v !== 'number' ? v : c.m ? Math.round(v).toLocaleString('en-PK') : fmtQ(v); // screen par 'Rs' ke baghair, taake chhote phone par poora aaye
function repData(k) { const r = REPS[k], p = repPer(k), rows = r.f(p.a, p.b); return { r, p, rows, per: r.now ? niceDay(dayKey()) : perTxt(p.a, p.b), tot: rows.length > 1 ? r.c.map((c, i) => i === 0 ? T('Total') : (c.m || c.n) && !c.x ? sum(rows, x => x[i]) : '') : null }; }
PAGES.rep = k => {
  if (!REPS[k]) { PAGE = 'replist'; return PAGES.replist(); } const d = repData(k), n = c => c.m || c.n ? 'n' : '';
  return `<div class="card"><h2><span>${d.per}</span>${d.r.now ? '' : btn('repDates', T('Change dates'), 'sm ghost')}</h2>${d.r.h ? `<p class="hint">${T(d.r.h)}</p>` : ''}<div class="btns">${btn('repPrint', '🖨️ ' + T('Print'), 'sm ghost')}${btn('repExcel', '📄 ' + T('Excel'), 'sm ghost')}</div></div>${brBar(1)}
  <div class="card">${d.rows.length ? `<div class="scroll"><table class="tb"><tr>${d.r.c.map(c => `<th class="${n(c)}">${T(c.l)}</th>`).join('')}</tr>${d.tot ? `<tr class="sumr">${d.tot.map((v, i) => `<td class="${n(d.r.c[i])}">${esc(cellS(d.r.c[i], v))}</td>`).join('')}</tr>` : ''}${d.rows.slice(0, 400).map(r => `<tr>${r.map((v, i) => `<td class="${n(d.r.c[i])}${typeof v === 'number' && v < 0 ? ' rd' : ''}">${esc(cellS(d.r.c[i], v))}</td>`).join('')}</tr>`).join('')}</table></div>${seeAll(d.rows.length, 400)}` : empty()}</div>`;
};
function repPrint() {
  const d = repData(ARG), c = d.r.c, all = d.tot ? [...d.rows, d.tot] : d.rows, first = c.findIndex(x => x.m || x.n);
  showDoc({ rep: 1, file: 'report', title: T('REPORT'), no: T(d.r.t), date: d.per, who: T('Report'), c: { name: T(d.r.t) + (brOn() && VB !== '*' ? ' · ' + brName(VB) : '') }, head: c.map(x => T(x.l)), num: first < 0 ? 99 : first, compact: 1, rows: all.map((r, n) => r.map((v, i) => { const t = esc(cell(c[i], v)); return d.tot && n === all.length - 1 ? `<b>${t}</b>` : t; })), lines: all.map(r => ({ t: String(r[0]), s: c.slice(1, -1).map((x, i) => r[i + 1] === '' ? '' : T(x.l) + ': ' + cell(x, r[i + 1])).filter(Boolean), a: esc(cell(c[c.length - 1], r[r.length - 1])) })), sums: [], note: '' });
  labMode(false);
}
const repExcel = () => { const d = repData(ARG); toExcel(ARG + '-' + (d.r.now ? dayKey() : d.p.a + '-' + d.p.b), [{ name: T(d.r.t), rows: [d.r.c.map(c => T(c.l)), ...[...d.rows, ...(d.tot ? [d.tot] : [])].map(r => r.map(v => typeof v === 'number' ? r2(v) : v))] }]); };

/* ---------- Online store ---------- */
const Online = (() => {
  let st = null, tm = null, ord = [], shop, got = false;
  const key = () => LS + 'ord_' + HUB.bid;
  const need = () => st || (st = QshStore({ sb, bid: HUB.bid, code: CODE }));
  const goods = () => items(p => (p.type === 'made' || p.type === 'bought') && num(p.rate) > 0 && p.web !== 'no').map(p => ({ id: p.id, n: p.name, r: num(p.rate), c: p.cat || '', s: stockOf(p.id) > 0 ? 1 : 0, g: p.grp ? p.base : '', v: p.vn || '', u: p.unit && p.unit !== 'pcs' ? p.unit : '', ph: photoOf(p) }));
  function demo() { const t = new Date(), D = h => new Date(t - h * 36e5).toISOString(), g = goods(), i = (n, q) => g[n] ? [{ id: g[n].id, n: g[n].n, q, r: g[n].r }] : [], mk = (id, no, status, name, phone, its, h, address) => ({ id, no, status, created_at: D(h), data: { name, phone, address, note: '', items: its, total: sum(its, x => x.q * x.r) } }); return [mk('d1', 12, 'new', 'Kamran Ali', '03100000021', [...i(0, 2), ...i(3, 1)], 1, 'Model Town, Gujranwala'), mk('d2', 11, 'new', 'Madina Electronics', '03100000008', i(1, 3), 5, 'Main Bazaar'), mk('d3', 10, 'done', 'Ahmed Raza', '03100000000', i(2, 1), 30, '')]; }
  const billed = () => new Set(list('sale').filter(o => o.ord && done(o)).map(o => o.ord)); // bill ban gaya to order mukammal, chahe us waqt net na ho
  async function run() {
    if (DEMO) { if (!got) { got = true; ord = lsJ(key(), null) || demo(); } return; }
    if (!sb || !storeOn() || !navigator.onLine || !db.sync.first || Object.keys(db.sync.dirty).length) return;
    try { const o = await need().orders(), b = billed(); for (const x of o) if (x.status === 'new' && b.has(x.id)) { await need().setOrder(x.id, 'done'); x.status = 'done'; } const ch = JSON.stringify(o) !== JSON.stringify(ord); ord = o; lsS(key(), o); if (ch && (PAGE === 'orders' || PAGE === 'home') && !document.querySelector('.ovl.show')) render(); await need().publish(goods()); } catch (e) { console.log('store', e); }
  }
  return {
    later() { clearTimeout(tm); if (storeOn()) tm = setTimeout(run, 2500); }, run, goods, need,
    orders() { if (!got) { got = true; ord = lsJ(key(), null) || (DEMO ? demo() : []); } const b = billed(); return ord.map(o => o.status === 'new' && b.has(o.id) ? Object.assign({}, o, { status: 'done' }) : o); },
    async set(id, s) { this.orders(); const o = ord.find(x => x.id === id); if (!o) return; const was = o.status; o.status = s; lsS(key(), ord); if (!DEMO) try { await need().setOrder(id, s); } catch (e) { o.status = was; lsS(key(), ord); if (s === 'no') { toast('Internet is needed for this page'); render(); } } },
    shop: () => shop, async loadShop() { if (DEMO) shop = db.setting.demoStore || null; else try { shop = await need().shop(); } catch (e) { shop = { err: 1 }; } if (PAGE === 'store') render(); }, clear() { shop = undefined; }
  };
})();
const ordersNote = () => { if (!storeOn() || !may('sale')) return ''; const n = Online.orders().filter(o => o.status === 'new').length; return n ? `<div class="card">${row('data-go="orders"', '🛍️ ' + n + ' ' + T('new online orders'), [], '<b class="g">›</b>')}</div>` : ''; };
const orderDone = id => { Online.set(id, 'done'); };
PAGES.orders = () => {
  const a = Online.orders(), nw = a.filter(o => o.status === 'new'), old = a.filter(o => o.status !== 'new'), when = o => { const d = new Date(o.created_at); return niceDay(dayKey(d)) + ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  return `${nw.length ? nw.map(o => card(`${T('Order')} #${o.no}`, `${kv([['Name', o.data.name], ['Phone', o.data.phone], ['Address', o.data.address], ['Note', o.data.note], ['Date', when(o)]])}<div style="margin-top:8px">${o.data.items.map(i => tot('', `${esc(i.n)} × ${fmtQ(i.q)} · ${money(i.q * i.r)}`)).join('')}${tot('Total', money(o.data.total), '', 1)}</div><div class="btns">${btn('ordBill:' + o.id, '🧾 ' + T('Make the bill'), 'green')}${btn('ordWa:' + o.id, '💬 WhatsApp', 'wa')}${btn('ordNo:' + o.id, T('Say no'), 'red')}</div>`)).join('') : `<div class="card">${empty('No online order yet')}</div>`}
  ${old.length ? card(T('Old orders'), old.slice(0, 60).map(o => row('', `#${o.no} ${esc(o.data.name)}`, [esc(o.data.items.map(i => i.n + ' × ' + i.q).join(', ')), when(o)], `<b>${money(o.data.total)}</b>`, `<span class="tag t-${o.status === 'done' ? 'ready' : 'cancelled'}">${T(o.status === 'done' ? 'Bill made' : 'Refused')}</span>`)).join('')) : ''}`;
};
const ordOf = id => Online.orders().find(o => o.id === id);
function ordBill(id) {
  const o = ordOf(id), ph = normPh(o.data.phone), c = list('customer').find(x => ph && normPh(x.phone) === ph), ok = o.data.items.filter(i => db.item[i.id]); if (ok.length < o.data.items.length) toast('Some items of this order are not in your list now');
  SL = Object.assign(newSale(), { ord: id, custId: c ? c.id : '', name: c ? c.name : o.data.name, phone: o.data.phone, items: ok.map(i => ({ itemId: i.id, qty: i.q, rate: i.r, wty: num(I(i.id).wty) || '', sn: '' })), note: [T('Online orders') + ' #' + o.no, o.data.address, o.data.note].filter(Boolean).join(' · ') }); PAGE = 'sell'; QRY = ''; render(); scrollTo(0, 0);
}
PAGES.store = () => {
  const x = Online.shop(); if (x === undefined) { setTimeout(() => Online.loadShop(), 0); return `<div class="card">${empty('Loading...')}</div>`; } if (x && x.err) { Online.clear(); return `<div class="card">${empty('Internet is needed for this page')}</div>`; }
  const on = x && x.is_on && storeOn(), n = Online.goods().length, link = x ? QshStore.link(x.slug) : '';
  return `${x ? `<div class="card"><h2><span>${T('Your store link')}</span><span class="tag ${on ? 't-ready' : 't-cancelled'}">${T(on ? 'Online store is on' : 'Off')}</span></h2><p class="lk" dir="ltr">${esc(link)}</p>${tot('Items in store', n)}<div class="btns">${btn('stOpen', '🛍️ ' + T('Open store'))}${btn('stShare', '💬 ' + T('Share link'), 'wa')}${btn('stCopy', '📋 ' + T('Copy link'), 'ghost')}</div>${DEMO ? `<p class="hint">${T('In the demo the store opens only on this phone.')}</p>` : ''}</div>` : ''}
  <div class="card"><p class="hint" style="margin:0 0 12px">${T('Customers see item names, photos and retail rates. They never see cost, stock count or accounts.')}</p>${btn('stSet', x ? T('Edit') : '🛍️ ' + T('Set up online store'), 'full')}</div>`;
};
function storeForm() {
  const x = Online.shop() || null, s = db.setting, d = (x && x.data) || {};
  openForm(T('Online store'), [{ k: 'on', l: 'Online store is on', type: 'select', opts: [['yes', T('Yes')], ['no', T('No')]] }, { k: 'slug', l: 'Link name (small English letters)', req: true }, { k: 'name', l: 'Shop name', req: true }, { k: 'phone', l: 'WhatsApp number', type: 'tel', req: true }, { k: 'address', l: 'Address' }, { k: 'note', l: 'Message for customers', ph: T('Free delivery in the city') }], { on: !x || (x.is_on && storeOn()) ? 'yes' : 'no', slug: x ? x.slug : QshStore.slug(shop()), name: d.name || shop(), phone: d.phone || s.phone, address: d.address ?? s.address, note: d.note || '' }, v => {
    v.slug = v.slug.toLowerCase(); if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(v.slug)) { toast('Use 3 or more small English letters, numbers or -'); return false; }
    const b = $('frm').querySelector('[type=submit]'), row = { slug: v.slug, is_on: v.on === 'yes', data: { name: v.name, phone: v.phone, address: v.address, note: v.note } }, ok = () => { db.setting.store = v.on; if (DEMO) db.setting.demoStore = row; putSetting(); closeSheet(); toast('Saved'); Online.clear(); render(); Online.later(); };
    if (DEMO) { ok(); return false; } b.disabled = true; Online.need().saveShop(row).then(ok).catch(e => { b.disabled = false; toast(e.message === 'taken' ? 'This link name is taken. Write another one.' : 'The store could not be saved. Check your internet.'); }); return false;
  }); $('f_slug').setAttribute('autocapitalize', 'none');
}
function demoStore() { try { localStorage.setItem('qsh_store_demo', JSON.stringify({ shop: Online.shop().data, items: Online.goods() })); } catch (e) { } window.open('../online-store/?s=demo'); }

/* ---------- Demo ka namoona in features ke liye ---------- */
function seedMore(add, D) {
  Object.assign(db.setting, { points: 'yes', ptFrom: D(60), store: 'yes', demoStore: { slug: 'bright-electric', is_on: true, data: { name: 'Bright Electric Works', phone: '0300 0000000', address: 'Railway Road, Gujranwala', note: '' } } });
  const cat = { m1: 'Chargers', m2: 'Home', m3: 'Kitchen', b1: 'Lights', b2: 'Cables', b3: 'Kitchen', b4: 'Kitchen', p4: 'Cables' };
  Object.entries(cat).forEach(([id, c], n) => { Object.assign(db.item[id], { cat: c, code: '89640001' + String(23450 + n) }); });
  [['v1', '1 meter', 250, 130, 30], ['v2', '2 meter', 350, 190, 18], ['v3', '3 meter', 450, 250, 2]].forEach(([id, vn, rate, cost, q], n) => { add('item', { id, grp: 'gv', base: 'Charging cable', vn, name: 'Charging cable · ' + vn, type: 'bought', unit: 'pcs', cat: 'Cables', code: '2000010' + n, rate, wrate: '', wty: '', openQty: q, low: 5, active: 'yes', recipe: [] }); add('cost', { id, openRate: cost }); });
  VER++; for (let i = 6, op = 60000; i > 0; i--) { const c = cashDay(D(i), ''), ex = op + c.inn - c.out, n = Math.max(0, Math.round(ex) - (i === 4 ? 50 : 0)), took = Math.max(0, Math.floor((n - 20000) / 1000) * 1000); add('close', { id: clId(D(i), ''), date: D(i), br: '', open: Math.round(op), counted: n, took, note: '' }); op = n - took; VER++; }
}

/* ---------- Clicks ---------- */
Object.assign(ACT, {
  viewT: () => { LISTV = !LISTV; lsS(LS + 'listv', LISTV ? 1 : 0); keepY(); }, goBill: () => $('billTop').scrollIntoView({ behavior: 'smooth' }), moreIt: () => scrollTo({ top: 0, behavior: 'smooth' }),
  grpS: g => openSheet(items(p => p.grp === g)[0].base, `<div class="pg">${items(p => p.grp === g).map(p => tile(p, p.vn, rateS(p.rate), qtyS(stkV(p.id), lowP(p)), `data-x="grpI:${p.id}"`)).join('')}</div>`), grpI: id => { closeSheet(); go('item', id); },
  scanSell: () => QshScan.open({ lang: LG(), many: true, on: c => { const p = addSell(c); if (p) { keepY(); return '✓ ' + p.name + ' × ' + fmtQ((SL.items.find(i => i.itemId === p.id) || {}).qty) + ' · ' + $('slTot').textContent; } return T('Not in your stock list') + ': ' + c; } }),
  scanItem: () => QshScan.open({ lang: LG(), on: c => { const p = byCode(c); if (p) go('item', p.id); else unknown(c); } }), ilabel: () => labelForm(ARG),
  grp: g => { OPENG[g] = !OPENG[g]; keepY(); }, pickG: g => openSheet(T('Choose size or colour'), `<div class="pg">${items(p => p.grp === g).map(p => sellTile(p, p.vn, `data-x="pickV:${p.id}"`)).join('')}</div>`), pickV: id => { pickItem(id); keepY(); },
  sfilter: sfForm, sfClear: () => { SF = {}; render(); }, cday: n => { CD = addDays(CD || dayKey(), +n); if (CD > dayKey()) CD = dayKey(); render(); }, cgo: d => { CD = d; render(); scrollTo(0, 0); }, cclose: () => may('close') ? closeForm() : noMay(), orderList: orderForm,
  ordBill: id => may('sale') ? ordBill(id) : noMay(), ordNo: id => { if (may('sale') && confirm(T('This order is refused. Continue?'))) { Online.set(id, 'no'); render(); } }, ordWa: id => { const o = ordOf(id); wa(o.data.phone, hello(o.data.name) + `${T('Order')} #${o.no}\n` + o.data.items.map(i => i.n + ' × ' + i.q).join('\n') + `\n${T('Total')}: *${money(o.data.total)}*\n\n` + T('We got your order and are getting it ready.')); }
});
Object.assign(OWN, {
  offT: () => { OFFT = !OFFT; keepY(); }, many: manyForm, delMany: delManyForm, idel: () => { const u = usedItem(ARG); if (!u && !confirm(T('Are you sure? This will be deleted.'))) return; if (!dropItem(ARG)) return; toast('Deleted'); go('stock'); },
  sellNew: () => quickItem('bought', p => { QRY = ''; pickItem(p.id); keepY(); }, QRY.trim()), makeNew: () => quickItem('made', p => makeForm(p.id)),
  excelIn, backup, move: () => moveForm(''), iphoto: () => photoForm(ARG), ivar: () => varForm(ARG), brAdd: () => brForm(null), brEdit: id => brForm(id),
  stEdit: staffForm, stNew: staffNew, stPw: id => openForm(T('New password'), [{ k: 'pw', l: 'Password (6 or more)', req: true }], {}, v => { hubFn({ action: 'reset_password', user_id: id, password: v.pw }).then(() => { closeSheet(); toast('Saved'); }).catch(e => alert(e.message)); return false; }),
  stOn: id => { const m = STAFF.mem.find(x => x.user_id === id); hubFn({ action: 'set_active', user_id: id, active: !m.is_active }).then(() => { toast('Saved'); loadStaff(); }).catch(e => alert(e.message)); },
  rep: k => go('rep', k), repDates: () => { const k = ARG; periodSheet(T('Change dates'), (a, b) => { RP = { k, a, b }; render(); }); }, repPrint, repExcel,
  stSet: storeForm, stOpen: () => DEMO ? demoStore() : window.open(QshStore.link(Online.shop().slug)), stShare: () => { const u = QshStore.link(Online.shop().slug); window.open('https://wa.me/?text=' + encodeURIComponent(`*${shop()}*\n${T('Order from our shop online')}:\n${u}`)); }, stCopy: () => navigator.clipboard.writeText(QshStore.link(Online.shop().slug)).then(() => toast('Link copied')).catch(() => prompt('', QshStore.link(Online.shop().slug)))
});
if (!window.ES_TEST) hubBoot();
