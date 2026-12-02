-- 1 Percent Club: required broker registration.
-- Run once in Supabase: SQL Editor → New query → paste this file → Run. Safe to run again.
-- Each member records their broker account number; the founder sees it on the Founder page.
alter table public.profiles add column if not exists broker_account text check (char_length(broker_account) <= 40);
alter table public.profiles add column if not exists broker_status text check (broker_status in ('clicked', 'opened'));
alter table public.profiles add column if not exists broker_updated_at timestamptz;
-- members may fill in their own broker step (row-level security already limits them to their own row)
grant update (broker_account, broker_status, broker_updated_at) on public.profiles to authenticated;
