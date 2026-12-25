-- 035: Electric Shop & Repairing module (hub code es, table electric_shop_repairing_records). 25 Dec 2026.
-- Charger, juicer, istri waghera banane, bechne aur repair karne wali dukan ke liye. Naam Irum ne manzoor kiya.
-- Folder electric-shop-repairing/. Ek table: kind + id + data jsonb. kinds:
--   customer, item (tayyar maal, parts, purana maal; banane ka nuskha samet), sale, ret (wapas aaya maal), payment,
--   repair (repairing ka kaam, lage hue parts samet), supplier, stockin (maal ki aamad, BAGHAIR rate), make (banana), adjust (ginti theek), worker (naam, phone), setting.
--   Sirf malik: cost (khareed rate, mazdoori, karigar ki tankhwah / hissa, purana baqaya), spay (supplier ko raqam), wearn (tankhwah waghera), wpay (karigar ko raqam), expense.
-- Offline-first: phone par, internet par sync. updated_at server lagata hai. Staff ko malik wali cheezein NAZAR BHI nahi aatin. Mitana sirf malik.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('es', 'Electric Shop & Repairing', 'electric_shop_repairing_', 23, false, 'electric-shop-repairing/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'es';

create or replace function public.electric_shop_repairing_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('es');
$$;
create or replace function public.electric_shop_repairing_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.electric_shop_repairing_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.electric_shop_repairing_ok(uuid), public.electric_shop_repairing_owner(uuid) from public, anon;
grant execute on function public.electric_shop_repairing_ok(uuid), public.electric_shop_repairing_owner(uuid) to authenticated;

create table if not exists public.electric_shop_repairing_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','item','cost','sale','ret','payment','repair','supplier','stockin','make','adjust','worker','spay','wearn','wpay','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint electric_shop_repairing_records_size check (pg_column_size(data) < 60000)
);
create index if not exists electric_shop_repairing_records_pull_idx on public.electric_shop_repairing_records (business_id, updated_at);

create or replace function public.electric_shop_repairing_stamp() returns trigger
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
create trigger electric_shop_repairing_records_stamp before insert or update on public.electric_shop_repairing_records
  for each row execute function public.electric_shop_repairing_stamp();

alter table public.electric_shop_repairing_records enable row level security;

create policy electric_shop_repairing_select on public.electric_shop_repairing_records for select to authenticated
  using ((select public.electric_shop_repairing_ok(business_id))
         and (kind in ('customer','item','sale','ret','payment','repair','supplier','stockin','make','adjust','worker','setting') or (select public.electric_shop_repairing_owner(business_id))));
create policy electric_shop_repairing_insert on public.electric_shop_repairing_records for insert to authenticated
  with check ((select public.electric_shop_repairing_ok(business_id))
              and ((select public.electric_shop_repairing_owner(business_id)) or (kind in ('customer','sale','payment','repair','stockin','make') and not deleted)));
create policy electric_shop_repairing_update on public.electric_shop_repairing_records for update to authenticated
  using ((select public.electric_shop_repairing_ok(business_id))
         and ((select public.electric_shop_repairing_owner(business_id)) or (kind in ('customer','sale','payment','repair','stockin','make') and not deleted)))
  with check ((select public.electric_shop_repairing_ok(business_id))
              and ((select public.electric_shop_repairing_owner(business_id)) or (kind in ('customer','sale','payment','repair','stockin','make') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.electric_shop_repairing_records from anon;
grant select, insert, update on public.electric_shop_repairing_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'es', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
