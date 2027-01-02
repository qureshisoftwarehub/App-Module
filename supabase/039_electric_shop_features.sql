-- 039: Electric Shop & Repairing: Zobaze wale features (Irum, 1 Jan 2027). Nayi kinds: close (din ka cash hisaab), photo (cheez ki photo).
-- Staff ki ijazat: setting row 'staff' { map: { user_id: { br: dukan, no: ['sale','repair','stockin','make','close', ...] } } }. 'no' mein jo kaam ho wo server bhi nahi leta.
-- (disc, rate, credit sirf app mein rukte hain: wo bill ke andar ki cheezein hain.)
alter table public.electric_shop_repairing_records drop constraint electric_shop_repairing_records_kind_check;
alter table public.electric_shop_repairing_records add constraint electric_shop_repairing_records_kind_check
  check (kind in ('customer','item','cost','sale','ret','payment','repair','supplier','stockin','make','adjust','worker','spay','wearn','wpay','expense','setting','close','photo'));

create function public.electric_shop_repairing_staff_off() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce((select array(select jsonb_array_elements_text(case when jsonb_typeof(r.data->'map'->(auth.uid()::text)->'no') = 'array' then r.data->'map'->(auth.uid()::text)->'no' else '[]'::jsonb end))
    from public.electric_shop_repairing_records r where r.business_id = public.hub_my_business_id() and r.kind = 'setting' and r.id = 'staff' and not r.deleted), '{}'::text[]);
$$;
revoke execute on function public.electric_shop_repairing_staff_off() from public, anon;
grant execute on function public.electric_shop_repairing_staff_off() to authenticated;

alter policy electric_shop_repairing_select on public.electric_shop_repairing_records
  using ((select public.electric_shop_repairing_ok(business_id))
         and (kind in ('customer','item','sale','ret','payment','repair','supplier','stockin','make','adjust','worker','setting','close','photo') or (select public.electric_shop_repairing_owner(business_id))));
alter policy electric_shop_repairing_insert on public.electric_shop_repairing_records
  with check ((select public.electric_shop_repairing_ok(business_id))
              and ((select public.electric_shop_repairing_owner(business_id))
                   or (kind in ('customer','sale','payment','repair','stockin','make','close') and not deleted and not (kind = any (coalesce((select public.electric_shop_repairing_staff_off()), '{}'::text[]))))));
alter policy electric_shop_repairing_update on public.electric_shop_repairing_records
  using ((select public.electric_shop_repairing_ok(business_id))
         and ((select public.electric_shop_repairing_owner(business_id))
              or (kind in ('customer','sale','payment','repair','stockin','make','close') and not deleted and not (kind = any (coalesce((select public.electric_shop_repairing_staff_off()), '{}'::text[]))))))
  with check ((select public.electric_shop_repairing_ok(business_id))
              and ((select public.electric_shop_repairing_owner(business_id))
                   or (kind in ('customer','sale','payment','repair','stockin','make','close') and not deleted and not (kind = any (coalesce((select public.electric_shop_repairing_staff_off()), '{}'::text[]))))));
