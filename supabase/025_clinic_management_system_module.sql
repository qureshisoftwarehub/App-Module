-- 025: Clinic Management System module (hub code cl, table clinic_management_records). 22 Dec 2026.
-- Ek table: kind + id + data jsonb (Pharmacy module jaisa). Folder clinic-management-system/.
-- kinds: doctor, patient, visit (token/appointment + vitals + bill), rx (parchi, id = visit id), template, service, payment, expense,
--        dispense (Pharmacy ne is parchi ka bill banaya, sirf function likhta hai), setting.
-- Staff (reception): patient, visit, payment, expense. Parchi (rx, template): malik ya wo staff jis ka username kisi doctor ke record mein ho.
-- Visit mitti nahi: "cancel" = data.status 'void' (sirf malik).
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('cl', 'Clinic Management System', 'clinic_management_', 16, false, 'clinic-management-system/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code = 'cl';

create or replace function public.clinic_management_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('cl');
$$;
create or replace function public.clinic_management_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.clinic_management_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.clinic_management_ok(uuid), public.clinic_management_owner(uuid) from public, anon;
grant execute on function public.clinic_management_ok(uuid), public.clinic_management_owner(uuid) to authenticated;

create table if not exists public.clinic_management_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('doctor','patient','visit','rx','template','service','payment','expense','dispense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint clinic_management_records_size check (pg_column_size(data) < 120000)
);
create index if not exists clinic_management_records_pull_idx on public.clinic_management_records (business_id, updated_at);

create or replace function public.clinic_management_stamp() returns trigger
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
drop trigger if exists clinic_management_records_stamp on public.clinic_management_records;
create trigger clinic_management_records_stamp before insert or update on public.clinic_management_records
  for each row execute function public.clinic_management_stamp();

-- Staff login doctor hai? (malik doctor ke record mein us ka username likhta hai)
create or replace function public.clinic_management_doctor(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.clinic_management_ok(b) and exists (
    select 1 from public.clinic_management_records d
    join public.hub_members m on m.user_id = auth.uid() and m.business_id = b and m.is_active
    where d.business_id = b and d.kind = 'doctor' and not d.deleted and lower(d.data->>'login') = lower(m.username));
$$;
revoke execute on function public.clinic_management_doctor(uuid) from public, anon;
grant execute on function public.clinic_management_doctor(uuid) to authenticated;

alter table public.clinic_management_records enable row level security;

drop policy if exists clinic_management_select on public.clinic_management_records;
create policy clinic_management_select on public.clinic_management_records for select to authenticated
  using ((select public.clinic_management_ok(business_id)));
drop policy if exists clinic_management_insert on public.clinic_management_records;
create policy clinic_management_insert on public.clinic_management_records for insert to authenticated
  with check ((select public.clinic_management_ok(business_id))
              and ((select public.clinic_management_owner(business_id)) or ((kind in ('patient','visit','payment','expense') or (kind in ('rx','template') and (select public.clinic_management_doctor(business_id)))) and not deleted and coalesce(data->>'status','') <> 'void')));
drop policy if exists clinic_management_update on public.clinic_management_records;
create policy clinic_management_update on public.clinic_management_records for update to authenticated
  using ((select public.clinic_management_ok(business_id))
         and ((select public.clinic_management_owner(business_id)) or (kind in ('patient','visit','payment','expense') or (kind in ('rx','template') and (select public.clinic_management_doctor(business_id))))))
  with check ((select public.clinic_management_ok(business_id))
              and ((select public.clinic_management_owner(business_id)) or ((kind in ('patient','visit','payment','expense') or (kind in ('rx','template') and (select public.clinic_management_doctor(business_id)))) and not deleted and coalesce(data->>'status','') <> 'void')));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.clinic_management_records from anon;
grant select, insert, update on public.clinic_management_records to authenticated;

-- ===== Pharmacy ke saath jor (sirf jab isi client ke paas cl aur ph DONO chalu hon) =====
-- Pharmacy ko sirf ye nazar aata hai: mareez ka naam/phone, doctor, dawaen. Bimari (diagnosis) nahi.
create or replace function public.clinic_management_linked() returns uuid
language sql stable security definer set search_path = '' as $$
  select case when public.hub_has_module('cl') and public.hub_has_module('ph') then public.hub_my_business_id() end;
$$;
-- Pichhle 3 din ki parchiyan (Pharmacy > New Sale)
create or replace function public.clinic_management_prescriptions() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'date', r.data->>'date', 'token', r.data->'token', 'name', r.data->>'name', 'phone', r.data->>'phone',
           'doctor', r.data->>'doctor', 'meds', r.data->'meds', 'bill', d.data->'bill') order by r.updated_at desc), '[]'::jsonb)
  from public.clinic_management_records r
  left join public.clinic_management_records d on d.business_id = r.business_id and d.kind = 'dispense' and d.id = r.id and not d.deleted
  where r.business_id = public.clinic_management_linked() and r.kind = 'rx' and not r.deleted
    and coalesce((r.data->>'send')::boolean, false) and jsonb_array_length(coalesce(r.data->'meds', '[]'::jsonb)) > 0
    and r.data->>'date' >= ((now() at time zone 'Asia/Karachi')::date - 2)::text;
$$;
-- Pharmacy ne bill bana diya
create or replace function public.clinic_management_dispensed(p_id text, p_bill text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare b uuid := public.clinic_management_linked();
begin
  if b is null or not exists (select 1 from public.clinic_management_records where business_id = b and kind = 'rx' and id = p_id and not deleted) then return false; end if;
  insert into public.clinic_management_records (business_id, kind, id, data)
  values (b, 'dispense', p_id, jsonb_build_object('bill', left(p_bill, 40), 'at', now()))
  on conflict (business_id, kind, id) do update set data = excluded.data, deleted = false;
  return true;
end $$;
-- Doctor ko pharmacy ki dawaon ke naam (parchi likhte waqt)
create or replace function public.clinic_management_pharmacy_medicines() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', data->>'name', 'generic', data->>'generic', 'form', data->>'form')), '[]'::jsonb)
  from public.pharmacy_medical_store_records
  where business_id = public.clinic_management_linked() and kind = 'medicine' and not deleted;
$$;
revoke execute on function public.clinic_management_linked(), public.clinic_management_prescriptions(), public.clinic_management_dispensed(text, text), public.clinic_management_pharmacy_medicines() from public, anon;
grant execute on function public.clinic_management_prescriptions(), public.clinic_management_dispensed(text, text), public.clinic_management_pharmacy_medicines() to authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'cl', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
