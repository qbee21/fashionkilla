import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { FeedGrid } from "@/features/posts/components/feed-grid";
import { getPublicFeed } from "@/features/posts/queries";
import { createClient } from "@/lib/supabase/server";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Лайкнутое" };
export const instant = false;

export default async function LikedPage() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const posts = await getPublicFeed("", true);
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell activeHref="/liked"><div className="mx-auto w-full max-w-[1800px] px-4 pb-28 pt-8 sm:px-6 lg:px-8 lg:pt-10"><div className="mb-8"><p className="text-xs font-bold tracking-[0.16em] text-accent uppercase">{dictionary.liked.eyebrow}</p><h1 className="mt-3 font-display text-5xl leading-[0.95] text-ink sm:text-6xl">{dictionary.liked.title}</h1><p className="mt-4 text-sm leading-6 text-muted-ink">{dictionary.liked.description}</p></div>{posts.length ? <FeedGrid posts={posts} copy={dictionary.feed} /> : <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center"><p className="font-display text-3xl text-ink">{dictionary.liked.empty}</p><p className="mt-3 text-sm text-muted-ink">{dictionary.liked.emptyDescription}</p><Link href="/feed" className="mt-7 inline-flex rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-inverse-text">{dictionary.liked.openFeed}</Link></div>}</div></AppShell>;
}
