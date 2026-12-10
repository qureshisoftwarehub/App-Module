-- 015: Mobile Shop customer panel (10 Dec 2026).
-- Customer apna login khud banata hai (mobile + CNIC jo dukan ne pehle feed kiya ho).
-- Customer hub_members mein NAHI jata: is liye ms_ok() us ke liye false hai aur wo ms_* tables
-- seedhi parh hi nahi sakta. Us ka data sirf ms_customer_panel() RPC se aata hai (sirf apni qisten).

create table if not exists public.ms_customer_logins (
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  customer_id uuid not null references public.ms_customers(id) on delete cascade,
  phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, customer_id)
);
create index if not exists ms_customer_logins_business on public.ms_customer_logins(business_id);
create index if not exists ms_customer_logins_phone on public.ms_customer_logins(phone);
create index if not exists ms_customer_logins_customer on public.ms_customer_logins(customer_id);

-- Ghalat koshishon ki ginti (ek number par ghante mein had)
create table if not exists public.ms_customer_login_attempts (
  id bigint generated always as identity primary key,
  phone text not null, ok boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ms_customer_login_attempts_phone on public.ms_customer_login_attempts(phone, created_at);

alter table public.ms_customer_logins enable row level security;
alter table public.ms_customer_login_attempts enable row level security;
-- Customer apni line dekh sakta hai; malik apne business ki (kis customer ka login bana)
create policy ms_customer_logins_read on public.ms_customer_logins for select to authenticated
  using (user_id = auth.uid() or public.ms_owner(business_id));
-- Malik kisi customer ka login hata sakta hai
create policy ms_customer_logins_delete on public.ms_customer_logins for delete to authenticated
  using (public.ms_owner(business_id));
-- attempts: koi policy nahi = sirf server (service role)

create or replace function public.ms_norm_phone(p text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g'), '^92', '0');
$$;

-- Signup ke waqt: is mobile + CNIC wale customers (sirf chalu ms license wali dukanen). Sirf server bulata hai.
create or replace function public.ms_customer_match(p_phone text, p_cnic text)
returns table (customer_id uuid, business_id uuid, name text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.business_id, c.name
  from public.ms_customers c
  join public.hub_businesses b on b.id = c.business_id and b.is_active and not coalesce(b.is_demo, false)
  join public.hub_licenses l on l.business_id = c.business_id and l.module_code = 'ms' and l.is_enabled
       and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
  where public.ms_norm_phone(coalesce(nullif(c.phone, ''), c.extra->>'phone')) = public.ms_norm_phone(p_phone)
    and length(public.ms_norm_phone(p_phone)) = 11
    and regexp_replace(coalesce(nullif(c.cnic, ''), c.extra->>'cnic', ''), '[^0-9]', '', 'g') = regexp_replace(coalesce(p_cnic, ''), '[^0-9]', '', 'g')
    and length(regexp_replace(coalesce(p_cnic, ''), '[^0-9]', '', 'g')) = 13;
$$;
revoke execute on function public.ms_customer_match(text, text) from public, anon, authenticated;
grant execute on function public.ms_customer_match(text, text) to service_role;

-- Customer ka panel: sirf apni qisten, ada shuda raqam, baqaya, agli qist. Khareed qeemat (cost) kabhi nahi.
create or replace function public.ms_customer_panel() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'shop', jsonb_build_object('name', coalesce(nullif(s.name, ''), b.name), 'phone', coalesce(s.phone, b.phone), 'address', s.address),
    'customer', jsonb_build_object('name', c.name, 'phone', c.phone),
    'plans', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'item', p.item_name, 'imei', p.imei, 'total', p.total_price, 'advance', p.advance,
        'months', p.months, 'installment', p.installment_amount, 'start', p.start_date, 'status', p.status,
        'date', p.data->>'date', 'opening_paid', coalesce((p.data->>'openingPaid')::numeric, 0),
        'schedule', coalesce(p.data->'schedule', '[]'::jsonb),
        'payments', coalesce((
          select jsonb_agg(jsonb_build_object('date', y.paid_on, 'amount', y.amount, 'fine', y.late_fee) order by y.paid_on desc, y.created_at desc)
          from public.ms_payments y where y.plan_id = p.id and not y.cancelled), '[]'::jsonb)
      ) order by p.start_date desc)
      from public.ms_plans p where p.customer_id = c.id and p.status <> 'cancelled'), '[]'::jsonb)
  ) order by b.name), '[]'::jsonb)
  from public.ms_customer_logins k
  join public.ms_customers c on c.id = k.customer_id and c.business_id = k.business_id
  join public.hub_businesses b on b.id = k.business_id and b.is_active
  join public.hub_licenses l on l.business_id = k.business_id and l.module_code = 'ms' and l.is_enabled
       and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
  left join public.ms_shops s on s.business_id = k.business_id
  where k.user_id = auth.uid();
$$;
revoke execute on function public.ms_customer_panel() from public, anon;
grant execute on function public.ms_customer_panel() to authenticated;
