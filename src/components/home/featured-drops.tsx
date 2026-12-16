import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { ModCard } from "@/components/catalog/mod-card";
import type { Mod } from "@/lib/types";

export function FeaturedDrops({ mods }: { mods: Mod[] }) {
  const featured = mods.filter((mod) => mod.featured).slice(0, 3);

  return (
    <section id="drops" className="section border-b border-line">
      <div className="wrap">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="FRESH FILES"
            title="Featured files"
            description={
              featured.length > 0
                ? "Recent builds from the archive, with changelogs, manifests, and previous versions."
                : "New builds will appear here after the first file is published to the archive."
            }
            action={{ label: "All files", href: "/browse" }}
          />
        </Reveal>

        {featured.length > 0 ? (
          <Stagger className="mt-10 grid gap-4 lg:grid-cols-12 lg:gap-5" delay={0.05}>
            {featured.map((mod, index) => (
              <StaggerItem
                key={mod.slug}
                className={index === 0 ? "lg:col-span-6" : "lg:col-span-3"}
              >
                <ModCard mod={mod} wide={index === 0} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="glass-soft mt-10 border border-line p-6 sm:p-8">
            <p className="font-display text-2xl uppercase tracking-[-0.03em] text-fog">
              Archive has no published files
            </p>
            <p className="mt-3 max-w-[48ch] text-sm leading-6 text-steel">
              Admin can add the first file from the Files panel. New builds show here
              after publication.
            </p>
            <Link
              href="/admin"
              className="mt-5 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-lime hover:text-fog"
            >
              Open admin panel
              <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
          <span>Curated by hand / no auto-imports</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 bg-lime" aria-hidden />
            {mods.length} files in the archive
          </span>
        </div>
      </div>
    </section>
  );
}
