-- 1 Percent Club: the founder (every admin account) is on Pro, with no renewal date.
-- Run once in Supabase: SQL Editor → New query → paste this file → Run. Safe to run again.
update public.profiles set plan = 'pro', plan_cycle = null, plan_renews_at = null where is_admin;
select email, plan, is_admin from public.profiles where is_admin;
