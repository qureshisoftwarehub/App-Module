-- 003: Mobile Shop Module (code ms, prefix ms_). Har table mein business_id + RLS.
-- Access: business_id = hub_my_business_id() and hub_has_module('ms'). Kisi aur module se join nahi.

create or replace function public.ms_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('ms');
$$;
create or replace function public.ms_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.ms_ok(b) and public.hub_my_role() = 'owner';
$$;

create table public.ms_shops (
  business_id uuid primary key references public.hub_businesses(id) on delete cascade,
  name text not null default '', phone text, address text,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.ms_customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  name text not null, phone text, cnic text, address text,
  guarantor jsonb not null default '{}'::jsonb, is_defaulter boolean not null default false,
  extra jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ms_dealers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  name text not null, phone text, data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.ms_products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  kind text not null check (kind in ('mobile','accessory')),
  name text not null, imei text, barcode text,
  sale_price numeric not null default 0, qty integer not null default 1 check (qty >= 0),
  status text not null default 'in_stock' check (status in ('in_stock','sold','hidden')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ms_models (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  ean text not null, kind text not null default 'mobile', name text not null,
  data jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  unique (business_id, ean)
);
create table public.ms_plans (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  customer_id uuid not null references public.ms_customers(id),
  product_id uuid references public.ms_products(id) on delete set null,
  item_name text not null, imei text,
  total_price numeric not null default 0, advance numeric not null default 0, profit_percent numeric,
  months integer not null check (months > 0), installment_amount numeric not null default 0, start_date date not null,
  status text not null default 'active' check (status in ('active','completed','cancelled')), cancel_reason text,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ms_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  plan_id uuid not null references public.ms_plans(id), customer_id uuid not null references public.ms_customers(id),
  amount numeric not null check (amount >= 0), late_fee numeric not null default 0,
  paid_on date not null default current_date, note text,
  cancelled boolean not null default false, cancelled_at timestamptz, cancel_reason text,
  data jsonb not null default '{}'::jsonb,
  received_by uuid default auth.uid(), created_at timestamptz not null default now()
);
create table public.ms_sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  items jsonb not null default '[]'::jsonb, total numeric not null default 0, discount numeric not null default 0,
  sold_on date not null default current_date, phone text,
  cancelled boolean not null default false, cancelled_at timestamptz, cancel_reason text,
  data jsonb not null default '{}'::jsonb,
  sold_by uuid default auth.uid(), created_at timestamptz not null default now()
);
create table public.ms_dealer_tx (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  dealer_id uuid not null references public.ms_dealers(id),
  type text not null check (type in ('purchase','payment')), amount numeric not null,
  tx_date date not null default current_date, note text,
  cancelled boolean not null default false, cancelled_at timestamptz, cancel_reason text,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
-- Khareed qeemat (cost): staff ko nazar nahi aati (sirf malik parh sakta hai)
create table public.ms_costs (
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  ref_type text not null check (ref_type in ('product','plan','sale')),
  ref_id uuid not null, cost numeric not null default 0, updated_at timestamptz not null default now(),
  primary key (ref_type, ref_id)
);
create table public.ms_investors (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  name text not null, phone text, cnic text,
  profit_type text not null default 'percent' check (profit_type in ('percent','fixed')),
  profit_value numeric not null default 0, active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.ms_investor_tx (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  investor_id uuid not null references public.ms_investors(id),
  type text not null check (type in ('investment','withdrawal','profit_earned','profit_paid','adjust')),
  amount numeric not null, tx_date date not null default current_date, note text,
  cancelled boolean not null default false, cancel_reason text, cancelled_at timestamptz,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);

create index on public.ms_customers(business_id); create index on public.ms_dealers(business_id);
create index on public.ms_products(business_id); create index on public.ms_plans(business_id);
create index on public.ms_payments(business_id); create index on public.ms_sales(business_id);
create index on public.ms_dealer_tx(business_id); create index on public.ms_costs(business_id);
create index on public.ms_investors(business_id); create index on public.ms_investor_tx(business_id);
create index on public.ms_plans(customer_id); create index on public.ms_payments(plan_id);
create index on public.ms_payments(customer_id); create index on public.ms_plans(product_id);
create index on public.ms_dealer_tx(dealer_id); create index on public.ms_investor_tx(investor_id);

-- Mazboot rishta: plan/payment ka customer usi business ka ho (doosre client ki id na lag sake)
-- 10 Dec 2026 fix (migration ms_same_business_fix): plpgsql "and" short-circuit nahi karta,
-- is liye har table ka check alag IF mein (pehle ms_plans insert par "new has no field plan_id" aata tha)
create or replace function public.ms_same_business() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'ms_plans' then
    if not exists (select 1 from public.ms_customers c where c.id = new.customer_id and c.business_id = new.business_id) then
      raise exception 'customer doosre business ka hai'; end if;
    if new.product_id is not null and not exists (select 1 from public.ms_products p where p.id = new.product_id and p.business_id = new.business_id) then
      new.product_id := null; end if;
  elsif tg_table_name = 'ms_payments' then
    if not exists (select 1 from public.ms_customers c where c.id = new.customer_id and c.business_id = new.business_id) then
      raise exception 'customer doosre business ka hai'; end if;
    if not exists (select 1 from public.ms_plans p where p.id = new.plan_id and p.business_id = new.business_id) then
      raise exception 'plan doosre business ka hai'; end if;
  elsif tg_table_name = 'ms_dealer_tx' then
    if not exists (select 1 from public.ms_dealers d where d.id = new.dealer_id and d.business_id = new.business_id) then
      raise exception 'dealer doosre business ka hai'; end if;
  elsif tg_table_name = 'ms_investor_tx' then
    if not exists (select 1 from public.ms_investors i where i.id = new.investor_id and i.business_id = new.business_id) then
      raise exception 'investor doosre business ka hai'; end if;
  end if;
  return new;
end $$;
create trigger ms_plans_chk before insert or update on public.ms_plans for each row execute function public.ms_same_business();
create trigger ms_payments_chk before insert or update on public.ms_payments for each row execute function public.ms_same_business();
create trigger ms_dealer_tx_chk before insert or update on public.ms_dealer_tx for each row execute function public.ms_same_business();
create trigger ms_investor_tx_chk before insert or update on public.ms_investor_tx for each row execute function public.ms_same_business();

-- ============ RLS ============
do $$ declare t text; begin
  foreach t in array array['ms_shops','ms_customers','ms_dealers','ms_products','ms_models','ms_plans','ms_payments','ms_sales','ms_dealer_tx','ms_costs','ms_investors','ms_investor_tx'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
  -- Malik aur staff dono: rozana ka kaam
  foreach t in array array['ms_customers','ms_products','ms_models','ms_plans','ms_payments','ms_sales'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.ms_ok(business_id))', t||'_sel', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.ms_ok(business_id))', t||'_ins', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.ms_ok(business_id)) with check (public.ms_ok(business_id))', t||'_upd', t);
  end loop;
  -- Delete sirf malik (payments/sales delete nahi, cancel hoti hain)
  foreach t in array array['ms_customers','ms_products','ms_models'] loop
    execute format('create policy %I on public.%I for delete to authenticated using (public.ms_owner(business_id))', t||'_del', t);
  end loop;
  -- Sirf malik: dukan settings, dealers, investors
  foreach t in array array['ms_dealers','ms_dealer_tx','ms_investors','ms_investor_tx'] loop
    execute format('create policy %I on public.%I for all to authenticated using (public.ms_owner(business_id)) with check (public.ms_owner(business_id))', t||'_own', t);
  end loop;
end $$;
create policy ms_shops_sel on public.ms_shops for select to authenticated using (public.ms_ok(business_id));
create policy ms_shops_ins on public.ms_shops for insert to authenticated with check (public.ms_owner(business_id));
create policy ms_shops_upd on public.ms_shops for update to authenticated using (public.ms_owner(business_id)) with check (public.ms_owner(business_id));
-- Cost: malik sab kuch; staff sirf naya cost daal sakta hai (parh nahi sakta)
create policy ms_costs_own on public.ms_costs for all to authenticated using (public.ms_owner(business_id)) with check (public.ms_owner(business_id));
create policy ms_costs_staff_ins on public.ms_costs for insert to authenticated with check (public.ms_ok(business_id));

-- Investors ka hisaab (malik ke liye), RLS ke saath
create view public.ms_investor_summary with (security_invoker = true) as
select i.id as investor_id, i.business_id, i.name, i.profit_type, i.profit_value,
  coalesce(sum(t.amount) filter (where t.type='investment'),0) as total_investment,
  coalesce(sum(t.amount) filter (where t.type='withdrawal'),0) as total_withdrawn,
  coalesce(sum(t.amount) filter (where t.type='profit_earned'),0) as profit_earned,
  coalesce(sum(t.amount) filter (where t.type='profit_paid'),0) as profit_paid,
  coalesce(sum(t.amount) filter (where t.type='profit_earned'),0) - coalesce(sum(t.amount) filter (where t.type='profit_paid'),0) as profit_remaining,
  coalesce(sum(t.amount) filter (where t.type='investment'),0) - coalesce(sum(t.amount) filter (where t.type='withdrawal'),0) + coalesce(sum(t.amount) filter (where t.type='adjust'),0) as capital_balance
from public.ms_investors i left join public.ms_investor_tx t on t.investor_id = i.id and not t.cancelled
group by i.id;
revoke all on public.ms_investor_summary from anon;

update public.hub_modules set app_url = 'ms/' where code = 'ms';

-- 10 Dec 2026 fix (migration ms_products_show_in_catalog): app ye column bhejti thi, table mein nahi tha,
-- is liye stock (ms_products) kabhi online save nahi hota tha (400 error).
alter table public.ms_products add column if not exists show_in_catalog boolean not null default false;
