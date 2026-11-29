create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username citext not null unique,
  display_name varchar(80),
  bio varchar(500),
  avatar_path text,
  website_url text,
  location varchar(120),
  account_kind public.account_kind not null default 'person',
  is_discoverable boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_username_format check (username ~ '^[a-zA-Z0-9_]{3,30}$')
);
create index profiles_discoverable_created_at_idx on public.profiles (is_discoverable, created_at desc);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_private boolean not null default false,
  allow_messages_from text not null default 'followers' check (allow_messages_from in ('everyone', 'followers', 'nobody')),
  locale varchar(10) not null default 'ru',
  currency char(3) not null default 'RUB' check (currency ~ '^[A-Z]{3}$'),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare requested_username text;
begin
  requested_username := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  if requested_username !~ '^[a-z0-9_]{3,30}$' then raise exception 'A valid username is required'; end if;
  insert into public.profiles (id, username) values (new.id, requested_username);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger user_settings_set_updated_at before update on public.user_settings for each row execute procedure public.set_updated_at();
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
create policy "discoverable profiles are readable" on public.profiles for select using (is_discoverable or id = (select auth.uid()));
create policy "users update their own profile" on public.profiles for update using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "users read their own settings" on public.user_settings for select using (user_id = (select auth.uid()));
create policy "users update their own settings" on public.user_settings for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.brands (
  id uuid primary key default gen_random_uuid(), slug citext not null unique, name varchar(120) not null,
  description varchar(2000), logo_path text, cover_path text, website_url text,
  is_verified boolean not null default false, is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now()),
  constraint brands_slug_format check (slug ~ '^[a-zA-Z0-9_-]{3,60}$')
);
create table public.brand_members (
  brand_id uuid not null references public.brands(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'catalog_manager')), created_at timestamptz not null default timezone('utc', now()), primary key (brand_id, user_id)
);
create index brand_members_user_brand_idx on public.brand_members (user_id, brand_id);
create trigger brands_set_updated_at before update on public.brands for each row execute procedure public.set_updated_at();
alter table public.brands enable row level security;
alter table public.brand_members enable row level security;
create policy "active brands are readable" on public.brands for select using (is_active);
create policy "members read their own memberships" on public.brand_members for select using (user_id = (select auth.uid()));
