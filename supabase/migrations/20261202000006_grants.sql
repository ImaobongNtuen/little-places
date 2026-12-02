-- Table access for the app's roles. Newer Supabase projects no longer grant this by default,
-- so it's explicit here. Row Level Security (on every table) still decides WHICH rows each
-- person can see or change; these grants only open the door to the table at all.
--   anon          = a guest with the app's publishable key: read only.
--   authenticated = a signed-in person: read and write, limited by RLS to their own rows.
--   service_role  = server code only (Edge Functions, seed script); never in the app.

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Helpers that RLS policies call (they run as the person asking, so they need EXECUTE).
grant execute on function public.is_blocked_between(uuid, uuid) to anon, authenticated;
grant execute on function public.can_view_memory(uuid, text) to anon, authenticated;
grant execute on function public.can_view_memory_photo(text) to anon, authenticated;
grant execute on function public.is_plan_member(uuid) to anon, authenticated;
grant execute on function public.owns_plan(uuid) to anon, authenticated;

-- Tables and sequences added by later migrations get the same access automatically.
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant usage on schema public to service_role;
    grant all on all tables in schema public to service_role;
    grant all on all sequences in schema public to service_role;
    alter default privileges in schema public grant all on tables to service_role;
    alter default privileges in schema public grant all on sequences to service_role;
  end if;
end $$;
