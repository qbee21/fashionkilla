import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { DEFAULT_LOCALE, parseLocale } from "./config";

const LOCALE_COOKIE = "fashion-killa-locale";

export async function getCurrentLocale() {
  if (!isSupabaseConfigured()) return DEFAULT_LOCALE;
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  if (cookieLocale) return parseLocale(cookieLocale);
  try {
    const user = await getCurrentUser();
    if (!user) return DEFAULT_LOCALE;
    const supabase = await createClient();
    const { data, error } = await supabase.from("user_settings").select("locale").eq("user_id", user.id).maybeSingle();
    return error ? DEFAULT_LOCALE : parseLocale(data?.locale);
  } catch {
    return DEFAULT_LOCALE;
  }
}
