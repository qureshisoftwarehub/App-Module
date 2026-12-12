-- 12 Dec 2026 (Irum): Super Admin khud demo ID banaye (apna username/password), Demo log par har app ki entries,
-- aur "Dekho" se bina password demo client ki app khol kar dekhe.
-- "Dekho" wala login magic link (OTP) se hota hai: us waqt client ka "aakhri istemal" / "dafa khola" NAHI badalta.

-- (1) hub_my_context: Dekho (otp login) par last_seen na badle, aur app ko 'viewing' bataye
create or replace function public.hub_my_context()
returns jsonb language plpgsql security definer set search_path = '' as $$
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
    'business', jsonb_build_object('id', b.id, 'name', b.name, 'active', b.is_active, 'demo', b.is_demo, 'trial', b.is_trial,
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
end $$;

-- (2) hub_module_opened: Dekho par ginti na barhe
create or replace function public.hub_module_opened(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare bid uuid;
begin
  if coalesce((auth.jwt()->'amr') @> '[{"method":"otp"}]'::jsonb or (auth.jwt()->'amr') @> '[{"method":"magiclink"}]'::jsonb, false) then return; end if;
  select business_id into bid from public.hub_members where user_id = auth.uid() and is_active;
  if bid is null or not exists (select 1 from public.hub_modules where code = p_code) then return; end if;
  insert into public.hub_module_usage (user_id, business_id, module_code) values (auth.uid(), bid, p_code)
  on conflict (user_id, module_code) do update
    set last_open_at = now(), open_count = public.hub_module_usage.open_count + 1, business_id = excluded.business_id;
end $$;

-- (3) Demo log: har demo (is_trial) business ki har app mein kitni entries aur aakhri entry kab (sirf Super Admin)
create or replace function public.hub_trial_entries()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare md record; t record; ts text; parts text[] := '{}'; res jsonb;
begin
  if not public.hub_is_super_admin() then raise exception 'Not allowed'; end if;
  for md in select code, table_prefix from public.hub_modules where coalesce(table_prefix, '') <> '' loop
    for t in
      select c.table_name from information_schema.columns c
      join information_schema.tables tb on tb.table_schema = 'public' and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
      where c.table_schema = 'public' and c.column_name = 'business_id' and left(c.table_name, length(md.table_prefix)) = md.table_prefix
    loop
      select string_agg(format('%I', column_name), ', ') into ts from information_schema.columns
       where table_schema = 'public' and table_name = t.table_name and data_type like 'timestamp%'
         and column_name in ('created_at', 'updated_at', 'edited_at', 'recorded_at', 'synced_at');
      parts := parts || format('select %L::text code, business_id, count(*)::bigint n, max(%s)::timestamptz last_at from public.%I where business_id in (select id from public.hub_businesses where is_trial) group by business_id',
        md.code, case when ts is null then 'null::timestamptz' when ts like '%,%' then 'greatest(' || ts || ')' else ts end, t.table_name);
    end loop;
  end loop;
  if cardinality(parts) = 0 then return '[]'::jsonb; end if;
  execute format('select coalesce(jsonb_agg(jsonb_build_object(''business_id'', business_id, ''code'', code, ''n'', n, ''last_at'', last_at)), ''[]''::jsonb)
    from (select code, business_id, sum(n) n, max(last_at) last_at from (%s) z group by code, business_id) s', array_to_string(parts, ' union all ')) into res;
  return res;
end $$;
revoke all on function public.hub_trial_entries() from public, anon;
grant execute on function public.hub_trial_entries() to authenticated;
