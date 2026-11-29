import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { signUp } from "@/features/auth/actions";
import { getCurrentLocale } from "@/features/i18n/queries";
import { getDictionary } from "@/features/i18n/config";

export const metadata: Metadata = { title: "Создать аккаунт" };

export default async function SignUpPage() {
  const dictionary = getDictionary(await getCurrentLocale());
  return <section className="w-full"><p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{dictionary.auth.start}</p><h1 className="mt-4 font-display text-5xl leading-none text-ink">{dictionary.auth.signUpTitle}</h1><AuthForm mode="sign-up" action={signUp} /></section>;
}
