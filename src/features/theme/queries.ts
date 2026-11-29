import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cookies } from "next/headers";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { DEFAULT_APPEARANCE, parseAppearance } from "./config";

export async function getCurrentAppearance() {
  if (!isSupabaseConfigured()) return DEFAULT_APPEARANCE;
  const cookieStore = await cookies();
  const localAppearance = cookieStore.get("fashion-killa-appearance")?.value;
  if (localAppearance) {
    try {
      return parseAppearance(JSON.parse(decodeURIComponent(localAppearance)));
    } catch {
      // Fall through to the persisted profile preference.
    }
  }
  try {
    const user = await getCurrentUser();
    if (!user) return DEFAULT_APPEARANCE;
    const supabase = await createClient();
    const { data, error } = await supabase.from("user_settings").select("theme_palette, theme_mode, font_family").eq("user_id", user.id).maybeSingle();
    if (!error) return parseAppearance({ palette: data?.theme_palette, mode: data?.theme_mode, font: data?.font_family });
    // Keep existing themes working while the optional font migration is being rolled out.
    const { data: legacy, error: legacyError } = await supabase.from("user_settings").select("theme_palette, theme_mode").eq("user_id", user.id).maybeSingle();
    if (legacyError) return DEFAULT_APPEARANCE;
    return parseAppearance({ palette: legacy?.theme_palette, mode: legacy?.theme_mode });
  } catch {
    return DEFAULT_APPEARANCE;
  }
}
