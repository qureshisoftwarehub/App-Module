-- 029: Welding Workshop module (hub code ww, table welding_workshop_records). 23 Dec 2026.
-- Irum ne naam "Welding Workshop" manzoor kiya. Folder welding-workshop/.
-- Ek table: kind + id + data jsonb. kinds:
--   customer, order (quotation bhi: data.status 'quote'), payment, material, move (material aaya / laga / theek kiya / kaam ke liye seedha khareeda),
--   worker (karigar), attend (haazri), theka, wpay (karigar ko payment), expense, setting.
-- Offline-first: phone par, internet par sync. updated_at server lagata hai.
-- Staff: customer, order, payment, move likh sakta hai. Karigar, haazri, theka, payment aur kharche staff ko NAZAR BHI nahi aate. Mitana sirf malik.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('ww', 'Welding Workshop', 'welding_workshop_', 18, false, 'welding-workshop/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'ww';

create or replace function public.welding_workshop_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('ww');
$$;
create or replace function public.welding_workshop_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.welding_workshop_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.welding_workshop_ok(uuid), public.welding_workshop_owner(uuid) from public, anon;
grant execute on function public.welding_workshop_ok(uuid), public.welding_workshop_owner(uuid) to authenticated;

create table if not exists public.welding_workshop_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','order','payment','material','move','worker','attend','theka','wpay','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint welding_workshop_records_size check (pg_column_size(data) < 60000)
);
create index if not exists welding_workshop_records_pull_idx on public.welding_workshop_records (business_id, updated_at);

create or replace function public.welding_workshop_stamp() returns trigger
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
drop trigger if exists welding_workshop_records_stamp on public.welding_workshop_records;
create trigger welding_workshop_records_stamp before insert or update on public.welding_workshop_records
  for each row execute function public.welding_workshop_stamp();

alter table public.welding_workshop_records enable row level security;

drop policy if exists welding_workshop_select on public.welding_workshop_records;
create policy welding_workshop_select on public.welding_workshop_records for select to authenticated
  using ((select public.welding_workshop_ok(business_id))
         and (kind in ('customer','order','payment','material','move','setting') or (select public.welding_workshop_owner(business_id))));
drop policy if exists welding_workshop_insert on public.welding_workshop_records;
create policy welding_workshop_insert on public.welding_workshop_records for insert to authenticated
  with check ((select public.welding_workshop_ok(business_id))
              and ((select public.welding_workshop_owner(business_id)) or (kind in ('customer','order','payment','move') and not deleted)));
drop policy if exists welding_workshop_update on public.welding_workshop_records;
create policy welding_workshop_update on public.welding_workshop_records for update to authenticated
  using ((select public.welding_workshop_ok(business_id))
         and ((select public.welding_workshop_owner(business_id)) or (kind in ('customer','order','payment','move') and not deleted)))
  with check ((select public.welding_workshop_ok(business_id))
              and ((select public.welding_workshop_owner(business_id)) or (kind in ('customer','order','payment','move') and not deleted)));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.welding_workshop_records from anon;
grant select, insert, update on public.welding_workshop_records to authenticated;

-- Design photos: private bucket, rasta <business_id>/<order id>/<file>.jpg. Super Admin OFF kar sakta hai (features.hide_photos).
create or replace function public.welding_workshop_photo_ok(path text, write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.hub_has_module('ww') and split_part(path, '/', 1) = public.hub_my_business_id()::text
     and (not write or not exists (select 1 from public.hub_licenses l where l.business_id = public.hub_my_business_id() and l.module_code = 'ww'
                                   and coalesce((l.features->>'hide_photos')::boolean, false)));
$$;
revoke execute on function public.welding_workshop_photo_ok(text, boolean) from public, anon;
grant execute on function public.welding_workshop_photo_ok(text, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('welding-workshop-design-photos', 'welding-workshop-design-photos', false, 409600, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists welding_workshop_photos_sel on storage.objects;
create policy welding_workshop_photos_sel on storage.objects for select to authenticated
  using (bucket_id = 'welding-workshop-design-photos' and (select public.welding_workshop_photo_ok(name, false)));
drop policy if exists welding_workshop_photos_ins on storage.objects;
create policy welding_workshop_photos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'welding-workshop-design-photos' and (select public.welding_workshop_photo_ok(name, true)));
drop policy if exists welding_workshop_photos_del on storage.objects;
create policy welding_workshop_photos_del on storage.objects for delete to authenticated
  using (bucket_id = 'welding-workshop-design-photos' and (select public.welding_workshop_photo_ok(name, false)) and public.hub_my_role() = 'owner');

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'ww', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
