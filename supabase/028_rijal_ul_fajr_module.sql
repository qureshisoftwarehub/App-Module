-- 028: Rijal ul Fajr module (hub code rf). 23 Dec 2026. Bachon ki paanch waqt namaz ki haazri, 40 din. Folder rijal-ul-fajr/.
-- rijal_ul_fajr_records: kind child / setting (sirf malik likhta hai). rijal_ul_fajr_attendance: ek bacha + din + namaz = ek hi row.
-- Ustad/staff sirf nayi haazri laga sakta hai (badal ya mita nahi sakta). Kis ne lagayi aur kab online aayi: server khud likhta hai.
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('rf', 'Rijal ul Fajr', 'rijal_ul_fajr_', 17, false, 'rijal-ul-fajr/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt: update public.hub_modules set is_available = true where code = 'rf';

create or replace function public.rijal_ul_fajr_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('rf');
$$;
create or replace function public.rijal_ul_fajr_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.rijal_ul_fajr_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.rijal_ul_fajr_ok(uuid), public.rijal_ul_fajr_owner(uuid) from public, anon;
grant execute on function public.rijal_ul_fajr_ok(uuid), public.rijal_ul_fajr_owner(uuid) to authenticated;

create table if not exists public.rijal_ul_fajr_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('child','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint rijal_ul_fajr_records_size check (pg_column_size(data) < 60000)
);
create index if not exists rijal_ul_fajr_records_pull_idx on public.rijal_ul_fajr_records (business_id, updated_at);
-- Har bachay ka number apna: do bachon ka ek number nahi ho sakta
create unique index if not exists rijal_ul_fajr_child_number on public.rijal_ul_fajr_records (business_id, (data->>'no')) where kind = 'child' and not deleted;

create table if not exists public.rijal_ul_fajr_attendance (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  child_id    text not null check (length(child_id) between 1 and 80),
  day         date not null,
  prayer      text not null check (prayer in ('f','z','a','m','i')),
  marked_at   timestamptz not null default now(),
  marked_by   uuid,
  marked_name text not null default '',
  deleted     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, child_id, day, prayer)
);
create index if not exists rijal_ul_fajr_attendance_pull_idx on public.rijal_ul_fajr_attendance (business_id, updated_at);

create or replace function public.rijal_ul_fajr_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := case when tg_op = 'INSERT' then now() else old.created_at end;
  new.updated_by := auth.uid();
  new.updated_at := clock_timestamp();
  return new;
end $$;
create or replace trigger rijal_ul_fajr_records_stamp before insert or update on public.rijal_ul_fajr_records
  for each row execute function public.rijal_ul_fajr_stamp();

create or replace function public.rijal_ul_fajr_attendance_stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
declare t time := (new.marked_at at time zone 'Asia/Karachi')::time;
begin
  if not exists (select 1 from public.rijal_ul_fajr_records where business_id = new.business_id and kind = 'child' and id = new.child_id) then
    raise exception 'Child not found' using errcode = '42501';
  end if;
  if new.marked_at > now() + interval '10 minutes' or new.day > (now() at time zone 'Asia/Karachi')::date + 1 then
    raise exception 'Time is not correct' using errcode = '42501';
  end if;
  -- Ustad: sirf usi din, namaz ke mumkin waqt mein; internet na ho to 7 din tak baad mein bhej sakta hai (asal waqt app dekhti hai)
  if public.hub_my_role() is distinct from 'owner' then
    if new.day <> (new.marked_at at time zone 'Asia/Karachi')::date or new.marked_at < now() - interval '7 days'
       or not (case new.prayer when 'f' then t between '03:00' and '08:00' when 'z' then t between '11:30' and '17:30'
                              when 'a' then t between '14:30' and '20:00' when 'm' then t between '16:45' and '22:00' else t >= '17:45' end) then
      raise exception 'Outside prayer time' using errcode = '42501';
    end if;
  end if;
  new.created_at := case when tg_op = 'INSERT' then now() else old.created_at end;
  new.marked_by := auth.uid();
  new.marked_name := coalesce((select coalesce(nullif(m.full_name, ''), m.username) from public.hub_members m where m.user_id = auth.uid()), '');
  new.updated_at := clock_timestamp();
  return new;
end $$;
revoke execute on function public.rijal_ul_fajr_stamp(), public.rijal_ul_fajr_attendance_stamp() from public, anon, authenticated;
create or replace trigger rijal_ul_fajr_attendance_stamp before insert or update on public.rijal_ul_fajr_attendance
  for each row execute function public.rijal_ul_fajr_attendance_stamp();

alter table public.rijal_ul_fajr_records enable row level security;
alter table public.rijal_ul_fajr_attendance enable row level security;
create policy rijal_ul_fajr_records_select on public.rijal_ul_fajr_records for select to authenticated using ((select public.rijal_ul_fajr_ok(business_id)));
create policy rijal_ul_fajr_records_insert on public.rijal_ul_fajr_records for insert to authenticated with check ((select public.rijal_ul_fajr_owner(business_id)));
create policy rijal_ul_fajr_records_update on public.rijal_ul_fajr_records for update to authenticated using ((select public.rijal_ul_fajr_owner(business_id))) with check ((select public.rijal_ul_fajr_owner(business_id)));
create policy rijal_ul_fajr_attendance_select on public.rijal_ul_fajr_attendance for select to authenticated using ((select public.rijal_ul_fajr_ok(business_id)));
create policy rijal_ul_fajr_attendance_insert on public.rijal_ul_fajr_attendance for insert to authenticated
  with check ((select public.rijal_ul_fajr_ok(business_id)) and (not deleted or (select public.rijal_ul_fajr_owner(business_id))));
create policy rijal_ul_fajr_attendance_update on public.rijal_ul_fajr_attendance for update to authenticated using ((select public.rijal_ul_fajr_owner(business_id))) with check ((select public.rijal_ul_fajr_owner(business_id)));
revoke all on public.rijal_ul_fajr_records, public.rijal_ul_fajr_attendance from anon, authenticated;
grant select, insert, update on public.rijal_ul_fajr_records, public.rijal_ul_fajr_attendance to authenticated;

-- Bachon ki tasveerein: private bucket, rasta <business_id>/<child id>-<waqt>.jpg. Dekhna: sab staff; lagana/hatana: sirf malik.
create or replace function public.rijal_ul_fajr_photo_ok(path text, write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.hub_has_module('rf') and split_part(path, '/', 1) = public.hub_my_business_id()::text and (not write or public.hub_my_role() = 'owner');
$$;
revoke execute on function public.rijal_ul_fajr_photo_ok(text, boolean) from public, anon;
grant execute on function public.rijal_ul_fajr_photo_ok(text, boolean) to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rijal-ul-fajr-photos', 'rijal-ul-fajr-photos', false, 204800, array['image/jpeg'])
on conflict (id) do nothing;
create policy rijal_ul_fajr_photos_sel on storage.objects for select to authenticated using (bucket_id = 'rijal-ul-fajr-photos' and (select public.rijal_ul_fajr_photo_ok(name, false)));
create policy rijal_ul_fajr_photos_ins on storage.objects for insert to authenticated with check (bucket_id = 'rijal-ul-fajr-photos' and (select public.rijal_ul_fajr_photo_ok(name, true)));
create policy rijal_ul_fajr_photos_del on storage.objects for delete to authenticated using (bucket_id = 'rijal-ul-fajr-photos' and (select public.rijal_ul_fajr_photo_ok(name, true)));

-- Demo account (demo / 12345) ko license; namoona data sirf phone par
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'rf', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
