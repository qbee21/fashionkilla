import { createServerClient } from "@supabase/ssr";
import { cache } from "react";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { getSupabasePublicConfig, isSupabaseConfigured } from "./config";

const SUPABASE_REQUEST_TIMEOUT_MS = 8_000;

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit) {
  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), SUPABASE_REQUEST_TIMEOUT_MS);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutController.signal])
    : timeoutController.signal;

  return fetch(input, { ...init, signal }).finally(() => clearTimeout(timeoutId));
}

export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabasePublicConfig();

  return createServerClient<Database>(url, publishableKey, {
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot mutate cookies. The proxy refreshes auth sessions.
        }
      },
    },
  });
}

export async function hasAuthSessionCookie() {
  const cookieStore = await cookies();
  return cookieStore.getAll().some(({ name }) => name.startsWith("sb-") && (name.includes("auth-token") || name.includes("access-token")));
}

export const getCurrentUser = cache(async () => {
  if (!isSupabaseConfigured() || !(await hasAuthSessionCookie())) return null;
  const supabase = await createClient();
  // Read-only server components use verified JWT claims to avoid a second Auth API round-trip.
  // Server actions keep using getUser() for request authorization.
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub) return null;
  return { id: data.claims.sub };
});
