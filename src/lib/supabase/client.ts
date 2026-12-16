import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cached: SupabaseClient | null = null;

/**
 * Browser-side Supabase client. Use only from Client Components (login form,
 * sign-out). It reads/sets auth cookies through the browser.
 */
export function createClient(): SupabaseClient {
  if (cached) return cached;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  cached = createBrowserClient(url, key);
  return cached;
}
