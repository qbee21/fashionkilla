alter table public.user_settings
  add column if not exists font_family text not null default 'manrope';

alter table public.user_settings
  drop constraint if exists user_settings_font_family_check;

update public.user_settings
set font_family = 'manrope'
where font_family in ('space-grotesk', 'sora', 'syne', 'instrument-sans');

update public.user_settings
set font_family = 'manrope'
where font_family is null or font_family not in ('manrope', 'plus-jakarta-sans', 'montserrat', 'rubik', 'ibm-plex-sans');

alter table public.user_settings
  add constraint user_settings_font_family_check
  check (font_family in ('manrope', 'plus-jakarta-sans', 'montserrat', 'rubik', 'ibm-plex-sans'));
