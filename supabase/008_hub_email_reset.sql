-- 6 Dec 2026: client ki email (Gmail) password reset ke liye
alter table public.hub_members add column if not exists email text;
alter table public.hub_members add column if not exists reset_sent_at timestamptz;
create index if not exists hub_members_username_idx on public.hub_members (lower(username));
