"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createPostSchema } from "./schemas";

export type CreatePostState = { error?: string };

export async function createPost(_: CreatePostState, formData: FormData): Promise<CreatePostState> {
  if (!isSupabaseConfigured()) return { error: "Supabase ещё не настроен." };
  const parsed = createPostSchema.safeParse({
    caption: formData.get("caption") ?? "",
    mediaIds: String(formData.get("mediaIds") ?? "").split(",").filter(Boolean),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте данные публикации." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Сначала войдите в аккаунт." };

  const { data: assets, error: assetsError } = await supabase.from("media_assets").select("id").eq("owner_id", user.id).eq("bucket_id", "public-media").eq("is_private", false).eq("processing_status", "ready").in("id", parsed.data.mediaIds);
  if (assetsError) {
    console.error("[createPost] asset lookup failed", { code: assetsError.code, message: assetsError.message });
    return { error: "Не удалось проверить загруженное изображение. Повторите попытку." };
  }
  if (assets.length !== parsed.data.mediaIds.length) return { error: "Часть изображений недоступна. Загрузите их заново." };

  const { data: post, error: postError } = await supabase.from("posts").insert({ author_id: user.id, caption: parsed.data.caption || null, status: "published", visibility: "public", published_at: new Date().toISOString() }).select("id").single();
  if (postError || !post) {
    console.error("[createPost] post insert failed", { code: postError?.code, message: postError?.message, details: postError?.details, hint: postError?.hint });
    return { error: "Не удалось создать публикацию. Проверьте сессию и попробуйте ещё раз." };
  }

  const { error: mediaError } = await supabase.from("post_media").insert(parsed.data.mediaIds.map((mediaId, position) => ({ post_id: post.id, media_id: mediaId, position })));
  if (mediaError) {
    console.error("[createPost] post media insert failed", { code: mediaError.code, message: mediaError.message, details: mediaError.details, hint: mediaError.hint });
    await supabase.from("posts").delete().eq("id", post.id);
    return { error: "Публикация не создана: не удалось прикрепить изображение." };
  }
  revalidatePath("/feed");
  redirect("/feed");
}
