import { createClient } from "@/lib/supabase/server";

export async function getCurrentSettings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("user_settings").select("is_private, allow_messages_from, notify_likes, notify_comments, notify_follows, notify_messages, notify_system").eq("user_id", user.id).maybeSingle();
  if (error) {
    const { data: legacy, error: legacyError } = await supabase.from("user_settings").select("is_private, allow_messages_from").eq("user_id", user.id).maybeSingle();
    if (legacyError) throw new Error(legacyError.message);
    return legacy ? { ...legacy, notify_likes: true, notify_comments: true, notify_follows: true, notify_messages: true, notify_system: true } : null;
  }
  return data;
}
