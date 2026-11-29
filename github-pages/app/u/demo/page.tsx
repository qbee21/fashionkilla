import type { Metadata } from "next";
import { DemoFeed } from "../../_components/demo-feed";
import { DemoShell } from "../../_components/demo-shell";

export const metadata: Metadata = { title: "@fashionkilla" };

export default function DemoProfilePage() {
  return (
    <DemoShell activeHref="/u/demo">
      <main className="mx-auto w-full max-w-[1300px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <section className="profile-hero" aria-labelledby="profile-heading">
          <div className="profile-hero__top"><div className="profile-hero__avatar">F</div><div className="min-w-0 flex-1"><p className="text-xs font-bold tracking-[0.16em] text-accent uppercase">Профиль платформы</p><h1 id="profile-heading" className="mt-2 font-display text-4xl leading-none text-ink sm:text-5xl">FASHION KILLA</h1><p className="mt-2 text-sm font-semibold text-muted-ink">@fashionkilla</p><p className="mt-4 max-w-2xl text-sm leading-6 text-muted-ink">Локальные бренды, независимые дизайнеры и хендмейд-мастера в одном визуальном пространстве.</p></div></div>
          <div className="profile-stats" aria-label="Статистика профиля"><div><strong>24</strong><span>публикации</span></div><div><strong>1,8 тыс.</strong><span>подписчиков</span></div><div><strong>86</strong><span>подписок</span></div></div>
        </section>
        <section className="pt-8"><div className="mb-5"><p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Latest drops</p><h2 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Публикации</h2></div><DemoFeed /></section>
      </main>
    </DemoShell>
  );
}
