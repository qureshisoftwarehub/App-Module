-- 010: Water Supply Application module (hub code ws, table water_supply_records). 8 Dec 2026.
-- Purani app (qureshisoftwarehub/water-supply, live client ka Supabase alag account par, us ko haath nahi lagaya)
-- ki "records" table jaisi: har cheez (customer, delivery, payment, expense, plant, sale, load, handover, order,
-- setting, shop) ek row, kind + day + data jsonb.
-- Access: apna business + ws license chalu. Staff (delivery wala) kharcha / plant / counter sale / setting / cash jama nahi dekhta.
-- Grahak ka order link (bina login): water_supply_portal(tok), water_supply_order(tok, qty, note).

update public.hub_modules set table_prefix = 'water_supply_' where code = 'ws';

create or replace function public.water_supply_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('ws');
$$;
create or replace function public.water_supply_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.water_supply_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.water_supply_ok(uuid), public.water_supply_owner(uuid) from public, anon;
grant execute on function public.water_supply_ok(uuid), public.water_supply_owner(uuid) to authenticated;

create table public.water_supply_records (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind        text not null check (kind in ('customer','delivery','payment','expense','plant','sale','load','handover','order','setting','shop')),
  day         date not null default ((now() at time zone 'Asia/Karachi')::date),
  data        jsonb not null default '{}'::jsonb,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  deleted_by  uuid,
  constraint water_supply_records_size check (pg_column_size(data) < 100000)
);
create index water_supply_records_business_idx on public.water_supply_records (business_id, kind, day);
create index water_supply_records_tok_idx on public.water_supply_records ((data->>'tok')) where kind = 'customer';

alter table public.water_supply_records enable row level security;

-- Parhna: malik sab; staff owner-only cheezein nahi
create policy water_supply_select on public.water_supply_records for select to authenticated
  using (deleted_at is null and (select public.water_supply_ok(business_id))
         and ((select public.water_supply_owner(business_id)) or kind not in ('expense','plant','sale','setting','handover')));
-- Likhna: staff sirf grahak, delivery, wasooli, Suzuki load
create policy water_supply_insert on public.water_supply_records for insert to authenticated
  with check ((select public.water_supply_ok(business_id)) and deleted_at is null
              and ((select public.water_supply_owner(business_id)) or kind in ('customer','delivery','payment','load')));
-- Badalna: staff sirf grahak aur order
create policy water_supply_update on public.water_supply_records for update to authenticated
  using (deleted_at is null and (select public.water_supply_ok(business_id))
         and ((select public.water_supply_owner(business_id)) or kind in ('customer','order')))
  with check ((select public.water_supply_ok(business_id)) and deleted_at is null
              and ((select public.water_supply_owner(business_id)) or kind in ('customer','order')));
-- DELETE ki policy nahi: mitana = water_supply_delete() (deleted_at)

revoke all on public.water_supply_records from anon;
grant select, insert, update on public.water_supply_records to authenticated;

-- Mitana (chhupana): malik sab; staff sirf apni aaj ki delivery / wasooli / load
create or replace function public.water_supply_delete(rec uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.water_supply_records r set deleted_at = now(), deleted_by = auth.uid()
   where r.id = rec and r.deleted_at is null and public.water_supply_ok(r.business_id)
     and (public.water_supply_owner(r.business_id)
          or (r.created_by = auth.uid() and r.day = (now() at time zone 'Asia/Karachi')::date and r.kind in ('delivery','payment','load')));
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke execute on function public.water_supply_delete(uuid) from public, anon;
grant execute on function public.water_supply_delete(uuid) to authenticated;

-- Grahak ke link ke liye: business chalu aur ws license chalu?
create or replace function public.water_supply_live(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.hub_businesses x join public.hub_licenses l on l.business_id = x.id and l.module_code = 'ws'
                 where x.id = b and x.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date);
$$;
revoke execute on function public.water_supply_live(uuid) from public, anon, authenticated;

create or replace function public.water_supply_portal(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.water_supply_records; shop jsonb; bname text; bphone text; bal numeric := 0; held numeric := 0; ords jsonb;
begin
  if tok is null or length(tok) < 16 then return null; end if;
  select * into c from public.water_supply_records where kind = 'customer' and deleted_at is null and data->>'tok' = tok limit 1;
  if c.id is null or not public.water_supply_live(c.business_id) then return null; end if;
  select name, phone into bname, bphone from public.hub_businesses where id = c.business_id;
  select data into shop from public.water_supply_records where business_id = c.business_id and kind = 'shop' and deleted_at is null order by created_at limit 1;
  select coalesce(sum(case when kind = 'delivery' then coalesce((data->>'amount')::numeric,0) - coalesce((data->>'paid')::numeric,0)
                           when kind = 'payment' then -coalesce((data->>'amount')::numeric,0) else 0 end),0),
         coalesce(sum(case when kind = 'delivery' and data->>'type' = 'bottle' then coalesce((data->>'qty')::numeric,0) - coalesce((data->>'ret')::numeric,0) else 0 end),0)
    into bal, held
    from public.water_supply_records where business_id = c.business_id and deleted_at is null and kind in ('delivery','payment') and data->>'cust' = c.id::text;
  select coalesce(jsonb_agg(jsonb_build_object('qty', data->'qty', 'at', data->'at', 'note', data->'note') order by created_at), '[]'::jsonb) into ords
    from public.water_supply_records where business_id = c.business_id and kind = 'order' and deleted_at is null and data->>'cust' = c.id::text and data->>'status' = 'new';
  return jsonb_build_object('shop', bname, 'phone', coalesce(nullif(shop->>'phone',''), bphone, ''), 'name', c.data->>'name',
    'type', coalesce(c.data->>'type','bottle'), 'rate', c.data->'rate', 'bal', bal, 'held', held, 'orders', ords);
end $$;

create or replace function public.water_supply_order(tok text, qty numeric, note text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.water_supply_records; n int;
begin
  if tok is null or length(tok) < 16 then return jsonb_build_object('ok', false, 'err', 'link'); end if;
  select * into c from public.water_supply_records where kind = 'customer' and deleted_at is null and data->>'tok' = tok limit 1;
  if c.id is null or not public.water_supply_live(c.business_id) then return jsonb_build_object('ok', false, 'err', 'link'); end if;
  if qty is null or qty <= 0 or qty > 100000 then return jsonb_build_object('ok', false, 'err', 'qty'); end if;
  select count(*) into n from public.water_supply_records where business_id = c.business_id and kind = 'order' and deleted_at is null and data->>'cust' = c.id::text and data->>'status' = 'new';
  if n >= 3 then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  insert into public.water_supply_records (business_id, kind, data, created_by)
  values (c.business_id, 'order', jsonb_build_object('cust', c.id::text, 'qty', qty, 'note', left(coalesce(note,''), 200), 'status', 'new', 'at', now()), null);
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.water_supply_portal(text), public.water_supply_order(text, numeric, text) from public;
grant execute on function public.water_supply_portal(text), public.water_supply_order(text, numeric, text) to anon, authenticated;
