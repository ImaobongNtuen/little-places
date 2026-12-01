-- Little Places · triggers

-- Every new auth user gets a profile and private settings row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.user_settings (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Blocking someone also removes any follow between you, both ways.
create or replace function public.handle_new_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.follows
  where (follower_id = new.blocker_id and following_id = new.blocked_id)
     or (follower_id = new.blocked_id and following_id = new.blocker_id);
  return new;
end;
$$;

create trigger on_block_created
  after insert on public.blocks
  for each row execute function public.handle_new_block();

-- A new report must point at a memory, comment, profile or idea post.
create or replace function public.require_report_target()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if num_nonnulls(new.memory_id, new.comment_id, new.profile_id, new.idea_post_id) = 0 then
    raise exception 'A report needs something to report';
  end if;
  return new;
end;
$$;

create trigger reports_require_target
  before insert on public.reports
  for each row execute function public.require_report_target();

-- Handles are stored lower-case so "@Ada" and "@ada" can't both exist.
create or replace function public.normalise_handle()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.handle is not null then
    new.handle := lower(new.handle);
  end if;
  return new;
end;
$$;

create trigger profiles_normalise_handle
  before insert or update of handle on public.profiles
  for each row execute function public.normalise_handle();

-- Keep user_settings.updated_at fresh.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger user_settings_touch
  before update on public.user_settings
  for each row execute function public.touch_updated_at();
