import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CircleDot, Compass, Gem, Heart, Sparkles } from "lucide-react";
import { AppShell } from "@/components/design-system/app-shell";
import { FeedGrid } from "@/features/posts/components/feed-grid";
import { getPublicFeed, type FeedPost } from "@/features/posts/queries";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Лента" };
export const instant = false;

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await connection();
  const dictionary = getDictionary(await getCurrentLocale());
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  let posts: FeedPost[] = [];
  let feedUnavailable = false;
  try {
    posts = await getPublicFeed(query);
  } catch {
    feedUnavailable = true;
  }
  const categories = [
    { label: dictionary.feed.forYou, icon: Sparkles },
    { label: dictionary.feed.outfits, icon: Compass },
    { label: dictionary.feed.accessories, icon: Gem },
    { label: dictionary.feed.details, icon: CircleDot },
    { label: dictionary.feed.saved, icon: Heart },
  ];
  return <AppShell search={query}>
    <div className="mx-auto w-full max-w-[1800px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="feed-categories" role="list" aria-label={dictionary.feed.categories}>
        {categories.map(({ label, icon: Icon }) => <div key={label} className="feed-category" role="listitem"><span className="feed-category__icon"><Icon size={16} aria-hidden="true" /></span><span>{label}</span></div>)}
      </div>

      <div className="feed-section-heading">
        <div><p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">{dictionary.feed.curated}</p><h2 className="mt-1 font-display text-3xl text-ink sm:text-4xl">{dictionary.feed.forYou}</h2></div>
        <div className="flex items-center gap-3 text-sm"><Link href="/feed" className="font-semibold text-ink">{dictionary.feed.fresh}</Link><Link href="/liked" className="text-muted-ink transition-colors hover:text-ink">{dictionary.feed.saved}</Link></div>
      </div>
      {query ? <p className="mb-5 text-sm text-muted-ink">{dictionary.feed.searchResults} <span className="font-semibold text-ink">«{query}»</span></p> : null}
      {feedUnavailable ? <div className="rounded-2xl border border-line bg-surface px-6 py-10 text-center" role="alert"><p className="font-display text-2xl text-ink">{dictionary.feed.unavailable}</p><p className="mt-2 text-sm text-muted-ink">{dictionary.feed.unavailableDescription}</p><Link href="/feed" className="mt-5 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">{dictionary.feed.retry}</Link></div> : <FeedGrid posts={posts} copy={dictionary.feed} />}
    </div>
  </AppShell>;
}
