import Link from "next/link";
import { Plus } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="text-sm font-bold tracking-[0.13em] text-ink" aria-label="Главная FASHION KILLA">FASHION KILLA</Link>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/feed" className="hidden text-ink sm:inline">Лента</Link>
          <Link href="/sign-in" className="text-ink">Войти</Link>
          <Link href="/create" className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-on-accent"><Plus size={16} aria-hidden="true" />Создать</Link>
        </div>
      </div>
    </header>
  );
}
