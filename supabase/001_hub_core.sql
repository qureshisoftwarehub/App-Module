-- Qureshi Software Hub: CORE tables (prefix hub_). Module tables apne prefix (jw_, ms_ ...) ke saath alag.

create table public.hub_modules (
  code text primary key,           -- jw, ms, kh, sc, ws, pt, ss, dc, qn
  name text not null,
  table_prefix text not null unique,
  sort smallint not null default 0,
  is_available boolean not null default true,
  app_url text
);

create table public.hub_businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text, phone text, city text, notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.hub_super_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.hub_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  role text not null check (role in ('owner','staff')),
  full_name text, username text not null unique,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.hub_members(business_id);

create table public.hub_licenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  module_code text not null references public.hub_modules(code),
  plan text not null default 'monthly' check (plan in ('monthly','yearly')),
  fee_amount numeric(12,2) not null default 0,
  starts_on date not null default current_date,
  expires_on date not null,
  is_enabled boolean not null default true,
  features jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (business_id, module_code)
);
create index on public.hub_licenses(module_code);

create table public.hub_payments (
  id uuid primary key default gen_random_uuid(),
  license_id uuid not null references public.hub_licenses(id) on delete cascade,
  amount numeric(12,2) not null,
  paid_on date not null default current_date,
  period_to date not null,
  note text,
  created_at timestamptz not null default now()
);
create index on public.hub_payments(license_id);

-- ============ Helper functions ============
create or replace function public.hub_is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.hub_super_admins where user_id = auth.uid());
$$;

create or replace function public.hub_my_business_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select business_id from public.hub_members where user_id = auth.uid() and is_active;
$$;

create or replace function public.hub_my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.hub_members where user_id = auth.uid() and is_active;
$$;

-- Module ka license abhi chal raha hai? (har module ki RLS isay use karegi)
create or replace function public.hub_has_module(p_module text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.hub_members m
    join public.hub_businesses b on b.id = m.business_id and b.is_active
    join public.hub_licenses l on l.business_id = m.business_id and l.module_code = p_module
    where m.user_id = auth.uid() and m.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
  );
$$;

-- Login ke baad app yehi ek call karti hai. Fee ki raqam client ko NAHI bhejti.
create or replace function public.hub_my_context() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if public.hub_is_super_admin() then
    return jsonb_build_object('super_admin', true);
  end if;
  update public.hub_members set last_seen_at = now() where user_id = auth.uid();
  select jsonb_build_object(
    'super_admin', false,
    'role', m.role, 'full_name', m.full_name, 'username', m.username,
    'member_active', m.is_active,
    'business', jsonb_build_object('id', b.id, 'name', b.name, 'active', b.is_active),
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

revoke execute on function public.hub_is_super_admin, public.hub_my_business_id, public.hub_my_role,
  public.hub_has_module(text), public.hub_my_context from public, anon;
grant execute on function public.hub_is_super_admin, public.hub_my_business_id, public.hub_my_role,
  public.hub_has_module(text), public.hub_my_context to authenticated;

-- ============ Privacy (RLS) ============
alter table public.hub_modules enable row level security;
alter table public.hub_businesses enable row level security;
alter table public.hub_super_admins enable row level security;
alter table public.hub_members enable row level security;
alter table public.hub_licenses enable row level security;
alter table public.hub_payments enable row level security;

-- modules list: har login wala parh sakta hai, badal sirf super admin
create policy hub_modules_read on public.hub_modules for select to authenticated using (true);
create policy hub_modules_admin on public.hub_modules for all to authenticated
  using ((select public.hub_is_super_admin())) with check ((select public.hub_is_super_admin()));

-- super admin list: sirf super admin dekhe
create policy hub_sa_read on public.hub_super_admins for select to authenticated
  using ((select public.hub_is_super_admin()));

-- businesses: super admin sab; client sirf apna (sirf parh sake)
create policy hub_biz_admin on public.hub_businesses for all to authenticated
  using ((select public.hub_is_super_admin())) with check ((select public.hub_is_super_admin()));
create policy hub_biz_own on public.hub_businesses for select to authenticated
  using (id = (select public.hub_my_business_id()));

-- members: super admin sab; malik apne business ke log dekhe; har koi khud ko
create policy hub_mem_admin on public.hub_members for all to authenticated
  using ((select public.hub_is_super_admin())) with check ((select public.hub_is_super_admin()));
create policy hub_mem_own on public.hub_members for select to authenticated
  using (user_id = (select auth.uid())
         or (business_id = (select public.hub_my_business_id()) and (select public.hub_my_role()) = 'owner'));

-- licenses aur payments: SIRF super admin (fee client ko nazar nahi aati)
create policy hub_lic_admin on public.hub_licenses for all to authenticated
  using ((select public.hub_is_super_admin())) with check ((select public.hub_is_super_admin()));
create policy hub_pay_admin on public.hub_payments for all to authenticated
  using ((select public.hub_is_super_admin())) with check ((select public.hub_is_super_admin()));

-- ============ 9 modules ============
insert into public.hub_modules (code, name, table_prefix, sort) values
 ('jw','Jewellers','jw_',1),
 ('ms','Mobile Shop & Installment','ms_',2),
 ('kh','My Account (Khata)','kh_',3),
 ('sc','School Management System','sc_',4),
 ('ws','Water Supply Application','ws_',5),
 ('pt','Profit Tracker (Easy Paisa)','pt_',6),
 ('ss','Silver Store','ss_',7),
 ('dc','Death Committee','dc_',8),
 ('qn','Qaza Namaz Tracker','qn_',9);

-- Fee jama hone par license ki date khud aage
create or replace function public.hub_payment_extends() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.hub_licenses set expires_on = greatest(expires_on, new.period_to) where id = new.license_id;
  return new;
end $$;
create trigger hub_payment_extends after insert on public.hub_payments
  for each row execute function public.hub_payment_extends();
revoke execute on function public.hub_payment_extends() from public, anon, authenticated;
revoke all on public.hub_modules, public.hub_businesses, public.hub_super_admins, public.hub_members, public.hub_licenses, public.hub_payments from anon;
