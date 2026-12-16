"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import type { MotionValue } from "motion/react";
import {
  ArrowDown,
  Fingerprint,
  ScanLine,
  ShieldCheck,
  TerminalSquare,
} from "lucide-react";
import { CoverArt } from "@/components/ui/cover-art";
import { Badge, StatusDot } from "@/components/ui/badge";
import type { Mod } from "@/lib/types";
import { cn, formatSize } from "@/lib/utils";

const STEPS = [
  {
    id: "scan",
    index: "01",
    title: "Scan",
    icon: ScanLine,
    description:
      "Archive structure, script blocks, and bundled installers. Anything unexpected stops the build.",
    status: "SCANNING",
    percent: 34,
    logs: ["> opening archive", "> walking manifest", "> 1,284 files found"],
  },
  {
    id: "hash",
    index: "02",
    title: "Hash",
    icon: Fingerprint,
    description:
      "One SHA-256 per release. The file you download is the file we checked.",
    status: "HASHING",
    percent: 67,
    logs: ["> hashing payload", "> sha-256 4f2a…c19e", "> signature match"],
  },
  {
    id: "install",
    index: "03",
    title: "Install",
    icon: TerminalSquare,
    description:
      "A plain manifest with the exact folder, version, and rollback path.",
    status: "READY",
    percent: 100,
    logs: ["> writing manifest", "> linking install steps", "> ready to download"],
  },
];

function FileReceipt({ stage, featured }: { stage: number; featured: Mod | null }) {
  const mod = featured;
  const step = STEPS[stage];

  if (!mod) {
    return (
      <div className="relative border border-line bg-ink-2 p-4">
        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="flex items-center gap-2 text-lime">
            <StatusDot className="animate-soft-pulse" />
            File receipt
          </span>
          <span>EMPTY</span>
        </div>
        <p className="mt-6 font-display text-3xl font-semibold uppercase leading-none tracking-[-0.03em] text-fog">
          No file yet.
        </p>
        <p className="mt-3 text-xs leading-5 text-steel">
          The scanner runs on the featured build. Add a file in the admin panel and it
          appears here.
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <Badge tone="outline">{step.status}</Badge>
          <span className="font-mono text-[11px] tracking-[0.08em] text-fog">
            {String(step.percent).padStart(3, "0")}%
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative border border-line bg-ink-2 p-4">
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        <span className="flex items-center gap-2 text-lime">
          <StatusDot className="animate-soft-pulse" />
          File receipt
        </span>
        <span>FILE RECEIPT</span>
      </div>

      <div className="mt-4 flex gap-4">
        <CoverArt
          title={mod.title}
          category="Game Mods"
          seed={mod.cover.seed}
          pattern={mod.cover.pattern}
          palette={mod.cover.palette}
          variant={1}
          showText={false}
          className="h-[126px] w-[102px] shrink-0 border border-line"
        />
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
            Game Mods / {mod.version}
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold uppercase leading-[0.92] tracking-[-0.03em] text-fog">
            {mod.title}
          </h3>
          <p className="mt-2 text-xs text-steel">
            by {mod.creator} · {formatSize(mod.sizeMB)}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {mod.platforms.map((platform) => (
              <span
                key={platform}
                className="border border-line px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel"
              >
                {platform}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            SHA-256
          </p>
          <p className="mt-1 truncate font-mono text-[9px] text-fog">4f2a7c…c19e</p>
        </div>
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            Manifest
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[9px] text-lime">
            <ShieldCheck className="size-3" strokeWidth={1.5} />
            {stage === 2 ? "WRITTEN" : "PENDING"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Badge tone={stage === 2 ? "lime" : "outline"}>{step.status}</Badge>
        <span className="font-mono text-[11px] tracking-[0.08em] text-fog">
          {String(step.percent).padStart(3, "0")}%
        </span>
      </div>
      <div className="mt-2 h-[3px] w-full overflow-hidden bg-line" aria-hidden>
        <motion.div
          className="h-full bg-lime"
          animate={{ width: `${step.percent}%` }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
    </div>
  );
}

function ScannerVisual({
  stage,
  progress,
  featured,
}: {
  stage: number;
  progress: MotionValue<number>;
  featured: Mod | null;
}) {
  const beamTop = useTransform(progress, [0, 1], ["2%", "94%"]);
  const step = STEPS[stage];

  return (
    <div className="relative focus-frame">
      <div className="relative overflow-hidden border border-line bg-ink p-4 sm:p-6">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" aria-hidden />
        <motion.div
          className="pointer-events-none absolute right-0 left-0 z-20 h-20 border-y border-lime/30 bg-gradient-to-b from-transparent via-lime/10 to-transparent"
          style={{ top: beamTop }}
          aria-hidden
        >
          <span className="absolute right-0 bottom-0 left-0 h-px bg-lime/70" />
        </motion.div>

        <div className="relative z-10 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span>CHECK STATION / 001</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 animate-blink bg-lime" aria-hidden />
            LIVE
          </span>
        </div>

        <div className="relative z-10 mt-4">
          <FileReceipt stage={stage} featured={featured} />
        </div>

        <div className="relative z-10 mt-4 border border-line bg-ink p-3">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
            <span>CHECK LOG</span>
            <span>0{(stage + 1).toString()} / 03</span>
          </div>
          <div className="mt-3 space-y-1.5">
            {step.logs.map((line, index) => (
              <motion.p
                key={`${step.id}-${line}`}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: index * 0.08 }}
                className={cn(
                  "font-mono text-[10px] tracking-[0.04em]",
                  index === 2 ? "text-lime" : "text-steel",
                )}
              >
                {line}
              </motion.p>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
          <span className="flex items-center gap-2">
            <span className="size-1.5 bg-lime" aria-hidden />
            No bundled installers
          </span>
          <span>MOD/ARC / CHECKED</span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
        <span className="flex items-center gap-2">
          <ArrowDown className="size-3" strokeWidth={1.5} />
          Scroll to advance
        </span>
        <span className="flex gap-2">
          {STEPS.map((item, index) => (
            <span
              key={item.id}
              className={cn(
                "h-1 w-8 transition-colors duration-300",
                index <= stage ? "bg-lime" : "bg-line",
              )}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

function StepList({ stage }: { stage: number }) {
  return (
    <div className="mt-8 border-t border-line">
      {STEPS.map((step, index) => {
        const active = index === stage;
        const Icon = step.icon;
        return (
          <div
            key={step.id}
            className={cn(
              "relative grid grid-cols-[32px_1fr_auto] gap-3 border-b border-line py-5 transition-colors duration-300",
              active ? "text-fog" : "text-steel",
            )}
          >
            <span
              className={cn(
                "absolute top-0 bottom-0 left-0 w-px bg-lime transition-opacity duration-300",
                active ? "opacity-100" : "opacity-0",
              )}
              aria-hidden
            />
            <span
              className={cn(
                "pl-3 font-mono text-[10px] tracking-[0.12em]",
                active ? "text-lime" : "text-steel/60",
              )}
            >
              {step.index}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <Icon className="size-3.5" strokeWidth={1.5} />
                <h3
                  className={cn(
                    "font-display text-xl font-semibold uppercase leading-none tracking-[-0.02em]",
                    active ? "text-fog" : "text-steel",
                  )}
                >
                  {step.title}
                </h3>
              </div>
              <p className="mt-2 max-w-[36ch] text-xs leading-5 text-steel">
                {step.description}
              </p>
            </div>
            <span
              className={cn(
                "mt-1 size-1.5 rounded-full",
                active ? "bg-lime" : "bg-line",
              )}
              aria-hidden
            />
          </div>
        );
      })}
    </div>
  );
}

export function InstallRitual({ featured }: { featured: Mod | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.34 ? 0 : value < 0.68 ? 1 : 2;
    setStage(next);
  });

  return (
    <section id="ritual" className="relative border-b border-line bg-ink text-fog">
      <div className="ritual-pinned hidden lg:block">
        <div ref={ref} className="relative h-[230vh]">
          <div className="ritual-screen sticky top-[var(--header-h)] flex items-center overflow-hidden">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" aria-hidden />
            <div className="wrap relative grid w-full items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                  <span className="text-lime">03</span>
                  <span className="h-px w-8 bg-line" />
                  <span>THE CHECK</span>
                </div>
                <h2 className="display mt-5 text-[clamp(3rem,5vw,5rem)] text-fog">
                  From file to first run.
                </h2>
                <p className="mt-5 max-w-[42ch] text-sm leading-6 text-steel">
                  A download is only as good as the check behind it. Three passes, one
                  report, and a version you can go back to.
                </p>
                <StepList stage={stage} />
                <div className="mt-5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
                  <ShieldCheck className="size-3.5 text-lime" strokeWidth={1.5} />
                  SHA-256 on every release
                </div>
              </div>
              <div className="lg:col-span-7">
                <ScannerVisual stage={stage} progress={scrollYProgress} featured={featured} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="ritual-static section lg:hidden">
        <div className="wrap">
          <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
            <span className="text-lime">03</span>
            <span className="h-px w-8 bg-line" />
            <span>THE CHECK</span>
          </div>
          <h2 className="display mt-5 max-w-[14ch] text-[clamp(2.6rem,7vw,4.4rem)] text-fog">
            From file to first run.
          </h2>
          <p className="mt-4 max-w-[46ch] text-sm leading-6 text-steel">
            A download is only as good as the check behind it. Three passes, one report,
            and a version you can go back to.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.id} className="border border-line bg-ink-2 p-4">
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
                    <span className="text-lime">{step.index}</span>
                    <Icon className="size-4" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold uppercase leading-none tracking-[-0.02em] text-fog">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-xs leading-5 text-steel">{step.description}</p>
                  <div className="mt-5 flex items-center gap-2 border-t border-line pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                    <StatusDot />
                    {step.status}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
            <ShieldCheck className="size-3.5 text-lime" strokeWidth={1.5} />
            SHA-256 on every release
          </div>
        </div>
      </div>
    </section>
  );
}
