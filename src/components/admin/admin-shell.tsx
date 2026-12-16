"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  FolderArchive,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings2,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import { StatusDot } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function AdminShell({
  children,
  fileCount,
  userCount,
  categoryCount,
  email,
}: {
  children: React.ReactNode;
  fileCount: number;
  userCount: number;
  categoryCount: number;
  email: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const NAV = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard, meta: "Live" },
    { label: "Files", href: "/admin/files", icon: FolderArchive, meta: String(fileCount) },
    { label: "Categories", href: "/admin/categories", icon: Tags, meta: String(categoryCount) },
    { label: "Users", href: "/admin/users", icon: Users, meta: String(userCount) },
    { label: "Submissions", href: "/admin/submissions", icon: Inbox, meta: "Soon" },
    { label: "Settings", href: "/admin/settings", icon: Settings2, meta: "Site" },
  ];
  const current = NAV.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
  );

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-svh flex-col lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="glass-strong border-b border-line lg:sticky lg:top-0 lg:h-svh lg:border-r lg:border-b-0">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <Link href="/admin" className="group flex items-baseline gap-2">
              <span className="display text-xl text-fog transition-colors group-hover:text-lime">
                MOD<span className="text-lime">/</span>ARC
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-steel">
                Admin
              </span>
            </Link>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-lime">
              <StatusDot />
              Live
            </span>
          </div>

          <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-col lg:gap-0.5 lg:overflow-visible">
            {NAV.map((item) => {
              const active = current?.href === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 border px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.13em] transition-colors",
                    active
                      ? "border-lime bg-lime text-ink"
                      : "border-transparent text-steel hover:border-line hover:text-fog",
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.5} />
                  {item.label}
                  <span
                    className={cn(
                      "ml-auto hidden text-[8px] tracking-[0.1em] lg:inline",
                      active ? "text-ink/60" : "text-steel/50",
                    )}
                  >
                    {item.meta}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto hidden border-t border-line p-4 lg:block">
            <div className="border border-line bg-ink p-3">
              <p className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-lime">
                <ShieldCheck className="size-3" strokeWidth={1.5} />
                Live data
              </p>
              <p className="mt-2 break-all text-[11px] leading-5 text-steel">{email}</p>
              <Link
                href="/"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.13em] text-fog transition-colors hover:text-lime"
              >
                Back to the archive
                <ArrowUpRight className="size-3" strokeWidth={1.75} />
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="mt-3 inline-flex items-center gap-1.5 border-t border-line pt-3 font-mono text-[8px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-signal"
              >
                <LogOut className="size-3" strokeWidth={1.5} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-ink/92 px-5 py-3 backdrop-blur-xl sm:px-8 glass-strong">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-steel">
              Control room
            </span>
            <span className="h-px w-6 bg-line" aria-hidden />
            <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-fog">
              {current?.label ?? "Overview"}
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
            <span className="hidden sm:inline">Supabase / live</span>
            <Link
              href="/admin/files/new"
              className="inline-flex items-center gap-1.5 border border-lime bg-lime px-2.5 py-1.5 text-ink transition-colors hover:border-fog hover:bg-fog"
            >
              <Plus className="size-3" strokeWidth={2} />
              New file
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-fog transition-colors hover:border-lime hover:text-lime"
            >
              View site
              <ArrowUpRight className="size-3" strokeWidth={1.75} />
            </Link>
          </div>
        </header>

        <main id="main" className="min-w-0 flex-1 px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-line px-5 py-4 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60 sm:px-8">
          MOD/ARC admin / Supabase + RLS / live archive
        </footer>
      </div>
    </div>
  );
}
