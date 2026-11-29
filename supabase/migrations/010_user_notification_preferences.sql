alter table public.user_settings
  add column if not exists notify_likes boolean not null default true,
  add column if not exists notify_comments boolean not null default true,
  add column if not exists notify_follows boolean not null default true,
  add column if not exists notify_messages boolean not null default true,
  add column if not exists notify_system boolean not null default true;
