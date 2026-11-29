"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "./schemas";

export type ProfileFormState = { error?: string; success?: string };

export async function updateProfile(_: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  if (!isSupabaseConfigured()) return { error: "Supabase ещё не настроен." };
  const parsed = profileUpdateSchema.safeParse({
    displayName: formData.get("displayName"),
    bio: formData.get("bio"),
    websiteUrl: formData.get("websiteUrl"),
    location: formData.get("location"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Проверьте данные формы." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Сначала войдите в аккаунт." };
  const { error } = await supabase.from("profiles").update({ display_name: parsed.data.displayName || null, bio: parsed.data.bio || null, website_url: parsed.data.websiteUrl || null, location: parsed.data.location || null }).eq("id", user.id);
  if (error) return { error: "Не удалось сохранить профиль." };
  revalidatePath("/settings/profile");
  revalidatePath(`/u/${user.user_metadata.username ?? ""}`);
  return { success: "Профиль сохранён." };
}
