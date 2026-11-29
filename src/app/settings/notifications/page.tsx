import type { Metadata } from "next";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { SettingsNav } from "@/features/settings/components/settings-nav";
import { NotificationSettingsForm } from "@/features/settings/components/settings-forms";
import { getCurrentSettings } from "@/features/settings/queries";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Уведомления" };
export const instant = false;

export default async function NotificationSettingsPage() {
  await connection();
  const settings = await getCurrentSettings();
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell activeHref="/settings/notifications"><div className="settings-page"><div><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.settings.title}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.settings.notifications}.</h1><p className="mt-5 max-w-lg text-sm leading-6 text-muted-ink">{dictionary.settings.notifications}</p></div><div className="settings-page__body"><SettingsNav activeHref="/settings/notifications" /><section className="settings-panel">{settings ? <NotificationSettingsForm settings={settings} /> : <p className="text-sm text-muted-ink">{dictionary.settings.profile}</p>}</section></div></div></AppShell>;
}
