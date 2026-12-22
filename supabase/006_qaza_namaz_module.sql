-- 006: Qaza Namaz Tracker module (hub code qn, tables qaza_namaz_*). Irum ki haan (5 Dec 2026).
-- Har table mein business_id + user_id. Har login ka hisaab ALAG aur private: malik bhi staff ka hisaab nahi dekh sakta.
-- Access: apna business + qn license chalu + apna user_id. Kisi aur module se join nahi.
-- Purani app (qureshisoftwarehub/qaza-namaz-tracker supabase/001, 002) ka dhaancha, wahi qaide:
--   entries kabhi edit/delete nahi; ghalti theek karne ko nayi 'correction' ya 'undo' entry.

update public.hub_modules set table_prefix = 'qaza_namaz_', app_url = 'qaza-namaz-tracker/' where code = 'qn';

create or replace function public.qaza_namaz_ok(b uuid, u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and u = auth.uid() and b = public.hub_my_business_id() and public.hub_has_module('qn');
$$;
revoke execute on function public.qaza_namaz_ok(uuid, uuid) from public, anon;
grant execute on function public.qaza_namaz_ok(uuid, uuid) to authenticated;

-- 1) Profile: har login ki setting (DOB, gender, haiz online SAVE NAHI hote, sirf phone par)
create table public.qaza_namaz_profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  start_age   smallint not null default 10 check (start_age between 1 and 30),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2) Entries (ledger). Baqi qaza = SUM(delta)
create table public.qaza_namaz_entries (
  id               uuid primary key,                -- phone par banti hai (duplicate sync se bachao)
  business_id      uuid not null references public.hub_businesses(id) on delete cascade,
  user_id          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item             text not null check (item in ('fajr','zuhr','asr','maghrib','isha','witr','roza')),
  kind             text not null check (kind in ('initial','completed','correction','undo','missed')),
  delta            integer not null check (delta <> 0 and delta between -100000 and 100000),
  related_entry_id uuid references public.qaza_namaz_entries(id) on delete cascade,
  note             text check (char_length(note) <= 200),
  recorded_at      timestamptz not null,
  synced_at        timestamptz not null default now(),
  device_id        text check (char_length(device_id) <= 64),
  for_day          date,
  constraint completed_is_negative check (kind <> 'completed' or delta < 0),
  constraint initial_is_positive   check (kind <> 'initial'   or delta > 0),
  constraint missed_is_positive    check (kind <> 'missed' or (delta > 0 and for_day is not null and item <> 'roza')),
  constraint fix_needs_reference   check (kind not in ('undo','correction') or related_entry_id is not null)
);
create index qaza_namaz_entries_user_time_idx on public.qaza_namaz_entries (user_id, recorded_at desc);
create index qaza_namaz_entries_business_idx on public.qaza_namaz_entries (business_id);
create index qaza_namaz_entries_related_idx on public.qaza_namaz_entries (related_entry_id);

-- 3) Rozana haal: har din har namaz (prayed / missed)
create table public.qaza_namaz_daily_status (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  day         date not null,
  prayer      text not null check (prayer in ('fajr','zuhr','asr','maghrib','isha','witr')),
  status      text not null check (status in ('prayed','missed')),
  updated_at  timestamptz not null default now(),
  primary key (user_id, day, prayer)
);
create index qaza_namaz_daily_status_business_idx on public.qaza_namaz_daily_status (business_id);
create index qaza_namaz_profiles_business_idx on public.qaza_namaz_profiles (business_id);

-- ============ Privacy (RLS) ============
alter table public.qaza_namaz_profiles     enable row level security;
alter table public.qaza_namaz_entries      enable row level security;
alter table public.qaza_namaz_daily_status enable row level security;

create policy qaza_namaz_profiles_select on public.qaza_namaz_profiles for select to authenticated
  using ((select public.qaza_namaz_ok(business_id, user_id)));
create policy qaza_namaz_profiles_insert on public.qaza_namaz_profiles for insert to authenticated
  with check ((select public.qaza_namaz_ok(business_id, user_id)));
create policy qaza_namaz_profiles_update on public.qaza_namaz_profiles for update to authenticated
  using ((select public.qaza_namaz_ok(business_id, user_id))) with check ((select public.qaza_namaz_ok(business_id, user_id)));

-- Entries: sirf dekhna aur add karna. UPDATE/DELETE ki policy nahi = history badli nahi ja sakti.
create policy qaza_namaz_entries_select on public.qaza_namaz_entries for select to authenticated
  using ((select public.qaza_namaz_ok(business_id, user_id)));
create policy qaza_namaz_entries_insert on public.qaza_namaz_entries for insert to authenticated
  with check ((select public.qaza_namaz_ok(business_id, user_id)));

create policy qaza_namaz_daily_select on public.qaza_namaz_daily_status for select to authenticated
  using ((select public.qaza_namaz_ok(business_id, user_id)));
create policy qaza_namaz_daily_insert on public.qaza_namaz_daily_status for insert to authenticated
  with check ((select public.qaza_namaz_ok(business_id, user_id)));
create policy qaza_namaz_daily_update on public.qaza_namaz_daily_status for update to authenticated
  using ((select public.qaza_namaz_ok(business_id, user_id))) with check ((select public.qaza_namaz_ok(business_id, user_id)));

revoke all on public.qaza_namaz_profiles, public.qaza_namaz_entries, public.qaza_namaz_daily_status from anon;
grant select, insert, update on public.qaza_namaz_profiles, public.qaza_namaz_daily_status to authenticated;
grant select, insert on public.qaza_namaz_entries to authenticated;

-- Kisi aur user ki entry ko "related" banane se roko
create or replace function public.qaza_namaz_check_related() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.related_entry_id is not null and not exists (
    select 1 from public.qaza_namaz_entries where id = new.related_entry_id and user_id = new.user_id
  ) then
    raise exception 'related entry not found for this user';
  end if;
  return new;
end $$;
revoke all on function public.qaza_namaz_check_related() from public, anon, authenticated;
create trigger qaza_namaz_entries_related before insert on public.qaza_namaz_entries
  for each row execute function public.qaza_namaz_check_related();

-- Purane din jin ka haal darj nahi -> qaza mein (sirf apne liye, RLS ke saath)
create or replace function public.qaza_namaz_fill_missed_days(p_start date, p_today date) returns integer
language plpgsql security invoker set search_path = '' as $$
declare n integer := 0; b uuid := public.hub_my_business_id();
begin
  if auth.uid() is null or b is null then raise exception 'not logged in'; end if;
  if p_start is null or p_today is null or p_start >= p_today then return 0; end if;
  if p_today - p_start > 730 then p_start := p_today - 730; end if;  -- zyada se zyada 2 saal pichhe
  with ins as (
    insert into public.qaza_namaz_daily_status (user_id, business_id, day, prayer, status)
    select auth.uid(), b, d::date, p, 'missed'
    from generate_series(p_start, p_today - 1, interval '1 day') as d
    cross join unnest(array['fajr','zuhr','asr','maghrib','isha']) as p  -- witr Isha ke andar (22 Dec)
    on conflict (user_id, day, prayer) do nothing
    returning day, prayer
  )
  insert into public.qaza_namaz_entries (id, business_id, user_id, item, kind, delta, recorded_at, for_day, note, device_id)
  select gen_random_uuid(), b, auth.uid(), prayer, 'missed', 1, now(), day, 'Ada nahi ki (khud)', 'auto' from ins;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.qaza_namaz_fill_missed_days(date, date) from public, anon;
grant execute on function public.qaza_namaz_fill_missed_days(date, date) to authenticated;
-- 22 Dec: last login
alter table public.qaza_namaz_profiles add column if not exists last_opened_at timestamptz;
