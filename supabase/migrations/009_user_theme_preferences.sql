alter table public.user_settings
  add column theme_palette text not null default 'electric-purple',
  add column theme_mode text not null default 'system';

alter table public.user_settings
  add constraint user_settings_theme_palette_check
  check (theme_palette in ('electric-purple', 'cyber-blue', 'pink-purple', 'monochrome-acid', 'ice-violet'));

alter table public.user_settings
  add constraint user_settings_theme_mode_check
  check (theme_mode in ('light', 'dark', 'system'));
