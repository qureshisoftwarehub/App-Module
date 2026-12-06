-- 009: School Management System module (hub code sc, table school_records). 6 Dec 2026.
-- Purani app (qureshisoftwarehub/school index.html, sirf demo) ka saara data ek JSON (mem) mein tha.
-- Yahan har cheez ek alag row: kind = students / teachers / fees / tatt (teacher haazri) / obj (settings, rcpt), id, data = poora record.
-- Data poore SCHOOL (business) ka saanjha: malik aur staff sab ek hi data dekhte hain.
-- Access: apna business + sc license chalu. Kisi aur module se join nahi.

update public.hub_modules set table_prefix = 'school_' where code = 'sc';

create or replace function public.school_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('sc');
$$;
revoke execute on function public.school_ok(uuid) from public, anon;
grant execute on function public.school_ok(uuid) to authenticated;

create table public.school_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('students','teachers','fees','tatt','obj')),
  id          text not null check (char_length(id) between 1 and 80),
  data        jsonb,
  deleted     boolean not null default false,
  updated_by  uuid default auth.uid(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint school_records_size check (data is null or pg_column_size(data) < 300000)
);
create index school_records_business_time_idx on public.school_records (business_id, updated_at);

create or replace function public.school_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); new.updated_by := auth.uid(); return new; end $$;
revoke all on function public.school_touch() from public, anon, authenticated;
create trigger school_records_touch before insert or update on public.school_records
  for each row execute function public.school_touch();

alter table public.school_records enable row level security;
create policy school_records_select on public.school_records for select to authenticated
  using ((select public.school_ok(business_id)));
create policy school_records_insert on public.school_records for insert to authenticated
  with check ((select public.school_ok(business_id)));
create policy school_records_update on public.school_records for update to authenticated
  using ((select public.school_ok(business_id))) with check ((select public.school_ok(business_id)));
-- DELETE ki policy nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.school_records from anon;
grant select, insert, update on public.school_records to authenticated;
