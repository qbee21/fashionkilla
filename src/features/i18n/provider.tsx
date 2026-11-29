"use client";

import * as React from "react";
import { DEFAULT_LOCALE, getDictionary, LOCALE_STORAGE_KEY, parseLocale, type Dictionary, type Locale } from "./config";

type LocaleContextValue = {
  locale: Locale;
  dictionary: Dictionary;
  changeLocale: (locale: Locale, refresh?: boolean) => void;
};

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children, initialLocale = DEFAULT_LOCALE }: { children: React.ReactNode; initialLocale?: Locale }) {
  const [locale, setLocale] = React.useState(initialLocale);

  React.useLayoutEffect(() => {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    const next = stored ? parseLocale(stored) : initialLocale;
    queueMicrotask(() => setLocale(next));
    document.documentElement.lang = next;
    document.cookie = `fashion-killa-locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }, [initialLocale]);

  function changeLocale(next: Locale, refresh = true) {
    setLocale(next);
    document.documentElement.lang = next;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.cookie = `fashion-killa-locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    if (refresh) window.location.reload();
  }

  return <LocaleContext.Provider value={{ locale, dictionary: getDictionary(locale), changeLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = React.useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}
