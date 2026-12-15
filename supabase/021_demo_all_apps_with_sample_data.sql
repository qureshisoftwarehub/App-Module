-- Irum 15 Dec 2026: har naya demo (website ka 7 din + Super Admin "Naya demo banao") platform ki SAARI apps
-- namoona data ke saath dekhe (asli demo/12345 ki tarah, data sirf phone par).
-- 1) hub_my_context: trial business bhi modules ko 'demo' = true (har module namoona data dikhata hai).
--    'trial' waisa hi; hub (app.js) trial mein password/staff chalne deta hai.
create or replace function public.hub_my_context()
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare r jsonb; v boolean := coalesce((auth.jwt()->'amr') @> '[{"method":"otp"}]'::jsonb or (auth.jwt()->'amr') @> '[{"method":"magiclink"}]'::jsonb, false);
begin
  if public.hub_is_super_admin() then
    return jsonb_build_object('super_admin', true);
  end if;
  if not v then
    update public.hub_members set last_seen_at = now(), open_count = open_count + 1 where user_id = auth.uid();
  end if;
  select jsonb_build_object(
    'super_admin', false, 'viewing', v,
    'role', m.role, 'full_name', m.full_name, 'username', m.username,
    'member_active', m.is_active,
    'business', jsonb_build_object('id', b.id, 'name', b.name, 'active', b.is_active, 'demo', (b.is_demo or b.is_trial), 'trial', b.is_trial,
       'trial_ends_on', (select max(l2.expires_on) from public.hub_licenses l2 where l2.business_id = b.id)),
    'modules', coalesce((
      select jsonb_agg(jsonb_build_object(
        'code', md.code, 'name', md.name, 'app_url', md.app_url, 'sort', md.sort,
        'licensed', l.id is not null,
        'expires_on', l.expires_on,
        'features', coalesce(l.features, '{}'::jsonb),
        'status', case when l.id is null then 'none'
                       when not l.is_enabled then 'off'
                       when l.expires_on < (now() at time zone 'Asia/Karachi')::date then 'expired'
                       else 'active' end
      ) order by md.sort)
      from public.hub_modules md
      left join public.hub_licenses l on l.module_code = md.code and l.business_id = b.id
      where md.is_available), '[]'::jsonb)
  ) into r
  from public.hub_members m join public.hub_businesses b on b.id = m.business_id
  where m.user_id = auth.uid();
  return coalesce(r, jsonb_build_object('super_admin', false, 'no_account', true));
end $function$;

-- 2) Nayi app live ho (is_available = true) to chalte demo (website wale, jin ki saari apps thi) ko bhi khud mil jaye
create or replace function public.hub_module_to_trials()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if new.is_available and (tg_op = 'INSERT' or not coalesce(old.is_available, false)) then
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
revoke execute on function public.hub_module_to_trials() from public, anon, authenticated;
create or replace trigger hub_module_to_trials after insert or update of is_available on public.hub_modules
  for each row execute function public.hub_module_to_trials();
