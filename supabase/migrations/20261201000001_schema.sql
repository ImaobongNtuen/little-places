-- Little Places · core schema
-- Every user-owned row cascades from profiles (which cascades from auth.users),
-- so deleting an account removes all of its data.

-- ─── People ──────────────────────────────────────────────────────────────────

-- Public-facing identity only. Personal settings live in user_settings (owner-only).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text unique check (handle ~ '^[a-z0-9_.]{3,20}$'),
  display_name text check (char_length(display_name) <= 40),
  avatar_url text,
  bio text check (char_length(bio) <= 160),
  created_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  -- Chosen by hand; location is never tracked.
  area text,
  interests text[] not null default '{}',
  notifications boolean not null default false,
  onboarded boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ─── Editorial content (read-only to the app) ────────────────────────────────

create table public.activities (
  id text primary key, -- slug, e.g. 'sunset-walk'
  title text not null,
  description text not null default '',
  category text not null check (category in ('food', 'move', 'nights', 'creative', 'outdoors', 'culture', 'kind')),
  tags text[] not null default '{}',
  moods text[] not null default '{}',
  time_bucket text not null check (time_bucket in ('under1h', '1to2h', '2to3h', 'halfDay')),
  budget text not null check (budget in ('free', 'low', 'moderate')),
  setting text not null check (setting in ('indoor', 'outdoor', 'either')),
  company text not null check (company in ('solo', 'duo', 'group', 'any')),
  steps jsonb not null default '[]',
  -- Always reminds people to check details; we never invent venues, prices or hours.
  good_to_know text not null default '',
  image_path text,
  source text not null default 'little_places',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- Only rows with verification_status = 'verified' are ever shown in the app.
create table public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text,
  category text not null,
  address text,
  lat double precision,
  lng double precision,
  image_path text,
  source text not null default 'team',
  verification_status text not null default 'unverified'
    check (verification_status in ('verified', 'unverified', 'user_added')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.challenges (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  image_path text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- Explore cold-start posts from the official @littleplaces account.
-- Kept apart from memories so they can never pass as posts from real people.
create table public.idea_posts (
  id text primary key,
  activity_id text not null references public.activities (id) on delete cascade,
  label text not null,
  caption text not null default '',
  image_path text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- ─── Lists & collections ─────────────────────────────────────────────────────

create table public.list_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_id text not null references public.activities (id) on delete cascade,
  done boolean not null default false,
  added_at timestamptz not null default now(),
  primary key (user_id, activity_id)
);

-- The bookmark on cards ("save for later"), separate from My List.
create table public.saved_activities (
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_id text not null references public.activities (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, activity_id)
);

-- user_id null = editorial collection (public). User collections are private by default.
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  slug text unique,
  name text not null check (char_length(name) between 1 and 60),
  cover_path text,
  tone text not null default 'soft' check (tone in ('strong', 'soft')),
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete cascade,
  activity_id text references public.activities (id) on delete cascade,
  place_id uuid references public.places (id) on delete cascade,
  position integer not null default 0,
  added_at timestamptz not null default now(),
  check (num_nonnulls(activity_id, place_id) = 1),
  unique (collection_id, activity_id),
  unique (collection_id, place_id)
);

create table public.user_challenges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  challenge_id text not null references public.challenges (id) on delete cascade,
  state text not null check (state in ('done', 'saved', 'skipped')),
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);

-- ─── Plans ───────────────────────────────────────────────────────────────────

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  date date, -- null = "Someday"
  time time,
  notes text not null default '',
  status text not null default 'planned' check (status in ('planned', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  activity_id text not null references public.activities (id) on delete cascade,
  position integer not null default 0,
  scheduled_time time
);

-- ─── Memories & journal ──────────────────────────────────────────────────────

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_id text references public.activities (id) on delete set null,
  plan_item_id uuid references public.plan_items (id) on delete set null,
  album text check (char_length(album) <= 80), -- null = grouped by month in the app
  title text not null check (char_length(title) between 1 and 120),
  note text not null default '' check (char_length(note) <= 2000),
  felt text,
  rating smallint check (rating between 1 and 5),
  is_favourite boolean not null default false,
  -- Private by default. Public = an Explore post; switching back removes it from Explore.
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories (id) on delete cascade,
  storage_path text not null unique, -- '<user_id>/<memory_id>/<file>.jpg' in the memory-photos bucket
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- Always private. No policy, view or function ever exposes these to anyone but the owner.
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  prompt text,
  memory_id uuid references public.memories (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ─── Social ──────────────────────────────────────────────────────────────────

create table public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  memory_id uuid not null references public.memories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, memory_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create table public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  memory_id uuid references public.memories (id) on delete set null,
  comment_id uuid references public.comments (id) on delete set null,
  profile_id uuid references public.profiles (id) on delete set null,
  idea_post_id text references public.idea_posts (id) on delete set null,
  reason text not null check (char_length(reason) between 1 and 200),
  details text check (char_length(details) <= 1000),
  -- A report must point at something when filed (enforced by trigger on insert). Targets can
  -- later become null when content or accounts are deleted — that must never block deletion.
  created_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ─── Indexes for the hot paths ───────────────────────────────────────────────

create index memories_public_feed_idx on public.memories (completed_at desc) where visibility = 'public';
create index memories_user_idx on public.memories (user_id, completed_at desc);
create index memories_activity_idx on public.memories (activity_id, completed_at desc);
create index memory_photos_memory_idx on public.memory_photos (memory_id, position);
create index comments_memory_idx on public.comments (memory_id, created_at);
create index likes_memory_idx on public.likes (memory_id);
create index follows_following_idx on public.follows (following_id);
create index blocks_blocked_idx on public.blocks (blocked_id);
create index plans_user_date_idx on public.plans (user_id, date);
create index plan_items_plan_idx on public.plan_items (plan_id, position);
create index journal_user_idx on public.journal_entries (user_id, created_at desc);
create index collection_items_collection_idx on public.collection_items (collection_id, position);
create index collections_user_idx on public.collections (user_id);
