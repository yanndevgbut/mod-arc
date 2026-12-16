import Link from "next/link";
import { ArrowUpRight, Diamond } from "lucide-react";
import { Marquee } from "@/components/ui/marquee";
import type { Mod } from "@/lib/types";
import { formatSize } from "@/lib/utils";

export function Ticker({ mods }: { mods: Mod[] }) {
  const items = mods.filter((mod) => mod.isNew).slice(0, 7);

  return (
    <section
      className="relative overflow-hidden border-y border-ink bg-lime text-ink"
      aria-label="Latest archive updates"
    >
      <div className="flex h-14 items-stretch">
        <div className="relative z-10 hidden shrink-0 items-center gap-3 border-r border-ink/25 bg-lime px-6 lg:flex">
          <span className="size-1.5 animate-soft-pulse bg-ink" aria-hidden />
          <span className="font-mono text-[9px] uppercase tracking-[0.16em]">
            Live / this week
          </span>
        </div>
        <Marquee speed={42} className="flex-1">
          {items.map((mod) => (
            <Link
              key={mod.slug}
              href={`/mod/${mod.slug}`}
              className="group flex shrink-0 items-center gap-4 border-r border-ink/20 px-5 py-2 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors hover:bg-ink hover:text-lime sm:px-7"
            >
              <span className="flex items-center gap-2 text-signal">
                <Diamond className="size-2.5 fill-current" strokeWidth={0} />
                NEW
              </span>
              <span className="font-medium">{mod.title}</span>
              <span className="text-ink/55 group-hover:text-lime/55">
                v{mod.version} / {formatSize(mod.sizeMB)}
              </span>
              <ArrowUpRight
                className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
