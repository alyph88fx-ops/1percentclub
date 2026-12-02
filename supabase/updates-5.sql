-- 1 Percent Club: lets the Founder page show whether each member confirmed their email and when they last signed in.
-- Run once in Supabase: SQL Editor → New query → paste this file → Run. Safe to run again.
-- Only admins get rows back; everyone else gets an empty list.
create or replace function public.admin_members()
returns table (id uuid, email_confirmed_at timestamptz, last_sign_in_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select u.id, u.email_confirmed_at, u.last_sign_in_at from auth.users u where public.is_admin();
$$;
revoke execute on function public.admin_members() from public, anon;
grant execute on function public.admin_members() to authenticated;
