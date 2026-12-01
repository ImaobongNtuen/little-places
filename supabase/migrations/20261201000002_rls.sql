-- Little Places · Row Level Security on EVERY table.
-- Rules: people read/write only their own rows; public memories (and their photos, likes and
-- comments) are readable by everyone except blocked users; journal_entries are owner-only, always.
-- `(select auth.uid())` is used instead of `auth.uid()` so Postgres evaluates it once per query.

-- ─── Helpers ─────────────────────────────────────────────────────────────────

-- True if either person has blocked the other. SECURITY DEFINER so callers don't need to be
-- able to read other people's block lists (which stay private).
create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select a is not null and b is not null and exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  );
$$;

-- Can the current user see this memory? Own memories always; others only when public and unblocked.
create or replace function public.can_view_memory(m_user_id uuid, m_visibility text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select m_user_id = (select auth.uid())
    or (m_visibility = 'public' and not public.is_blocked_between((select auth.uid()), m_user_id));
$$;

-- ─── Enable RLS everywhere ───────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.activities enable row level security;
alter table public.places enable row level security;
alter table public.challenges enable row level security;
alter table public.idea_posts enable row level security;
alter table public.list_items enable row level security;
alter table public.saved_activities enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.user_challenges enable row level security;
alter table public.plans enable row level security;
alter table public.plan_items enable row level security;
alter table public.memories enable row level security;
alter table public.memory_photos enable row level security;
alter table public.journal_entries enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

-- ─── Profiles (public identity) ──────────────────────────────────────────────

create policy "profiles: readable unless blocked" on public.profiles
  for select to anon, authenticated
  using (not public.is_blocked_between((select auth.uid()), id));

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Inserts happen through the on-signup trigger; deletes through account deletion.

-- ─── Owner-only tables ───────────────────────────────────────────────────────

create policy "user_settings: owner only" on public.user_settings
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "list_items: owner only" on public.list_items
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "saved_activities: owner only" on public.saved_activities
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "user_challenges: owner only" on public.user_challenges
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "plans: owner only" on public.plans
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "plan_items: owner of the plan" on public.plan_items
  for all to authenticated
  using (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid())));

-- The journal is never public: one owner-only policy and nothing else.
create policy "journal_entries: owner only, always" on public.journal_entries
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ─── Editorial content: read published only, no writes from the app ──────────

create policy "activities: published are public" on public.activities
  for select to anon, authenticated using (status = 'published');

create policy "challenges: published are public" on public.challenges
  for select to anon, authenticated using (status = 'published');

create policy "idea_posts: published are public" on public.idea_posts
  for select to anon, authenticated using (status = 'published');

-- Only places the team has verified are ever shown.
create policy "places: verified only" on public.places
  for select to anon, authenticated using (verification_status = 'verified');

-- ─── Collections ─────────────────────────────────────────────────────────────

create policy "collections: editorial or own" on public.collections
  for select to anon, authenticated
  using ((user_id is null and not is_private) or user_id = (select auth.uid()));

create policy "collections: insert own" on public.collections
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "collections: update own" on public.collections
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "collections: delete own" on public.collections
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "collection_items: visible with their collection" on public.collection_items
  for select to anon, authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_id
      and ((c.user_id is null and not c.is_private) or c.user_id = (select auth.uid()))
  ));

create policy "collection_items: write to own collections" on public.collection_items
  for all to authenticated
  using (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = (select auth.uid())));

-- ─── Memories & photos ───────────────────────────────────────────────────────

create policy "memories: own, or public and not blocked" on public.memories
  for select to anon, authenticated
  using (public.can_view_memory(user_id, visibility));

create policy "memories: insert own" on public.memories
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "memories: update own" on public.memories
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "memories: delete own" on public.memories
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "memory_photos: visible with their memory" on public.memory_photos
  for select to anon, authenticated
  using (exists (
    select 1 from public.memories m
    where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility)
  ));

create policy "memory_photos: write to own memories" on public.memory_photos
  for all to authenticated
  using (exists (select 1 from public.memories m where m.id = memory_id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.memories m where m.id = memory_id and m.user_id = (select auth.uid())));

-- ─── Likes & comments ────────────────────────────────────────────────────────

create policy "likes: visible with their memory" on public.likes
  for select to anon, authenticated
  using (
    not public.is_blocked_between((select auth.uid()), user_id)
    and exists (select 1 from public.memories m where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility))
  );

create policy "likes: like what you can see" on public.likes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.memories m where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility))
  );

create policy "likes: unlike own" on public.likes
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "comments: visible with their memory, minus blocked authors" on public.comments
  for select to anon, authenticated
  using (
    not public.is_blocked_between((select auth.uid()), user_id)
    and exists (select 1 from public.memories m where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility))
  );

create policy "comments: comment on what you can see" on public.comments
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.memories m where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility))
  );

create policy "comments: edit own" on public.comments
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Authors can delete their comment; memory owners can remove comments on their memory.
create policy "comments: delete own or on own memory" on public.comments
  for delete to authenticated
  using (
    user_id = (select auth.uid())
    or exists (select 1 from public.memories m where m.id = memory_id and m.user_id = (select auth.uid()))
  );

-- ─── Follows ─────────────────────────────────────────────────────────────────

-- Follow lists are not public: you see who you follow and who follows you.
create policy "follows: involving you" on public.follows
  for select to authenticated
  using (follower_id = (select auth.uid()) or following_id = (select auth.uid()));

create policy "follows: follow if not blocked" on public.follows
  for insert to authenticated
  with check (follower_id = (select auth.uid()) and not public.is_blocked_between(follower_id, following_id));

-- Unfollow, or remove a follower.
create policy "follows: unfollow or remove follower" on public.follows
  for delete to authenticated
  using (follower_id = (select auth.uid()) or following_id = (select auth.uid()));

-- ─── Reports & blocks ────────────────────────────────────────────────────────

create policy "reports: file your own" on public.reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reports: see your own" on public.reports
  for select to authenticated using (reporter_id = (select auth.uid()));
-- Reports are reviewed in the Supabase dashboard (service role); no updates/deletes from the app.

create policy "blocks: manage your own" on public.blocks
  for all to authenticated
  using (blocker_id = (select auth.uid())) with check (blocker_id = (select auth.uid()));
