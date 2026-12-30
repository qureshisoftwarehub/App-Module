-- 038: Gym & Fitness Club module (hub code gm, table gym_fitness_club_records). 30 Dec 2026. Naam Irum ne chuna.
-- Folder gym-fitness-club/. Ek table: kind + id + data jsonb. kinds:
--   member (chhoti tasveer samet), package (fees), term (fee ki ek muddat), payment, visit (haazri, id = tareekh_member), freeze (fee rokna),
--   measure (wazan / naap), product, stockin (maal ki aamad, BAGHAIR rate), adjust (ginti theek), sale, staff (naam, phone, kaam), setting.
--   Sirf malik: cost (khareed rate, tankhwah, trainer ka hissa), spay (tankhwah di), expense.
-- Offline-first: phone par, internet par sync. Staff ko malik wali cheezein NAZAR BHI nahi aatin. Mitana sirf malik (ghalat haazri staff bhi hata sakta hai).
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('gm', 'Gym & Fitness Club', 'gym_fitness_club_', 25, false, 'gym-fitness-club/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'gm';

create or replace function public.gym_fitness_club_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('gm');
$$;
create or replace function public.gym_fitness_club_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.gym_fitness_club_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.gym_fitness_club_ok(uuid), public.gym_fitness_club_owner(uuid) from public, anon;
grant execute on function public.gym_fitness_club_ok(uuid), public.gym_fitness_club_owner(uuid) to authenticated;

create table if not exists public.gym_fitness_club_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('member','package','term','payment','visit','freeze','measure','product','stockin','adjust','sale','staff','cost','spay','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint gym_fitness_club_records_size check (pg_column_size(data) < 60000)
);
create index if not exists gym_fitness_club_records_pull_idx on public.gym_fitness_club_records (business_id, updated_at);

create or replace function public.gym_fitness_club_stamp() returns trigger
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
create trigger gym_fitness_club_records_stamp before insert or update on public.gym_fitness_club_records
  for each row execute function public.gym_fitness_club_stamp();

alter table public.gym_fitness_club_records enable row level security;

create policy gym_fitness_club_select on public.gym_fitness_club_records for select to authenticated
  using ((select public.gym_fitness_club_ok(business_id))
         and (kind in ('member','package','term','payment','visit','freeze','measure','product','stockin','adjust','sale','staff','setting') or (select public.gym_fitness_club_owner(business_id))));
create policy gym_fitness_club_insert on public.gym_fitness_club_records for insert to authenticated
  with check ((select public.gym_fitness_club_ok(business_id))
              and ((select public.gym_fitness_club_owner(business_id)) or (kind in ('member','term','payment','visit','freeze','measure','sale') and (not deleted or kind = 'visit'))));
create policy gym_fitness_club_update on public.gym_fitness_club_records for update to authenticated
  using ((select public.gym_fitness_club_ok(business_id))
         and ((select public.gym_fitness_club_owner(business_id)) or (kind in ('member','term','payment','visit','freeze','measure','sale') and (not deleted or kind = 'visit'))))
  with check ((select public.gym_fitness_club_ok(business_id))
              and ((select public.gym_fitness_club_owner(business_id)) or (kind in ('member','term','payment','visit','freeze','measure','sale') and (not deleted or kind = 'visit'))));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.gym_fitness_club_records from anon;
grant select, insert, update on public.gym_fitness_club_records to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'gm', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';

-- Install safhe ki ginti (NOTES.md #16)
insert into public.site_downloads (app) select 'gm' where not exists (select 1 from public.site_downloads where app = 'gm');
