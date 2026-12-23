-- 026: Tailor & Boutique: customer ka "Order track" link (bina login). 23 Dec 2026, Irum ne "karo" kaha.
-- Link: tailor-boutique/track.html?b=<business>&o=<order id>&k=<order.tk>  (tk = har order ka 12 harfi khufia code, app banati hai)
-- Ya page par order no + phone likh kar (b wala link). Sirf haalat, tareekhen, cheezen, total/diye/baqaya aur dukaan ka naam/phone. Naap nahi.
create or replace function public.tailor_boutique_live(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.hub_businesses x join public.hub_licenses l on l.business_id = x.id and l.module_code = 'tb'
                 where x.id = b and x.is_active and l.is_enabled and l.expires_on >= (now() at time zone 'Asia/Karachi')::date);
$$;
revoke execute on function public.tailor_boutique_live(uuid) from public, anon, authenticated;

create or replace function public.tailor_boutique_track(b uuid, o text default null, k text default null, no text default null, phone text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.tailor_boutique_records; s jsonb; ph text; paid numeric;
begin
  if b is null or not public.tailor_boutique_live(b) then return jsonb_build_object('found', false, 'off', true); end if;
  if o is not null and k is not null then
    if length(k) < 10 then return jsonb_build_object('found', false); end if;
    select * into r from public.tailor_boutique_records where business_id = b and kind = 'order' and id = o and not deleted and data->>'tk' = k;
  else
    ph := right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 10);
    if length(ph) < 10 or coalesce(trim(no), '') = '' then return jsonb_build_object('found', false); end if;
    select * into r from public.tailor_boutique_records where business_id = b and kind = 'order' and not deleted
      and data->>'no' = regexp_replace(trim(no), '\D', '', 'g') and right(regexp_replace(coalesce(data->>'phone', ''), '\D', '', 'g'), 10) = ph limit 1;
  end if;
  select data into s from public.tailor_boutique_records where business_id = b and kind = 'setting' and id = 'main' and not deleted;
  s := coalesce(s, '{}'::jsonb); if coalesce(s->>'name', '') = '' then s := s || jsonb_build_object('name', (select x.name from public.hub_businesses x where x.id = b)); end if;
  if r.id is null then
    return jsonb_build_object('found', false, 'shop', coalesce(s->>'name', ''), 'shopPhone', coalesce(s->>'phone', ''));
  end if;
  select coalesce(sum((data->>'amount')::numeric), 0) into paid from public.tailor_boutique_records
    where business_id = b and kind = 'payment' and not deleted and data->>'orderId' = r.id;
  return jsonb_build_object('found', true, 'shop', coalesce(s->>'name', ''), 'shopPhone', coalesce(s->>'phone', ''), 'shopAddress', coalesce(s->>'address', ''),
    'no', r.data->'no', 'name', r.data->'name', 'status', r.data->'status', 'date', r.data->'date', 'due', r.data->'due', 'deliveredAt', r.data->'deliveredAt',
    'items', (select coalesce(jsonb_agg(jsonb_build_object('type', i->'type', 'qty', i->'qty')), '[]'::jsonb) from jsonb_array_elements(coalesce(r.data->'items', '[]'::jsonb)) i),
    'total', r.data->'total', 'paid', paid);
end $$;
revoke execute on function public.tailor_boutique_track(uuid, text, text, text, text) from public;
grant execute on function public.tailor_boutique_track(uuid, text, text, text, text) to anon, authenticated;
