"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isThemeFont, isThemeMode, isThemePalette } from "./config";

const appearanceSchema = z.object({
  palette: z.string().refine(isThemePalette, "Неизвестная цветовая тема."),
  mode: z.string().refine(isThemeMode, "Неизвестный режим темы."),
  font: z.string().refine(isThemeFont, "Неизвестный шрифт."),
});

export async function updateAppearance(preferences: { palette: string; mode: string; font: string }): Promise<{ error?: string }> {
  const parsed = appearanceSchema.safeParse(preferences);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Не удалось проверить тему." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Войдите в аккаунт, чтобы синхронизировать тему." };
  const { error } = await supabase.from("user_settings").update({ theme_palette: parsed.data.palette, theme_mode: parsed.data.mode, font_family: parsed.data.font }).eq("user_id", user.id);
  if (error) return { error: "Не удалось сохранить тему." };
  const cookieStore = await cookies();
  cookieStore.set("fashion-killa-appearance", JSON.stringify(parsed.data), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/settings/profile");
  return {};
}

