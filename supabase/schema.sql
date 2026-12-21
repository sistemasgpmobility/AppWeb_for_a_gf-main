-- Supabase SQL Editor: run this script to create the private photo gallery.
-- Only the configured authenticated email can view or manage its photos.

create table if not exists public.gallery_settings (
  singleton boolean primary key default true check (singleton),
  uploader_email text
);

insert into public.gallery_settings (singleton, uploader_email)
values (true, null)
on conflict (singleton) do nothing;

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Un momento para recordar',
  caption text not null default '',
  location text not null default '',
  image_path text not null unique,
  is_featured boolean not null default false,
  likes integer not null default 0 check (likes >= 0),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create unique index if not exists memories_one_featured_photo
  on public.memories (is_featured)
  where is_featured;

create index if not exists memories_created_at_desc
  on public.memories (created_at desc);

alter table public.gallery_settings enable row level security;
alter table public.memories enable row level security;
revoke all on public.gallery_settings from anon, authenticated;

create or replace function public.is_gallery_uploader()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.gallery_settings
    where singleton = true
      and uploader_email is not null
      and lower(uploader_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_gallery_uploader() from public;
grant execute on function public.is_gallery_uploader() to authenticated;

revoke select on public.memories from anon;
grant select on public.memories to authenticated;
grant insert, update, delete on public.memories to authenticated;

drop policy if exists "Anyone can view memories" on public.memories;
drop policy if exists "Uploader can view memories" on public.memories;
create policy "Uploader can view memories"
  on public.memories
  for select
  to authenticated
  using (public.is_gallery_uploader());

drop policy if exists "Uploader can add memories" on public.memories;
create policy "Uploader can add memories"
  on public.memories
  for insert
  to authenticated
  with check (
    public.is_gallery_uploader()
    and created_by = (select auth.uid())
  );

drop policy if exists "Uploader can edit memories" on public.memories;
create policy "Uploader can edit memories"
  on public.memories
  for update
  to authenticated
  using (public.is_gallery_uploader())
  with check (public.is_gallery_uploader());

drop policy if exists "Uploader can delete memories" on public.memories;
create policy "Uploader can delete memories"
  on public.memories
  for delete
  to authenticated
  using (public.is_gallery_uploader());

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'dog-photos',
  'dog-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view dog photos" on storage.objects;
drop policy if exists "Uploader can view dog photos" on storage.objects;
create policy "Uploader can view dog photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'dog-photos'
    and public.is_gallery_uploader()
  );

drop policy if exists "Uploader can add dog photos" on storage.objects;
create policy "Uploader can add dog photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'dog-photos'
    and public.is_gallery_uploader()
  );

drop policy if exists "Uploader can edit dog photos" on storage.objects;
create policy "Uploader can edit dog photos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'dog-photos'
    and public.is_gallery_uploader()
  )
  with check (
    bucket_id = 'dog-photos'
    and public.is_gallery_uploader()
  );

drop policy if exists "Uploader can delete dog photos" on storage.objects;
create policy "Uploader can delete dog photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'dog-photos'
    and public.is_gallery_uploader()
  );

-- After creating her Supabase Auth account, authorize her email:
-- update public.gallery_settings
-- set uploader_email = lower('CORREO_DE_QUIEN_PUEDE_SUBIR')
-- where singleton = true;
--
-- This schema is not yet connected to the React app. The app still needs
-- Supabase project credentials and Auth/Storage integration before uploads
-- from the website will be stored here.
