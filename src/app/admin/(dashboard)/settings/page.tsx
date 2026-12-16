import type { Metadata } from "next";
import {
  CheckCircle2,
  CircleDashed,
  Database,
  Globe,
  ShieldCheck,
} from "lucide-react";
import { MaintenanceToggle } from "@/components/admin/maintenance-toggle";
import { getSettings } from "@/data/admin";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  const maintenanceOn = settings.maintenance === "on";
  const supabaseReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const serviceReady = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return (
    <div className="space-y-7">
      <div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="text-lime">Control</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>site availability</span>
        </div>
        <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          Site <span className="text-outline-paper">switches.</span>
        </h1>
        <p className="mt-3 max-w-[60ch] text-sm leading-6 text-steel">
          One switch for maintenance mode. Changes are stored in Supabase and enforced by the
          proxy on the next request.
        </p>
      </div>

      <MaintenanceToggle initialOn={maintenanceOn} />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-line bg-ink-2">
          <div className="border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-lime">
            Environment
          </div>
          <ul className="divide-y divide-line">
            {[
              {
                label: "Supabase URL + anon key",
                ok: supabaseReady,
                detail: "Required for auth, catalog reads, and login.",
                icon: Database,
              },
              {
                label: "Service role key",
                ok: serviceReady,
                detail: "Required only for permanent account deletion.",
                icon: ShieldCheck,
              },
            ].map((item) => (
              <li key={item.label} className="flex items-start gap-3 px-4 py-3.5">
                <item.icon className="mt-0.5 size-4 shrink-0 text-steel" strokeWidth={1.5} />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-fog">
                    {item.label}
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-steel">{item.detail}</p>
                </div>
                {item.ok ? (
                  <CheckCircle2 className="size-4 shrink-0 text-lime" strokeWidth={1.75} />
                ) : (
                  <CircleDashed className="size-4 shrink-0 text-signal" strokeWidth={1.75} />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-line bg-ink-2">
          <div className="border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-lime">
            Auth providers
          </div>
          <div className="space-y-3 p-4">
            <p className="flex items-start gap-3 text-[13px] leading-5 text-steel">
              <Globe className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
              Email + password works out of the box once the database migrations are applied.
            </p>
            <p className="flex items-start gap-3 text-[13px] leading-5 text-steel">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
              Google is configured in Supabase → Authentication → Providers. Add the callback URL:
            </p>
            <code className="block border border-line bg-ink px-3 py-2 font-mono text-[10px] break-all text-lime">
              {"https://<your-domain>/auth/callback"}
            </code>
            <p className="font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/50">
              Admin access is still assigned manually: promote a profile row to role = &apos;admin&apos;.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
