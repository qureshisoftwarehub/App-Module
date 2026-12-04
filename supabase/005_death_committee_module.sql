-- 005: Death Committee module (hub code dc, tables death_committee_*). Har table mein business_id + RLS.
-- Access: business_id = hub_my_business_id() and hub_has_module('dc'). Kisi aur module se join nahi.
-- App ka apna id (text) har row ka id hai; poora record "data" (jsonb) mein, kuch cheezein alag column mein (parhne/report ke liye).

update public.hub_modules set table_prefix = 'death_committee_' where code = 'dc';

create or replace function public.death_committee_ok(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select b is not null and b = public.hub_my_business_id() and public.hub_has_module('dc');
$$;
create or replace function public.death_committee_owner(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.death_committee_ok(b) and public.hub_my_role() = 'owner';
$$;
revoke execute on function public.death_committee_ok(uuid), public.death_committee_owner(uuid) from public, anon;
grant execute on function public.death_committee_ok(uuid), public.death_committee_owner(uuid) to authenticated;

create table public.death_committee_settings (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  name text, data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_members (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  member_no text, name text not null default '', phone text, cnic text, joined_on date, is_active boolean not null default true,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_payments (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  member_id text, month text, amount numeric not null default 0, paid_on date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_deaths (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  member_id text, name text, death_date date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_special_payments (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  death_id text, member_id text, amount numeric not null default 0, paid_on date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_loans (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  member_id text, person text, amount numeric not null default 0, loan_date date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_loan_payments (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  loan_id text, amount numeric not null default 0, paid_on date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_expenses (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  kind text not null default 'expense' check (kind in ('expense','income')),
  title text, amount numeric not null default 0, entry_date date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_transfers (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  direction text, amount numeric not null default 0, transfer_date date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);
create table public.death_committee_officers (
  business_id uuid not null references public.hub_businesses(id) on delete cascade, id text not null,
  post text, name text, phone text, from_date date, to_date date,
  data jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (business_id, id)
);

-- ============ RLS ============
do $$ declare t text; begin
  foreach t in array array['death_committee_settings','death_committee_members','death_committee_payments','death_committee_deaths',
    'death_committee_special_payments','death_committee_loans','death_committee_loan_payments','death_committee_expenses',
    'death_committee_transfers','death_committee_officers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.death_committee_ok(business_id))', t||'_sel', t);
    -- Delete sirf malik
    execute format('create policy %I on public.%I for delete to authenticated using (public.death_committee_owner(business_id))', t||'_del', t);
    if t = 'death_committee_settings' then
      -- Committee ki settings sirf malik badle
      execute format('create policy %I on public.%I for insert to authenticated with check (public.death_committee_owner(business_id))', t||'_ins', t);
      execute format('create policy %I on public.%I for update to authenticated using (public.death_committee_owner(business_id)) with check (public.death_committee_owner(business_id))', t||'_upd', t);
    else
      -- Malik aur staff dono: rozana ka kaam
      execute format('create policy %I on public.%I for insert to authenticated with check (public.death_committee_ok(business_id))', t||'_ins', t);
      execute format('create policy %I on public.%I for update to authenticated using (public.death_committee_ok(business_id)) with check (public.death_committee_ok(business_id))', t||'_upd', t);
    end if;
  end loop;
end $$;
-- hub_modules.app_url = 'death-committee/' live karte waqt lagta hai (Irum ki haan ke baad)
