-- 012: Silver Jewellers module (hub code ss, table silver_jewellers_records, photos bucket silver-jewellery-photos). 8 Dec 2026.
-- Purani app (qureshisoftwarehub/silver-store) sirf demo online store thi (data browser mein). Us ko haath nahi lagaya.
-- Har cheez ek row: kind = product | order | setting (dukaan ki setting + public store link ka tok).
-- Access: apna business + ss license chalu. Staff: products aur orders; setting sirf malik badle.
-- Grahak ka online store (bina login): silver_jewellers_shop(tok), silver_jewellers_order(tok, order), silver_jewellers_track(tok, no, phone).

update public.hub_modules set name = 'Silver Jewellers', table_prefix = 'silver_jewellers_', app_url = 'silver-jewellers/' where code = 'ss';

create or replace function public.silver_jewellers_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('ss');
$$;
create or replace function public.silver_jewellers_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.silver_jewellers_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.silver_jewellers_ok(uuid), public.silver_jewellers_owner(uuid) from public, anon;
grant execute on function public.silver_jewellers_ok(uuid), public.silver_jewellers_owner(uuid) to authenticated;

create table public.silver_jewellers_records (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('product','order','setting')),
  data        jsonb not null default '{}'::jsonb,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  constraint silver_jewellers_records_size check (pg_column_size(data) < 100000)
);
create index silver_jewellers_records_business_idx on public.silver_jewellers_records (business_id, kind, created_at);
create unique index silver_jewellers_records_setting_one on public.silver_jewellers_records (business_id) where kind = 'setting';
create index silver_jewellers_records_tok_idx on public.silver_jewellers_records ((data->>'tok')) where kind = 'setting';

alter table public.silver_jewellers_records enable row level security;

create policy silver_jewellers_select on public.silver_jewellers_records for select to authenticated
  using ((select public.silver_jewellers_ok(business_id)));
create policy silver_jewellers_insert on public.silver_jewellers_records for insert to authenticated
  with check ((select public.silver_jewellers_ok(business_id))
              and ((select public.silver_jewellers_owner(business_id)) or kind in ('product','order')));
create policy silver_jewellers_update on public.silver_jewellers_records for update to authenticated
  using ((select public.silver_jewellers_ok(business_id))
         and ((select public.silver_jewellers_owner(business_id)) or kind in ('product','order')))
  with check ((select public.silver_jewellers_ok(business_id))
              and ((select public.silver_jewellers_owner(business_id)) or kind in ('product','order')));
-- DELETE policy nahi: mitana = deleted_at (update)

revoke all on public.silver_jewellers_records from anon;
grant select, insert, update on public.silver_jewellers_records to authenticated;

create or replace function public.silver_jewellers_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger silver_jewellers_touch before update on public.silver_jewellers_records for each row execute function public.silver_jewellers_touch();

-- Store ka link chalu? (business + ss license chalu, aur malik ne store band na kiya ho)
create or replace function public.silver_jewellers_live(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.hub_businesses x join public.hub_licenses l on l.business_id = x.id and l.module_code = 'ss'
                 where x.id = b and x.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date);
$$;
revoke execute on function public.silver_jewellers_live(uuid) from public, anon, authenticated;

-- Public store: setting (sirf dikhane wali cheezein) + products
create or replace function public.silver_jewellers_shop(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.silver_jewellers_records; bname text; prods jsonb;
begin
  if tok is null or length(tok) < 16 then return null; end if;
  select * into s from public.silver_jewellers_records where kind = 'setting' and data->>'tok' = tok limit 1;
  if s.id is null or not public.silver_jewellers_live(s.business_id) then return null; end if;
  if coalesce((s.data->>'closed')::boolean, false) then return jsonb_build_object('closed', true, 'name', s.data->>'name', 'wa', s.data->>'wa'); end if;
  select name into bname from public.hub_businesses where id = s.business_id;
  select coalesce(jsonb_agg(p.data || jsonb_build_object('id', p.id) order by coalesce((p.data->>'pos')::numeric, 0), p.created_at desc), '[]'::jsonb) into prods
    from public.silver_jewellers_records p
   where p.business_id = s.business_id and p.kind = 'product' and p.deleted_at is null and not coalesce((p.data->>'hidden')::boolean, false);
  return (s.data - 'tok' - 'seq' - 'code' - 'off' - 'min') || jsonb_build_object('hasCode', coalesce(trim(s.data->>'code'),'') <> '', 'name', coalesce(nullif(s.data->>'name',''), bname), 'products', prods);
end $$;

-- Discount code (22 Dec): code store ke data mein nahi jata; grahak likhe to yahan check hota hai. Ghalat code par null.
create or replace function public.silver_jewellers_code(tok text, code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.silver_jewellers_records;
begin
  if $1 is null or length($1) < 16 or coalesce(trim($2),'') = '' then return null; end if;
  select * into s from public.silver_jewellers_records r where r.kind = 'setting' and r.data->>'tok' = $1 limit 1;
  if s.id is null or not public.silver_jewellers_live(s.business_id) or coalesce((s.data->>'closed')::boolean, false) then return null; end if;
  if upper(trim($2)) <> upper(trim(coalesce(s.data->>'code',''))) then return null; end if;
  return jsonb_build_object('off', s.data->'off', 'min', s.data->'min');
end $$;
revoke execute on function public.silver_jewellers_code(text, text) from public;
grant execute on function public.silver_jewellers_code(text, text) to anon, authenticated;

-- Order: qeemat server par dobara banti hai (grahak ki bheji qeemat par bharosa nahi)
create or replace function public.silver_jewellers_order(tok text, o jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.silver_jewellers_records; st jsonb; p public.silver_jewellers_records; l jsonb; items jsonb := '[]'::jsonb;
  rate numeric; perg numeric; base numeric; price numeric; fin numeric; eng numeric; qty int; sub numeric := 0; disc numeric := 0;
  del numeric := 0; gift numeric := 0; tot numeric; stock numeric; seq int; no text; phone text; n int; code text; fins jsonb;
begin
  if tok is null or length(tok) < 16 then return jsonb_build_object('ok', false, 'err', 'link'); end if;
  select * into s from public.silver_jewellers_records where kind = 'setting' and data->>'tok' = tok limit 1 for update;
  if s.id is null or not public.silver_jewellers_live(s.business_id) or coalesce((s.data->>'closed')::boolean, false) then
    return jsonb_build_object('ok', false, 'err', 'link'); end if;
  st := s.data;
  phone := regexp_replace(coalesce(o->>'phone',''), '\D', '', 'g');
  if length(coalesce(trim(o->>'name'),'')) < 2 or length(phone) < 10 or length(coalesce(trim(o->>'addr'),'')) < 3 then
    return jsonb_build_object('ok', false, 'err', 'form'); end if;
  if jsonb_typeof(o->'items') <> 'array' or jsonb_array_length(o->'items') = 0 or jsonb_array_length(o->'items') > 30 then
    return jsonb_build_object('ok', false, 'err', 'cart'); end if;
  select count(*) into n from public.silver_jewellers_records where business_id = s.business_id and kind = 'order'
     and data->>'phone' = phone and created_at > now() - interval '30 minutes';
  if n >= 3 then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  rate := greatest(coalesce((st->>'rate')::numeric, 0), 0); perg := rate / 11.664;
  eng := coalesce((st->>'eng')::numeric, 0);
  fins := coalesce(st->'fins', '[]'::jsonb);
  for l in select * from jsonb_array_elements(o->'items') loop
    begin select * into p from public.silver_jewellers_records where id = (l->>'id')::uuid and business_id = s.business_id and kind = 'product' and deleted_at is null for update;
    exception when others then p := null; end;
    if p.id is null or coalesce((p.data->>'hidden')::boolean, false) then return jsonb_build_object('ok', false, 'err', 'gone'); end if;
    qty := least(greatest(coalesce((l->>'qty')::int, 1), 1), 50);
    stock := coalesce((p.data->>'st')::numeric, 0);
    if stock < qty then return jsonb_build_object('ok', false, 'err', 'stock', 'name', p.data->>'n'); end if;
    if coalesce((p.data->>'fixed')::numeric, 0) > 0 then base := (p.data->>'fixed')::numeric;
    else base := round((coalesce((p.data->>'g')::numeric,0) * perg + coalesce((p.data->>'mk')::numeric,0)) / 10) * 10; end if;
    price := case when coalesce((p.data->>'sale')::numeric,0) > 0 then round(base * (1 - (p.data->>'sale')::numeric / 100) / 10) * 10 else base end;
    select coalesce((f->>'c')::numeric, 0) into fin from jsonb_array_elements(fins) f where f->>'n' = l->>'fin' limit 1;
    fin := coalesce(fin, 0);
    price := price + fin + case when coalesce(trim(l->>'txt'),'') <> '' and coalesce((p.data->>'pz')::boolean,false) then eng else 0 end;
    sub := sub + price * qty;
    items := items || jsonb_build_object('id', p.id, 'n', p.data->>'n', 'qty', qty, 'price', price, 'size', left(coalesce(l->>'size',''),20),
                                         'fin', left(coalesce(l->>'fin',''),40), 'txt', left(coalesce(l->>'txt',''),20), 'g', p.data->'g');
    update public.silver_jewellers_records set data = jsonb_set(data, '{st}', to_jsonb(stock - qty)) where id = p.id;
  end loop;
  code := upper(trim(coalesce(o->>'code','')));
  if code <> '' and code = upper(coalesce(st->>'code','')) and sub >= coalesce((st->>'min')::numeric,0) then
    disc := round(sub * coalesce((st->>'off')::numeric,0) / 100); else code := ''; end if;
  if sub < coalesce(nullif(st->>'free','')::numeric, 1e12) then del := coalesce((st->>'del')::numeric, 0); end if;
  if coalesce((o->>'gift')::boolean, false) then gift := coalesce((st->>'gift')::numeric, 0); end if;
  tot := sub - disc + del + gift;
  seq := coalesce((st->>'seq')::int, 1000) + 1;
  update public.silver_jewellers_records set data = jsonb_set(data, '{seq}', to_jsonb(seq)) where id = s.id;
  no := 'SJ-' || seq;
  insert into public.silver_jewellers_records (business_id, kind, data, created_by)
  values (s.business_id, 'order', jsonb_build_object('no', no, 'st', 0, 'items', items, 'sub', sub, 'disc', disc, 'code', code, 'del', del,
     'gift', gift, 'gmsg', left(coalesce(o->>'gmsg',''),200), 'total', tot, 'name', left(trim(o->>'name'),60), 'phone', phone,
     'city', left(coalesce(o->>'city',''),60), 'addr', left(trim(o->>'addr'),200), 'pay', left(coalesce(o->>'pay',''),30),
     'note', left(coalesce(o->>'note',''),300), 'web', true, 'at', now()), null);
  return jsonb_build_object('ok', true, 'no', no, 'items', items, 'sub', sub, 'disc', disc, 'del', del, 'gift', gift, 'total', tot);
end $$;

-- Order track: order number + phone dono milne chahiye
create or replace function public.silver_jewellers_track(tok text, no text, phone text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.silver_jewellers_records; r public.silver_jewellers_records; ph text;
begin
  if tok is null or length(tok) < 16 then return null; end if;
  select * into s from public.silver_jewellers_records where kind = 'setting' and data->>'tok' = tok limit 1;
  if s.id is null or not public.silver_jewellers_live(s.business_id) then return null; end if;
  ph := right(regexp_replace(coalesce(phone,''), '\D', '', 'g'), 10);
  if length(ph) < 10 then return jsonb_build_object('found', false); end if;
  select * into r from public.silver_jewellers_records where business_id = s.business_id and kind = 'order' and deleted_at is null
     and upper(data->>'no') = upper(trim(no)) and right(data->>'phone', 10) = ph limit 1;
  if r.id is null then return jsonb_build_object('found', false); end if;
  return jsonb_build_object('found', true, 'no', r.data->>'no', 'st', r.data->'st', 'total', r.data->'total', 'at', r.created_at);
end $$;

revoke execute on function public.silver_jewellers_shop(text), public.silver_jewellers_order(text, jsonb), public.silver_jewellers_track(text, text, text) from public;
grant execute on function public.silver_jewellers_shop(text), public.silver_jewellers_order(text, jsonb), public.silver_jewellers_track(text, text, text) to anon, authenticated;

-- ============ Photos: public bucket "silver-jewellery-photos" (store mein sab dekh sakein), rasta <business_id>/<file>.jpg ============
create or replace function public.silver_jewellers_path_ok(path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.hub_has_module('ss') and split_part(path, '/', 1) = public.hub_my_business_id()::text;
$$;
revoke execute on function public.silver_jewellers_path_ok(text) from public, anon;
grant execute on function public.silver_jewellers_path_ok(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('silver-jewellery-photos', 'silver-jewellery-photos', true, 1048576, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy silver_jewellers_photos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'silver-jewellery-photos' and public.silver_jewellers_path_ok(name));
create policy silver_jewellers_photos_upd on storage.objects for update to authenticated
  using (bucket_id = 'silver-jewellery-photos' and public.silver_jewellers_path_ok(name))
  with check (bucket_id = 'silver-jewellery-photos' and public.silver_jewellers_path_ok(name));
create policy silver_jewellers_photos_del on storage.objects for delete to authenticated
  using (bucket_id = 'silver-jewellery-photos' and public.silver_jewellers_path_ok(name));
create policy silver_jewellers_photos_sel on storage.objects for select to authenticated
  using (bucket_id = 'silver-jewellery-photos' and public.silver_jewellers_path_ok(name));

-- 22 Dec 2026 (Irum): demo / 12345 ke namoona store ka data roz raat 12 baje (Pakistan) apni asli haalat par.
-- Store ka link khula hai, is liye koi bhi us par order de sakta hai (order banta hai, stock ghatta hai): wo sab saaf.
-- SIRF is_demo wala business (aur us mein bhi sirf wo jis ka store token demochandnisilver2026 hai); asli client aur 7 din wale demo nahi.
-- Namoona badalna ho to neeche wali list badal kar function dobara chalayein, warna raat ko purana wapas aa jayega.
create or replace function public.silver_jewellers_demo_reset()
returns void language plpgsql security definer set search_path = '' as $fn$
declare
  b uuid;
  seed jsonb := $seed$[
{"id":"49cdb7f6-4f62-47dc-a91f-952585cbcd6d","kind":"order","created_at":"2026-11-30T09:51:03.064028+00:00","data":{"no":"SJ-1006","st":4,"del":250,"pay":"JazzCash","addr":"Cantt","city":"Sialkot","name":"Kamran Ali","items":[{"n":"Ayat-ul-Kursi Pendant","qty":1,"price":2900}],"phone":"03124443322","total":3150}},
{"id":"b897f160-194d-4235-8518-5a49cb3508d1","kind":"order","created_at":"2026-12-03T09:51:03.064028+00:00","data":{"no":"SJ-1001","st":3,"del":250,"pay":"Cash on delivery","addr":"House 45, Model Town","city":"Lahore","name":"Ayesha Khan","items":[{"n":"Jhumki Earrings","qty":1,"price":3800}],"phone":"03011234567","total":4050}},
{"id":"5f12e3a9-b7e6-4b3a-9c21-7ed49802dd9a","kind":"order","created_at":"2026-12-06T09:51:03.064028+00:00","data":{"no":"SJ-1002","st":2,"del":250,"pay":"JazzCash","addr":"Flat 7, Gulshan Block 5","city":"Karachi","name":"Bilal Ahmed","items":[{"n":"Aqeeq Gents Ring","qty":1,"size":"10","price":4900}],"phone":"03214567890","total":5150}},
{"id":"07c8a204-f2fe-432e-a697-92f6831855c9","kind":"order","created_at":"2026-12-08T09:51:03.064028+00:00","data":{"no":"SJ-1003","st":1,"del":250,"pay":"Easypaisa","addr":"Street 4, Peoples Colony","city":"Faisalabad","gift":300,"gmsg":"Happy Birthday!","name":"Sana Iqbal","items":[{"n":"Name Necklace","qty":1,"txt":"Sana","price":3900},{"n":"Classic Ladies Ring","qty":1,"size":"7","price":2600}],"phone":"03335556677","total":7050}},
{"id":"f77587e7-4c34-4ce5-88bc-e16b2e55aa43","kind":"order","created_at":"2026-12-09T07:51:03.064028+00:00","data":{"no":"SJ-1004","st":0,"del":0,"pay":"Cash on delivery","addr":"Near Ghanta Ghar","city":"Multan","name":"Usman Tariq","items":[{"n":"Kada Bracelet","qty":1,"price":11600}],"phone":"03451239876","total":11600}},
{"id":"17ad28ec-f007-4731-81be-68c6663b24f5","kind":"order","created_at":"2026-12-09T09:11:03.064028+00:00","data":{"no":"SJ-1005","st":0,"del":250,"pay":"Cash on delivery","addr":"G-11/2","city":"Islamabad","name":"Hina Shah","items":[{"n":"Payal Pair","qty":1,"price":9500}],"phone":"03007778899","total":9750}},
{"id":"09d55d39-e37b-48cd-b5a1-3884dc05102a","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Rings","d":"Simple and elegant daily wear ring.","g":4.5,"n":"Classic Ladies Ring","mk":600,"nw":true,"st":12,"sz":["6","7","8"]}},
{"id":"2f00d7f0-a7dd-4c6a-819b-7fae1a1facc2","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Aqeeq & Stones","d":"Yemeni aqeeq stone, heavy band.","g":9,"n":"Aqeeq Gents Ring","mk":900,"pz":true,"st":6,"sz":["9","10","11"]}},
{"id":"37de8e82-cc7a-4eba-bffb-4a5ab5a14e3b","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Earrings","d":"Traditional jhumki with small bells.","g":7,"n":"Jhumki Earrings","mk":800,"st":8,"sale":10}},
{"id":"44737b00-7297-416e-bbb0-64453d503f13","kind":"setting","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"wa":"03001234567","del":250,"eng":800,"min":3000,"off":10,"pay":"Cash on delivery, JazzCash, Easypaisa","seq":1006,"tok":"demochandnisilver2026","addr":"Shop 12, Anarkali Bazaar, Lahore","code":"EID10","fins":[{"c":0,"n":"Plain silver"},{"c":400,"n":"Rhodium plated"},{"c":0,"n":"Oxidised"},{"c":900,"n":"Gold plated"}],"free":10000,"gift":300,"name":"Chandni Silver","rate":5200,"about":"Pure 925 silver jewellery, made in Lahore.","hours":"11am - 9pm","closed":false,"policy":"We deliver all over Pakistan by courier. You can exchange a piece within 7 days if it is unused and in its box."}},
{"id":"5ec29e7a-c00c-4e1e-a869-9cf4b32f45c5","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Necklaces","d":"Your name in English or Urdu.","g":6,"n":"Name Necklace","mk":1200,"pz":true,"st":15}},
{"id":"6c0121f5-5d31-4bc8-b80f-8a4f9c6c73de","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Sets","d":"Necklace + earrings + tikka, gold plated.","n":"Bridal Silver Set","nw":true,"st":1,"fixed":28500}},
{"id":"7e474947-520a-42a4-b0f8-7a31ea831720","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Payal","d":"Ghungroo payal, one pair.","g":18,"n":"Payal Pair","mk":1500,"st":4}},
{"id":"b325c1fe-6ee2-4345-9200-028e121bb7f0","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Bracelets","d":"Solid kada for men.","g":22,"n":"Kada Bracelet","mk":1800,"st":2}},
{"id":"bb7d27cb-4a59-457c-8d53-7df647b02acd","kind":"product","created_at":"2026-12-09T09:51:03.064028+00:00","data":{"c":"Islamic","d":"With 18 inch chain.","g":5,"n":"Ayat-ul-Kursi Pendant","mk":700,"st":10}}
]$seed$::jsonb;
begin
  select x.id into b from public.hub_businesses x
    join public.silver_jewellers_records r on r.business_id = x.id and r.kind = 'setting' and r.data->>'tok' = 'demochandnisilver2026'
   where x.is_demo and not x.is_trial limit 1;
  if b is null then return; end if;
  delete from public.silver_jewellers_records r
   where r.business_id = b and r.id not in (select (s->>'id')::uuid from jsonb_array_elements(seed) s);
  update public.silver_jewellers_records r
     set data = s->'data', kind = s->>'kind', created_at = (s->>'created_at')::timestamptz, deleted_at = null
    from jsonb_array_elements(seed) s
   where r.id = (s->>'id')::uuid and r.business_id = b
     and (r.data is distinct from s->'data' or r.kind <> s->>'kind' or r.deleted_at is not null);
  insert into public.silver_jewellers_records (id, business_id, kind, data, created_by, created_at)
  select (s->>'id')::uuid, b, s->>'kind', s->'data', null, (s->>'created_at')::timestamptz from jsonb_array_elements(seed) s
  on conflict (id) do nothing;
end $fn$;
revoke all on function public.silver_jewellers_demo_reset() from public, anon, authenticated;
create extension if not exists pg_cron;
-- 19:00 UTC = raat 12 baje Pakistan
select cron.schedule('silver-jewellers-demo-reset', '0 19 * * *', 'select public.silver_jewellers_demo_reset()');
