-- 017: Transport Management module (hub code tm, table transport_management_records). 10 Dec 2026.
-- Irum ne naam chuna: "Transport Management", folder transport-management/, tables transport_management_*.
-- Ek table: kind + id + data jsonb (vehicle, driver, company, trip, payment, maint, salary, setting).
-- Data poore business ka saanjha (malik + staff). Offline-first: phone par, internet par sync. updated_at server lagata hai.
-- Staff: trips/kharche/gaadi/driver/company/payment/maintenance likh sakta hai; tankhwah aur settings sirf malik; mitana sirf malik.

insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('tm', 'Transport Management', 'transport_management_', 11, false, 'transport-management/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'tm';

create or replace function public.transport_management_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('tm');
$$;
create or replace function public.transport_management_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.transport_management_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.transport_management_ok(uuid), public.transport_management_owner(uuid) from public, anon;
grant execute on function public.transport_management_ok(uuid), public.transport_management_owner(uuid) to authenticated;

create table if not exists public.transport_management_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('vehicle','driver','company','trip','payment','maint','salary','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint transport_management_records_size check (pg_column_size(data) < 60000)
);
create index if not exists transport_management_records_pull_idx on public.transport_management_records (business_id, updated_at);

create or replace function public.transport_management_stamp() returns trigger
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
drop trigger if exists transport_management_records_stamp on public.transport_management_records;
create trigger transport_management_records_stamp before insert or update on public.transport_management_records
  for each row execute function public.transport_management_stamp();

alter table public.transport_management_records enable row level security;

drop policy if exists transport_management_select on public.transport_management_records;
create policy transport_management_select on public.transport_management_records for select to authenticated
  using ((select public.transport_management_ok(business_id))
         and ((select public.transport_management_owner(business_id)) or kind <> 'salary'));
drop policy if exists transport_management_insert on public.transport_management_records;
create policy transport_management_insert on public.transport_management_records for insert to authenticated
  with check ((select public.transport_management_ok(business_id))
              and ((select public.transport_management_owner(business_id)) or (kind not in ('setting','salary') and not deleted)));
drop policy if exists transport_management_update on public.transport_management_records;
create policy transport_management_update on public.transport_management_records for update to authenticated
  using ((select public.transport_management_ok(business_id))
         and ((select public.transport_management_owner(business_id)) or kind not in ('setting','salary')))
  with check ((select public.transport_management_ok(business_id))
              and ((select public.transport_management_owner(business_id)) or (kind not in ('setting','salary') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.transport_management_records from anon;
grant select, insert, update on public.transport_management_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'tm', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
