-- =====================================================================
-- CoffeeLog: Supabase setup for the wishlist
-- Paste all of this into Supabase → SQL Editor → New query → Run.
--
-- Accounts (email + hashed password) are stored by Supabase Auth in its
-- own auth.users table; you don't create that. This file adds only the
-- wishlist: one row per saved bean per user.
-- =====================================================================

create table if not exists public.wishlist (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  bean_id    text        not null check (char_length(bean_id) between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, bean_id)
);

-- Row level security: each person can only see and change their own rows.
alter table public.wishlist enable row level security;

drop policy if exists "Read own wishlist"   on public.wishlist;
drop policy if exists "Add to own wishlist" on public.wishlist;
drop policy if exists "Remove from own wishlist" on public.wishlist;

create policy "Read own wishlist" on public.wishlist
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Add to own wishlist" on public.wishlist
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Remove from own wishlist" on public.wishlist
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Logged-out visitors get no access at all.
revoke all on public.wishlist from anon;
grant select, insert, delete on public.wishlist to authenticated;
