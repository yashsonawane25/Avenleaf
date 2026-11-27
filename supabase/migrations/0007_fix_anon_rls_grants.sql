-- 0007_fix_anon_rls_grants.sql
-- Grant anon usage on schema private and execute on boolean RLS helper functions
-- so Postgres InitPlans on public SELECT policies (`... or (select private.has_permission(...))`)
-- evaluate cleanly for anonymous storefront visitors without raising 42501 permission denied.
-- Both functions return false immediately when auth.uid() is null and expose zero table access.

grant usage on schema private to anon;
grant execute on function private.has_permission(public.app_permission) to anon;
grant execute on function private.is_admin() to anon;
