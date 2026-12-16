import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Hammer } from "lucide-react";
import { StatusDot } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Maintenance",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 dot-grid opacity-20 [mask-image:radial-gradient(circle_at_50%_40%,black,transparent_72%)]"
        aria-hidden
      />
      <header className="relative wrap flex items-center justify-between py-5">
        <Link href="/" className="display text-xl text-fog">
          MOD<span className="text-lime">/</span>ARC
        </Link>
        <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-signal">
          <StatusDot tone="signal" />
          Maintenance
        </span>
      </header>

      <main id="main" className="relative flex flex-1 items-center px-5 py-16">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-signal">
              <Hammer className="size-3.5" strokeWidth={1.5} />
              Archive temporarily closed
            </p>
            <h1 className="display mt-5 text-[clamp(3rem,8vw,7rem)] leading-[0.92] text-fog">
              Down for <span className="text-outline-paper">maintenance.</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-base leading-7 text-steel">
              The archive is being updated. Files, accounts, and downloads are paused until an
              admin flips the switch back. Check back soon.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/login?next=/admin"
                className="inline-flex h-11 items-center justify-between gap-6 border border-line bg-ink-2 px-4 font-mono text-[10px] uppercase tracking-[0.13em] text-fog transition-colors hover:border-lime hover:text-lime"
              >
                Admin sign in
                <ArrowUpRight className="size-3.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative wrap border-t border-line py-4 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
        MOD/ARC / maintenance mode
      </footer>
    </div>
  );
}
