-- 014 (9 Dec 2026, Irum): (1) har module ke andar Super Admin ka "Clients" view
-- (kitne client, kis ne aakhri dafa kab kholi, aakhri entry kab), (2) demo / 12345 dobara chalu.

-- (1a) Kaun sa module kis login ne kab khola (Hub Home se module kholne par)
create table if not exists public.hub_module_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  module_code text not null references public.hub_modules(code),
  last_open_at timestamptz not null default now(),
  open_count integer not null default 1,
  primary key (user_id, module_code)
);
alter table public.hub_module_usage enable row level security;
drop policy if exists hub_module_usage_admin on public.hub_module_usage;
create policy hub_module_usage_admin on public.hub_module_usage for select using (public.hub_is_super_admin());

create or replace function public.hub_module_opened(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare bid uuid;
begin
  select business_id into bid from public.hub_members where user_id = auth.uid() and is_active;
  if bid is null or not exists (select 1 from public.hub_modules where code = p_code) then return; end if;
  insert into public.hub_module_usage (user_id, business_id, module_code) values (auth.uid(), bid, p_code)
  on conflict (user_id, module_code) do update
    set last_open_at = now(), open_count = public.hub_module_usage.open_count + 1, business_id = excluded.business_id;
end $$;
revoke all on function public.hub_module_opened(text) from public, anon;
grant execute on function public.hub_module_opened(text) to authenticated;

-- (1b) Super Admin: ek module ke saare clients ka khulasa (sirf ginti aur waqt, client ka data nahi)
-- Har module ki tables khud dhoondta hai (hub_modules.table_prefix + business_id column),
-- is liye naye module ke liye kuch likhna nahi parta.
create or replace function public.hub_module_admin(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pre text; t record; ts text; q text;
begin
  if not public.hub_is_super_admin() then raise exception 'Not allowed'; end if;
  select table_prefix into pre from public.hub_modules where code = p_code;
  if pre is null then raise exception 'Module not found'; end if;

  create temp table if not exists pg_temp._hma (business_id uuid, n bigint, last_at timestamptz) on commit drop;
  truncate pg_temp._hma;
  for t in
    select c.table_name from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = 'public' and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and c.column_name = 'business_id'
      and left(c.table_name, length(pre)) = pre
  loop
    select string_agg(format('%I', column_name), ', ') into ts from information_schema.columns
     where table_schema = 'public' and table_name = t.table_name and data_type like 'timestamp%'
       and column_name in ('created_at', 'updated_at', 'edited_at', 'recorded_at', 'synced_at');
    q := format('insert into pg_temp._hma select business_id, count(*), max(%s) from public.%I group by business_id',
                case when ts is null then 'null::timestamptz' when ts like '%,%' then 'greatest(' || ts || ')' else ts end, t.table_name);
    execute q;
  end loop;

  return jsonb_build_object(
    'code', p_code,
    'name', (select name from public.hub_modules where code = p_code),
    'clients', coalesce((
      select jsonb_agg(x order by x->>'last_any' desc nulls last) from (
        select jsonb_build_object(
          'id', b.id, 'name', b.name, 'owner_name', b.owner_name, 'phone', b.phone, 'city', b.city,
          'trial', b.is_trial, 'demo', b.is_demo, 'active', b.is_active,
          'lic_on', l.is_enabled, 'expires_on', l.expires_on, 'fee', l.fee_amount, 'plan', l.plan,
          'entries', coalesce(h.n, 0), 'last_entry', h.last_at,
          'last_open', u.last_open, 'opens', coalesce(u.opens, 0),
          'last_login', mm.last_login, 'logins', coalesce(mm.logins, '[]'::jsonb),
          'last_any', greatest(h.last_at, u.last_open)
        ) x
        from public.hub_licenses l
        join public.hub_businesses b on b.id = l.business_id
        left join (select business_id, sum(n) n, max(last_at) last_at from pg_temp._hma group by business_id) h on h.business_id = b.id
        left join (select business_id, max(last_open_at) last_open, sum(open_count) opens from public.hub_module_usage where module_code = p_code group by business_id) u on u.business_id = b.id
        left join lateral (
          select max(m.last_seen_at) last_login,
                 jsonb_agg(jsonb_build_object('username', m.username, 'name', m.full_name, 'role', m.role, 'active', m.is_active,
                   'last_seen', m.last_seen_at, 'last_open', mu.last_open_at) order by m.role, m.created_at) logins
          from public.hub_members m
          left join public.hub_module_usage mu on mu.user_id = m.user_id and mu.module_code = p_code
          where m.business_id = b.id
        ) mm on true
        where l.module_code = p_code
      ) s), '[]'::jsonb)
  );
end $$;
revoke all on function public.hub_module_admin(text) from public, anon;
grant execute on function public.hub_module_admin(text) to authenticated;

-- (2) Demo account dobara: username demo, password 12345 (Irum ne chuna), malik (owner) taake har feature dikhe.
-- Har module mein demo ka data sirf phone par namoona hota hai (online kuch save nahi). Logins/password badalna band (hub-admin).
update public.hub_members set is_active = true, role = 'owner'
 where username = 'demo';
update public.hub_businesses set is_active = true where is_demo;
update auth.users set encrypted_password = extensions.crypt('12345', extensions.gen_salt('bf')), updated_at = now()
 where id = (select user_id from public.hub_members where username = 'demo');
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, m.code, 'yearly', 0, '2099-12-31' from public.hub_businesses b cross join public.hub_modules m
 where b.is_demo on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';

-- (2b) Silver Jewellers ka namoona (farzi) online store demo business ke liye (store link chalta hai).
-- Panel mein demo ki tabdeeliyan sirf phone par (silver-jewellers/index.html sjDemo).
do $$
declare bid uuid := (select id from public.hub_businesses where is_demo limit 1);
begin
  if bid is null or exists (select 1 from public.silver_jewellers_records where business_id = bid) then return; end if;
  insert into public.silver_jewellers_records (business_id, kind, data) values
  (bid, 'setting', jsonb_build_object('name','Chandni Silver','tok','demochandnisilver2026','rate',5200,'del',250,'free',10000,'gift',300,'eng',800,
     'fins', '[{"n":"Plain silver","c":0},{"n":"Rhodium plated","c":400},{"n":"Oxidised","c":0},{"n":"Gold plated","c":900}]'::jsonb,
     'pay','Cash on delivery, JazzCash, Easypaisa','code','EID10','off',10,'min',3000,
     'policy','We deliver all over Pakistan by courier. You can exchange a piece within 7 days if it is unused and in its box.',
     'about','Pure 925 silver jewellery, made in Lahore.','addr','Shop 12, Anarkali Bazaar, Lahore','hours','11am - 9pm','wa','03001234567','closed',false,'seq',1006)),
  (bid, 'product', '{"n":"Classic Ladies Ring","c":"Rings","g":4.5,"mk":600,"st":12,"sz":["6","7","8"],"d":"Simple and elegant daily wear ring.","nw":true}'),
  (bid, 'product', '{"n":"Aqeeq Gents Ring","c":"Aqeeq & Stones","g":9,"mk":900,"st":6,"sz":["9","10","11"],"d":"Yemeni aqeeq stone, heavy band.","pz":true}'),
  (bid, 'product', '{"n":"Jhumki Earrings","c":"Earrings","g":7,"mk":800,"st":8,"d":"Traditional jhumki with small bells.","sale":10}'),
  (bid, 'product', '{"n":"Name Necklace","c":"Necklaces","g":6,"mk":1200,"st":15,"d":"Your name in English or Urdu.","pz":true}'),
  (bid, 'product', '{"n":"Payal Pair","c":"Payal","g":18,"mk":1500,"st":4,"d":"Ghungroo payal, one pair."}'),
  (bid, 'product', '{"n":"Ayat-ul-Kursi Pendant","c":"Islamic","g":5,"mk":700,"st":10,"d":"With 18 inch chain."}'),
  (bid, 'product', '{"n":"Kada Bracelet","c":"Bracelets","g":22,"mk":1800,"st":2,"d":"Solid kada for men."}'),
  (bid, 'product', '{"n":"Bridal Silver Set","c":"Sets","fixed":28500,"st":1,"d":"Necklace + earrings + tikka, gold plated.","nw":true}');
  insert into public.silver_jewellers_records (business_id, kind, data, created_at) values
  (bid, 'order', '{"no":"SJ-1001","name":"Ayesha Khan","phone":"03011234567","city":"Lahore","addr":"House 45, Model Town","items":[{"n":"Jhumki Earrings","qty":1,"price":3800}],"del":250,"pay":"Cash on delivery","total":4050,"st":3}', now() - interval '6 days'),
  (bid, 'order', '{"no":"SJ-1002","name":"Bilal Ahmed","phone":"03214567890","city":"Karachi","addr":"Flat 7, Gulshan Block 5","items":[{"n":"Aqeeq Gents Ring","size":"10","qty":1,"price":4900}],"del":250,"pay":"JazzCash","total":5150,"st":2}', now() - interval '3 days'),
  (bid, 'order', '{"no":"SJ-1003","name":"Sana Iqbal","phone":"03335556677","city":"Faisalabad","addr":"Street 4, Peoples Colony","items":[{"n":"Name Necklace","txt":"Sana","qty":1,"price":3900},{"n":"Classic Ladies Ring","size":"7","qty":1,"price":2600}],"gift":300,"gmsg":"Happy Birthday!","del":250,"pay":"Easypaisa","total":7050,"st":1}', now() - interval '1 day'),
  (bid, 'order', '{"no":"SJ-1004","name":"Usman Tariq","phone":"03451239876","city":"Multan","addr":"Near Ghanta Ghar","items":[{"n":"Kada Bracelet","qty":1,"price":11600}],"del":0,"pay":"Cash on delivery","total":11600,"st":0}', now() - interval '2 hours'),
  (bid, 'order', '{"no":"SJ-1005","name":"Hina Shah","phone":"03007778899","city":"Islamabad","addr":"G-11/2","items":[{"n":"Payal Pair","qty":1,"price":9500}],"del":250,"pay":"Cash on delivery","total":9750,"st":0}', now() - interval '40 minutes'),
  (bid, 'order', '{"no":"SJ-1006","name":"Kamran Ali","phone":"03124443322","city":"Sialkot","addr":"Cantt","items":[{"n":"Ayat-ul-Kursi Pendant","qty":1,"price":2900}],"del":250,"pay":"JazzCash","total":3150,"st":4}', now() - interval '9 days');
end $$;
