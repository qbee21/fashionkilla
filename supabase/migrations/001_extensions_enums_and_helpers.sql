create extension if not exists pgcrypto;
create extension if not exists citext;

create type public.account_kind as enum ('person', 'brand');
create type public.media_kind as enum ('image', 'video', 'model');
create type public.media_processing_status as enum ('pending', 'ready', 'failed');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;
