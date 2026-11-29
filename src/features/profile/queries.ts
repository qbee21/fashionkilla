import { notFound } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, username, display_name, bio, avatar_path, website_url, location, account_kind, is_discoverable, created_at").eq("id", user.id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getPublicProfile(username: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, username, display_name, bio, avatar_path, website_url, location, account_kind, created_at").eq("username", username).eq("is_discoverable", true).maybeSingle();
  if (error) return null;
  if (!data) notFound();
  return data;
}

export async function getPublicProfileStats(profileId: string) {
  const supabase = await createClient();
  const [posts, followers, following] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", profileId).eq("status", "published").eq("visibility", "public").is("deleted_at", null),
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("following_id", profileId),
    supabase.from("follows").select("following_id", { count: "exact", head: true }).eq("follower_id", profileId),
  ]);
  const error = posts.error ?? followers.error ?? following.error;
  if (error) throw new Error(error.message);
  return { posts: posts.count ?? 0, followers: followers.count ?? 0, following: following.count ?? 0 };
}
