"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notificationSettingsSchema, privacySettingsSchema } from "./schemas";

export type SettingsFormState = { error?: string; success?: string };

async function getUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function updatePrivacy(_: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = privacySettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Проверьте настройки приватности." };
  const { supabase, user } = await getUserId();
  if (!user) return { error: "Войдите, чтобы изменить настройки." };
  const { error } = await supabase.from("user_settings").update({ is_private: parsed.data.isPrivate === "true", allow_messages_from: parsed.data.allowMessagesFrom }).eq("user_id", user.id);
  if (error) return { error: "Не удалось сохранить настройки приватности." };
  revalidatePath("/settings/privacy");
  return { success: "Настройки приватности сохранены." };
}

export async function updateNotifications(_: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = notificationSettingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Проверьте настройки уведомлений." };
  const { supabase, user } = await getUserId();
  if (!user) return { error: "Войдите, чтобы изменить настройки." };
  const { error } = await supabase.from("user_settings").update({
    notify_likes: parsed.data.notifyLikes === "on",
    notify_comments: parsed.data.notifyComments === "on",
    notify_follows: parsed.data.notifyFollows === "on",
    notify_messages: parsed.data.notifyMessages === "on",
    notify_system: parsed.data.notifySystem === "on",
  }).eq("user_id", user.id);
  if (error) return { error: "Не удалось сохранить настройки уведомлений. Примените миграцию 010." };
  revalidatePath("/settings/notifications");
  return { success: "Настройки уведомлений сохранены." };
}
