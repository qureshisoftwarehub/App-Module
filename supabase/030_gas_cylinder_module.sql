-- 030: Gas Cylinder module (hub code gc, table gas_cylinder_records). 23 Dec 2026. LPG ki dukan ke liye.
-- Folder gas-cylinder/. Naam "Gas Cylinder" aarzi hai: live karne se pehle Irum se pakka.
-- Ek table: kind + id + data jsonb. kinds:
--   customer, product (cylinder / bharne wali gas / doosri cheez), sale (bill, gas bharna, delivery order), payment, deposit (security), empty (khali aaya),
--   opening (bara cylinder bharne ke liye khola), adjust (ginti theek), load (supplier se aayi ginti, baghair rate), vehicle, driver, trip, setting.
--   Sirf malik: cost (khareed rate, driver ki tankhwah), purchase, supplier, spay, expense, dpay (driver ko payment).
-- Offline-first: phone par, internet par sync. updated_at server lagata hai. Staff ko malik wali cheezein NAZAR BHI nahi aatin. Mitana sirf malik.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('gc', 'Gas Cylinder', 'gas_cylinder_', 19, false, 'gas-cylinder/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'gc';

create or replace function public.gas_cylinder_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('gc');
$$;
create or replace function public.gas_cylinder_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.gas_cylinder_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.gas_cylinder_ok(uuid), public.gas_cylinder_owner(uuid) from public, anon;
grant execute on function public.gas_cylinder_ok(uuid), public.gas_cylinder_owner(uuid) to authenticated;

create table if not exists public.gas_cylinder_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','product','cost','sale','payment','deposit','empty','opening','adjust','load','purchase','supplier','spay','expense','vehicle','driver','trip','dpay','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint gas_cylinder_records_size check (pg_column_size(data) < 60000)
);
create index if not exists gas_cylinder_records_pull_idx on public.gas_cylinder_records (business_id, updated_at);

create or replace function public.gas_cylinder_stamp() returns trigger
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
drop trigger if exists gas_cylinder_records_stamp on public.gas_cylinder_records;
create trigger gas_cylinder_records_stamp before insert or update on public.gas_cylinder_records
  for each row execute function public.gas_cylinder_stamp();

alter table public.gas_cylinder_records enable row level security;

drop policy if exists gas_cylinder_select on public.gas_cylinder_records;
create policy gas_cylinder_select on public.gas_cylinder_records for select to authenticated
  using ((select public.gas_cylinder_ok(business_id))
         and (kind in ('customer','product','sale','payment','deposit','empty','opening','adjust','load','vehicle','driver','trip','setting') or (select public.gas_cylinder_owner(business_id))));
drop policy if exists gas_cylinder_insert on public.gas_cylinder_records;
create policy gas_cylinder_insert on public.gas_cylinder_records for insert to authenticated
  with check ((select public.gas_cylinder_ok(business_id))
              and ((select public.gas_cylinder_owner(business_id)) or (kind in ('customer','sale','payment','deposit','empty','opening','trip') and not deleted)));
drop policy if exists gas_cylinder_update on public.gas_cylinder_records;
create policy gas_cylinder_update on public.gas_cylinder_records for update to authenticated
  using ((select public.gas_cylinder_ok(business_id))
         and ((select public.gas_cylinder_owner(business_id)) or (kind in ('customer','sale','payment','deposit','empty','opening','trip') and not deleted)))
  with check ((select public.gas_cylinder_ok(business_id))
              and ((select public.gas_cylinder_owner(business_id)) or (kind in ('customer','sale','payment','deposit','empty','opening','trip') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.gas_cylinder_records from anon;
grant select, insert, update on public.gas_cylinder_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'gc', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
