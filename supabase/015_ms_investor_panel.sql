-- 015: Mobile Shop investor panel (Irum 10 Dec 2026)
-- Har investor ka code (INV01, INV02 ...), munafa hissa % (default 50 = aadha aadha), apna login.
-- Mobile KHAREEDTE waqt investor chuna jata hai (ms_products.data.inv = {id, code}).
-- Qist account par investor (ms_plans.data.invId, invShare, accNo jaise INV01-0001 / SHOP-0001).
-- Investor ke liye khareed = mobile ki CASH qeemat (Irum 11 Dec; asal khareed se farq sirf dukan ka, investor ko nazar na aaye).
-- Hadd (Irum 16 Dec): plan data.invBase = cash x (1 + hadd%); us se upar ka munafa investor ka nahi (staff/dukan).
-- Munafa (Irum 15 Dec, wapas): jaise jaise qist aaye; har aamad x (kul - cash qeemat) / kul x hissa%. Cash sale par foran.
-- Cash sale: ms_sales.items[].invId, munafa usi din.

alter table public.ms_investors add column if not exists code text;
alter table public.ms_investors add column if not exists profit_share numeric not null default 50 check (profit_share >= 0 and profit_share <= 100);
alter table public.ms_investors add column if not exists user_id uuid unique references auth.users(id) on delete set null;
alter table public.ms_investors add column if not exists login_name text;
alter table public.ms_investors add column if not exists login_active boolean not null default true;

-- Purane investors ko code (pehla = INV01)
update public.ms_investors i set code = 'INV' || lpad(x.n::text, 2, '0')
from (select id, row_number() over (partition by business_id order by created_at, id) n from public.ms_investors) x
where x.id = i.id and i.code is null;
create unique index if not exists ms_investors_code_uq on public.ms_investors(business_id, code);

create or replace function public.ms_investor_code() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if new.code is null or new.code = '' then
    perform pg_advisory_xact_lock(hashtext('ms_inv_code:' || new.business_id::text));
    select coalesce(max(nullif(regexp_replace(code, '\D', '', 'g'), '')::int), 0) + 1 into n
      from public.ms_investors where business_id = new.business_id;
    new.code := 'INV' || lpad(n::text, 2, '0');
  end if;
  new.code := upper(new.code);
  return new;
end $$;
drop trigger if exists ms_investors_code on public.ms_investors;
create trigger ms_investors_code before insert on public.ms_investors for each row execute function public.ms_investor_code();

-- Ek investor ka poora hisaab (andar ka function: client seedha nahi bula sakta)
create or replace function public.ms_inv_calc(p_inv uuid, p_full boolean default false) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  i public.ms_investors; b uuid; r jsonb; mob jsonb; tx jsonb;
  t_today date := (now() at time zone 'Asia/Karachi')::date;
  t_month date := date_trunc('month', (now() at time zone 'Asia/Karachi'))::date;
begin
  select * into i from public.ms_investors where id = p_inv;
  if i.id is null then return null; end if;
  b := i.business_id;
  with
  mobs as (
    select p.id, p.name, p.imei, p.status, coalesce(p.data->>'added', p.created_at::date::text) added,
      coalesce((select nullif((pl.data->>'cashPrice')::numeric, 0) from public.ms_plans pl where pl.business_id = b and pl.status <> 'cancelled' and pl.data->>'mobileId' = p.id::text limit 1), nullif(p.sale_price, 0), c.cost, 0) cost
    from public.ms_products p left join public.ms_costs c on c.ref_type = 'product' and c.ref_id = p.id
    where p.business_id = b and p.kind = 'mobile' and p.status <> 'hidden'
      and p.data->'inv'->>'id' = p_inv::text and coalesce(p.data->>'_deleted', '') <> 'true'),
  plans as (
    select pl.id, pl.data->>'accNo' acc, pl.data->>'mobileId' mob, pl.item_name, pl.total_price tot, pl.advance,
      coalesce(pl.data->>'date', pl.created_at::date::text)::date d, coalesce(nullif((pl.data->>'cashPrice')::numeric, 0), c.cost, 0) cost,
      coalesce((pl.data->>'invShare')::numeric, i.profit_share) share,
      least(coalesce((pl.data->>'invBase')::numeric, pl.total_price), pl.total_price) base
    from public.ms_plans pl left join public.ms_costs c on c.ref_type = 'plan' and c.ref_id = pl.id
    where pl.business_id = b and pl.status <> 'cancelled' and pl.data->>'invId' = p_inv::text),
  rec as ( -- har aamad: advance + wasooliyan
    select id plan_id, advance amt, d from plans where advance > 0
    union all
    select y.plan_id, y.amount, y.paid_on from public.ms_payments y join plans on plans.id = y.plan_id where not y.cancelled),
  precv as (
    select pl.*, coalesce(sum(rec.amt), 0) got,
      coalesce(sum(rec.amt) filter (where rec.d >= t_month), 0) got_m,
      coalesce(sum(rec.amt) filter (where rec.d = t_today), 0) got_t
    from plans pl left join rec on rec.plan_id = pl.id group by pl.id, pl.acc, pl.mob, pl.item_name, pl.tot, pl.advance, pl.d, pl.cost, pl.share, pl.base),
  pcalc as (
    select *, case when tot > 0 then (base - cost) / tot else 0 end rr,
      case when tot > 0 then least(got * cost / tot, cost) else 0 end back
    from precv),
  sales as (
    select s.sold_on d, (it->>'price')::numeric * coalesce((it->>'qty')::numeric, 1)
             * case when s.total + s.discount > 0 then s.total / (s.total + s.discount) else 1 end amt,
           coalesce((select nullif(pr.sale_price, 0) from public.ms_products pr where pr.id::text = it->>'mobId'), (it->>'cost')::numeric, 0) * coalesce((it->>'qty')::numeric, 1) cost, it->>'mobId' mob
    from public.ms_sales s, jsonb_array_elements(s.items) it
    where s.business_id = b and not s.cancelled and it->>'invId' = p_inv::text),
  txs as (
    select coalesce(sum(amount) filter (where type = 'investment'), 0) inv_in,
      coalesce(sum(amount) filter (where type = 'withdrawal'), 0) inv_out,
      coalesce(sum(amount) filter (where type = 'adjust'), 0) adj,
      coalesce(sum(amount) filter (where type = 'profit_earned'), 0) earned_manual,
      coalesce(sum(amount) filter (where type = 'profit_paid'), 0) paid
    from public.ms_investor_tx where investor_id = p_inv and not cancelled),
  s as (
    select
      (select count(*) from mobs) bought_n, (select coalesce(sum(cost), 0) from mobs) bought,
      (select count(*) from mobs where status = 'in_stock') stock_n, (select coalesce(sum(cost), 0) from mobs where status = 'in_stock') stock_cost,
      (select coalesce(sum(back), 0) from pcalc) + (select coalesce(sum(cost), 0) from sales) back,
      (select coalesce(sum(got * rr), 0) from pcalc) + (select coalesce(sum(amt - cost), 0) from sales) profit_all,
      (select coalesce(sum(got * rr * share / 100), 0) from pcalc) + (select coalesce(sum(amt - cost), 0) * i.profit_share / 100 from sales) inv_profit,
      (select coalesce(sum(got_m * rr * share / 100), 0) from pcalc) + (select coalesce(sum(amt - cost) filter (where d >= t_month), 0) * i.profit_share / 100 from sales) inv_profit_month,
      (select coalesce(sum(got_t * rr * share / 100), 0) from pcalc) + (select coalesce(sum(amt - cost) filter (where d = t_today), 0) * i.profit_share / 100 from sales) inv_profit_today,
      (select coalesce(sum(cost) filter (where d = t_today), 0) from plans) + (select coalesce(sum(cost) filter (where d = t_today), 0) from sales) given_today,
      (select coalesce(sum(cost) filter (where d >= t_month), 0) from plans) + (select coalesce(sum(cost) filter (where d >= t_month), 0) from sales) given_month,
      (select count(*) from plans) plans_n,
      (select coalesce(sum(tot - got), 0) from pcalc) qist_left)
  select jsonb_build_object(
    'id', i.id, 'code', i.code, 'name', i.name, 'phone', i.phone, 'cnic', i.cnic, 'share', i.profit_share,
    'active', i.active, 'login_name', i.login_name, 'login_active', i.login_active, 'has_login', i.user_id is not null,
    'invested', txs.inv_in - txs.inv_out + txs.adj, 'invested_in', txs.inv_in, 'withdrawn', txs.inv_out,
    'bought_n', s.bought_n, 'bought', round(s.bought), 'stock_n', s.stock_n, 'stock_cost', round(s.stock_cost),
    'back', round(s.back), 'in_market', round(s.bought - s.back),
    'wallet', round(txs.inv_in - txs.inv_out + txs.adj - (s.bought - s.back)),
    'profit_all', round(s.profit_all), 'inv_profit', round(s.inv_profit), 'shop_profit', round(s.profit_all - s.inv_profit),
    'inv_profit_month', round(s.inv_profit_month), 'inv_profit_today', round(s.inv_profit_today),
    'given_today', round(s.given_today), 'given_month', round(s.given_month), 'plans_n', s.plans_n, 'qist_left', round(s.qist_left),
    'earned_manual', txs.earned_manual, 'profit_paid', txs.paid,
    'profit_due', round(s.inv_profit + txs.earned_manual - txs.paid))
  into r from s, txs;
  if p_full then
    with
    plans as (
      select pl.id, pl.data->>'accNo' acc, pl.data->>'mobileId' mob, pl.total_price tot, pl.advance, coalesce(nullif((pl.data->>'cashPrice')::numeric, 0), c.cost, 0) cost,
        coalesce((pl.data->>'invShare')::numeric, i.profit_share) share,
        least(coalesce((pl.data->>'invBase')::numeric, pl.total_price), pl.total_price) base
      from public.ms_plans pl left join public.ms_costs c on c.ref_type = 'plan' and c.ref_id = pl.id
      where pl.business_id = b and pl.status <> 'cancelled' and pl.data->>'invId' = p_inv::text),
    pg as (select plans.*, plans.advance + coalesce((select sum(amount) from public.ms_payments y where y.plan_id = plans.id and not y.cancelled), 0) got,
      (select count(*) from jsonb_array_elements(coalesce(pl2.data->'schedule', '[]'::jsonb)) e where coalesce((e->>'paid')::numeric, 0) >= coalesce((e->>'amount')::numeric, 0)) q_paid,
      (select count(*) from jsonb_array_elements(coalesce(pl2.data->'schedule', '[]'::jsonb)) e) q_total,
      (coalesce((select is_defaulter from public.ms_customers cu where cu.id = pl2.customer_id), false)
        or exists (select 1 from jsonb_array_elements(coalesce(pl2.data->'schedule', '[]'::jsonb)) e
                   where (e->>'due')::date < t_today and coalesce((e->>'paid')::numeric, 0) < coalesce((e->>'amount')::numeric, 0))) late
      from plans join public.ms_plans pl2 on pl2.id = plans.id)
    select coalesce(jsonb_agg(x order by x.added desc), '[]'::jsonb) into mob from (
      select p.name, p.imei, coalesce(p.data->>'added', p.created_at::date::text) added, coalesce(nullif(pg.cost, 0), nullif(p.sale_price, 0), c.cost, 0) cost,
        case when p.status = 'in_stock' then 'stock' when pg.id is not null then 'qist'
             when exists (select 1 from public.ms_sales s, jsonb_array_elements(s.items) it where s.business_id = b and not s.cancelled and it->>'mobId' = p.id::text) then 'cash' else 'sold' end st,
        pg.acc, round(pg.tot) tot, round(pg.got) got, pg.q_paid, pg.q_total, pg.q_total - pg.q_paid q_left, coalesce(pg.late, false) late,
        case when pg.tot > 0 then round(pg.got * (pg.base - pg.cost) / pg.tot * pg.share / 100)
             when cs.amt is not null then round((cs.amt - cs.cost) * i.profit_share / 100) end my_profit
      from public.ms_products p left join public.ms_costs c on c.ref_type = 'product' and c.ref_id = p.id
      left join pg on pg.mob = p.id::text
      left join lateral (
        select sum((it->>'price')::numeric * coalesce((it->>'qty')::numeric, 1)
                 * case when s.total + s.discount > 0 then s.total / (s.total + s.discount) else 1 end) amt,
               sum(coalesce(nullif(p.sale_price, 0), (it->>'cost')::numeric, 0) * coalesce((it->>'qty')::numeric, 1)) cost
        from public.ms_sales s, jsonb_array_elements(s.items) it
        where s.business_id = b and not s.cancelled and it->>'mobId' = p.id::text and it->>'invId' = p_inv::text) cs on true
      where p.business_id = b and p.kind = 'mobile' and p.status <> 'hidden' and p.data->'inv'->>'id' = p_inv::text
        and coalesce(p.data->>'_deleted', '') <> 'true'
      limit 300) x;
    select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'type', t.type, 'amount', t.amount, 'date', t.tx_date, 'note', t.note, 'cancelled', t.cancelled)
      order by t.tx_date desc, t.created_at desc), '[]'::jsonb) into tx
      from public.ms_investor_tx t where t.investor_id = p_inv;
    r := r || jsonb_build_object('mobiles', mob, 'tx', tx);
  end if;
  return r;
end $$;
revoke all on function public.ms_inv_calc(uuid, boolean) from public, anon, authenticated;

-- Malik: apne saare investors ka hisaab
create or replace function public.ms_investor_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.ms_owner(public.hub_my_business_id()) then
    coalesce((select jsonb_agg(public.ms_inv_calc(i.id) order by i.code) from public.ms_investors i where i.business_id = public.hub_my_business_id()), '[]'::jsonb)
  end;
$$;
-- Malik (apne business ka) ya khud investor: ek investor ki poori tafseel
create or replace function public.ms_investor_detail(p_inv uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.ms_investors i where i.id = p_inv and
      (public.ms_owner(i.business_id) or (i.user_id = auth.uid() and i.login_active and i.active)))
    then public.ms_inv_calc(p_inv, true) end;
$$;
-- Investor login: apna hisaab (dukan ke naam ke saath). Investor ka login hub_members mein nahi hota.
create or replace function public.ms_investor_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select public.ms_inv_calc(i.id, true) || jsonb_build_object('shop', coalesce(nullif(s.name, ''), bz.name))
  from public.ms_investors i join public.hub_businesses bz on bz.id = i.business_id and bz.is_active
  left join public.ms_shops s on s.business_id = i.business_id
  where i.user_id = auth.uid() and i.login_active and i.active
    and exists (select 1 from public.hub_licenses l where l.business_id = i.business_id and l.module_code = 'ms'
                and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date)
  limit 1;
$$;
revoke all on function public.ms_investor_list(), public.ms_investor_detail(uuid), public.ms_investor_me() from public, anon;
grant execute on function public.ms_investor_list(), public.ms_investor_detail(uuid), public.ms_investor_me() to authenticated;
revoke all on function public.ms_investor_code() from public, anon, authenticated;
