import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { getMods } from "@/data/mods";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "Admin — MOD/ARC",
    template: "%s — MOD/ARC Admin",
  },
  robots: { index: false, follow: false },
};

// Session-bound: reads auth cookies, so it cannot be prerendered.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mods, supabase] = await Promise.all([getMods(), createClient()]);
  let email = "unknown";
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    email = user?.email ?? "unknown";
  } catch {
    // Not signed in — email stays "unknown", proxy already redirected.
  }

  return (
    <AdminShell fileCount={mods.length} email={email}>
      {children}
    </AdminShell>
  );
}