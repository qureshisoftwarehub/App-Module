-- Irum 22 Dec 2026: har client ki app par us ka apna logo aur naam (alag link + phone ka icon).
-- hub_businesses: app_link (link mein dukan ka naam, ek dafa banne ke baad nahi badalta), app_name (phone par naam), app_icon (icon ka number).
-- Bucket "client-app-logos": public parhna (login se pehle logo chahiye), likhna sirf Super Admin.
alter table public.hub_businesses
  add column if not exists app_link text,
  add column if not exists app_name text,
  add column if not exists app_icon text;
alter table public.hub_businesses add constraint hub_businesses_app_link_ok check (app_link ~ '^[a-z0-9][a-z0-9-]{1,39}$');
create unique index if not exists hub_businesses_app_link_key on public.hub_businesses(app_link);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-app-logos', 'client-app-logos', true, 1048576, array['image/png','application/json'])
on conflict (id) do nothing;

create policy client_app_logos_sel on storage.objects for select to authenticated
  using (bucket_id = 'client-app-logos' and (select public.hub_is_super_admin()));
create policy client_app_logos_ins on storage.objects for insert to authenticated
  with check (bucket_id = 'client-app-logos' and (select public.hub_is_super_admin()));
create policy client_app_logos_upd on storage.objects for update to authenticated
  using (bucket_id = 'client-app-logos' and (select public.hub_is_super_admin()))
  with check (bucket_id = 'client-app-logos' and (select public.hub_is_super_admin()));
