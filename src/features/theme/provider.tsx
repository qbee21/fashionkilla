"use client";

import * as React from "react";
import { useLayoutEffect, useState } from "react";
import { DEFAULT_APPEARANCE, parseAppearance, THEME_STORAGE_KEY, type AppearancePreferences } from "./config";

function applyAppearance(preferences: AppearancePreferences) {
  const root = document.documentElement;
  root.dataset.colorTheme = preferences.palette;
  root.dataset.mode = preferences.mode;
  root.dataset.font = preferences.font;
}

export function ThemeProvider({ children, initialAppearance = DEFAULT_APPEARANCE }: { children: React.ReactNode; initialAppearance?: AppearancePreferences }) {
  const [appearance, setAppearance] = useState(initialAppearance);

  useLayoutEffect(() => {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) {
      try {
        const fromStorage = parseAppearance(JSON.parse(stored));
        applyAppearance(fromStorage);
        queueMicrotask(() => setAppearance(fromStorage));
        return;
      } catch {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      }
    }
    const fromDom = parseAppearance({ palette: document.documentElement.dataset.colorTheme, mode: document.documentElement.dataset.mode, font: document.documentElement.dataset.font });
    if (fromDom.palette !== initialAppearance.palette || fromDom.mode !== initialAppearance.mode || fromDom.font !== initialAppearance.font) {
      applyAppearance(fromDom);
      queueMicrotask(() => setAppearance(fromDom));
    }
  }, [initialAppearance]);

  function changeAppearance(next: AppearancePreferences) {
    setAppearance(next);
    applyAppearance(next);
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
  }

  return <ThemeContext.Provider value={{ appearance, changeAppearance }}>{children}</ThemeContext.Provider>;
}

type ThemeContextValue = { appearance: AppearancePreferences; changeAppearance: (next: AppearancePreferences) => void };
const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

