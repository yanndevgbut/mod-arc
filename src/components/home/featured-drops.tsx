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
            title="This week's drops"
            description={featured.length > 0
              ? "Recent builds from the archive, with changelogs, manifests, and previous versions."
              : "New builds will appear here after the first file is published to the archive."}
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

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
          <span>Curated by hand / no auto-imports</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 bg-lime" aria-hidden />
            24 files in the archive
          </span>
        </div>
      </div>
    </section>
  );
}
