import type { Metadata } from "next";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { SettingsNav } from "@/features/settings/components/settings-nav";
import { AppearanceSettings } from "@/features/theme/components/appearance-settings";
import { getCurrentProfile } from "@/features/profile/queries";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Внешний вид" };
export const instant = false;

export default async function AppearanceSettingsPage() {
  await connection();
  const profile = await getCurrentProfile();
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell profile={profile} activeHref="/settings/appearance"><div className="settings-page"><div><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.settings.title}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.settings.appearance}.</h1><p className="mt-5 max-w-lg text-sm leading-6 text-muted-ink">{dictionary.appearance.description}</p></div><div className="settings-page__body"><SettingsNav activeHref="/settings/appearance" /><section className="settings-panel"><AppearanceSettings syncEnabled={Boolean(profile)} /></section></div></div></AppShell>;
}
