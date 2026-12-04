-- 004: Jewellers module (hub code jw, tables jewellers_*). Har table mein business_id + RLS.
-- Access: business_id = hub_my_business_id() and hub_has_module('jw'). Kisi aur module se join nahi.
-- App ke apne number (customer/karigar id, bill no) app_id/bill_no columns mein; rishta usi business ke andar.

update public.hub_modules set table_prefix = 'jewellers_' where code = 'jw';

create or replace function public.jewellers_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('jw');
$$;
create or replace function public.jewellers_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.jewellers_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.jewellers_ok(uuid), public.jewellers_owner(uuid) from public, anon;
grant execute on function public.jewellers_ok(uuid), public.jewellers_owner(uuid) to authenticated;

create table public.jewellers_shops (
  business_id uuid primary key references public.hub_businesses(id) on delete cascade,
  name text not null default '', phone text, owner_name text, address text,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.jewellers_customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  app_id bigint not null, name text not null, phone text, address text,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.jewellers_stock (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  tag text not null, category text, karat text, gross_weight numeric not null default 0,
  sold boolean not null default false, photo_path text,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.jewellers_bills (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  bill_no integer not null, bill_date date not null default current_date, customer_app_id bigint,
  total numeric not null default 0, paid numeric not null default 0, gold_weight numeric not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.jewellers_ledger (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  customer_app_id bigint not null, entry_date date not null default current_date,
  amount numeric not null, bill_no integer, note text,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
create table public.jewellers_karigars (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  app_id bigint not null, name text not null, phone text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.jewellers_karigar_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.hub_businesses(id) on delete cascade,
  karigar_app_id bigint not null, entry_date date not null default current_date,
  type text not null check (type in ('issue','receive','pay')),
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);

create index on public.jewellers_customers(business_id); create index on public.jewellers_stock(business_id);
create index on public.jewellers_bills(business_id); create index on public.jewellers_ledger(business_id);
create index on public.jewellers_karigars(business_id); create index on public.jewellers_karigar_entries(business_id);

-- ============ RLS ============
do $$ declare t text; begin
  foreach t in array array['jewellers_shops','jewellers_customers','jewellers_stock','jewellers_bills','jewellers_ledger','jewellers_karigars','jewellers_karigar_entries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
  -- Malik aur staff dono: rozana ka kaam (bill, stock, khata, karigar)
  foreach t in array array['jewellers_customers','jewellers_stock','jewellers_bills','jewellers_ledger','jewellers_karigars','jewellers_karigar_entries'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.jewellers_ok(business_id))', t||'_sel', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.jewellers_ok(business_id))', t||'_ins', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.jewellers_ok(business_id)) with check (public.jewellers_ok(business_id))', t||'_upd', t);
    -- Delete sirf malik
    execute format('create policy %I on public.%I for delete to authenticated using (public.jewellers_owner(business_id))', t||'_del', t);
  end loop;
end $$;
-- Dukan ki settings (naam, rate, wastage): sab parhein, badle sirf malik
create policy jewellers_shops_sel on public.jewellers_shops for select to authenticated using (public.jewellers_ok(business_id));
create policy jewellers_shops_ins on public.jewellers_shops for insert to authenticated with check (public.jewellers_owner(business_id));
create policy jewellers_shops_upd on public.jewellers_shops for update to authenticated using (public.jewellers_owner(business_id)) with check (public.jewellers_owner(business_id));

-- ============ Photos (private bucket "jewellery-photos", rasta: <business_id>/stock/<id>.jpg) ============
create or replace function public.jewellers_path_ok(p text, owner_only boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p, '/', 1) = coalesce(public.hub_my_business_id()::text, '-')
     and public.hub_has_module('jw') and (not owner_only or public.hub_my_role() = 'owner');
$$;
revoke execute on function public.jewellers_path_ok(text, boolean) from public, anon;
grant execute on function public.jewellers_path_ok(text, boolean) to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jewellery-photos', 'jewellery-photos', false, 1048576, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy jewellery_photos_sel on storage.objects for select to authenticated
  using (bucket_id = 'jewellery-photos' and public.jewellers_path_ok(name, false));
create policy jewellery_photos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'jewellery-photos' and public.jewellers_path_ok(name, false));
create policy jewellery_photos_upd on storage.objects for update to authenticated
  using (bucket_id = 'jewellery-photos' and public.jewellers_path_ok(name, false))
  with check (bucket_id = 'jewellery-photos' and public.jewellers_path_ok(name, false));
create policy jewellery_photos_del on storage.objects for delete to authenticated
  using (bucket_id = 'jewellery-photos' and public.jewellers_path_ok(name, true));
-- hub_modules.app_url = 'jewellers/' live karte waqt lagta hai (Irum ki haan ke baad)
