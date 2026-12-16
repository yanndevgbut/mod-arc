"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { CoverArt } from "@/components/ui/cover-art";
import { useCategories } from "@/components/providers/categories-provider";
import { findCategory } from "@/data/categories";
import type { Mod } from "@/lib/types";
import { cn, formatDownloads, formatSize } from "@/lib/utils";
import { useHydratedReducedMotion } from "@/lib/use-hydrated-reduced-motion";

export function TrendingList({ trending }: { trending: Mod[] }) {
  const categories = useCategories();
  const [active, setActive] = useState<Mod | null>(null);
  const reduced = useHydratedReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const x = useSpring(mouseX, { stiffness: 420, damping: 36, mass: 0.4 });
  const y = useSpring(mouseY, { stiffness: 420, damping: 36, mass: 0.4 });

  function handleMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    mouseX.set(Math.min(event.clientX + 18, window.innerWidth - 210));
    mouseY.set(Math.min(Math.max(event.clientY - 130, 12), window.innerHeight - 300));
  }

  return (
    <section id="trending" className="section relative overflow-hidden bg-paper text-ink">
      <div className="wrap relative">
        <SectionHeading
          index="04"
          eyebrow="CHARTS / LAST 30 DAYS"
          title="Most downloaded"
          description="The files people keep coming back to. Ranked by clean downloads this month, not by the size of the campaign."
          tone="light"
          action={{ label: "Browse all", href: "/browse?sort=downloads" }}
        />

        <div
          className="relative mt-10 border-t border-ink/20"
          onPointerLeave={() => setActive(null)}
          onPointerMove={handleMove}
        >
          {trending.map((mod, index) => {
            const category = findCategory(categories, mod.category);
            return (
              <Link
                key={mod.slug}
                href={`/mod/${mod.slug}`}
                onPointerEnter={() => setActive(mod)}
                onFocus={() => setActive(mod)}
                onBlur={() => setActive(null)}
                className="group grid grid-cols-[32px_1fr_auto] items-center gap-3 border-b border-ink/20 py-4 transition-colors duration-300 hover:bg-ink hover:text-paper sm:grid-cols-[40px_56px_1fr_auto_auto] sm:gap-5 sm:px-3 sm:py-4"
              >
                <span className="font-mono text-[10px] tracking-[0.1em] text-ink/40 transition-colors group-hover:text-lime">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="hidden h-14 w-12 overflow-hidden border border-ink/20 transition-colors group-hover:border-paper/25 sm:block">
                  <CoverArt
                    title={mod.title}
                    category={category?.label ?? "File"}
                    seed={mod.cover.seed}
                    pattern={mod.cover.pattern}
                    palette={mod.cover.palette}
                    variant={2}
                    showText={false}
                    className="h-full w-full"
                  />
                </span>

                <div className="min-w-0">
                  <h3 className="truncate font-display text-xl font-semibold uppercase leading-none tracking-[-0.025em] transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/50 transition-colors group-hover:text-paper/50">
                    <span className="text-signal">{category?.label}</span>
                    <span aria-hidden>·</span>
                    <span>{mod.creator}</span>
                    <span className="sm:hidden" aria-hidden>
                      ·
                    </span>
                    <span className="sm:hidden">{formatSize(mod.sizeMB)}</span>
                  </p>
                </div>

                <span className="hidden w-16 text-right font-mono text-[9px] uppercase tracking-[0.1em] text-ink/50 transition-colors group-hover:text-paper/50 md:block">
                  {formatSize(mod.sizeMB)}
                </span>

                <span className="flex items-center gap-3">
                  <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/55 transition-colors group-hover:text-paper/55 sm:flex">
                    <Download className="size-3" strokeWidth={1.5} />
                    {formatDownloads(mod.downloads)}
                  </span>
                  <span className="flex size-9 items-center justify-center border border-ink/20 transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
                    <ArrowUpRight className="size-4" strokeWidth={1.75} />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/50">
          <span>Ranked by downloads / live archive</span>
          <Link
            href="/browse?sort=downloads"
            className="group inline-flex items-center gap-2 text-ink transition-colors hover:text-signal"
          >
            See the full chart
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>

      {!reduced && (
        <motion.div
          className={cn(
            "pointer-events-none fixed top-0 left-0 z-40 hidden w-[190px] border border-lime bg-ink p-2 text-paper shadow-[0_24px_80px_rgba(0,0,0,0.5)] [@media(hover:hover)]:block",
          )}
          style={{ x, y }}
          animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.96 }}
          transition={{ duration: 0.2 }}
          aria-hidden
        >
          {active && (
            <>
              <CoverArt
                title={active.title}
                category={findCategory(categories, active.category)?.label ?? "File"}
                seed={active.cover.seed}
                pattern={active.cover.pattern}
                palette={active.cover.palette}
                variant={1}
                showText={false}
                className="aspect-[4/5] w-full"
              />
              <div className="px-1 pt-2 pb-1">
                <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-lime">
                  {findCategory(categories, active.category)?.label}
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold uppercase tracking-[-0.02em]">
                  {active.title}
                </p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                  v{active.version} / {formatSize(active.sizeMB)}
                </p>
              </div>
            </>
          )}
        </motion.div>
      )}
    </section>
  );
}
