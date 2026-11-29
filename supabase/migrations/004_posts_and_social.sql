create type public.post_visibility as enum ('public', 'followers', 'private');
create type public.post_status as enum ('draft', 'published', 'archived');

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  brand_id uuid null references public.brands(id) on delete set null,
  caption varchar(2200),
  visibility public.post_visibility not null default 'public',
  status public.post_status not null default 'draft',
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint posts_published_at_consistency check ((status = 'published') = (published_at is not null))
);

create index posts_author_published_idx on public.posts (author_id, published_at desc) where deleted_at is null;
create index posts_discovery_idx on public.posts (status, visibility, published_at desc) where deleted_at is null;

create table public.post_media (
  post_id uuid not null references public.posts(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete restrict,
  position smallint not null check (position >= 0),
  primary key (post_id, media_id),
  unique (post_id, position)
);
create index post_media_media_idx on public.post_media (media_id);

create table public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (follower_id, following_id),
  constraint follows_no_self_follow check (follower_id <> following_id)
);
create index follows_following_created_idx on public.follows (following_id, created_at desc);

create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (post_id, user_id)
);
create index post_likes_user_created_idx on public.post_likes (user_id, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid null references public.comments(id) on delete cascade,
  body varchar(1000) not null,
  deleted_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint comments_body_not_blank check (length(btrim(body)) > 0),
  constraint comments_one_level check (parent_id is null or parent_id <> id)
);
create index comments_post_created_idx on public.comments (post_id, created_at);
create index comments_parent_created_idx on public.comments (parent_id, created_at);

create trigger posts_set_updated_at before update on public.posts for each row execute procedure public.set_updated_at();
create trigger comments_set_updated_at before update on public.comments for each row execute procedure public.set_updated_at();

alter table public.posts enable row level security;
alter table public.post_media enable row level security;
alter table public.follows enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;

create policy "published public posts are readable" on public.posts for select using (
  status = 'published' and visibility = 'public' and deleted_at is null and exists (
    select 1 from public.profiles profile where profile.id = posts.author_id and profile.is_discoverable
  )
);
create policy "authors read their own posts" on public.posts for select using (author_id = (select auth.uid()));
create policy "users create their own posts" on public.posts for insert to authenticated with check (author_id = (select auth.uid()));
create policy "authors update their own posts" on public.posts for update using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "authors delete their own posts" on public.posts for delete using (author_id = (select auth.uid()));

create policy "post media follows post visibility" on public.post_media for select using (
  exists (select 1 from public.posts post where post.id = post_media.post_id and (
    (post.status = 'published' and post.visibility = 'public' and post.deleted_at is null) or post.author_id = (select auth.uid())
  ))
);
create policy "authors attach their own media" on public.post_media for insert to authenticated with check (
  exists (select 1 from public.posts post where post.id = post_media.post_id and post.author_id = (select auth.uid())) and
  exists (select 1 from public.media_assets asset where asset.id = post_media.media_id and asset.owner_id = (select auth.uid()))
);
create policy "authors remove their own media" on public.post_media for delete using (
  exists (select 1 from public.posts post where post.id = post_media.post_id and post.author_id = (select auth.uid()))
);

create policy "users manage their own follows" on public.follows for all to authenticated using (follower_id = (select auth.uid())) with check (follower_id = (select auth.uid()) and follower_id <> following_id);
create policy "users manage their own post likes" on public.post_likes for all to authenticated using (user_id = (select auth.uid())) with check (
  user_id = (select auth.uid()) and exists (select 1 from public.posts post where post.id = post_likes.post_id and post.status = 'published' and post.visibility = 'public' and post.deleted_at is null)
);

create policy "comments on visible posts are readable" on public.comments for select using (
  deleted_at is null and exists (select 1 from public.posts post where post.id = comments.post_id and post.status = 'published' and post.visibility = 'public' and post.deleted_at is null)
);
create policy "authors read their own comments" on public.comments for select using (author_id = (select auth.uid()));
create policy "users comment on visible posts" on public.comments for insert to authenticated with check (
  author_id = (select auth.uid()) and exists (select 1 from public.posts post where post.id = comments.post_id and post.status = 'published' and post.visibility = 'public' and post.deleted_at is null)
);
create policy "authors update their own comments" on public.comments for update using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "authors delete their own comments" on public.comments for delete using (author_id = (select auth.uid()));

create function public.can_read_public_media(target_bucket text, target_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.media_assets asset
    join public.post_media attached on attached.media_id = asset.id
    join public.posts post on post.id = attached.post_id
    where asset.bucket_id = target_bucket
      and asset.object_path = target_path
      and asset.is_private = false
      and asset.processing_status = 'ready'
      and post.status = 'published'
      and post.visibility = 'public'
      and post.deleted_at is null
  );
$$;

create policy "published post media metadata is readable" on public.media_assets for select using (
  not is_private and processing_status = 'ready' and public.can_read_public_media(bucket_id, object_path)
);
create policy "published post media objects are readable" on storage.objects for select using (
  bucket_id = 'public-media' and public.can_read_public_media(bucket_id, name)
);
