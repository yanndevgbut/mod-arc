import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminCounts } from "@/data/admin";
import { getCurrentProfile } from "@/lib/auth-server";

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
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin" || profile.banned) {
    redirect("/login?next=/admin");
  }

  const counts = await getAdminCounts();

  return (
    <AdminShell
      fileCount={counts.files}
      userCount={counts.users}
      categoryCount={counts.categories}
      email={profile.email}
    >
      {children}
    </AdminShell>
  );
}
