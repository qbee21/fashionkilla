import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Settings } from "lucide-react";
import { AppShell } from "@/components/design-system/app-shell";
import { FeedGrid } from "@/features/posts/components/feed-grid";
import { getPublicFeed } from "@/features/posts/queries";
import { getCurrentProfile, getPublicProfile, getPublicProfileStats } from "@/features/profile/queries";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  await connection();
  const { username } = await params;
  const dictionary = getDictionary(await getCurrentLocale());
  const [profile, currentProfile] = await Promise.all([getPublicProfile(username), getCurrentProfile().catch(() => null)]);
  if (!profile) return <AppShell profile={currentProfile}><main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-12 sm:px-6 lg:px-10"><div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center" role="alert"><h1 className="font-display text-3xl text-ink">{dictionary.profile.unavailable}</h1><p className="mt-3 text-sm leading-6 text-muted-ink">{dictionary.profile.unavailableDescription}</p><Link href={`/u/${username}`} className="mt-6 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">{dictionary.profile.retry}</Link></div></main></AppShell>;
  let stats = { posts: 0, followers: 0, following: 0 };
  let posts = [] as Awaited<ReturnType<typeof getPublicFeed>>;
  let profileDataUnavailable = false;
  try {
    [stats, posts] = await Promise.all([
      getPublicProfileStats(profile.id),
      getPublicFeed("", false, profile.id),
    ]);
  } catch {
    profileDataUnavailable = true;
  }
  const displayName = profile.display_name || profile.username;
  const isOwner = currentProfile?.id === profile.id;
  return <AppShell profile={currentProfile}>
    <main className="mx-auto w-full max-w-[1300px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pt-10">
      <section className="profile-hero" aria-labelledby="profile-heading">
        <div className="profile-hero__top">
          <div className="profile-hero__avatar">{profile.username.slice(0, 1).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-[0.16em] text-accent uppercase">{profile.account_kind === "brand" ? dictionary.profile.brand : dictionary.profile.personal}</p>
            <h1 id="profile-heading" className="mt-2 truncate font-display text-4xl leading-none text-ink sm:text-5xl">{displayName}</h1>
            <p className="mt-2 text-sm font-semibold text-muted-ink">@{profile.username}</p>
            {profile.bio ? <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-ink">{profile.bio}</p> : null}
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-ink">{profile.location ? <span>{profile.location}</span> : null}{profile.website_url ? <a href={profile.website_url} className="font-semibold text-ink underline underline-offset-4">{dictionary.profile.site}</a> : null}</div>
          </div>
          {isOwner ? <Link href="/settings/profile" className="profile-hero__settings inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent" aria-label={dictionary.profile.settings} title={dictionary.profile.settings}><Settings size={17} aria-hidden="true" /></Link> : null}
        </div>
        <div className="profile-stats" aria-label={dictionary.profile.statsLabel}><div><strong>{stats.posts}</strong><span>{dictionary.profile.stats.posts}</span></div><div><strong>{stats.followers}</strong><span>{dictionary.profile.stats.followers}</span></div><div><strong>{stats.following}</strong><span>{dictionary.profile.stats.following}</span></div></div>
      </section>

      <nav className="profile-tabs" aria-label={dictionary.profile.posts}><a className="profile-tabs__link profile-tabs__link--active" href="#posts">{dictionary.profile.posts}</a></nav>
      <section id="posts" className="scroll-mt-24 pt-7" aria-labelledby="posts-heading"><div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-[11px] font-bold tracking-[0.18em] text-accent uppercase">{dictionary.profile.latest}</p><h2 id="posts-heading" className="mt-1 font-display text-3xl text-ink sm:text-4xl">{dictionary.profile.posts}</h2></div><span className="text-sm text-muted-ink">{stats.posts}</span></div>{profileDataUnavailable ? <div className="rounded-2xl border border-line bg-surface px-6 py-10 text-center" role="status"><p className="font-display text-2xl text-ink">{dictionary.profile.postsUnavailable}</p><p className="mt-2 text-sm text-muted-ink">{dictionary.profile.postsUnavailableDescription}</p></div> : <FeedGrid posts={posts} copy={dictionary.feed} />}</section>
    </main>
  </AppShell>;
}
