-- 011: Profit Tracker (Easy Paisa) module (hub code pt, table easy_paisa_records). 8 Dec 2026.
-- Purani app (qureshisoftwarehub/easy-paisa, Supabase alag account par, us ko haath nahi lagaya)
-- ki ep_tx / ep_mv / ep_bal / ep_cash / ep_settings tables yahan ek table mein: kind + id + data jsonb.
-- Data poore business ka saanjha (malik + staff, kai phone). Offline-first: phone par, internet par sync.
-- updated_at server lagata hai (trigger), app is se naya data kheenchti hai.
-- Staff: payments / cash entries daal sakta hai, apni entries badal / mita sakta hai; Settings sirf malik.

update public.hub_modules set table_prefix = 'easy_paisa_' where code = 'pt';
-- code live hone ke baad: update public.hub_modules set app_url = 'easy-paisa/' where code = 'pt';

create or replace function public.easy_paisa_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('pt');
$$;
create or replace function public.easy_paisa_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.easy_paisa_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.easy_paisa_ok(uuid), public.easy_paisa_owner(uuid) from public, anon;
grant execute on function public.easy_paisa_ok(uuid), public.easy_paisa_owner(uuid) to authenticated;

create table public.easy_paisa_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('tx','mv','bal','cash','setting')),
  id          text not null check (length(id) between 1 and 80),
  day         text,
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint easy_paisa_records_size check (pg_column_size(data) < 50000)
);
create index easy_paisa_records_pull_idx on public.easy_paisa_records (business_id, updated_at);

create or replace function public.easy_paisa_stamp() returns trigger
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
create trigger easy_paisa_records_stamp before insert or update on public.easy_paisa_records
  for each row execute function public.easy_paisa_stamp();

alter table public.easy_paisa_records enable row level security;

create policy easy_paisa_select on public.easy_paisa_records for select to authenticated
  using ((select public.easy_paisa_ok(business_id)));
create policy easy_paisa_insert on public.easy_paisa_records for insert to authenticated
  with check ((select public.easy_paisa_ok(business_id))
              and ((select public.easy_paisa_owner(business_id)) or kind <> 'setting'));
create policy easy_paisa_update on public.easy_paisa_records for update to authenticated
  using ((select public.easy_paisa_ok(business_id))
         and ((select public.easy_paisa_owner(business_id)) or kind in ('bal','cash')
              or (kind in ('tx','mv') and created_by = (select auth.uid()))))
  with check ((select public.easy_paisa_ok(business_id))
              and ((select public.easy_paisa_owner(business_id)) or kind <> 'setting'));
-- DELETE nahi: mitana = deleted true (doosre phone ko bhi pata chale)

revoke all on public.easy_paisa_records from anon;
grant select, insert, update on public.easy_paisa_records to authenticated;
