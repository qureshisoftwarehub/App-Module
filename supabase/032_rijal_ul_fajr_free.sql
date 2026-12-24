-- 032: Rijal ul Fajr sab ke liye free (Irum 24 Dec): 7 din wale demo mein nahi. Khud account: edge fn hub-trial (free: "rf").
-- Free apps (qn, rf) dobara is_available hon to bhi chalte demo mein khud na aayein.
create or replace function public.hub_module_to_trials() returns trigger
language plpgsql security definer set search_path = '' as $function$
begin
  if new.code not in ('qn', 'rf') and new.is_available and (tg_op = 'INSERT' or not coalesce(old.is_available, false)) then
    insert into public.hub_licenses (business_id, module_code, plan, fee_amount, expires_on)
    select b.id, new.code, 'monthly', 0, x.exp
    from public.hub_businesses b
    join lateral (select max(l.expires_on) exp from public.hub_licenses l where l.business_id = b.id) x on true
    where b.is_trial and x.exp >= (now() at time zone 'Asia/Karachi')::date
      and b.notes like 'Website se demo%'
      and not exists (select 1 from public.hub_licenses l where l.business_id = b.id and l.module_code = new.code);
  end if;
  return new;
end $function$;
-- Chalte 7 din wale demo se hatao (demo mein koi online entry nahi hoti)
delete from public.hub_licenses l using public.hub_businesses b
where b.id = l.business_id and b.is_trial and l.module_code = 'rf';
