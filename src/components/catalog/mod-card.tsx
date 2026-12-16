"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion } from "motion/react";
import { ArrowUpDown, ArrowUpRight, Download } from "lucide-react";
import { CoverArt } from "@/components/ui/cover-art";
import { Badge } from "@/components/ui/badge";
import { PlatformChips } from "@/components/ui/platform-chips";
import { useCategory } from "@/components/providers/categories-provider";
import type { Mod } from "@/lib/types";
import { cn, formatDownloads, formatSize } from "@/lib/utils";

function Spotlight() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      style={{
        background:
          "radial-gradient(240px circle at var(--sx, 50%) var(--sy, 50%), rgba(214,255,63,0.18), transparent 65%)",
      }}
      aria-hidden
    />
  );
}

export function ModCard({
  mod,
  view = "grid",
  wide = false,
}: {
  mod: Mod;
  view?: "grid" | "list";
  wide?: boolean;
}) {
  const category = useCategory(mod.category);
  const ref = useRef<HTMLElement>(null);

  function handleMove(event: React.PointerEvent<HTMLElement>) {
    if (!ref.current || event.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--sx", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--sy", `${event.clientY - rect.top}px`);
  }

  if (view === "list") {
    return (
      <motion.div layout transition={{ layout: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } }}>
        <Link
          href={`/mod/${mod.slug}`}
          className="group grid grid-cols-[80px_1fr_auto] items-center gap-4 border-b border-line px-2 py-4 transition-colors hover:bg-ink-2 sm:grid-cols-[104px_1fr_auto] sm:gap-6 sm:px-4"
          aria-label={`${mod.title} — ${category?.label}`}
        >
          <div className="relative border border-line transition-colors group-hover:border-lime/50">
            <CoverArt
              title={mod.title}
              category={category?.label ?? "File"}
              seed={mod.cover.seed}
              pattern={mod.cover.pattern}
              palette={mod.cover.palette}
              variant={2}
              showText={false}
              className="aspect-[4/5] w-full"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
              <span className="text-lime">{category?.label}</span>
              {mod.isNew && <Badge tone="lime">NEW</Badge>}
              <span>v{mod.version}</span>
            </div>
            <h3 className="mt-1.5 truncate font-display text-xl font-semibold uppercase leading-none tracking-[-0.025em] text-fog transition-colors group-hover:text-lime sm:text-2xl">
              {mod.title}
            </h3>
            <p className="mt-1.5 truncate text-xs text-steel">
              by {mod.creator} · {formatSize(mod.sizeMB)} · {category?.label}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <PlatformChips platforms={mod.platforms} />
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel">
                <Download className="mr-1 inline size-3" strokeWidth={1.5} />
                {formatDownloads(mod.downloads)}
              </span>
            </div>
          </div>
          <span className="flex size-10 items-center justify-center border border-line text-steel transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
            <ArrowUpRight className="size-4" strokeWidth={1.75} />
          </span>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.article
      layout
      transition={{ layout: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] } }}
      className="group relative"
      ref={ref}
      onPointerMove={handleMove}
    >
      <Link
        href={`/mod/${mod.slug}`}
        className="block outline-offset-4"
        aria-label={`${mod.title} — ${category?.label} by ${mod.creator}`}
      >
        <div className="glass relative transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-lime/40">
          <div className="relative overflow-hidden">
            <CoverArt
              title={mod.title}
              category={category?.label ?? "File"}
              seed={mod.cover.seed}
              pattern={mod.cover.pattern}
              palette={mod.cover.palette}
              meta={`v${mod.version} / ${formatSize(mod.sizeMB)}`}
              swapOnHover
              wide={wide}
              className={wide ? "aspect-[16/10] w-full" : "aspect-[4/5] w-full"}
            />
            <Spotlight />
            <span className="absolute top-3 right-3 z-20 flex size-9 translate-y-1 items-center justify-center bg-lime text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="size-4" strokeWidth={2} />
            </span>
          </div>

          <div className="p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-lime">{category?.label}</span>
                {mod.isNew && <Badge tone="lime">NEW</Badge>}
              </span>
              <span className="shrink-0">v{mod.version}</span>
            </div>
            <p className="mt-2 truncate text-sm text-fog">{mod.creator}</p>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
              <PlatformChips platforms={mod.platforms} />
              <span className="flex shrink-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">
                <Download className="size-3" strokeWidth={1.5} />
                {formatDownloads(mod.downloads)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function ModCardSkeleton() {
  return (
    <div className="animate-pulse border border-line bg-ink-2">
      <div className="aspect-[4/5] bg-ink-3" />
      <div className="space-y-3 p-4">
        <div className="h-2 w-1/3 bg-line" />
        <div className="h-3 w-2/3 bg-line" />
        <div className="h-2 w-1/2 bg-line" />
      </div>
    </div>
  );
}

export function SortIcon({ className }: { className?: string }) {
  return <ArrowUpDown className={cn("size-3.5", className)} strokeWidth={1.5} />;
}
