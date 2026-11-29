"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { type AuthFormState } from "../actions";
import { useLocale } from "@/features/i18n/provider";

const initialState: AuthFormState = {};

export function AuthForm({ mode, action }: { mode: "sign-in" | "sign-up"; action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState> }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { dictionary } = useLocale();
  const isSignUp = mode === "sign-up";
  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      {isSignUp ? <Field label={dictionary.auth.username} name="username" autoComplete="username" /> : null}
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label={dictionary.auth.password} name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} />
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-accent">{state.success}</p> : null}
      <Button type="submit" className="w-full" size="lg" disabled={pending}>{pending ? dictionary.auth.wait : isSignUp ? dictionary.auth.signUp : dictionary.auth.signIn}</Button>
      <p className="text-center text-sm text-muted-ink">{isSignUp ? dictionary.auth.haveAccount : dictionary.auth.newHere} <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="font-semibold text-ink underline underline-offset-4">{isSignUp ? dictionary.auth.signIn : dictionary.auth.signUp}</Link></p>
    </form>
  );
}

function Field({ label, name, type = "text", autoComplete }: { label: string; name: string; type?: string; autoComplete: string }) {
  return <label className="block text-sm font-semibold text-ink">{label}<input className="mt-2 block h-12 w-full border border-line bg-surface px-3 text-base font-normal outline-none transition-colors placeholder:text-muted-ink focus:border-ink" name={name} type={type} autoComplete={autoComplete} required /></label>;
}
