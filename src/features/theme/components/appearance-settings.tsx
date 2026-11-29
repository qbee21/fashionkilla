"use client";

import { useState, useTransition } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { updateAppearance } from "../actions";
import { FONT_OPTIONS, THEME_MODES, THEME_PALETTES, type ThemeFont, type ThemeMode, type ThemePalette } from "../config";
import { useTheme } from "../provider";
import { updateLocale } from "@/features/i18n/actions";
import { LOCALE_OPTIONS } from "@/features/i18n/config";
import { useLocale } from "@/features/i18n/provider";

const modeIcons = { light: Sun, dark: Moon, system: Monitor } as const;

export function AppearanceSettings({ syncEnabled = true }: { syncEnabled?: boolean }) {
  const { appearance, changeAppearance } = useTheme();
  const { locale, dictionary, changeLocale } = useLocale();
  const [, startTransition] = useTransition();
  const [saveError, setSaveError] = useState<string | null>(null);

  function save(next: { palette: ThemePalette; mode: ThemeMode; font: ThemeFont }) {
    changeAppearance(next);
    setSaveError(null);
    if (!syncEnabled) return;
    startTransition(async () => {
      const result = await updateAppearance(next);
      if (result.error) setSaveError(result.error);
    });
  }

  function saveLocale(next: typeof locale) {
    setSaveError(null);
    startTransition(async () => {
      const result = await updateLocale(next);
      if (result.error) setSaveError(dictionary.appearance.saveError);
    });
    changeLocale(next);
  }

  return <section className="space-y-7 border-t border-line pt-10" aria-labelledby="appearance-heading">
    <div>
      <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.appearance.personalization}</p>
      <h2 id="appearance-heading" className="mt-2 font-display text-3xl leading-none text-ink">{dictionary.appearance.title}</h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted-ink">{syncEnabled ? dictionary.appearance.description : dictionary.appearance.localDescription}</p>
    </div>

    <div>
      <p className="text-sm font-semibold text-ink">{dictionary.appearance.palette}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {THEME_PALETTES.map((palette) => {
          const selected = appearance.palette === palette.id;
          return <button key={palette.id} type="button" onClick={() => save({ palette: palette.id, mode: appearance.mode, font: appearance.font })} aria-pressed={selected} className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all ${selected ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-accent/60"}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink">{palette.name}</span>
              {selected ? <span className="flex size-6 items-center justify-center rounded-full bg-accent text-on-accent"><Check size={14} aria-hidden="true" /></span> : null}
            </div>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">
              {palette.colors.map((color) => <span key={color} className="h-7 flex-1 rounded-md border border-black/5" style={{ backgroundColor: color }} />)}
            </div>
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2 rounded-xl border border-line bg-surface-secondary p-2" aria-hidden="true">
              <div className="space-y-1.5"><span className="block h-2 w-4/5 rounded-full bg-ink/70" /><span className="block h-1.5 w-3/5 rounded-full bg-muted-ink/60" /><span className="block h-5 w-2/5 rounded-md bg-accent" /></div>
              <span className="block h-10 w-10 rounded-lg bg-surface" />
            </div>
          </button>;
        })}
      </div>
    </div>

    <div>
      <p className="text-sm font-semibold text-ink">{dictionary.appearance.mode}</p>
      <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface-secondary p-1.5">
        {THEME_MODES.map((mode) => { const Icon = modeIcons[mode.id]; const selected = appearance.mode === mode.id; const label = locale === "en" ? mode.labelEn : mode.label; return <button key={mode.id} type="button" onClick={() => save({ palette: appearance.palette, mode: mode.id, font: appearance.font })} aria-pressed={selected} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-colors ${selected ? "bg-surface text-ink shadow-sm" : "text-muted-ink hover:text-ink"}`}><Icon size={16} aria-hidden="true" /><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{mode.id === "system" ? (locale === "en" ? "Auto" : "Авто") : label}</span></button>; })}
      </div>
    </div>

    <div>
      <div className="flex items-end justify-between gap-3">
        <div><p className="text-sm font-semibold text-ink">{dictionary.appearance.font}</p><p className="mt-1 text-xs leading-5 text-muted-ink">{dictionary.appearance.fontDescription}</p></div>
        <span className="shrink-0 text-xs text-muted-ink">{FONT_OPTIONS.find((font) => font.id === appearance.font)?.name}</span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {FONT_OPTIONS.map((font) => {
          const selected = appearance.font === font.id;
          return <button key={font.id} type="button" onClick={() => save({ palette: appearance.palette, mode: appearance.mode, font: font.id })} aria-pressed={selected} className={`group relative rounded-2xl border p-4 text-left transition-all ${selected ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-accent/60"}`}>
            <div className="flex items-start justify-between gap-3">
              <div style={{ fontFamily: `var(${font.variable}), var(--font-manrope), Arial, sans-serif` }}><p className="text-lg font-semibold text-ink">{font.name}</p><p className="mt-1 text-xs text-muted-ink">{locale === "en" ? font.descriptionEn : font.description}</p></div>
              {selected ? <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"><Check size={14} aria-hidden="true" /></span> : null}
            </div>
            <p className="mt-4 truncate text-sm text-ink" style={{ fontFamily: `var(${font.variable}), var(--font-manrope), Arial, sans-serif` }}>{locale === "en" ? font.sampleEn : font.sample}</p>
          </button>;
        })}
      </div>
    </div>

    <div>
      <p className="text-sm font-semibold text-ink">{dictionary.appearance.language}</p>
      <p className="mt-1 text-xs leading-5 text-muted-ink">{dictionary.appearance.languageDescription}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface-secondary p-1.5">
        {LOCALE_OPTIONS.map((option) => <button key={option.id} type="button" onClick={() => saveLocale(option.id)} aria-pressed={locale === option.id} className={`min-h-11 rounded-xl px-3 text-sm font-semibold transition-colors ${locale === option.id ? "bg-surface text-ink shadow-sm" : "text-muted-ink hover:text-ink"}`}>{option.label}</button>)}
      </div>
    </div>

    {saveError ? <p role="alert" className="text-sm text-danger">{saveError}</p> : null}
  </section>;
}
