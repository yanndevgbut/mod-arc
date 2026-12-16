import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { UsersTable } from "@/components/admin/users-table";
import { getProfiles } from "@/data/admin";
import { getCurrentProfile } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const [profiles, current] = await Promise.all([getProfiles(), getCurrentProfile()]);
  const canDelete = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return (
    <div className="space-y-7">
      <div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="text-lime">Members</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>access and bans</span>
        </div>
        <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          People in the <span className="text-outline-paper">archive.</span>
        </h1>
        <p className="mt-3 max-w-[64ch] text-sm leading-6 text-steel">
          Promote admins, suspend accounts, or delete them. Bans take effect on the next request;
          the proxy rejects banned sessions before any page loads.
        </p>
      </div>

      {!canDelete && (
        <p className="flex items-start gap-2 border border-signal/40 bg-signal/10 px-4 py-3 font-mono text-[9px] leading-5 uppercase tracking-[0.1em] text-signal">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
          Delete is disabled. Add SUPABASE_SERVICE_ROLE_KEY to the server environment to enable
          permanent account removal.
        </p>
      )}

      <UsersTable
        profiles={profiles}
        currentUserId={current?.id ?? ""}
        canDelete={canDelete}
      />
    </div>
  );
}
