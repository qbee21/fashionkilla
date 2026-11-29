import Link from "next/link";
import {
  Heart,
  Home,
  PersonStanding,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";
import { getCurrentProfile } from "@/features/profile/queries";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

const navItems = [
  { href: "/feed", key: "feed" as const, icon: Home },
  { href: "/liked", key: "liked" as const, icon: Heart },
  { href: "/create", key: "create" as const, icon: Plus },
  { href: "/mannequin", key: "mannequin" as const, icon: PersonStanding },
];

export async function AppShell({
  children,
  search = "",
  activeHref = "/feed",
  profile: providedProfile,
}: {
  children: React.ReactNode;
  search?: string;
  activeHref?: string;
  profile?: { username: string; display_name?: string | null } | null;
}) {
  const locale = await getCurrentLocale();
  const dictionary = getDictionary(locale);
  const profile = providedProfile === undefined ? await getCurrentProfile().catch(() => null) : providedProfile;
  const profileHref = profile ? `/u/${profile.username}` : "/settings/profile";
  const profileLabel = profile?.display_name || (profile ? `@${profile.username}` : dictionary.shell.profile);
  const settingsHref = "/settings/profile";
  const isActive = (href: string) => activeHref === href || (href === settingsHref && activeHref.startsWith("/settings")) || (profile && href === profileHref && activeHref === profileHref);
  const isProfileActive = Boolean(profile && activeHref === profileHref);

  return (
    <div className="app-shell">
      <aside className="app-shell__rail" aria-label={dictionary.shell.mainNavigation}>
        <Link href="/feed" className="app-shell__brand" aria-label="FASHION KILLA, лента">
          <span className="app-shell__brand-mark">F</span>
          <span className="app-shell__brand-name">FASHION<br />KILLA</span>
        </Link>
        <nav className="app-shell__nav" aria-label={dictionary.shell.sections}>
          {navItems.map(({ href, key, icon: Icon }) => (
            <Link key={href} href={href} className={`app-shell__nav-link ${isActive(href) ? "app-shell__nav-link--active" : ""}`} aria-current={isActive(href) ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="app-shell__nav-label">{dictionary.shell[key]}</span>
            </Link>
          ))}
          <Link href={profileHref} className={`app-shell__nav-link ${isProfileActive ? "app-shell__nav-link--active" : ""}`} aria-current={isProfileActive ? "page" : undefined}>
            <UserRound size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="app-shell__nav-label">{profileLabel}</span>
          </Link>
        </nav>
        <div className="app-shell__rail-spacer" />
        <nav className="app-shell__nav app-shell__nav--utility" aria-label={dictionary.shell.settingsNavigation}>
          <Link href={settingsHref} className={`app-shell__nav-link ${isActive(settingsHref) ? "app-shell__nav-link--active" : ""}`} aria-current={isActive(settingsHref) ? "page" : undefined}>
            <Settings size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="app-shell__nav-label">{dictionary.shell.settings}</span>
          </Link>
        </nav>
        <div className="app-shell__rail-note"><Sparkles size={14} aria-hidden="true" /><span>{dictionary.shell.tagline}</span></div>
      </aside>

      <div className="app-shell__content">
        <header className="app-shell__header">
          <div className="app-shell__header-inner">
            <Link href="/feed" className="app-shell__mobile-brand" aria-label="FASHION KILLA"><span className="app-shell__brand-mark">F</span><span>FASHION KILLA</span></Link>
            <form action="/feed" method="get" className="app-shell__search">
              <Search size={17} aria-hidden="true" />
              <input name="q" defaultValue={search} placeholder={dictionary.shell.search} aria-label={dictionary.shell.search} />
            </form>
            <Link href={profileHref} className="app-shell__profile" aria-label={dictionary.shell.openProfile}><span className="app-shell__profile-avatar">{profile?.username.slice(0, 1).toUpperCase() || "F"}</span><span className="hidden sm:inline">{profileLabel}</span><UserRound size={17} aria-hidden="true" /></Link>
          </div>
        </header>
        <main>{children}</main>
      </div>

      <nav className="app-shell__mobile-nav" aria-label={dictionary.shell.mobileNavigation}>
        {navItems.map(({ href, key, icon: Icon }) => <Link key={href} href={href} className={isActive(href) ? "app-shell__mobile-link app-shell__mobile-link--active" : "app-shell__mobile-link"} aria-current={isActive(href) ? "page" : undefined}><Icon size={19} aria-hidden="true" /><span>{dictionary.shell[key]}</span></Link>)}
        <Link href={profileHref} className={isProfileActive ? "app-shell__mobile-link app-shell__mobile-link--active" : "app-shell__mobile-link"} aria-current={isProfileActive ? "page" : undefined}><UserRound size={19} aria-hidden="true" /><span>{dictionary.shell.profile}</span></Link>
      </nav>
    </div>
  );
}
