-- TEST-ONLY stand-ins for the parts of Supabase that exist on a real project
-- (auth schema, roles, storage schema). Never run this against a real database.

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (id uuid primary key, email text);
-- Supabase reads the user id from the request JWT; the tests set it with set_config.
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;

create schema storage;
create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text not null,
  owner uuid default (nullif(current_setting('request.jwt.claim.sub', true), '')::uuid)
);
alter table storage.objects enable row level security;
-- Same behaviour as Supabase: folders of 'a/b/c.jpg' are {a,b}.
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant usage on schema storage to anon, authenticated;
grant all on all tables in schema storage to anon, authenticated;
grant execute on all functions in schema storage to anon, authenticated;
