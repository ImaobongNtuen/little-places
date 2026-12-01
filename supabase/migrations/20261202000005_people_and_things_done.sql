-- Little Places · people on plans & memories, and "things done"
-- Plans and memories can have people. Before someone has an account they're just a name;
-- once they do, profile_id links them (and lets them see the plan they were invited to).
-- An outing finished WITHOUT photos becomes a done_item (shown on the profile), not a memory.

create table public.plan_people (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (plan_id, name)
);

create table public.memory_people (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (memory_id, name)
);

create table public.done_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete set null,
  title text not null check (char_length(title) between 1 and 120),
  activity_ids text[] not null default '{}',
  people text[] not null default '{}',
  done_at timestamptz not null default now()
);

create index plan_people_plan_idx on public.plan_people (plan_id);
create index plan_people_profile_idx on public.plan_people (profile_id);
create index memory_people_memory_idx on public.memory_people (memory_id);
create index done_items_user_idx on public.done_items (user_id, done_at desc);

alter table public.plan_people enable row level security;
alter table public.memory_people enable row level security;
alter table public.done_items enable row level security;

-- Is the current user invited to this plan? SECURITY DEFINER avoids policy recursion
-- between plans and plan_people.
create or replace function public.is_plan_member(p_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.plan_people
    where plan_id = p_plan_id and profile_id = (select auth.uid())
  );
$$;

create or replace function public.owns_plan(p_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.plans where id = p_plan_id and user_id = (select auth.uid()));
$$;

-- Invited people can SEE the plan and its stops; only the owner can change them.
create policy "plans: invited people can see" on public.plans
  for select to authenticated using (public.is_plan_member(id));

create policy "plan_items: invited people can see" on public.plan_items
  for select to authenticated using (public.is_plan_member(plan_id));

create policy "plan_people: owner manages" on public.plan_people
  for all to authenticated
  using (public.owns_plan(plan_id)) with check (public.owns_plan(plan_id));

create policy "plan_people: members can see who else is coming" on public.plan_people
  for select to authenticated using (public.is_plan_member(plan_id));

-- People on a memory follow the memory's visibility (own, or public and not blocked).
create policy "memory_people: visible with their memory" on public.memory_people
  for select to anon, authenticated
  using (exists (
    select 1 from public.memories m
    where m.id = memory_id and public.can_view_memory(m.user_id, m.visibility)
  ));

create policy "memory_people: owner manages" on public.memory_people
  for all to authenticated
  using (exists (select 1 from public.memories m where m.id = memory_id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.memories m where m.id = memory_id and m.user_id = (select auth.uid())));

-- Things done are private to their owner.
create policy "done_items: owner only" on public.done_items
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
