-- 019: Pharmacy (Medical Store) module (hub code ph, table pharmacy_medical_store_records). 15 Dec 2026.
-- Irum (15 Dec): tables ke naam mein "pharmacy" + "medical store" dono hon -> prefix pharmacy_medical_store_.
-- Folder pharmacy-medical-store/. Ek table: kind + id + data jsonb.
-- kinds: medicine, batch (stock ki khep: batch no, expiry, units), supplier, purchase, customer, sale (bill),
--        payment (customer se wasooli / supplier ko adayegi), adjust (stock kam/zyada: expire, toot, ginti), setting.
-- Stock kabhi seedha nahi likha jata: batch.units - bikri + adjust (har phone par hisaab se), is liye kai phone saath chal sakte hain.
-- Data poore business ka saanjha (malik + staff). Offline-first: phone par, internet par sync. updated_at server lagata hai.
-- Staff: sale, customer, payment likh sakta hai; dawaen, khareed, supplier, stock adjust aur settings sirf malik; mitana sirf malik.
-- Bill kabhi mitta nahi: "delete" = data.status 'void' (stock wapas, Deleted Bills mein dikhta hai).
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('ph', 'Pharmacy (Medical Store)', 'pharmacy_medical_store_', 13, false, 'pharmacy-medical-store/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'ph';

create or replace function public.pharmacy_medical_store_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('ph');
$$;
create or replace function public.pharmacy_medical_store_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.pharmacy_medical_store_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.pharmacy_medical_store_ok(uuid), public.pharmacy_medical_store_owner(uuid) from public, anon;
grant execute on function public.pharmacy_medical_store_ok(uuid), public.pharmacy_medical_store_owner(uuid) to authenticated;

create table if not exists public.pharmacy_medical_store_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('medicine','batch','supplier','purchase','customer','sale','payment','adjust','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint pharmacy_medical_store_records_size check (pg_column_size(data) < 120000)
);
create index if not exists pharmacy_medical_store_records_pull_idx on public.pharmacy_medical_store_records (business_id, updated_at);

create or replace function public.pharmacy_medical_store_stamp() returns trigger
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
drop trigger if exists pharmacy_medical_store_records_stamp on public.pharmacy_medical_store_records;
create trigger pharmacy_medical_store_records_stamp before insert or update on public.pharmacy_medical_store_records
  for each row execute function public.pharmacy_medical_store_stamp();

alter table public.pharmacy_medical_store_records enable row level security;

drop policy if exists pharmacy_medical_store_select on public.pharmacy_medical_store_records;
create policy pharmacy_medical_store_select on public.pharmacy_medical_store_records for select to authenticated
  using ((select public.pharmacy_medical_store_ok(business_id)));
drop policy if exists pharmacy_medical_store_insert on public.pharmacy_medical_store_records;
create policy pharmacy_medical_store_insert on public.pharmacy_medical_store_records for insert to authenticated
  with check ((select public.pharmacy_medical_store_ok(business_id))
              and ((select public.pharmacy_medical_store_owner(business_id)) or (kind in ('sale','customer','payment') and not deleted)));
drop policy if exists pharmacy_medical_store_update on public.pharmacy_medical_store_records;
create policy pharmacy_medical_store_update on public.pharmacy_medical_store_records for update to authenticated
  using ((select public.pharmacy_medical_store_ok(business_id))
         and ((select public.pharmacy_medical_store_owner(business_id)) or kind in ('sale','customer','payment')))
  with check ((select public.pharmacy_medical_store_ok(business_id))
              and ((select public.pharmacy_medical_store_owner(business_id)) or (kind in ('sale','customer','payment') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.pharmacy_medical_store_records from anon;
grant select, insert, update on public.pharmacy_medical_store_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'ph', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
