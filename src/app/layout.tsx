import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans, Manrope, Montserrat, Plus_Jakarta_Sans, Rubik } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";
import { getCurrentAppearance } from "@/features/theme/queries";
import { ThemeProvider } from "@/features/theme/provider";
import { getCurrentLocale } from "@/features/i18n/queries";
import { LocaleProvider } from "@/features/i18n/provider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["cyrillic", "cyrillic-ext", "latin"],
});

const plusJakarta = Plus_Jakarta_Sans({ variable: "--font-plus-jakarta", subsets: ["latin", "cyrillic-ext"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["cyrillic", "cyrillic-ext", "latin"] });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["cyrillic", "cyrillic-ext", "latin"] });
const ibmPlex = IBM_Plex_Sans({ variable: "--font-ibm-plex", subsets: ["cyrillic", "cyrillic-ext", "latin"] });

export const metadata: Metadata = {
  title: { default: "FASHION KILLA", template: "%s | FASHION KILLA" },
  description: "A visual marketplace and wardrobe platform.",
};

export const instant = false;

export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection();
  const [initialAppearance, initialLocale] = await Promise.all([getCurrentAppearance(), getCurrentLocale()]);
  return <html lang={initialLocale} data-color-theme={initialAppearance.palette} data-mode={initialAppearance.mode} data-font={initialAppearance.font} suppressHydrationWarning className={`${manrope.variable} ${plusJakarta.variable} ${montserrat.variable} ${rubik.variable} ${ibmPlex.variable} h-full`}><body className="min-h-full flex flex-col"><LocaleProvider initialLocale={initialLocale}><ThemeProvider initialAppearance={initialAppearance}>{children}</ThemeProvider></LocaleProvider></body></html>;
}
