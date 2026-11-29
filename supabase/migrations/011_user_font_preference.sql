alter table public.user_settings
  add column if not exists font_family text not null default 'space-grotesk';

alter table public.user_settings
  drop constraint if exists user_settings_font_family_check;

alter table public.user_settings
  add constraint user_settings_font_family_check
  check (font_family in ('space-grotesk', 'sora', 'syne', 'instrument-sans', 'plus-jakarta-sans'));
