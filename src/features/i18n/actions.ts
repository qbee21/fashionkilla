"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "./config";

const localeSchema = z.string().refine(isLocale, "Неизвестный язык интерфейса.");

export async function updateLocale(value: string): Promise<{ error?: string }> {
  const parsed = localeSchema.safeParse(value);
  if (!parsed.success) return { error: "Неизвестный язык интерфейса." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let syncError = false;
  if (user) {
    const { error } = await supabase.from("user_settings").update({ locale: parsed.data }).eq("user_id", user.id);
    syncError = Boolean(error);
  }
  const cookieStore = await cookies();
  cookieStore.set("fashion-killa-locale", parsed.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
  return syncError ? { error: "Язык сохранён на этом устройстве, но не синхронизирован с профилем." } : {};
}
