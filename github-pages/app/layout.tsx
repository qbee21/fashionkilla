import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { DEFAULT_APPEARANCE } from "@/features/theme/config";
import { ThemeProvider } from "@/features/theme/provider";
import { DEFAULT_LOCALE } from "@/features/i18n/config";
import { LocaleProvider } from "@/features/i18n/provider";

export const metadata: Metadata = {
  title: { default: "FASHION KILLA", template: "%s | FASHION KILLA" },
  description: "Статическое демо визуальной fashion-платформы.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-color-theme={DEFAULT_APPEARANCE.palette}
      data-mode={DEFAULT_APPEARANCE.mode}
      data-font={DEFAULT_APPEARANCE.font}
      suppressHydrationWarning
      className="h-full"
    >
      <body className="flex min-h-full flex-col">
        <LocaleProvider initialLocale={DEFAULT_LOCALE}>
          <ThemeProvider initialAppearance={DEFAULT_APPEARANCE}>{children}</ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
