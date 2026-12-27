-- 037: Mobile Repairing Shop module (hub code mr, table mobile_repairing_shop_records). 28 Dec 2026. Naam Irum ne manzoor kiya.
-- Repairing ki dukan jahan malik ke kai ustad hon. Folder mobile-repairing-shop/. Ek table: kind + id + data jsonb. kinds:
--   customer, item, sale, ret, payment, repair (mobile: kharabi, taala, ustad workerId, halat, lage hue parts, dead risk), bill (id = repair ki id: raqam aur link ka tok),
--   supplier, stockin (BAGHAIR rate), adjust, worker (naam, phone), setting ('main', aur 'staff' = login kis ka hai).
--   Sirf malik: cost, spay, wearn, wpay, expense.
-- TEEN tarah ke login (setting 'staff' data.map { user_id: '*' | ustad ki id }):
--   malik = sab. Counter ('*') = sab kuch siwa malik wali cheezon ke. Ustad = SIRF apne mobile (repair, workerId = wo khud), parts ke naam, apna naam, setting.
--   Ustad ko customer, bill, payment server deta hi nahi. Jis ka kaam malik ne na chuna ho use kuch nahi milta.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('mr', 'Mobile Repairing Shop', 'mobile_repairing_shop_', 24, false, 'mobile-repairing-shop/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt: update public.hub_modules set is_available = true where code = 'mr';

create table public.mobile_repairing_shop_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','item','cost','sale','ret','payment','repair','bill','supplier','stockin','adjust','worker','spay','wearn','wpay','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint mobile_repairing_shop_records_size check (pg_column_size(data) < 60000)
);
create index mobile_repairing_shop_records_pull_idx on public.mobile_repairing_shop_records (business_id, updated_at);
create unique index mobile_repairing_shop_records_tok_idx on public.mobile_repairing_shop_records ((data->>'tok')) where kind = 'bill' and data->>'tok' is not null;

create function public.mobile_repairing_shop_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('mr');
$$;
-- 'owner' | '*' (counter) | ustad ki id | '' (malik ne abhi nahi chuna)
create function public.mobile_repairing_shop_job() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select case when m.role = 'owner' then 'owner' else coalesce(nullif((select r.data->'map'->>(m.user_id::text) from public.mobile_repairing_shop_records r
      where r.business_id = m.business_id and r.kind = 'setting' and r.id = 'staff' and not r.deleted), 'owner'), '') end
    from public.hub_members m where m.user_id = auth.uid() and m.is_active), '');
$$;
create function public.mobile_repairing_shop_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case j when 'owner' then '{"job":"owner"}'::jsonb when '*' then '{"job":"counter"}'::jsonb when '' then '{"job":""}'::jsonb else jsonb_build_object('job', 'ustad', 'worker', j) end
  from public.mobile_repairing_shop_job() j;
$$;
revoke execute on function public.mobile_repairing_shop_ok(uuid), public.mobile_repairing_shop_job(), public.mobile_repairing_shop_me() from public, anon;
grant execute on function public.mobile_repairing_shop_ok(uuid), public.mobile_repairing_shop_job(), public.mobile_repairing_shop_me() to authenticated;

create function public.mobile_repairing_shop_stamp() returns trigger
language plpgsql set search_path = '' as $$
declare link boolean := coalesce(current_setting('mobile_repairing_shop.link', true), '') = '1'; j text; k text; d jsonb;
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid(); new.created_at := now();
    if new.kind = 'repair' and not link then new.data := new.data - 'riskOk'; end if;
  else
    new.created_by := old.created_by; new.created_at := old.created_at;
    if new.kind = 'repair' and not link then
      j := public.mobile_repairing_shop_job();
      if j not in ('owner', '*') then
        -- Ustad: kaam ki halat, parts aur apna note hi badal sakta hai. Customer ko diya hua mobile nahi.
        if coalesce(old.data->>'status', '') in ('given', 'back') then raise exception 'job closed' using errcode = '42501'; end if;
        d := old.data;
        foreach k in array array['status','waitFor','waitNote','cant','readyDate','parts','unote','log','at'] loop
          if new.data ? k then d := jsonb_set(d, array[k], new.data->k); end if;
        end loop;
        if coalesce(d->>'status', '') not in ('got','work','wait','ready','no') then raise exception 'wrong status' using errcode = '42501'; end if;
        new.data := d; new.deleted := old.deleted;
      end if;
      -- Customer ki manzoori sirf us ke link se aati hai; manzoori ke baad us ka matn nahi badalta.
      new.data := new.data - 'riskOk';
      if old.data ? 'riskOk' then new.data := new.data || jsonb_build_object('riskOk', old.data->'riskOk', 'risk', old.data->'risk', 'riskText', old.data->'riskText'); end if;
    end if;
  end if;
  new.updated_by := auth.uid();
  new.updated_at := clock_timestamp();
  return new;
end $$;
create trigger mobile_repairing_shop_records_stamp before insert or update on public.mobile_repairing_shop_records
  for each row execute function public.mobile_repairing_shop_stamp();

alter table public.mobile_repairing_shop_records enable row level security;
create policy mobile_repairing_shop_select on public.mobile_repairing_shop_records for select to authenticated
  using ((select public.mobile_repairing_shop_ok(business_id)) and case (select public.mobile_repairing_shop_job())
    when 'owner' then true
    when '*' then kind not in ('cost','spay','wearn','wpay','expense') and (kind <> 'setting' or id = 'main')
    when '' then false
    else (kind = 'repair' and data->>'workerId' = (select public.mobile_repairing_shop_job())) or kind = 'item' or (kind = 'setting' and id = 'main') or (kind = 'worker' and id = (select public.mobile_repairing_shop_job())) end);
create policy mobile_repairing_shop_insert on public.mobile_repairing_shop_records for insert to authenticated
  with check ((select public.mobile_repairing_shop_ok(business_id)) and case (select public.mobile_repairing_shop_job())
    when 'owner' then true
    when '*' then kind in ('customer','sale','payment','repair','bill','stockin') and not deleted
    else false end);
create policy mobile_repairing_shop_update on public.mobile_repairing_shop_records for update to authenticated
  using ((select public.mobile_repairing_shop_ok(business_id)) and case (select public.mobile_repairing_shop_job())
    when 'owner' then true
    when '*' then kind in ('customer','sale','payment','repair','bill','stockin') and not deleted
    when '' then false
    else kind = 'repair' and not deleted and data->>'workerId' = (select public.mobile_repairing_shop_job()) end)
  with check ((select public.mobile_repairing_shop_ok(business_id)) and case (select public.mobile_repairing_shop_job())
    when 'owner' then true
    when '*' then kind in ('customer','sale','payment','repair','bill','stockin') and not deleted
    when '' then false
    else kind = 'repair' and not deleted and data->>'workerId' = (select public.mobile_repairing_shop_job()) end);
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)
revoke all on public.mobile_repairing_shop_records from anon;
grant select, insert, update on public.mobile_repairing_shop_records to authenticated;

-- ---------- Customer ka link (bina login): mobile-repairing-shop/status.html?t=<tok> ----------
-- Mobile dene ke 60 din baad link khatam. Customer ka naam / number, taala, IMEI, ustad, parts, laagat NAHI jate.
create function public.mobile_repairing_shop_link(tok text) returns public.mobile_repairing_shop_records
language sql stable security definer set search_path = '' as $$
  select r from public.mobile_repairing_shop_records b
    join public.mobile_repairing_shop_records r on r.business_id = b.business_id and r.kind = 'repair' and r.id = b.id and not r.deleted
    join public.hub_businesses h on h.id = b.business_id and h.is_active
    join public.hub_licenses l on l.business_id = h.id and l.module_code = 'mr' and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
   where length(tok) between 24 and 80 and b.kind = 'bill' and not b.deleted and b.data->>'tok' = tok
     and (coalesce(r.data->>'status', '') not in ('given', 'back') or r.updated_at > now() - interval '60 days') limit 1;
$$;
revoke execute on function public.mobile_repairing_shop_link(text) from public, anon, authenticated;

create function public.mobile_repairing_shop_status(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.mobile_repairing_shop_records; s jsonb; b jsonb; nm text; free boolean;
begin
  r := public.mobile_repairing_shop_link(tok);
  if r.id is null then return null; end if;
  select x.data into s from public.mobile_repairing_shop_records x where x.business_id = r.business_id and x.kind = 'setting' and x.id = 'main';
  select x.data into b from public.mobile_repairing_shop_records x where x.business_id = r.business_id and x.kind = 'bill' and x.id = r.id;
  select h.name into nm from public.hub_businesses h where h.id = r.business_id;
  free := r.data->>'warr' = 'yes';
  return jsonb_build_object('shop', coalesce(nullif(s->>'name', ''), nm), 'phone', coalesce(s->>'phone', ''),
    'no', r.data->'no', 'thing', r.data->'thing', 'brand', r.data->'brand', 'fault', r.data->'fault', 'date', r.data->'date', 'due', r.data->'due',
    'dues', (select coalesce(jsonb_agg(jsonb_build_object('old', d->'old', 'due', d->'due', 'why', d->'why')), '[]'::jsonb) from jsonb_array_elements(case when jsonb_typeof(r.data->'dues') = 'array' then r.data->'dues' else '[]'::jsonb end) d),
    'status', r.data->'status', 'waitFor', r.data->'waitFor', 'cant', coalesce(nullif(r.data->>'reason', ''), r.data->>'cant', ''), 'warr', r.data->'warr',
    'lines', case when free then '[]'::jsonb else coalesce(b->'lines', '[]'::jsonb) end, 'disc', case when free then '0'::jsonb else coalesce(b->'disc', '0'::jsonb) end,
    'paid', (select coalesce(sum(case when p.data->>'amount' ~ '^-?[0-9]+(\.[0-9]+)?$' then (p.data->>'amount')::numeric else 0 end), 0) from public.mobile_repairing_shop_records p
             where p.business_id = r.business_id and p.kind = 'payment' and not p.deleted and p.data->>'repairId' = r.id),
    'risk', r.data->'risk', 'riskText', r.data->'riskText', 'riskOk', r.data->'riskOk', 'wdays', case when r.data->>'status' = 'given' then r.data->'wdays' else 'null'::jsonb end);
end $$;

-- "Manzoor hai": ek hi dafa, waqt server ka
create function public.mobile_repairing_shop_agree(tok text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.mobile_repairing_shop_records;
begin
  r := public.mobile_repairing_shop_link(tok);
  if r.id is null or r.data->>'risk' is distinct from 'yes' or r.data->>'status' in ('given', 'back') then return false; end if;
  perform set_config('mobile_repairing_shop.link', '1', true);
  update public.mobile_repairing_shop_records x set data = x.data || jsonb_build_object('riskOk', floor(extract(epoch from clock_timestamp()) * 1000))
   where x.business_id = r.business_id and x.kind = 'repair' and x.id = r.id and not (x.data ? 'riskOk');
  perform set_config('mobile_repairing_shop.link', '', true);
  return true;
end $$;
revoke execute on function public.mobile_repairing_shop_status(text), public.mobile_repairing_shop_agree(text) from public;
grant execute on function public.mobile_repairing_shop_status(text), public.mobile_repairing_shop_agree(text) to anon, authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'mr', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
