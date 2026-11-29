import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { signIn } from "@/features/auth/actions";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Вход" };

export default async function SignInPage() {
  const dictionary = getDictionary(await getCurrentLocale());
  return <section className="w-full"><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.auth.welcome}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.auth.signInTitle}</h1><AuthForm mode="sign-in" action={signIn} /></section>;
}
