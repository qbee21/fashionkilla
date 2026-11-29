import { createClient, getCurrentUser } from "@/lib/supabase/server";

type RawPost = { id: string; author_id: string; caption: string | null; published_at: string | null; post_media: Array<{ position: number; media_assets: { id: string; bucket_id: string; object_path: string; alt_text: string | null; width: number | null; height: number | null } | null }> };
export type FeedComment = { id: string; body: string; createdAt: string; author: string };
export type FeedPost = { id: string; caption: string | null; publishedAt: string; author: { username: string; displayName: string | null }; image: { url: string; alt: string; width: number | null; height: number | null } | null; isOwner: boolean; liked: boolean; likeCount: number; commentCount: number; comments: FeedComment[]; isWeeklyTop: boolean };

export async function getPublicFeed(search = "", likedOnly = false, authorId?: string): Promise<FeedPost[]> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (likedOnly && !user) return [];
  let likedIds: string[] = [];
  if (user && likedOnly) {
    const { data: likes, error: likesError } = await supabase.from("post_likes").select("post_id").eq("user_id", user.id);
    if (likesError) throw new Error(likesError.message);
    likedIds = (likes ?? []).map((like) => like.post_id);
  }
  if (likedOnly && !likedIds.length) return [];
  let request = supabase.from("posts").select("id, author_id, caption, published_at, post_media(position, media_assets(id, bucket_id, object_path, alt_text, width, height))").eq("status", "published").eq("visibility", "public").is("deleted_at", null).order("published_at", { ascending: false }).limit(30);
  if (search) request = request.ilike("caption", `%${search}%`);
  if (likedOnly) request = request.in("id", likedIds);
  if (authorId) request = request.eq("author_id", authorId);
  const likesRequest = user && !likedOnly ? supabase.from("post_likes").select("post_id").eq("user_id", user.id) : null;
  const [{ data, error }, likesResult] = await Promise.all([request, likesRequest]);
  if (error) throw new Error(error.message);
  if (likesResult) {
    if (likesResult.error) throw new Error(likesResult.error.message);
    likedIds = (likesResult.data ?? []).map((like) => like.post_id);
  }
  const posts = (data ?? []) as unknown as RawPost[];
  if (!posts.length) return [];
  const postIds = posts.map((post) => post.id);
  const mediaEntries = posts.flatMap((post) => {
    const media = [...post.post_media].sort((a, b) => a.position - b.position)[0]?.media_assets;
    return media ? [{ postId: post.id, media }] : [];
  });
  const signedUrlsPromise = Promise.all(mediaEntries.map(async ({ media }) => {
    try {
      const { data: signed, error } = await supabase.storage.from(media.bucket_id).createSignedUrl(media.object_path, 60 * 10);
      if (error || !signed?.signedUrl) return null;
      return [`${media.bucket_id}:${media.object_path}`, signed.signedUrl] as [string, string];
    } catch {
      // One unavailable asset must not make the complete feed unavailable.
      return null;
    }
  })).then((entries) => new Map(entries.filter((entry): entry is [string, string] => entry !== null)));
  const authorIds = [...new Set(posts.map((post) => post.author_id))];
  const periodStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const [engagementResult, profilesResult] = await Promise.all([
    supabase.rpc("get_post_engagement_summary", { target_post_ids: postIds, period_start: periodStart }),
    supabase.from("profiles").select("id, username, display_name").in("id", authorIds).eq("is_discoverable", true),
  ]);
  const { data: engagement, error: engagementError } = engagementResult;
  if (engagementError) throw new Error(engagementError.message);
  const engagementByPost = new Map((engagement ?? []).map((row) => [row.post_id, row]));
  const { data: profiles, error: profilesError } = profilesResult;
  if (profilesError) throw new Error(profilesError.message);
  const authorById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const signedByMediaKey = await signedUrlsPromise;
  const rankedPosts = [...posts].sort((left, right) => {
    const leftCounts = engagementByPost.get(left.id);
    const rightCounts = engagementByPost.get(right.id);
    const weeklyDifference = Number(rightCounts?.weekly_like_count ?? 0) - Number(leftCounts?.weekly_like_count ?? 0);
    if (weeklyDifference) return weeklyDifference;
    const likeDifference = Number(rightCounts?.like_count ?? 0) - Number(leftCounts?.like_count ?? 0);
    if (likeDifference) return likeDifference;
    return new Date(right.published_at ?? 0).getTime() - new Date(left.published_at ?? 0).getTime();
  });
  const topWeeklyPostId = rankedPosts[0]?.id;
  const results = posts.map((post): FeedPost | null => {
    const media = mediaEntries.find((entry) => entry.postId === post.id)?.media;
    const author = authorById.get(post.author_id);
    if (!author) return null;
    const counts = engagementByPost.get(post.id);
    const base = { id: post.id, caption: post.caption, publishedAt: post.published_at ?? "", author: { username: author.username, displayName: author.display_name }, isOwner: user?.id === post.author_id, liked: likedIds.includes(post.id), likeCount: Number(counts?.like_count ?? 0), commentCount: Number(counts?.comment_count ?? 0), comments: [] as FeedComment[], isWeeklyTop: post.id === topWeeklyPostId };
    if (!media) return { ...base, image: null };
    const signedUrl = signedByMediaKey.get(`${media.bucket_id}:${media.object_path}`);
    return { ...base, image: signedUrl ? { url: signedUrl, alt: media.alt_text ?? `Публикация @${author.username}`, width: media.width, height: media.height } : null };
  });
  return results.filter((post): post is FeedPost => post !== null).sort((left, right) => Number(right.isWeeklyTop) - Number(left.isWeeklyTop));
}
