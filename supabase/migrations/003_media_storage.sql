insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('private-media', 'private-media', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create table public.media_assets (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  bucket_id text not null check (bucket_id in ('public-media', 'private-media')), object_path text not null unique,
  kind public.media_kind not null default 'image', width integer check (width is null or width > 0), height integer check (height is null or height > 0),
  blurhash text, alt_text varchar(300), is_private boolean not null default true,
  processing_status public.media_processing_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint media_assets_path_belongs_to_owner check (object_path like ('users/' || owner_id::text || '/%'))
);
create index media_assets_owner_created_at_idx on public.media_assets (owner_id, created_at desc);
create trigger media_assets_set_updated_at before update on public.media_assets for each row execute procedure public.set_updated_at();
alter table public.media_assets enable row level security;
create policy "owners manage their media metadata" on public.media_assets for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "owners upload to their media paths" on storage.objects for insert to authenticated with check (bucket_id in ('public-media', 'private-media') and (storage.foldername(name))[1] = 'users' and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "owners view their media objects" on storage.objects for select to authenticated using (bucket_id in ('public-media', 'private-media') and owner_id = (select auth.uid())::text);
create policy "owners update their media objects" on storage.objects for update to authenticated using (bucket_id in ('public-media', 'private-media') and owner_id = (select auth.uid())::text) with check (bucket_id in ('public-media', 'private-media') and owner_id = (select auth.uid())::text);
create policy "owners delete their media objects" on storage.objects for delete to authenticated using (bucket_id in ('public-media', 'private-media') and owner_id = (select auth.uid())::text);
