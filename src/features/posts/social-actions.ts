"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const postIdSchema = z.uuid();
const commentSchema = z.object({ postId: z.uuid(), body: z.string().trim().min(1, "Комментарий не может быть пустым.").max(1000, "Комментарий слишком длинный.") });

export async function togglePostLike(postId: string, shouldLike: boolean): Promise<{ liked: boolean; error?: string }> {
  if (!postIdSchema.safeParse(postId).success) return { liked: !shouldLike, error: "Некорректная публикация." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { liked: !shouldLike, error: "Войдите, чтобы ставить лайки." };
  if (shouldLike) {
    const { error } = await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id });
    if (error && error.code !== "23505") return { liked: false, error: "Не удалось поставить лайк." };
  } else {
    const { error } = await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", user.id);
    if (error) return { liked: true, error: "Не удалось убрать лайк." };
  }
  revalidatePath("/feed");
  revalidatePath("/liked");
  return { liked: shouldLike };
}

export async function createComment(postId: string, body: string): Promise<{ comment?: { id: string; body: string; createdAt: string }; error?: string }> {
  const parsed = commentSchema.safeParse({ postId, body });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте комментарий." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Войдите, чтобы комментировать." };
  const { data, error } = await supabase.from("comments").insert({ post_id: parsed.data.postId, author_id: user.id, body: parsed.data.body }).select("id, body, created_at").single();
  if (error || !data) return { error: "Не удалось добавить комментарий." };
  revalidatePath("/feed");
  revalidatePath("/liked");
  return { comment: { id: data.id, body: data.body, createdAt: data.created_at } };
}

export async function getPostComments(postId: string): Promise<{ comments?: Array<{ id: string; body: string; createdAt: string; author: string }>; error?: string }> {
  if (!postIdSchema.safeParse(postId).success) return { error: "Некорректная публикация." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("comments").select("id, author_id, body, created_at").eq("post_id", postId).is("deleted_at", null).order("created_at", { ascending: true }).limit(50);
  if (error) return { error: "Не удалось загрузить комментарии." };
  const authorIds = [...new Set((data ?? []).map((comment) => comment.author_id))];
  if (!authorIds.length) return { comments: [] };
  const { data: profiles, error: profilesError } = await supabase.from("profiles").select("id, username").in("id", authorIds).eq("is_discoverable", true);
  if (profilesError) return { error: "Не удалось загрузить комментарии." };
  const usernames = new Map((profiles ?? []).map((profile) => [profile.id, profile.username]));
  return { comments: (data ?? []).map((comment) => ({ id: comment.id, body: comment.body, createdAt: comment.created_at, author: usernames.get(comment.author_id) ?? "Пользователь" })) };
}

export async function deletePost(postId: string): Promise<{ error?: string }> {
  if (!postIdSchema.safeParse(postId).success) return { error: "Некорректная публикация." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Войдите, чтобы удалить публикацию." };
  const { data: post, error: postError } = await supabase.from("posts").select("id").eq("id", postId).eq("author_id", user.id).maybeSingle();
  if (postError || !post) return { error: "Публикация не найдена или у вас нет доступа." };
  const { data: links, error: linksError } = await supabase.from("post_media").select("media_id").eq("post_id", postId);
  if (linksError) return { error: "Не удалось подготовить удаление." };
  const mediaIds = (links ?? []).map((link) => link.media_id);
  const { data: assets } = mediaIds.length ? await supabase.from("media_assets").select("id, bucket_id, object_path").eq("owner_id", user.id).in("id", mediaIds) : { data: [] };
  const { error: deleteError } = await supabase.from("posts").delete().eq("id", postId).eq("author_id", user.id);
  if (deleteError) return { error: "Не удалось удалить публикацию." };
  if (assets?.length) {
    await supabase.from("media_assets").delete().in("id", assets.map((asset) => asset.id));
    for (const bucket of ["public-media", "private-media"] as const) {
      const paths = assets.filter((asset) => asset.bucket_id === bucket).map((asset) => asset.object_path);
      if (paths.length) await supabase.storage.from(bucket).remove(paths);
    }
  }
  revalidatePath("/feed");
  revalidatePath("/liked");
  return {};
}
