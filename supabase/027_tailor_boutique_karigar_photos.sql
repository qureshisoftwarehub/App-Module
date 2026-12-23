-- 027: Tailor & Boutique (23 Dec 2026, Irum "chaaron kaam kar do"):
-- 1) Karigar ki login: hub-admin create_user (role staff); app worker.uid se pehchanti hai (koi naya table nahi).
-- 2) Design photos: private bucket "tailor-boutique-design-photos", rasta <business_id>/<order id>/<file>.jpg.
--    Super Admin ON/OFF: hub_licenses.features.on_photos = true ho tab hi nayi photo lag sakti hai (shuru mein OFF, storage ka load).
create or replace function public.tailor_boutique_photo_ok(path text, write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.hub_has_module('tb') and split_part(path, '/', 1) = public.hub_my_business_id()::text
     and (not write or exists (select 1 from public.hub_licenses l where l.business_id = public.hub_my_business_id() and l.module_code = 'tb'
                               and coalesce((l.features->>'on_photos')::boolean, false)));
$$;
revoke execute on function public.tailor_boutique_photo_ok(text, boolean) from public, anon;
grant execute on function public.tailor_boutique_photo_ok(text, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tailor-boutique-design-photos', 'tailor-boutique-design-photos', false, 409600, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists tailor_boutique_photos_sel on storage.objects;
create policy tailor_boutique_photos_sel on storage.objects for select to authenticated
  using (bucket_id = 'tailor-boutique-design-photos' and (select public.tailor_boutique_photo_ok(name, false)));
drop policy if exists tailor_boutique_photos_ins on storage.objects;
create policy tailor_boutique_photos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'tailor-boutique-design-photos' and (select public.tailor_boutique_photo_ok(name, true)));
drop policy if exists tailor_boutique_photos_del on storage.objects;
create policy tailor_boutique_photos_del on storage.objects for delete to authenticated
  using (bucket_id = 'tailor-boutique-design-photos' and (select public.tailor_boutique_photo_ok(name, false)) and public.hub_my_role() = 'owner');
