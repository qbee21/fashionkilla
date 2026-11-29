import type { Metadata } from "next";
import { CircleDot, Compass, Gem, Heart, Sparkles } from "lucide-react";
import { DemoFeed } from "../_components/demo-feed";
import { DemoShell } from "../_components/demo-shell";

export const metadata: Metadata = { title: "Лента" };

export default function FeedPage() {
  const categories = [
    { label: "Для тебя", icon: Sparkles },
    { label: "Аутфиты", icon: Compass },
    { label: "Аксессуары", icon: Gem },
    { label: "Хендмейд", icon: CircleDot },
    { label: "Сохранённое", icon: Heart },
  ];
  return (
    <DemoShell activeHref="/feed">
      <div className="mx-auto w-full max-w-[1800px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="feed-categories" role="list" aria-label="Категории вдохновения">
          {categories.map(({ label, icon: Icon }) => <div key={label} className="feed-category" role="listitem"><span className="feed-category__icon"><Icon size={16} aria-hidden="true" /></span><span>{label}</span></div>)}
        </div>
        <div className="feed-section-heading"><div><p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">Curated for you</p><h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">Для тебя</h1></div><span className="text-sm text-muted-ink">Демо-лента</span></div>
        <DemoFeed />
      </div>
    </DemoShell>
  );
}
