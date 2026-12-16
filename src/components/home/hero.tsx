"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  Fingerprint,
  ShieldCheck,
} from "lucide-react";
import { CoverArt } from "@/components/ui/cover-art";
import { Magnetic } from "@/components/ui/magnetic";
import { buttonStyles } from "@/components/ui/button";
import { Badge, StatusDot } from "@/components/ui/badge";
import { PlatformChips } from "@/components/ui/platform-chips";
import { useCategory, useCategories } from "@/components/providers/categories-provider";
import type { Mod } from "@/lib/types";
import { cn, formatDate, formatSize } from "@/lib/utils";
import { useHydratedReducedMotion } from "@/lib/use-hydrated-reduced-motion";

function TicketScan({ reduced }: { reduced: boolean }) {
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    if (reduced) return;

    let frame = 0;
    let elapsed = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = now - last;
      last = now;
      if (!pausedRef.current) {
        elapsed = (elapsed + delta) % 5600;
        setProgress(Math.min(elapsed / 4200, 1) * 100);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  const displayProgress = reduced ? 100 : progress;
  const complete = displayProgress >= 99.5;

  return (
    <div
      className="mt-4"
      onPointerEnter={() => {
        pausedRef.current = true;
        setPaused(true);
      }}
      onPointerLeave={() => {
        pausedRef.current = false;
        setPaused(false);
      }}
    >
      <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        <span className="flex items-center gap-2">
          <StatusDot className={reduced ? "" : "animate-soft-pulse"} tone={complete ? "lime" : "steel"} />
          {reduced ? "Scan complete" : complete ? "Scan pass" : "Scanning build"}
        </span>
        <span className={complete ? "text-lime" : undefined}>
          {reduced ? "100%" : `${Math.round(displayProgress)}%`}
        </span>
      </div>
      <div className="h-[3px] w-full overflow-hidden bg-line" aria-hidden>
        <div
          className="h-full bg-lime transition-[width] duration-150 ease-linear"
          style={{ width: `${displayProgress}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
        <span>SHA-256 / SIGNATURE MATCH</span>
        <span>{paused ? "PAUSED" : complete ? "MATCH" : "LIVE"}</span>
      </div>
    </div>
  );
}

export function Hero({ mod, total }: { mod: Mod | null; total: number }) {
  const glowRef = useRef<HTMLDivElement>(null);
  const reduced = useHydratedReducedMotion();
  const categories = useCategories();
  const category = useCategory(mod?.category);

  if (!mod) {
    return (
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="wrap relative flex min-h-hero flex-col justify-center py-10">
          <Badge tone="signal">ARCHIVE EMPTY</Badge>
          <h1 className="display mt-6 text-[clamp(3rem,9vw,8rem)] text-fog">
            No files <span className="text-outline-paper">yet.</span>
          </h1>
          <p className="mt-5 max-w-[48ch] text-base leading-7 text-steel">
            The archive is brand new. Files will appear here as soon as the first
            build is added from the admin panel.
          </p>
          <div className="mt-7">
            <Link href="/admin" className={buttonStyles({ variant: "primary", size: "lg" })}>
              Open the admin panel
              <ArrowUpRight className="size-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== "mouse" || !glowRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    glowRef.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    glowRef.current.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <section
      className="relative isolate overflow-hidden border-b border-line"
      onPointerMove={handlePointerMove}
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 -z-10"
        style={
          {
            "--mx": "72%",
            "--my": "32%",
            background:
              "radial-gradient(620px circle at var(--mx) var(--my), rgba(214,255,63,0.13), transparent 62%)",
          } as React.CSSProperties
        }
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-20 dot-grid opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"
        aria-hidden
      />
      <div className="wrap relative flex min-h-hero flex-col justify-center py-10 sm:py-14 lg:py-8">
        <div className="absolute top-6 left-[clamp(20px,4vw,56px)] hidden font-mono text-[9px] tracking-[0.16em] text-steel/50 sm:block">
          +
        </div>
        <div className="absolute top-6 right-[clamp(20px,4vw,56px)] hidden font-mono text-[9px] tracking-[0.16em] text-steel/50 sm:block">
          ARCHIVE / 2026
        </div>

        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="mb-7 flex flex-wrap items-center gap-3"
              >
                <Badge tone="lime">
                  <StatusDot className="bg-ink" />
                  THE CURATED MOD ARCHIVE
                </Badge>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                  EST. 2026 / 24 FILES / 6 GROUPS
                </span>
              </motion.div>

              <h1 className="display text-[clamp(3.5rem,10.4vw,9.4rem)] text-fog">
                {["MODS.", "APPS."].map((line, index) => (
                  <span key={line} className="block overflow-hidden pb-[0.06em]">
                    <motion.span
                      className="block"
                      initial={{ y: "112%" }}
                      animate={{ y: 0 }}
                      transition={{
                        duration: 0.9,
                        delay: 0.12 + index * 0.08,
                        ease: [0.2, 0.8, 0.2, 1],
                      }}
                    >
                      {line.slice(0, -1)}
                      <span className="text-lime">.</span>
                    </motion.span>
                  </span>
                ))}
                <span className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className="flex items-center gap-[0.14em] text-outline-paper"
                    initial={{ y: "112%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.28,
                      ease: [0.2, 0.8, 0.2, 1],
                    }}
                  >
                    TOOLS
                    <span className="inline-block size-[0.16em] bg-lime" aria-hidden />
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.48 }}
                className="mt-7 max-w-[46ch] text-base leading-7 text-steel sm:text-lg sm:leading-8"
              >
                A hand-checked archive of game mods, patched apps, and the tools that
                keep them running. Hashed, versioned, and ready to install.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.58 }}
                className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <Magnetic className="w-full sm:w-auto">
                  <Link
                    href="/browse"
                    className={buttonStyles({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
                  >
                    Open the archive
                    <ArrowUpRight className="size-4" strokeWidth={2} />
                  </Link>
                </Magnetic>
                <Link
                  href="/#ritual"
                  className={buttonStyles({ variant: "outline", size: "lg" })}
                >
                  How files are checked
                  <ArrowDown className="size-3.5" strokeWidth={1.75} />
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-steel sm:gap-x-5"
              >
                <span>{total} files</span>
                <span className="hidden size-0.5 rounded-full bg-steel/60 sm:block" aria-hidden />
                <span>{categories.length} categories</span>
                <span className="hidden size-0.5 rounded-full bg-steel/60 sm:block" aria-hidden />
                <span className="flex items-center gap-2 text-fog">
                  <StatusDot />
                  Every hash checked
                </span>
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative w-full max-w-[400px] lg:mr-0 lg:ml-auto xl:max-w-[430px]">
              <div
                className="pointer-events-none absolute -inset-8 -z-10 bg-lime/10 blur-3xl"
                aria-hidden
              />
              <div className="relative border border-line bg-ink-2 p-3 shadow-[0_32px_100px_rgba(0,0,0,0.5)]">
                <div className="mb-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.15em] text-steel">
                  <span className="flex items-center gap-2 text-lime">
                    <StatusDot className="animate-soft-pulse" />
                    Featured drop
                  </span>
                  <span>LIVE / 001</span>
                </div>

                <Link
                  href={`/mod/${mod.slug}`}
                  className="group relative block overflow-hidden border border-line"
                  aria-label={`Open ${mod.title}`}
                >
                  <CoverArt
                    title={mod.title}
                    category={category?.label ?? "File"}
                    seed={mod.cover.seed}
                    pattern={mod.cover.pattern}
                    palette={mod.cover.palette}
                    showText={false}
                    swapOnHover
                    className="aspect-[6/5] w-full"
                  />
                  <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-3">
                    <span className="cut-corner-sm bg-lime px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink">
                      Verified
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-paper/70">
                      Scan pass
                    </span>
                  </div>
                </Link>

                <div className="p-3 pt-4">
                  <div className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                    <span className="text-lime">{category?.label}</span>
                    <span>Updated {formatDate(mod.updatedAt)}</span>
                  </div>
                  <Link
                    href={`/mod/${mod.slug}`}
                    className="mt-2 block font-display text-3xl font-semibold uppercase leading-[0.92] tracking-[-0.035em] text-fog transition-colors hover:text-lime"
                  >
                    {mod.title}
                  </Link>
                  <p className="mt-2 text-xs text-steel">by {mod.creator}</p>

                  <div className="mt-4 grid grid-cols-3 border-y border-line py-3">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                        Version
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-fog">v{mod.version}</p>
                    </div>
                    <div className="border-x border-line px-3">
                      <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                        Size
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-fog">
                        {formatSize(mod.sizeMB)}
                      </p>
                    </div>
                    <div className="pl-3">
                      <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                        Platform
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-fog">
                        {mod.platforms.length > 1 ? "Multi" : mod.platforms[0]}
                      </p>
                    </div>
                  </div>

                  <TicketScan reduced={reduced ?? false} />

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <PlatformChips platforms={mod.platforms} />
                    <Link
                      href={`/mod/${mod.slug}`}
                      className={buttonStyles({
                        variant: "primary",
                        size: "sm",
                        className: "shrink-0",
                      })}
                    >
                      Open file
                      <ArrowUpRight className="size-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-steel/60">
                <span className="flex items-center gap-2">
                  <Fingerprint className="size-3" strokeWidth={1.5} />
                  Hash checked / archive build
                </span>
                <span className={cn("flex items-center gap-1.5", reduced && "text-lime")}>
                  <span className="size-1 bg-lime" aria-hidden />
                  {reduced ? "STATIC" : "LIVE"}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-line pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-steel/50 lg:hidden">
          <span className="flex items-center gap-2">
            <Download className="size-3" strokeWidth={1.5} />
            Manifest-first downloads
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3" strokeWidth={1.5} />
            SHA-256
          </span>
        </div>
      </div>
    </section>
  );
}
