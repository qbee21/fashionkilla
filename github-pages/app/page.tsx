import Link from "next/link";
import { ArrowUpRight, Gem, HandHeart, PersonStanding, Sparkles } from "lucide-react";
import { DemoShell } from "./_components/demo-shell";

export default function HomePage() {
  return (
    <DemoShell activeHref="/">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-20 pt-14 sm:px-8 lg:px-12 lg:pt-20">
        <div className="max-w-4xl">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-accent uppercase"><Sparkles size={15} aria-hidden="true" /> Российские бренды и авторские вещи</p>
          <h1 className="font-display text-5xl leading-[0.94] text-ink sm:text-7xl lg:text-8xl">Стиль — это<br />точка зрения.</h1>
          <p className="mt-8 max-w-2xl text-base leading-7 text-muted-ink sm:text-lg">FASHION KILLA объединяет локальные бренды, дизайнеров и хендмейд-мастеров в одном визуальном пространстве.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/feed" className="inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-semibold text-on-accent">Открыть ленту <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link href="/mannequin" className="inline-flex min-h-12 items-center justify-center border border-line px-6 text-sm font-semibold text-ink">Попробовать 3D-манекен</Link>
          </div>
        </div>

        <section className="mt-20 grid border-y border-line md:grid-cols-3" aria-label="Возможности платформы">
          <Feature icon={<Gem aria-hidden="true" />} title="Оригинальные вещи" description="Малые серии, локальные марки и предметы ручной работы без шума универсального маркетплейса." />
          <Feature icon={<HandHeart aria-hidden="true" />} title="Прямой контакт" description="Истории мастеров, понятное происхождение вещей и живая связь между автором и покупателем." />
          <Feature icon={<PersonStanding aria-hidden="true" />} title="Личная примерочная" description="3D-манекен по параметрам фигуры — основа для будущей виртуальной примерки." />
        </section>
      </main>
    </DemoShell>
  );
}

function Feature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return <article className="flex gap-4 border-line py-7 md:px-7 md:not-last:border-r md:first:pl-0"><span className="mt-1 text-accent">{icon}</span><div><h2 className="text-sm font-semibold text-ink">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-ink">{description}</p></div></article>;
}
