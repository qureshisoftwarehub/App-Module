-- 033: Umrah Committee (hub code uc) aur Bike Committee (hub code bc). 24 Dec 2026. Do alag modules, do alag tables; saakht ek jaisi.
-- Ek table: kind + id + data jsonb. kinds: committee (qist, mahine, usool), member, payment (qist wasooli), refund (raqam wapas),
--   draw (id = committee_mahina, winners), prize (Umrah / bike ki tafseel, id = member), setting. Sirf malik dekhta hai: cost (Umrah / bike ka kharcha), expense.
-- Staff: members aur payments likhta hai; payment sirf apni likhi hui badal sakta hai; qur'a andazi, raqam wapsi, usool aur mitana sirf malik.
-- Live karte waqt (Irum ki haan ke baad): update public.hub_modules set is_available = true where code in ('uc', 'bc');

-- ---------- Umrah Committee ----------
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('uc', 'Umrah Committee', 'umrah_committee_', 21, false, 'umrah-committee/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;

create or replace function public.umrah_committee_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('uc');
$$;
create or replace function public.umrah_committee_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.umrah_committee_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.umrah_committee_ok(uuid), public.umrah_committee_owner(uuid) from public, anon;
grant execute on function public.umrah_committee_ok(uuid), public.umrah_committee_owner(uuid) to authenticated;

create table if not exists public.umrah_committee_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('committee','member','payment','refund','draw','prize','cost','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint umrah_committee_records_size check (pg_column_size(data) < 60000)
);
create index if not exists umrah_committee_records_pull_idx on public.umrah_committee_records (business_id, updated_at);
create index if not exists umrah_committee_records_tok_idx on public.umrah_committee_records ((data->>'tok')) where kind = 'member';

create or replace function public.umrah_committee_stamp() returns trigger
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
create trigger umrah_committee_records_stamp before insert or update on public.umrah_committee_records
  for each row execute function public.umrah_committee_stamp();

alter table public.umrah_committee_records enable row level security;

create policy umrah_committee_select on public.umrah_committee_records for select to authenticated
  using ((select public.umrah_committee_ok(business_id))
         and (kind not in ('cost','expense') or (select public.umrah_committee_owner(business_id))));
create policy umrah_committee_insert on public.umrah_committee_records for insert to authenticated
  with check ((select public.umrah_committee_ok(business_id))
              and ((select public.umrah_committee_owner(business_id)) or (kind in ('member','payment') and not deleted)));
create policy umrah_committee_update on public.umrah_committee_records for update to authenticated
  using ((select public.umrah_committee_ok(business_id))
         and ((select public.umrah_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid()))))))
  with check ((select public.umrah_committee_ok(business_id))
              and ((select public.umrah_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid()))))));

revoke all on public.umrah_committee_records from anon;
grant select, insert, update on public.umrah_committee_records to authenticated;

-- Member ka apna link (bina login): sirf us ka apna hisaab + jeetne walon ke number aur naam. Phone, CNIC, pata nahi jata.
create or replace function public.umrah_committee_view(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.umrah_committee_records; c jsonb; s jsonb; bname text; bphone text;
begin
  if tok is null or length(tok) < 30 then return null; end if;
  select * into m from public.umrah_committee_records r where r.kind = 'member' and not r.deleted and r.data->>'tok' = tok limit 1;
  if m.id is null then return null; end if;
  select b.name, b.phone into bname, bphone from public.hub_businesses b
    join public.hub_licenses l on l.business_id = b.id and l.module_code = 'uc'
    where b.id = m.business_id and b.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date;
  if not found then return null; end if;
  select data into c from public.umrah_committee_records where business_id = m.business_id and kind = 'committee' and id = m.data->>'cid' and not deleted;
  if c is null then return null; end if;
  select data into s from public.umrah_committee_records where business_id = m.business_id and kind = 'setting' and id = 'main';
  return jsonb_build_object(
    'shop', coalesce(nullif(s->>'name', ''), bname), 'phone', coalesce(nullif(s->>'phone', ''), bphone, ''),
    'committee', jsonb_build_object('name', c->'name', 'start', c->'start', 'months', c->'months', 'rates', c->'rates', 'dueDay', c->'dueDay', 'afterWin', c->'afterWin', 'fine', c->'fine'),
    'member', jsonb_build_object('no', m.data->'no', 'name', m.data->'name', 'from', m.data->'from', 'amount', m.data->'amount', 'before', m.data->'before', 'state', m.data->'state', 'leftMonth', m.data->'leftMonth'),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('no', data->'no', 'amount', data->'amount', 'method', data->'method', 'date', data->'date', 'at', data->'at')), '[]'::jsonb)
                 from public.umrah_committee_records where business_id = m.business_id and kind = 'payment' and not deleted and data->>'memberId' = m.id),
    'refund', (select coalesce(sum((data->>'amount')::numeric), 0) from public.umrah_committee_records where business_id = m.business_id and kind = 'refund' and not deleted and data->>'memberId' = m.id),
    'winners', (select coalesce(jsonb_agg(jsonb_build_object('month', d.data->>'month', 'no', w.data->'no', 'name', w.data->'name', 'me', w.id = m.id) order by d.data->>'month' desc), '[]'::jsonb)
                from public.umrah_committee_records d cross join lateral jsonb_array_elements_text(d.data->'winners') x(id)
                join public.umrah_committee_records w on w.business_id = d.business_id and w.kind = 'member' and w.id = x.id and not w.deleted
                where d.business_id = m.business_id and d.kind = 'draw' and not d.deleted and d.data->>'cid' = m.data->>'cid'));
end $$;
revoke execute on function public.umrah_committee_view(text) from public;
grant execute on function public.umrah_committee_view(text) to anon, authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'uc', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';

-- ---------- Bike Committee ----------
insert into public.hub_modules (code, name, table_prefix, sort, is_available, app_url)
values ('bc', 'Bike Committee', 'bike_committee_', 22, false, 'bike-committee/')
on conflict (code) do update set name = excluded.name, table_prefix = excluded.table_prefix, sort = excluded.sort, app_url = excluded.app_url;

create or replace function public.bike_committee_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('bc');
$$;
create or replace function public.bike_committee_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.bike_committee_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.bike_committee_ok(uuid), public.bike_committee_owner(uuid) from public, anon;
grant execute on function public.bike_committee_ok(uuid), public.bike_committee_owner(uuid) to authenticated;

create table if not exists public.bike_committee_records (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('committee','member','payment','refund','draw','prize','cost','expense','setting')),
  id          text not null check (length(id) between 1 and 80),
  data        jsonb not null default '{}'::jsonb,
  deleted     boolean not null default false,
  created_by  uuid default auth.uid(),
  updated_by  uuid,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, id),
  constraint bike_committee_records_size check (pg_column_size(data) < 60000)
);
create index if not exists bike_committee_records_pull_idx on public.bike_committee_records (business_id, updated_at);
create index if not exists bike_committee_records_tok_idx on public.bike_committee_records ((data->>'tok')) where kind = 'member';

create or replace function public.bike_committee_stamp() returns trigger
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
create trigger bike_committee_records_stamp before insert or update on public.bike_committee_records
  for each row execute function public.bike_committee_stamp();

alter table public.bike_committee_records enable row level security;

create policy bike_committee_select on public.bike_committee_records for select to authenticated
  using ((select public.bike_committee_ok(business_id))
         and (kind not in ('cost','expense') or (select public.bike_committee_owner(business_id))));
create policy bike_committee_insert on public.bike_committee_records for insert to authenticated
  with check ((select public.bike_committee_ok(business_id))
              and ((select public.bike_committee_owner(business_id)) or (kind in ('member','payment') and not deleted)));
create policy bike_committee_update on public.bike_committee_records for update to authenticated
  using ((select public.bike_committee_ok(business_id))
         and ((select public.bike_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid()))))))
  with check ((select public.bike_committee_ok(business_id))
              and ((select public.bike_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid()))))));

revoke all on public.bike_committee_records from anon;
grant select, insert, update on public.bike_committee_records to authenticated;

-- Member ka apna link (bina login): sirf us ka apna hisaab + jeetne walon ke number aur naam. Phone, CNIC, pata nahi jata.
create or replace function public.bike_committee_view(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.bike_committee_records; c jsonb; s jsonb; bname text; bphone text;
begin
  if tok is null or length(tok) < 30 then return null; end if;
  select * into m from public.bike_committee_records r where r.kind = 'member' and not r.deleted and r.data->>'tok' = tok limit 1;
  if m.id is null then return null; end if;
  select b.name, b.phone into bname, bphone from public.hub_businesses b
    join public.hub_licenses l on l.business_id = b.id and l.module_code = 'bc'
    where b.id = m.business_id and b.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date;
  if not found then return null; end if;
  select data into c from public.bike_committee_records where business_id = m.business_id and kind = 'committee' and id = m.data->>'cid' and not deleted;
  if c is null then return null; end if;
  select data into s from public.bike_committee_records where business_id = m.business_id and kind = 'setting' and id = 'main';
  return jsonb_build_object(
    'shop', coalesce(nullif(s->>'name', ''), bname), 'phone', coalesce(nullif(s->>'phone', ''), bphone, ''),
    'committee', jsonb_build_object('name', c->'name', 'start', c->'start', 'months', c->'months', 'rates', c->'rates', 'dueDay', c->'dueDay', 'afterWin', c->'afterWin', 'fine', c->'fine'),
    'member', jsonb_build_object('no', m.data->'no', 'name', m.data->'name', 'from', m.data->'from', 'amount', m.data->'amount', 'before', m.data->'before', 'state', m.data->'state', 'leftMonth', m.data->'leftMonth'),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('no', data->'no', 'amount', data->'amount', 'method', data->'method', 'date', data->'date', 'at', data->'at')), '[]'::jsonb)
                 from public.bike_committee_records where business_id = m.business_id and kind = 'payment' and not deleted and data->>'memberId' = m.id),
    'refund', (select coalesce(sum((data->>'amount')::numeric), 0) from public.bike_committee_records where business_id = m.business_id and kind = 'refund' and not deleted and data->>'memberId' = m.id),
    'winners', (select coalesce(jsonb_agg(jsonb_build_object('month', d.data->>'month', 'no', w.data->'no', 'name', w.data->'name', 'me', w.id = m.id) order by d.data->>'month' desc), '[]'::jsonb)
                from public.bike_committee_records d cross join lateral jsonb_array_elements_text(d.data->'winners') x(id)
                join public.bike_committee_records w on w.business_id = d.business_id and w.kind = 'member' and w.id = x.id and not w.deleted
                where d.business_id = m.business_id and d.kind = 'draw' and not d.deleted and d.data->>'cid' = m.data->>'cid'));
end $$;
revoke execute on function public.bike_committee_view(text) from public;
grant execute on function public.bike_committee_view(text) to anon, authenticated;

-- Demo account (demo / 12345) ko license; namoona data sirf phone par (app khud banati hai).
insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
select b.id, 'bc', 'yearly', 0, '2099-12-31' from public.hub_businesses b where b.is_demo
on conflict (business_id, module_code) do update set is_enabled = true, expires_on = '2099-12-31';
