/* Signed Supabase URLs can have unknown dimensions for legacy assets; keep intrinsic rendering and pass dimensions when available. */
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { FeedPost } from "../queries";
import { PostActions } from "./post-actions";

type FeedGridCopy = {
  emptyTitle: string;
  emptyDescription: string;
  createPost: string;
  imageUnavailable: string;
  weeklyTop: string;
};

export function FeedGrid({ posts, copy }: { posts: FeedPost[]; copy: FeedGridCopy }) {
  if (!posts.length) return <div className="border-y border-line py-16 text-center"><p className="font-display text-3xl text-ink">{copy.emptyTitle}</p><p className="mt-3 text-sm text-muted-ink">{copy.emptyDescription}</p><Link href="/create" className="mt-7 inline-flex rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent">{copy.createPost}</Link></div>;
  return <div className="masonry-grid">{posts.map((post) => <article key={post.id} className={`masonry-card group${post.isWeeklyTop ? " masonry-card--weekly-top" : ""}`}>{post.image ? <div className="masonry-card__media"><img src={post.image.url} alt={post.image.alt} width={post.image.width ?? undefined} height={post.image.height ?? undefined} className="masonry-card__image" loading="lazy" decoding="async" /></div> : <div className="masonry-card__empty">{copy.imageUnavailable}</div>}<div className="masonry-card__body">{post.isWeeklyTop ? <span className="masonry-card__weekly-badge" title={copy.weeklyTop}>{copy.weeklyTop}</span> : null}<Link href={`/u/${post.author.username}`} className="text-sm font-semibold text-ink hover:underline">@{post.author.username}</Link>{post.caption ? <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm leading-[1.35] text-muted-ink">{post.caption}</p> : null}<PostActions postId={post.id} initialLiked={post.liked} initialLikeCount={post.likeCount} initialCommentCount={post.commentCount} isOwner={post.isOwner} initialComments={post.comments} /></div></article>)}</div>;
}
