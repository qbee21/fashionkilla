import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { getCurrentProfile } from "@/features/profile/queries";
import { AppShell } from "@/components/design-system/app-shell";
import { SettingsNav } from "@/features/settings/components/settings-nav";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Профиль" };
export const instant = false;

export default async function ProfileSettingsPage() {
  await connection();
  const profile = await getCurrentProfile();
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell profile={profile} activeHref="/settings/profile"><div className="settings-page"><div><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.settings.title}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.settings.profile}.</h1><p className="mt-5 max-w-lg text-sm leading-6 text-muted-ink">{dictionary.settings.profile}</p></div><div className="settings-page__body"><SettingsNav activeHref="/settings/profile" /><section className="settings-panel" aria-labelledby="profile-settings-heading">{profile ? <><h2 id="profile-settings-heading" className="sr-only">{dictionary.settings.profile}</h2><ProfileForm profile={profile} /></> : <><h2 id="profile-settings-heading" className="font-display text-3xl text-ink">{dictionary.settings.profile}</h2><p className="mt-3 max-w-lg text-sm leading-6 text-muted-ink">{dictionary.appearance.localDescription}</p><Link href="/sign-in" className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">{dictionary.shell.profile}</Link></>}</section></div></div></AppShell>;
}
