-- ============================================================================
-- Alar — shared memory board
-- Run this whole file once in the Supabase dashboard: SQL Editor → New query.
-- Safe to run again: it only creates what is missing.
--
-- Alar has no sign-in screen by design: both phones use the same publishable
-- key, so the policies below intentionally allow the anon role to read and
-- write the board. Only share this project's URL and publishable key, never a
-- service-role key.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Board items
-- ----------------------------------------------------------------------------
create table if not exists public.board_items (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('photo', 'note', 'sticker')),
  -- horizontal centre as a percentage of the board width
  x            double precision not null default 50,
  -- distance from the top of the board, in pixels
  y            double precision not null default 120,
  width        double precision not null default 236,
  rotation     double precision not null default 0,
  z_index      integer not null default 1,
  paper_color  text,
  frame        text,
  caption      text,
  image_url    text,
  crop         jsonb,
  text_blocks  jsonb,
  content      text,
  font_size    double precision,
  created_by   text,
  created_at   timestamptz not null default now()
);

create index if not exists board_items_created_at_idx
  on public.board_items (created_at);

alter table public.board_items enable row level security;

drop policy if exists "alar board read"   on public.board_items;
drop policy if exists "alar board insert" on public.board_items;
drop policy if exists "alar board update" on public.board_items;
drop policy if exists "alar board delete" on public.board_items;

create policy "alar board read"
  on public.board_items for select
  to anon, authenticated
  using (true);

create policy "alar board insert"
  on public.board_items for insert
  to anon, authenticated
  with check (true);

create policy "alar board update"
  on public.board_items for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "alar board delete"
  on public.board_items for delete
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 2. Storage bucket for phone photos
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'board-images',
  'board-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "alar images read"   on storage.objects;
drop policy if exists "alar images insert" on storage.objects;
drop policy if exists "alar images update" on storage.objects;
drop policy if exists "alar images delete" on storage.objects;

create policy "alar images read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'board-images');

create policy "alar images insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'board-images');

create policy "alar images update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'board-images')
  with check (bucket_id = 'board-images');

create policy "alar images delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'board-images');

-- ----------------------------------------------------------------------------
-- 3. Realtime (optional, so both phones see a new pin without reopening)
-- ----------------------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.board_items;
exception
  when duplicate_object then null;
  when undefined_object then null;
end
$$;
