import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Layers3, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/design-system/app-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export default async function Home() {
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-16 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <p className="mb-5 text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.home.eyebrow}</p>
        <h1 className="max-w-4xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl lg:text-8xl">{dictionary.home.title}</h1>
        <p className="mt-8 max-w-xl text-base leading-7 text-muted-ink sm:text-lg">{dictionary.home.description}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/feed" className="inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover">{dictionary.home.openFeed} <ArrowUpRight aria-hidden="true" /></Link>
          <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center border border-line px-6 text-sm font-semibold text-ink transition-colors hover:border-ink">{dictionary.home.createProfile}</Link>
        </div>
        <section className="mt-24 grid border-y border-line sm:grid-cols-2" aria-label="Platform principles">
          <Feature icon={<Layers3 aria-hidden="true" />} title={dictionary.home.visualLanguage} description={dictionary.home.visualLanguageDescription} />
          <Feature icon={<ShieldCheck aria-hidden="true" />} title={dictionary.home.privacy} description={dictionary.home.privacyDescription} />
        </section>
        {!isSupabaseConfigured() ? <p className="mt-8 border-l-2 border-accent pl-3 text-sm text-muted-ink">{dictionary.home.notConfigured}</p> : null}
      </main>
    </AppShell>;
}

function Feature({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return <div className="flex gap-4 border-line py-7 sm:px-7 sm:first:pl-0 sm:last:border-l"><span className="mt-1 text-accent">{icon}</span><div><h2 className="text-sm font-semibold text-ink">{title}</h2><p className="mt-2 max-w-xs text-sm leading-6 text-muted-ink">{description}</p></div></div>;
}
