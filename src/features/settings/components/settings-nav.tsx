import Link from "next/link";
import { Bell, LockKeyhole, Palette, UserRound } from "lucide-react";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

const settingsItems = [
  { href: "/settings/profile", key: "profile" as const, icon: UserRound },
  { href: "/settings/appearance", key: "appearance" as const, icon: Palette },
  { href: "/settings/privacy", key: "privacy" as const, icon: LockKeyhole },
  { href: "/settings/notifications", key: "notifications" as const, icon: Bell },
];

export async function SettingsNav({ activeHref }: { activeHref: string }) {
  const dictionary = getDictionary(await getCurrentLocale());
  return <nav className="settings-nav" aria-label="Разделы настроек">
    {settingsItems.map(({ href, key, icon: Icon }) => {
      const active = activeHref === href;
      return <Link key={href} href={href} className={`settings-nav__link ${active ? "settings-nav__link--active" : ""}`} aria-current={active ? "page" : undefined}>
        <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        <span>{dictionary.settings[key]}</span>
      </Link>;
    })}
    <Link href="/settings/account" className={`settings-nav__link ${activeHref === "/settings/account" ? "settings-nav__link--active" : ""}`} aria-current={activeHref === "/settings/account" ? "page" : undefined}>
      <LockKeyhole size={17} strokeWidth={1.8} aria-hidden="true" />
      <span>{dictionary.settings.account}</span>
    </Link>
  </nav>;
}
