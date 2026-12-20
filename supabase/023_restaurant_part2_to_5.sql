-- 023: Restaurant Management System, hisse 2-5 (20 Dec 2026).
-- Nayi kinds: kot (kitchen ticket), ingredient, purchase, adjust (waste/stock ginti), expense, staff, spay (tankhwah/advance),
-- close (Day Close), rsub (rider se cash wasool). Staff (cashier/waiter/kitchen; kaam app mein malik chunta hai) ye likh sakta hai:
-- order, customer, payment, kot, expense, adjust, close, rsub. Sirf malik: menu, tables, settings, ingredient, purchase, staff, spay, mitana.
-- Table QR menu: restaurant_public_menu(token) bina login sirf menu (naam, tasveer, qeemat) deta hai; recipe/cost nahi.

alter table public.restaurant_records drop constraint if exists restaurant_records_kind_check;
alter table public.restaurant_records add constraint restaurant_records_kind_check check (kind in
  ('category','item','deal','rtable','customer','order','payment','setting',
   'kot','ingredient','purchase','adjust','expense','staff','spay','close','rsub'));

drop policy if exists restaurant_insert on public.restaurant_records;
create policy restaurant_insert on public.restaurant_records for insert to authenticated
  with check ((select public.restaurant_ok(business_id))
              and ((select public.restaurant_owner(business_id))
                   or (kind in ('order','customer','payment','kot','expense','adjust','close','rsub') and not deleted)));
drop policy if exists restaurant_update on public.restaurant_records;
create policy restaurant_update on public.restaurant_records for update to authenticated
  using ((select public.restaurant_ok(business_id))
         and ((select public.restaurant_owner(business_id)) or kind in ('order','customer','payment','kot','expense','adjust','close','rsub')))
  with check ((select public.restaurant_ok(business_id))
              and ((select public.restaurant_owner(business_id))
                   or (kind in ('order','customer','payment','kot','expense','adjust','close','rsub') and not deleted)));

create or replace function public.restaurant_public_menu(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  with b as (
    select s.business_id, s.data from public.restaurant_records s
    join public.hub_businesses hb on hb.id = s.business_id and hb.is_active
    join public.hub_licenses l on l.business_id = s.business_id and l.module_code = 'rs'
         and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
    where length(coalesce(p_token, '')) >= 16 and s.kind = 'setting' and s.id = 'main' and not s.deleted
      and s.data->>'qrToken' = p_token
    limit 1)
  select case when not exists (select 1 from b) then null else jsonb_build_object(
    'setting', (select jsonb_build_object('name', data->'name', 'logo', data->'logo', 'phone', data->'phone', 'address', data->'address',
                 'ffOn', data->'ffOn', 'rsOn', data->'rsOn', 'gstOn', data->'gstOn', 'gstRate', data->'gstRate',
                 'svcOn', data->'svcOn', 'svcRate', data->'svcRate') from b),
    'categories', (select coalesce(jsonb_agg(r.data || jsonb_build_object('id', r.id)), '[]'::jsonb)
                   from public.restaurant_records r join b on r.business_id = b.business_id
                   where r.kind = 'category' and not r.deleted),
    'items', (select coalesce(jsonb_agg((r.data - 'recipe' - 'cost') || jsonb_build_object('id', r.id)), '[]'::jsonb)
              from public.restaurant_records r join b on r.business_id = b.business_id
              where r.kind = 'item' and not r.deleted and coalesce(r.data->>'off', 'false') <> 'true'),
    'deals', (select coalesce(jsonb_agg((r.data - 'recipe') || jsonb_build_object('id', r.id)), '[]'::jsonb)
              from public.restaurant_records r join b on r.business_id = b.business_id
              where r.kind = 'deal' and not r.deleted)
  ) end;
$$;
revoke execute on function public.restaurant_public_menu(text) from public;
grant execute on function public.restaurant_public_menu(text) to anon, authenticated;
