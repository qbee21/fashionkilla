import Link from "next/link";
import { Heart, Home, PersonStanding, Plus, Search, Sparkles, UserRound } from "lucide-react";

const navItems = [
  { href: "/feed", label: "Лента", icon: Home },
  { href: "/liked", label: "Лайкнутое", icon: Heart },
  { href: "/create", label: "Создать", icon: Plus },
  { href: "/mannequin", label: "Мой манекен", icon: PersonStanding },
];

export function DemoShell({ children, activeHref = "/feed" }: { children: React.ReactNode; activeHref?: string }) {
  return (
    <div className="app-shell">
      <aside className="app-shell__rail" aria-label="Основная навигация">
        <Link href="/feed" className="app-shell__brand" aria-label="FASHION KILLA, лента">
          <span className="app-shell__brand-mark">F</span>
          <span className="app-shell__brand-name">FASHION<br />KILLA</span>
        </Link>
        <nav className="app-shell__nav" aria-label="Разделы">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`app-shell__nav-link ${activeHref === href ? "app-shell__nav-link--active" : ""}`} aria-current={activeHref === href ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="app-shell__nav-label">{label}</span>
            </Link>
          ))}
          <Link href="/u/demo" className={`app-shell__nav-link ${activeHref === "/u/demo" ? "app-shell__nav-link--active" : ""}`}>
            <UserRound size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="app-shell__nav-label">@fashionkilla</span>
          </Link>
        </nav>
        <div className="app-shell__rail-spacer" />
        <div className="app-shell__rail-note"><Sparkles size={14} aria-hidden="true" /><span>Твой стиль в одном месте</span></div>
      </aside>

      <div className="app-shell__content">
        <header className="app-shell__header">
          <div className="app-shell__header-inner">
            <Link href="/feed" className="app-shell__mobile-brand" aria-label="FASHION KILLA"><span className="app-shell__brand-mark">F</span><span>FASHION KILLA</span></Link>
            <div className="app-shell__search"><Search size={17} aria-hidden="true" /><span className="text-sm text-muted-ink">Поиск по вдохновению</span></div>
            <Link href="/u/demo" className="app-shell__profile" aria-label="Открыть профиль"><span className="app-shell__profile-avatar">F</span><span className="hidden sm:inline">@fashionkilla</span><UserRound size={17} aria-hidden="true" /></Link>
          </div>
        </header>
        <main>{children}</main>
      </div>

      <nav className="app-shell__mobile-nav" aria-label="Мобильная навигация">
        {navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={activeHref === href ? "app-shell__mobile-link app-shell__mobile-link--active" : "app-shell__mobile-link"}><Icon size={19} aria-hidden="true" /><span>{label}</span></Link>)}
        <Link href="/u/demo" className={activeHref === "/u/demo" ? "app-shell__mobile-link app-shell__mobile-link--active" : "app-shell__mobile-link"}><UserRound size={19} aria-hidden="true" /><span>Профиль</span></Link>
      </nav>
    </div>
  );
}
