-- 031: Milk Shop module (hub code mk, table milk_shop_records). 24 Dec 2026. Doodh dahi ki dukan ke liye. Naam Irum ne chuna.
-- Folder milk-shop/. Ek table: kind + id + data jsonb. kinds:
--   customer (rozana ka plan samet), product, sale (counter bikri / order), daily (rozana ka doodh, id = tareekh_waqt_customer), payment,
--   supplier (gawala: naam, phone), receive (doodh ki aamad, baghair rate), make (doodh se dahi / ghee), waste (kharab), adjust (ginti theek), setting.
--   Sirf malik: cost (khareed rate, gawale ka purana baqaya), spay (gawale ko raqam), expense.
-- Offline-first: phone par, internet par sync. updated_at server lagata hai. Staff ko malik wali cheezein NAZAR BHI nahi aatin. Mitana sirf malik.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('mk', 'Milk Shop', 'milk_shop_', 20, false, 'milk-shop/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'mk';

create or replace function public.milk_shop_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('mk');
$$;
create or replace function public.milk_shop_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.milk_shop_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.milk_shop_ok(uuid), public.milk_shop_owner(uuid) from public, anon;
grant execute on function public.milk_shop_ok(uuid), public.milk_shop_owner(uuid) to authenticated;

create table if not exists public.milk_shop_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','product','cost','sale','daily','payment','supplier','receive','make','waste','adjust','spay','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint milk_shop_records_size check (pg_column_size(data) < 60000)
);
create index if not exists milk_shop_records_pull_idx on public.milk_shop_records (business_id, updated_at);

create or replace function public.milk_shop_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid(); new.created_at := now();
  else
    new.created_by := old.created_by; new.created_at := old.created_at;
  end if;
  new.updated_by := auth.uid();
  new.updated_at := clock_timestamp();
  return new;
end $$;
create trigger milk_shop_records_stamp before insert or update on public.milk_shop_records
  for each row execute function public.milk_shop_stamp();

alter table public.milk_shop_records enable row level security;

create policy milk_shop_select on public.milk_shop_records for select to authenticated
  using ((select public.milk_shop_ok(business_id))
         and (kind in ('customer','product','sale','daily','payment','supplier','receive','make','waste','adjust','setting') or (select public.milk_shop_owner(business_id))));
create policy milk_shop_insert on public.milk_shop_records for insert to authenticated
  with check ((select public.milk_shop_ok(business_id))
              and ((select public.milk_shop_owner(business_id)) or (kind in ('customer','sale','daily','payment','receive','make','waste') and not deleted)));
create policy milk_shop_update on public.milk_shop_records for update to authenticated
  using ((select public.milk_shop_ok(business_id))
         and ((select public.milk_shop_owner(business_id)) or (kind in ('customer','sale','daily','payment','receive','make','waste') and not deleted)))
  with check ((select public.milk_shop_ok(business_id))
              and ((select public.milk_shop_owner(business_id)) or (kind in ('customer','sale','daily','payment','receive','make','waste') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.milk_shop_records from anon;
grant select, insert, update on public.milk_shop_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'mk', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
