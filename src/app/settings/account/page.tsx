import type { Metadata } from "next";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { SettingsNav } from "@/features/settings/components/settings-nav";
import { signOut } from "@/features/auth/actions";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Аккаунт" };
export const instant = false;

export default async function AccountSettingsPage() {
  await connection();
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell activeHref="/settings/account"><div className="settings-page"><div><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.settings.title}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.settings.account}.</h1><p className="mt-5 max-w-lg text-sm leading-6 text-muted-ink">{dictionary.settings.account}</p></div><div className="settings-page__body"><SettingsNav activeHref="/settings/account" /><section className="settings-panel"><div className="rounded-xl border border-line bg-surface-secondary p-4"><p className="text-sm font-semibold text-ink">{dictionary.settings.account}</p><p className="mt-1 text-sm leading-6 text-muted-ink">{dictionary.settings.account}</p></div><form action={signOut} className="mt-5"><button type="submit" className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-danger hover:text-danger">{dictionary.settings.account}</button></form></section></div></div></AppShell>;
}
