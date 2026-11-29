import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AppShell } from "@/components/design-system/app-shell";
import { CreatePostForm } from "@/features/posts/components/create-post-form";
import { createClient } from "@/lib/supabase/server";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Новая публикация" };
export const instant = false;

export default async function CreatePage() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const dictionary = getDictionary(await getCurrentLocale());
  return <AppShell activeHref="/create"><main className="create-page"><header className="create-page__intro"><p className="create-page__eyebrow">{dictionary.create.eyebrow}</p><h1 className="create-page__title">{dictionary.create.title}</h1><p className="create-page__description">{dictionary.create.description}</p><div className="create-page__rule" aria-hidden="true"><span /></div></header><section className="create-page__panel" aria-label={dictionary.create.title}><CreatePostForm userId={user.id} /></section></main></AppShell>;
}
