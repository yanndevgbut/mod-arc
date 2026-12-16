"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Disc3,
  Gamepad2,
  Image as ImageIcon,
  Save,
  Smartphone,
  Wrench,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { CoverArt } from "@/components/ui/cover-art";
import { useCategories } from "@/components/providers/categories-provider";
import type { Category, Mod } from "@/lib/types";

const ICONS = {
  gamepad: Gamepad2,
  smartphone: Smartphone,
  wrench: Wrench,
  disc: Disc3,
  image: ImageIcon,
  save: Save,
} satisfies Record<Category["icon"], typeof Gamepad2>;

export function CategoryIndex({
  categoryCounts,
  mods,
}: {
  categoryCounts: Record<string, number>;
  mods: Mod[];
}) {
  const categories = useCategories();

  return (
    <section id="categories" className="section relative overflow-hidden bg-paper text-ink">
      <div className="pointer-events-none absolute inset-0 grid-lines-light opacity-50" aria-hidden />
      <div className="wrap relative">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="INDEX / EVERY SHELF"
            title="Browse by category"
            description="Every file sits on one shelf. Pick the kind of change you want to make, then narrow it down by platform."
            tone="light"
            action={{ label: "Open the archive", href: "/browse" }}
          />
        </Reveal>

        <Stagger className="mt-10 border-t border-ink/20" delay={0.05}>
          {categories.map((category, index) => {
            const Icon = ICONS[category.icon];
            const first = mods.find((mod) => mod.category === category.id);

            return (
              <StaggerItem key={category.id}>
                <Link
                  href={`/browse?cat=${category.id}`}
                  className="group relative flex items-center gap-4 border-b border-ink/20 py-5 transition-colors duration-300 hover:bg-ink hover:text-paper sm:gap-6 sm:py-6"
                >
                  <span className="w-7 shrink-0 font-mono text-[10px] tracking-[0.1em] text-ink/45 transition-colors group-hover:text-lime">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center border border-ink/20 transition-colors group-hover:border-paper/25 group-hover:text-lime sm:size-12">
                    <Icon className="size-4 sm:size-5" strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[clamp(1.9rem,4.4vw,3.6rem)] font-semibold uppercase leading-[0.9] tracking-[-0.04em] transition-transform duration-300 group-hover:translate-x-1 sm:group-hover:translate-x-2">
                      {category.label}
                    </span>
                    <span className="mt-1 hidden max-w-[52ch] text-sm text-ink/60 transition-colors group-hover:text-paper/55 sm:block">
                      {category.description}
                    </span>
                  </span>

                  <span className="relative hidden h-[92px] w-[78px] shrink-0 lg:block" aria-hidden>
                    {first && (
                      <>
                        <span className="absolute top-1 left-3 h-full w-full border border-ink/25 transition-colors group-hover:border-paper/25" />
                        <span className="absolute top-0.5 left-1.5 h-full w-full border border-ink/30 transition-colors group-hover:border-paper/30" />
                        <CoverArt
                          title={first.title}
                          category={category.label}
                          seed={first.cover.seed}
                          pattern={first.cover.pattern}
                          palette={first.cover.palette}
                          showText={false}
                          className="absolute inset-0 border border-transparent"
                        />
                      </>
                    )}
                  </span>

                  <span className="hidden w-24 shrink-0 text-right font-mono text-[9px] uppercase tracking-[0.12em] text-ink/50 transition-colors group-hover:text-paper/50 sm:block">
                    {String(categoryCounts[category.id] ?? 0).padStart(2, "0")} files
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center border border-ink/20 transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
                    <ArrowUpRight className="size-4" strokeWidth={1.75} />
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/50">
          <span>{mods.length} files / {categories.length} shelves / one archive</span>
          <span>Curated, not crawled</span>
        </div>
      </div>
    </section>
  );
}
