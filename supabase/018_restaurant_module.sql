-- 018: Restaurant Management System module (hub code rs, table restaurant_records). 13 Dec 2026.
-- Irum ne naam chuna: "Restaurant Management System", folder restaurant/, tables restaurant_*.
-- Ek table: kind + id + data jsonb (category, item, deal, rtable, customer, order, payment, setting).
-- Data poore business ka saanjha (malik + staff). Offline-first: phone par, internet par sync. updated_at server lagata hai.
-- Staff: order/customer/payment likh sakta hai; menu, tables aur settings sirf malik; mitana (deleted) sirf malik.
-- Order kabhi mitta nahi: "delete sale" = data.status 'void' (Deleted sales mein dikhta hai).
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('rs', 'Restaurant Management System', 'restaurant_', 12, false, 'restaurant/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'rs';

create or replace function public.restaurant_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('rs');
$$;
create or replace function public.restaurant_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.restaurant_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.restaurant_ok(uuid), public.restaurant_owner(uuid) from public, anon;
grant execute on function public.restaurant_ok(uuid), public.restaurant_owner(uuid) to authenticated;

create table if not exists public.restaurant_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('category','item','deal','rtable','customer','order','payment','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint restaurant_records_size check (pg_column_size(data) < 120000)
);
create index if not exists restaurant_records_pull_idx on public.restaurant_records (business_id, updated_at);

create or replace function public.restaurant_stamp() returns trigger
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
drop trigger if exists restaurant_records_stamp on public.restaurant_records;
create trigger restaurant_records_stamp before insert or update on public.restaurant_records
  for each row execute function public.restaurant_stamp();

alter table public.restaurant_records enable row level security;

drop policy if exists restaurant_select on public.restaurant_records;
create policy restaurant_select on public.restaurant_records for select to authenticated
  using ((select public.restaurant_ok(business_id)));
drop policy if exists restaurant_insert on public.restaurant_records;
create policy restaurant_insert on public.restaurant_records for insert to authenticated
  with check ((select public.restaurant_ok(business_id))
              and ((select public.restaurant_owner(business_id)) or (kind in ('order','customer','payment') and not deleted)));
drop policy if exists restaurant_update on public.restaurant_records;
create policy restaurant_update on public.restaurant_records for update to authenticated
  using ((select public.restaurant_ok(business_id))
         and ((select public.restaurant_owner(business_id)) or kind in ('order','customer','payment')))
  with check ((select public.restaurant_ok(business_id))
              and ((select public.restaurant_owner(business_id)) or (kind in ('order','customer','payment') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.restaurant_records from anon;
grant select, insert, update on public.restaurant_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'rs', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
