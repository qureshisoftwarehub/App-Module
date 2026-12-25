-- 036: Gas Cylinder: pakke customer ka order link (bina login), gas-cylinder/order.html?o=<tok>. 25 Dec 2026.
-- tok = customer.data->>'tok' (app banati hai; naya link banane par purana band). Order = kind 'sale', status 'req' (hisaab mein tab aata hai jab dukan bill banaye).
-- Customer ko sirf dukan ka naam, number, cylinder ke size aur apne baqi order nazar aate hain: baqaya, khata, rate NAHI.
create index gas_cylinder_records_tok_idx on public.gas_cylinder_records ((data->>'tok')) where kind = 'customer';

-- Link wala customer, agar dukan ka account aur gc license chalu ho
create function public.gas_cylinder_link_customer(tok text) returns public.gas_cylinder_records
language sql stable security definer set search_path = '' as $$
  select c from public.gas_cylinder_records c
    join public.hub_businesses b on b.id = c.business_id and b.is_active
    join public.hub_licenses l on l.business_id = b.id and l.module_code = 'gc' and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date
   where length(tok) between 20 and 80 and c.kind = 'customer' and not c.deleted and c.data->>'tok' = tok limit 1;
$$;
revoke execute on function public.gas_cylinder_link_customer(text) from public, anon, authenticated;

create function public.gas_cylinder_order_page(tok text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.gas_cylinder_records; s jsonb; nm text;
begin
  c := public.gas_cylinder_link_customer(tok);
  if c.id is null then return null; end if;
  select r.data into s from public.gas_cylinder_records r where r.business_id = c.business_id and r.kind = 'setting' and r.id = 'main';
  select b.name into nm from public.hub_businesses b where b.id = c.business_id;
  return jsonb_build_object('shop', coalesce(nullif(s->>'name', ''), nm), 'phone', coalesce(s->>'phone', ''), 'name', c.data->>'name',
    'products', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.data->>'name') order by p.data->>'name'), '[]'::jsonb)
                   from public.gas_cylinder_records p where p.business_id = c.business_id and p.kind = 'product' and not p.deleted and p.data->>'type' = 'cyl'),
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('items', o.data->'items', 'due', o.data->'due', 'note', o.data->'note') order by o.created_at), '[]'::jsonb)
                 from public.gas_cylinder_records o where o.business_id = c.business_id and o.kind = 'sale' and not o.deleted and o.data->>'custId' = c.id and o.data->>'status' = 'req'));
end $$;

create function public.gas_cylinder_order(tok text, items jsonb, due date, note text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.gas_cylinder_records; i jsonb; its jsonb := '[]'::jsonb; q numeric; today date := (now() at time zone 'Asia/Karachi')::date;
begin
  c := public.gas_cylinder_link_customer(tok);
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'link'); end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 12 then return jsonb_build_object('ok', false, 'err', 'qty'); end if;
  for i in select * from jsonb_array_elements(items) loop
    if coalesce(i->>'qty', '') !~ '^[0-9]{1,3}$' then return jsonb_build_object('ok', false, 'err', 'qty'); end if;
    q := (i->>'qty')::numeric;
    if q < 1 or not exists (select 1 from public.gas_cylinder_records p where p.business_id = c.business_id and p.kind = 'product' and p.id = i->>'prodId' and not p.deleted and p.data->>'type' = 'cyl')
      then return jsonb_build_object('ok', false, 'err', 'qty'); end if;
    its := its || jsonb_build_object('prodId', i->>'prodId', 'qty', q);
  end loop;
  if due is null or due < today or due > today + 60 then due := today; end if;
  perform pg_advisory_xact_lock(hashtext('gc-order-' || c.business_id::text || c.id));
  if (select count(*) from public.gas_cylinder_records o where o.business_id = c.business_id and o.kind = 'sale' and not o.deleted and o.data->>'custId' = c.id and o.data->>'status' = 'req') >= 3
    then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  insert into public.gas_cylinder_records (business_id, kind, id, data)
  values (c.business_id, 'sale', 'l' || replace(gen_random_uuid()::text, '-', ''),
    jsonb_build_object('status', 'req', 'via', 'link', 'custId', c.id, 'items', its, 'date', today, 'due', due, 'note', left(coalesce(note, ''), 200), 'at', floor(extract(epoch from clock_timestamp()) * 1000)));
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.gas_cylinder_order_page(text), public.gas_cylinder_order(text, jsonb, date, text) from public;
grant execute on function public.gas_cylinder_order_page(text), public.gas_cylinder_order(text, jsonb, date, text) to anon, authenticated;
