-- 013: Bike-Workshop module (hub code bk, tables bk_*). 9 Dec 2026.
-- Purani app qureshisoftwarehub/Bike-Workshop (Shehbaz Autos client, doosra Supabase) ko haath nahi lagaya.
-- Har table mein business_id (khud bharta hai: hub_my_business_id()) + RLS: apna business + bk license chalu.
-- Malik-only: dukaan ki settings badalna, bill / stock / wapsi mitana.

insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('bk', 'Bike-Workshop', 'bk_', 10, true, 'bike-workshop/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort,
  is_available = excluded.is_available, app_url = excluded.app_url;

create or replace function public.bk_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('bk');
$$;
create or replace function public.bk_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.bk_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.bk_ok(uuid), public.bk_owner(uuid) from public, anon;
grant execute on function public.bk_ok(uuid), public.bk_owner(uuid) to authenticated;

-- business_id khud bharo (app purani tarah bina business_id ke row bhejti hai)
create or replace function public.bk_fill_business() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.business_id is null then new.business_id := public.hub_my_business_id(); end if;
  return new;
end $$;
revoke execute on function public.bk_fill_business() from public, anon, authenticated;

-- Bills: id app khud banati hai (dobara bhejne par dobara bill nahi banta). bill_no har dukaan ka apna, edit par wahi rehta hai.
create table public.bk_bills (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.hub_businesses(id) on delete cascade,
  bill_no      integer,
  bike         text not null default '',
  work         jsonb not null default '[]'::jsonb,
  parts        jsonb not null default '[]'::jsonb,
  total        numeric not null default 0,
  discount     numeric not null default 0,
  prev_due     numeric not null default 0,
  paid         numeric,
  cust_name    text not null default '',
  cust_phone   text not null default '',
  next_service date,
  moved_to     uuid,
  created_by   uuid default auth.uid(),
  created_at   timestamptz not null default now(),
  edited_at    timestamptz,
  edit_count   integer not null default 0,
  constraint bk_bills_size check (pg_column_size(work) + pg_column_size(parts) < 60000)
);
create index bk_bills_business_idx on public.bk_bills (business_id, created_at desc);
create unique index bk_bills_no_idx on public.bk_bills (business_id, bill_no);

create or replace function public.bk_bill_no() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('bk_bill_no:' || new.business_id::text));
  select coalesce(max(bill_no), 0) + 1 into new.bill_no from public.bk_bills where business_id = new.business_id;
  return new;
end $$;
revoke execute on function public.bk_bill_no() from public, anon, authenticated;

-- Update par bill_no, business, banane ki tareekh kabhi nahi badalte
create or replace function public.bk_bill_keep() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.bill_no := old.bill_no; new.business_id := old.business_id; new.created_at := old.created_at; new.created_by := old.created_by;
  return new;
end $$;

create table public.bk_payments (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  bill_id     uuid not null references public.bk_bills(id) on delete cascade,
  amount      numeric not null check (amount > 0),
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index bk_payments_business_idx on public.bk_payments (business_id, created_at desc);

create table public.bk_stock (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  name        text not null,
  brand       text not null default '',
  qty         numeric not null default 0,
  cost        numeric,
  lim         numeric,
  barcode     text,
  box         text,
  updated_at  timestamptz not null default now(),
  primary key (business_id, name, brand)
);
create index bk_stock_barcode_idx on public.bk_stock (business_id, barcode);

create table public.bk_stock_log (
  id          bigint generated always as identity primary key,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  name        text not null,
  brand       text not null default '',
  delta       numeric not null,
  why         text not null default 'sale',
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index bk_stock_log_business_idx on public.bk_stock_log (business_id, created_at);

create table public.bk_outside (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  bill_id     uuid,
  bike        text not null default '',
  item        text not null default '',
  shop        text not null default '',
  price       numeric not null default 0,
  created_at  timestamptz not null default now()
);
create index bk_outside_business_idx on public.bk_outside (business_id, created_at desc);

create table public.bk_settings (
  business_id uuid primary key references public.hub_businesses(id) on delete cascade,
  name        text not null default '',
  phone       text not null default '',
  address     text not null default '',
  wa_number   text not null default '',
  updated_at  timestamptz not null default now()
);

-- triggers
create trigger bk_bills_fill before insert on public.bk_bills for each row execute function public.bk_fill_business();
create trigger bk_bills_no before insert on public.bk_bills for each row execute function public.bk_bill_no();
create trigger bk_bills_keep before update on public.bk_bills for each row execute function public.bk_bill_keep();
create trigger bk_payments_fill before insert on public.bk_payments for each row execute function public.bk_fill_business();
create trigger bk_stock_fill before insert on public.bk_stock for each row execute function public.bk_fill_business();
create trigger bk_stock_log_fill before insert on public.bk_stock_log for each row execute function public.bk_fill_business();
create trigger bk_outside_fill before insert on public.bk_outside for each row execute function public.bk_fill_business();
create trigger bk_settings_fill before insert on public.bk_settings for each row execute function public.bk_fill_business();

-- RLS
alter table public.bk_bills enable row level security;
alter table public.bk_payments enable row level security;
alter table public.bk_stock enable row level security;
alter table public.bk_stock_log enable row level security;
alter table public.bk_outside enable row level security;
alter table public.bk_settings enable row level security;

create policy bk_bills_sel on public.bk_bills for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_bills_ins on public.bk_bills for insert to authenticated with check ((select public.bk_ok(business_id)));
create policy bk_bills_upd on public.bk_bills for update to authenticated using ((select public.bk_ok(business_id))) with check ((select public.bk_ok(business_id)));
create policy bk_bills_del on public.bk_bills for delete to authenticated using ((select public.bk_owner(business_id)));

create policy bk_payments_sel on public.bk_payments for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_payments_ins on public.bk_payments for insert to authenticated
  with check ((select public.bk_ok(business_id)) and exists (select 1 from public.bk_bills b where b.id = bill_id and b.business_id = bk_payments.business_id));
create policy bk_payments_del on public.bk_payments for delete to authenticated using ((select public.bk_owner(business_id)));

create policy bk_stock_sel on public.bk_stock for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_stock_ins on public.bk_stock for insert to authenticated with check ((select public.bk_ok(business_id)));
create policy bk_stock_upd on public.bk_stock for update to authenticated using ((select public.bk_ok(business_id))) with check ((select public.bk_ok(business_id)));
create policy bk_stock_del on public.bk_stock for delete to authenticated using ((select public.bk_owner(business_id)));

create policy bk_stock_log_sel on public.bk_stock_log for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_stock_log_ins on public.bk_stock_log for insert to authenticated with check ((select public.bk_ok(business_id)));

create policy bk_outside_sel on public.bk_outside for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_outside_ins on public.bk_outside for insert to authenticated with check ((select public.bk_ok(business_id)));
create policy bk_outside_del on public.bk_outside for delete to authenticated using ((select public.bk_owner(business_id)));

create policy bk_settings_sel on public.bk_settings for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_settings_ins on public.bk_settings for insert to authenticated with check ((select public.bk_owner(business_id)));
create policy bk_settings_upd on public.bk_settings for update to authenticated using ((select public.bk_owner(business_id))) with check ((select public.bk_owner(business_id)));

revoke all on public.bk_bills, public.bk_payments, public.bk_stock, public.bk_stock_log, public.bk_outside, public.bk_settings from anon;
grant select, insert, update, delete on public.bk_bills, public.bk_stock to authenticated;
grant select, insert, delete on public.bk_payments, public.bk_outside to authenticated;
grant select, insert on public.bk_stock_log to authenticated;
grant select, insert, update on public.bk_settings to authenticated;

-- 9 Dec (Irum): Maalik ka hissa phir PIN se (purani app ki tarah). PIN ka hash yahan; sirf malik badal sakta hai.
alter table public.bk_settings add column if not exists pin text not null default '';

-- 10 Dec (Irum, client ki shikayat "record ghayab"): (1) khule tabs (adhoore bill) ka online backup bk_drafts,
-- (2) bill mitana = deleted_at (record rehta hai, malik wapas laa sakta hai).
alter table public.bk_bills add column if not exists deleted_at timestamptz;
alter table public.bk_bills add column if not exists deleted_by uuid;
create table if not exists public.bk_drafts (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  tid         text not null,
  data        jsonb not null default '{}'::jsonb,
  status      text not null default 'open' check (status in ('open','saved','removed')),
  updated_by  uuid default auth.uid(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, tid),
  constraint bk_drafts_size check (pg_column_size(data) < 60000)
);
create index if not exists bk_drafts_open_idx on public.bk_drafts (business_id, status, updated_at desc);
create trigger bk_drafts_fill before insert on public.bk_drafts for each row execute function public.bk_fill_business();
alter table public.bk_drafts enable row level security;
create policy bk_drafts_sel on public.bk_drafts for select to authenticated using ((select public.bk_ok(business_id)));
create policy bk_drafts_ins on public.bk_drafts for insert to authenticated with check ((select public.bk_ok(business_id)));
create policy bk_drafts_upd on public.bk_drafts for update to authenticated using ((select public.bk_ok(business_id))) with check ((select public.bk_ok(business_id)));
revoke all on public.bk_drafts from anon;
grant select, insert, update on public.bk_drafts to authenticated;
