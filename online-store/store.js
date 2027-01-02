/* Online store ka app wala hissa. Saari apps ka ek hi code (Irum, 1 Jan 2027); gahak ka safha: online-store/?s=<slug>, SQL 040.
   const st = QshStore({ sb, bid, code })
   await st.shop()                         apni dukan ki row { slug, is_on, data } ya null
   await st.saveShop({ slug, is_on, data: { name, phone, address, note } })   sirf malik; slug kisi aur ka ho to Error('taken')
   await st.publish(items)                 items = [{ id, n, r, c, s, g, v, u, ph }] : naam, rate, category, 1/0 maujood, size ka group aur naam, unit, photo (data URL). Sirf badli hui bhejta hai.
   await st.orders()                       aakhri 100 order [{ id, no, status: new|done|no, data: { name, phone, address, note, items: [{ id, n, q, r }], total }, created_at }]
   await st.setOrder(id, status)           QshStore.link(slug) = gahak wala link; QshStore.slug(naam) = naam se link ka hissa */
window.QshStore = (function () {
  'use strict';
  var root = new URL('.', document.currentScript.src).href;
  function hash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36) + s.length; }
  var must = function (r) { if (r.error) throw r.error; return r.data; };
  function make(o) {
    var LK = 'qsh_store_pub_' + o.code + '_' + o.bid, me = { business_id: o.bid, module_code: o.code }, mine = function (q) { return q.eq('business_id', o.bid).eq('module_code', o.code); }, busy = false;
    return {
      shop: async function () { return must(await mine(o.sb.from('online_store_shops').select('slug,is_on,data')).maybeSingle()); },
      saveShop: async function (x) { var r = await o.sb.from('online_store_shops').upsert(Object.assign({}, me, { slug: x.slug, is_on: !!x.is_on, data: x.data, updated_at: new Date().toISOString() }), { onConflict: 'business_id,module_code' }); if (r.error) throw r.error.code === '23505' ? new Error('taken') : r.error; },
      publish: async function (items) {
        if (busy) return; busy = true;
        try {
          var was = null, now = {}, up = []; try { was = JSON.parse(localStorage.getItem(LK)); } catch (e) { }
          if (!was) { was = {}; for (var f = 0; ; f += 1000) { var a = must(await mine(o.sb.from('online_store_items').select('item_id')).order('item_id').range(f, f + 999)); a.forEach(function (r) { was[r.item_id] = ''; }); if (a.length < 1000) break; } }
          items.forEach(function (i) { var d = { n: i.n, r: i.r, c: i.c || '', s: i.s ? 1 : 0, g: i.g || '', v: i.v || '', u: i.u || '' }, ph = i.ph || null, h = hash(JSON.stringify(d) + (ph || '')); now[i.id] = h; if (was[i.id] !== h) up.push(Object.assign({ item_id: i.id, data: d, photo: ph }, me)); });
          var gone = Object.keys(was).filter(function (k) { return !(k in now); }), keep = function () { try { localStorage.setItem(LK, JSON.stringify(was)); } catch (e) { } };
          for (var i = 0; i < up.length; i += 40) { var part = up.slice(i, i + 40); must(await o.sb.from('online_store_items').upsert(part, { onConflict: 'business_id,module_code,item_id' })); part.forEach(function (r) { was[r.item_id] = now[r.item_id]; }); keep(); }
          for (i = 0; i < gone.length; i += 80) { part = gone.slice(i, i + 80); must(await mine(o.sb.from('online_store_items').delete()).in('item_id', part)); part.forEach(function (k) { delete was[k]; }); keep(); }
          keep(); return up.length + gone.length;
        } finally { busy = false; }
      },
      orders: async function () { return must(await mine(o.sb.from('online_store_orders').select('id,no,status,data,created_at')).order('created_at', { ascending: false }).limit(100)); },
      setOrder: async function (id, st) { must(await mine(o.sb.from('online_store_orders').update({ status: st })).eq('id', id)); }
    };
  }
  make.link = function (s) { return root + '?s=' + s; };
  make.slug = function (n) { return String(n || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, ''); };
  return make;
})();
