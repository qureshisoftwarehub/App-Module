-- 040: Online store (Irum, 1 Jan 2027): dukan ka link, gahak cheezein dekh kar order bheje. Kai apps ka ek hi: module_code se alag (es, sk ...).
-- Safha: online-store/?s=<slug>. App apni cheezein khud yahan rakhti hai (online-store/store.js); gahak ko sirf naam, rate, photo aur "hai / nahi" nazar aata hai: laagat, stock ki ginti, khata NAHI.
-- Gahak tables ko haath nahi lagata, sirf 3 functions: online_store_page, online_store_photos, online_store_order. Rate server khud lagata hai.
create table public.online_store_shops (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  module_code text not null references public.hub_modules(code),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  is_on       boolean not null default false,
  last_no     integer not null default 0,
  data        jsonb not null default '{}'::jsonb check (pg_column_size(data) < 8000), -- name, phone, address, note
  updated_at  timestamptz not null default now(),
  primary key (business_id, module_code)
);
create table public.online_store_items (
  business_id uuid not null,
  module_code text not null,
  item_id     text not null check (length(item_id) between 1 and 80),
  data        jsonb not null check (pg_column_size(data) < 4000), -- n naam, r rate, c category, s (1 = hai), g / v size ka group aur naam, u unit
  photo       text check (length(photo) < 60000 and photo ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'),
  primary key (business_id, module_code, item_id),
  foreign key (business_id, module_code) references public.online_store_shops (business_id, module_code) on delete cascade
);
create table public.online_store_orders (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  module_code text not null,
  no          integer not null,
  status      text not null default 'new' check (status in ('new','done','no')),
  data        jsonb not null, -- name, phone, address, note, items [{id, n, q, r}], total
  created_at  timestamptz not null default now(),
  foreign key (business_id, module_code) references public.online_store_shops (business_id, module_code) on delete cascade
);
create index online_store_orders_shop_idx on public.online_store_orders (business_id, module_code, created_at desc);

create function public.online_store_ok(b uuid, m text) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module(m);
$$;
create function public.online_store_owner(b uuid, m text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.online_store_ok(b, m) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.online_store_ok(uuid, text), public.online_store_owner(uuid, text) from public, anon;
grant execute on function public.online_store_ok(uuid, text), public.online_store_owner(uuid, text) to authenticated;

alter table public.online_store_shops enable row level security;
alter table public.online_store_items enable row level security;
alter table public.online_store_orders enable row level security;
create policy online_store_shops_read on public.online_store_shops for select to authenticated using (public.online_store_ok(business_id, module_code));
create policy online_store_shops_add on public.online_store_shops for insert to authenticated with check (public.online_store_owner(business_id, module_code));
create policy online_store_shops_edit on public.online_store_shops for update to authenticated using (public.online_store_owner(business_id, module_code)) with check (public.online_store_owner(business_id, module_code));
-- Staff ke phone se bhi: bikne par "khatam" wahin se pata chalta hai
create policy online_store_items_all on public.online_store_items for all to authenticated using ((select public.online_store_ok(business_id, module_code))) with check ((select public.online_store_ok(business_id, module_code)));
create policy online_store_orders_read on public.online_store_orders for select to authenticated using (public.online_store_ok(business_id, module_code));
create policy online_store_orders_edit on public.online_store_orders for update to authenticated using (public.online_store_ok(business_id, module_code)) with check (public.online_store_ok(business_id, module_code));
revoke all on public.online_store_shops, public.online_store_items, public.online_store_orders from anon, authenticated;
grant select on public.online_store_shops, public.online_store_orders to authenticated;
grant insert (business_id, module_code, slug, is_on, data, updated_at), update (business_id, module_code, slug, is_on, data, updated_at) on public.online_store_shops to authenticated;
grant select, insert, update, delete on public.online_store_items to authenticated;
grant update (status) on public.online_store_orders to authenticated;

-- Khuli dukan: switch ON, account chalu, license chalu
create function public.online_store_open(s text) returns public.online_store_shops
language sql stable security definer set search_path = '' as $$
  select o from public.online_store_shops o
    join public.hub_businesses b on b.id = o.business_id and b.is_active
    join public.hub_licenses l on l.business_id = b.id and l.module_code = o.module_code and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
   where o.slug = lower(s) and o.is_on and not coalesce((l.features->>'hide_store')::boolean, false);
$$;
revoke execute on function public.online_store_open(text) from public, anon, authenticated;

create function public.online_store_page(s text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.online_store_shops;
begin
  o := public.online_store_open(s); if o.business_id is null then return null; end if;
  return jsonb_build_object('shop', o.data, 'items', (select coalesce(jsonb_agg(i.data || jsonb_build_object('id', i.item_id, 'p', i.photo is not null) order by i.data->>'c', i.data->>'n'), '[]'::jsonb)
    from public.online_store_items i where i.business_id = o.business_id and i.module_code = o.module_code));
end $$;
create function public.online_store_photos(s text, ids text[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare o public.online_store_shops;
begin
  o := public.online_store_open(s); if o.business_id is null or coalesce(array_length(ids, 1), 0) not between 1 and 24 then return '{}'::jsonb; end if;
  return (select coalesce(jsonb_object_agg(i.item_id, i.photo), '{}'::jsonb) from public.online_store_items i where i.business_id = o.business_id and i.module_code = o.module_code and i.item_id = any (ids) and i.photo is not null);
end $$;
create function public.online_store_order(s text, name text, phone text, address text, note text, items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.online_store_shops; i jsonb; d jsonb; its jsonb := '[]'::jsonb; q int; tt numeric := 0; n int; ph text := regexp_replace(coalesce(phone, ''), '[^0-9+]', '', 'g');
begin
  o := public.online_store_open(s); if o.business_id is null then return jsonb_build_object('ok', false, 'err', 'closed'); end if;
  if length(trim(coalesce(name, ''))) not between 2 and 80 then return jsonb_build_object('ok', false, 'err', 'name'); end if;
  if length(ph) not between 7 and 16 then return jsonb_build_object('ok', false, 'err', 'phone'); end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 60 then return jsonb_build_object('ok', false, 'err', 'items'); end if;
  for i in select * from jsonb_array_elements(items) loop
    if coalesce(i->>'q', '') !~ '^[1-9][0-9]{0,2}$' then return jsonb_build_object('ok', false, 'err', 'items'); end if; q := (i->>'q')::int;
    select t.data into d from public.online_store_items t where t.business_id = o.business_id and t.module_code = o.module_code and t.item_id = i->>'id';
    if d is null or coalesce((d->>'s')::int, 0) <> 1 then return jsonb_build_object('ok', false, 'err', 'gone', 'id', i->>'id'); end if;
    its := its || jsonb_build_object('id', i->>'id', 'n', d->>'n', 'q', q, 'r', (d->>'r')::numeric); tt := tt + q * (d->>'r')::numeric;
  end loop;
  update public.online_store_shops x set last_no = x.last_no + 1 where x.business_id = o.business_id and x.module_code = o.module_code returning x.last_no into n; -- saath hi qatar: ek waqt mein ek order
  if (select count(*) from public.online_store_orders r where r.business_id = o.business_id and r.module_code = o.module_code and r.created_at > now() - interval '1 hour' and r.data->>'phone' = ph) >= 4
     or (select count(*) from public.online_store_orders r where r.business_id = o.business_id and r.module_code = o.module_code and r.created_at > now() - interval '1 hour') >= 80
    then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  insert into public.online_store_orders (business_id, module_code, no, data) values (o.business_id, o.module_code, n,
    jsonb_build_object('name', trim(name), 'phone', ph, 'address', left(trim(coalesce(address, '')), 300), 'note', left(trim(coalesce(note, '')), 300), 'items', its, 'total', tt));
  return jsonb_build_object('ok', true, 'no', n, 'total', tt);
end $$;
revoke execute on function public.online_store_page(text), public.online_store_photos(text, text[]), public.online_store_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.online_store_page(text), public.online_store_photos(text, text[]), public.online_store_order(text, text, text, text, text, jsonb) to anon, authenticated;
