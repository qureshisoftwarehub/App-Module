-- 002: demo account (username demo / 12345, sab modules 2099 tak). Account SQL se banaya gaya.
alter table public.hub_businesses add column if not exists is_demo boolean not null default false;
-- hub_my_context() ab business.demo bhi bhejta hai (dekhein Supabase migration hub_demo_context)
