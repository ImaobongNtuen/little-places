-- Little Places · Storage buckets and policies
--   public-media   editorial images (activities, challenges, ideas): public read, no app writes
--   avatars        profile photos: public read, owners write their own folder '<user_id>/...'
--   memory-photos  private: '<user_id>/<memory_id>/<file>.jpg'. Owners always; others only when
--                  the memory is public and neither has blocked the other.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 1048576, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', true, 524288, array['image/jpeg', 'image/png', 'image/webp']),
  ('memory-photos', 'memory-photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Can the current user read this memory photo? Looked up through memory_photos → memories.
create or replace function public.can_view_memory_photo(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memory_photos mp
    join public.memories m on m.id = mp.memory_id
    where mp.storage_path = object_name
      and (
        m.user_id = (select auth.uid())
        or (m.visibility = 'public' and not public.is_blocked_between((select auth.uid()), m.user_id))
      )
  );
$$;

create policy "public-media: anyone can read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'public-media');

create policy "avatars: anyone can read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'avatars');

create policy "avatars: write own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: update own folder" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: delete own folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "memory-photos: owner or public memory" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'memory-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.can_view_memory_photo(name))
  );
create policy "memory-photos: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "memory-photos: update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "memory-photos: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'memory-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
