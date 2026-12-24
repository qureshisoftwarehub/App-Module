-- 034: Umrah / Bike Committee mein shehr (24 Dec 2026). Super Admin ON: hub_licenses.features.on_cities = true.
-- Staff ka shehr: records (kind setting, id 'staff') data.map { user_id: shehr ki id | '*' }. ON ho to staff ko sirf apne shehr ki committees ka data milta hai; shehr na chuna ho to kuch nahi.
-- my_cids(): null = koi rok nahi (malik, OFF, ya '*'), warna ijazat wali committees. OFF clients ke liye kuch nahi badalta.

-- ---------- Umrah Committee ----------
create or replace function public.umrah_committee_my_cids() returns text[]
language sql stable security definer set search_path = '' as $$
  select case
    when m.role = 'owner' then null
    when not exists (select 1 from public.hub_licenses l where l.business_id = m.business_id and l.module_code = 'uc' and (l.features->'on_cities') = 'true'::jsonb) then null
    when s.city = '*' then null
    else coalesce((select array_agg(c.id) from public.umrah_committee_records c where c.business_id = m.business_id and c.kind = 'committee' and c.data->>'city' = s.city), array[]::text[]) end
  from public.hub_members m
  left join lateral (select r.data->'map'->>(m.user_id::text) as city from public.umrah_committee_records r
                     where r.business_id = m.business_id and r.kind = 'setting' and r.id = 'staff' and not r.deleted) s on true
  where m.user_id = auth.uid() and m.is_active;
$$;
create or replace function public.umrah_committee_member_in(b uuid, mid text, cids text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select b = public.hub_my_business_id() and exists (select 1 from public.umrah_committee_records r where r.business_id = b and r.kind = 'member' and r.id = mid and r.data->>'cid' = any (cids));
$$;
revoke execute on function public.umrah_committee_my_cids(), public.umrah_committee_member_in(uuid, text, text[]) from public, anon;
grant execute on function public.umrah_committee_my_cids(), public.umrah_committee_member_in(uuid, text, text[]) to authenticated;

alter policy umrah_committee_select on public.umrah_committee_records
  using ((select public.umrah_committee_ok(business_id))
         and (kind not in ('cost','expense') or (select public.umrah_committee_owner(business_id)))
         and (kind <> 'setting' or id = 'main' or (select public.umrah_committee_owner(business_id)))
         and ((select public.umrah_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.umrah_committee_my_cids())::text[])
              when 'payment' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids())) when 'refund' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids()))
              else data->>'cid' = any ((select public.umrah_committee_my_cids())::text[]) end));
alter policy umrah_committee_insert on public.umrah_committee_records
  with check ((select public.umrah_committee_ok(business_id))
              and ((select public.umrah_committee_owner(business_id)) or (kind in ('member','payment') and not deleted))
              and ((select public.umrah_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.umrah_committee_my_cids())::text[])
              when 'payment' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids())) when 'refund' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids()))
              else data->>'cid' = any ((select public.umrah_committee_my_cids())::text[]) end));
alter policy umrah_committee_update on public.umrah_committee_records
  using ((select public.umrah_committee_ok(business_id))
         and ((select public.umrah_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid())))))
         and ((select public.umrah_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.umrah_committee_my_cids())::text[])
              when 'payment' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids())) when 'refund' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids()))
              else data->>'cid' = any ((select public.umrah_committee_my_cids())::text[]) end))
  with check ((select public.umrah_committee_ok(business_id))
              and ((select public.umrah_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid())))))
              and ((select public.umrah_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.umrah_committee_my_cids())::text[])
              when 'payment' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids())) when 'refund' then public.umrah_committee_member_in(business_id, data->>'memberId', (select public.umrah_committee_my_cids()))
              else data->>'cid' = any ((select public.umrah_committee_my_cids())::text[]) end));

-- ---------- Bike Committee ----------
create or replace function public.bike_committee_my_cids() returns text[]
language sql stable security definer set search_path = '' as $$
  select case
    when m.role = 'owner' then null
    when not exists (select 1 from public.hub_licenses l where l.business_id = m.business_id and l.module_code = 'bc' and (l.features->'on_cities') = 'true'::jsonb) then null
    when s.city = '*' then null
    else coalesce((select array_agg(c.id) from public.bike_committee_records c where c.business_id = m.business_id and c.kind = 'committee' and c.data->>'city' = s.city), array[]::text[]) end
  from public.hub_members m
  left join lateral (select r.data->'map'->>(m.user_id::text) as city from public.bike_committee_records r
                     where r.business_id = m.business_id and r.kind = 'setting' and r.id = 'staff' and not r.deleted) s on true
  where m.user_id = auth.uid() and m.is_active;
$$;
create or replace function public.bike_committee_member_in(b uuid, mid text, cids text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select b = public.hub_my_business_id() and exists (select 1 from public.bike_committee_records r where r.business_id = b and r.kind = 'member' and r.id = mid and r.data->>'cid' = any (cids));
$$;
revoke execute on function public.bike_committee_my_cids(), public.bike_committee_member_in(uuid, text, text[]) from public, anon;
grant execute on function public.bike_committee_my_cids(), public.bike_committee_member_in(uuid, text, text[]) to authenticated;

alter policy bike_committee_select on public.bike_committee_records
  using ((select public.bike_committee_ok(business_id))
         and (kind not in ('cost','expense') or (select public.bike_committee_owner(business_id)))
         and (kind <> 'setting' or id = 'main' or (select public.bike_committee_owner(business_id)))
         and ((select public.bike_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.bike_committee_my_cids())::text[])
              when 'payment' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids())) when 'refund' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids()))
              else data->>'cid' = any ((select public.bike_committee_my_cids())::text[]) end));
alter policy bike_committee_insert on public.bike_committee_records
  with check ((select public.bike_committee_ok(business_id))
              and ((select public.bike_committee_owner(business_id)) or (kind in ('member','payment') and not deleted))
              and ((select public.bike_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.bike_committee_my_cids())::text[])
              when 'payment' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids())) when 'refund' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids()))
              else data->>'cid' = any ((select public.bike_committee_my_cids())::text[]) end));
alter policy bike_committee_update on public.bike_committee_records
  using ((select public.bike_committee_ok(business_id))
         and ((select public.bike_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid())))))
         and ((select public.bike_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.bike_committee_my_cids())::text[])
              when 'payment' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids())) when 'refund' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids()))
              else data->>'cid' = any ((select public.bike_committee_my_cids())::text[]) end))
  with check ((select public.bike_committee_ok(business_id))
              and ((select public.bike_committee_owner(business_id)) or (not deleted and (kind = 'member' or (kind = 'payment' and created_by = (select auth.uid())))))
              and ((select public.bike_committee_my_cids()) is null or case kind when 'setting' then true when 'committee' then id = any ((select public.bike_committee_my_cids())::text[])
              when 'payment' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids())) when 'refund' then public.bike_committee_member_in(business_id, data->>'memberId', (select public.bike_committee_my_cids()))
              else data->>'cid' = any ((select public.bike_committee_my_cids())::text[]) end));
