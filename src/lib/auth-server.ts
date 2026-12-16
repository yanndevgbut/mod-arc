import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/data/mods";

export type SessionProfile = {
  id: string;
  email: string;
  role: "admin" | "member";
  banned: boolean;
};

export type SessionUser = {
  id: string;
  email: string;
};

/** The signed-in auth user, or null. Safe when Supabase is not configured. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return { id: user.id, email: user.email ?? "" };
  } catch {
    return null;
  }
}

/**
 * The auth user plus their profile row. A missing profile (e.g. before the
 * schema is applied) is treated as a regular member.
 */
export async function getCurrentProfile(): Promise<SessionProfile | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, banned, email")
      .eq("id", user.id)
      .maybeSingle();

    return {
      id: user.id,
      email: profile?.email ?? user.email ?? "",
      role: profile?.role === "admin" ? "admin" : "member",
      banned: Boolean(profile?.banned),
    };
  } catch {
    return null;
  }
}
