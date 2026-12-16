"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, SearchX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { useCategories } from "@/components/providers/categories-provider";

export function NotFoundView() {
  const categories = useCategories();

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="pointer-events-none absolute inset-0 dot-grid opacity-25 [mask-image:radial-gradient(circle_at_50%_40%,black,transparent_70%)]"
        aria-hidden
      />
      <div className="wrap relative flex min-h-[calc(100svh-var(--header-h))] flex-col justify-center py-16">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="signal">404 / SIGNAL LOST</Badge>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
            Requested file is not in this archive
          </span>
        </div>

        <div className="mt-8 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="display text-[clamp(7rem,22vw,19rem)] leading-[0.72] text-outline-paper">
              404
            </p>
            <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.6rem,6vw,5rem)] text-fog">
              This file went missing.
            </h1>
            <p className="mt-5 max-w-[48ch] text-sm leading-6 text-steel sm:text-base sm:leading-7">
              The link is old, the build was pulled, or the path was typed by hand. The
              archive is small on purpose: try a shelf instead.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/browse" className={buttonStyles({ variant: "primary", size: "lg" })}>
                Open the archive
                <ArrowUpRight className="size-4" strokeWidth={2} />
              </Link>
              <Link href="/" className={buttonStyles({ variant: "outline", size: "lg" })}>
                <ArrowLeft className="size-3.5" strokeWidth={1.75} />
                Back home
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="border border-line bg-ink-2 p-4">
              <p className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                <SearchX className="size-3.5 text-signal" strokeWidth={1.5} />
                Try one of {categories.length} shelves
              </p>
              <ul className="mt-3 border-t border-line">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/browse?cat=${category.id}`}
                      className="group flex items-center justify-between gap-3 border-b border-line py-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors hover:text-lime"
                    >
                      {category.label}
                      <ArrowUpRight
                        className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/50">
                Or press ⌘K to search every file
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
