-- 007: My Account (Khata) module (hub code kh, table khata_records). 6 Dec 2026.
-- Purani app (qureshisoftwarehub/khata index.html) ka saara data ek JSON (D) mein tha.
-- Yahan har cheez (entry, udhaar, committee, bill, account, setting...) ek alag row:
--   kind = kis qisam ki (tx, led, people, committees, ... ya obj = settings jaisi cheez), id = us ka id, data = poora record.
-- Privacy: har LOGIN ka khata alag (user_id). Malik bhi staff ka khata nahi dekh sakta.
-- Access: apna business + kh license chalu + apna user_id. Kisi aur module se join nahi.

update public.hub_modules set table_prefix = 'khata_' where code = 'kh';

create or replace function public.khata_ok(b uuid, u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and u = auth.uid() and b = public.hub_my_business_id() and public.hub_has_module('kh');
$$;
revoke execute on function public.khata_ok(uuid, uuid) from public, anon;
grant execute on function public.khata_ok(uuid, uuid) to authenticated;

create table public.khata_records (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (char_length(kind) between 1 and 40),
  id          text not null check (char_length(id) between 1 and 80),
  data        jsonb,
  deleted     boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, kind, id),
  constraint khata_records_size check (data is null or pg_column_size(data) < 200000)
);
create index khata_records_user_time_idx on public.khata_records (user_id, updated_at);
create index khata_records_business_idx on public.khata_records (business_id);

-- updated_at hamesha server ka waqt (sync ke liye bharosemand)
create or replace function public.khata_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
revoke all on function public.khata_touch() from public, anon, authenticated;
create trigger khata_records_touch before insert or update on public.khata_records
  for each row execute function public.khata_touch();

alter table public.khata_records enable row level security;
create policy khata_records_select on public.khata_records for select to authenticated
  using ((select public.khata_ok(business_id, user_id)));
create policy khata_records_insert on public.khata_records for insert to authenticated
  with check ((select public.khata_ok(business_id, user_id)));
create policy khata_records_update on public.khata_records for update to authenticated
  using ((select public.khata_ok(business_id, user_id))) with check ((select public.khata_ok(business_id, user_id)));
-- DELETE ki policy nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.khata_records from anon;
grant select, insert, update on public.khata_records to authenticated;
