import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { CoverArt } from "@/components/ui/cover-art";
import type { Collection, Mod } from "@/lib/types";

export function CollectionsSection({
  collections,
  mods,
}: {
  collections: Collection[];
  mods: Mod[];
}) {
  return (
    <section id="collections" className="section border-b border-line bg-ink">
      <div className="wrap">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="STACKS / THREE EDITS"
            title="Collections"
            description="Bundles that solve one problem at a time. Start with a stack instead of a search result."
            action={{ label: "All files", href: "/browse" }}
          />
        </Reveal>

        {collections.length > 0 && (
          <Stagger className="mt-10 grid gap-4 md:grid-cols-3" delay={0.05}>
            {collections.map((collection, index) => {
            const items = collection.modSlugs
              .map((slug) => mods.find((mod) => mod.slug === slug))
              .filter((mod): mod is NonNullable<typeof mod> => Boolean(mod));

            return (
              <StaggerItem key={collection.slug}>
                <Link
                  href={`/browse?collection=${collection.slug}`}
                  className="glass-soft group flex h-full flex-col p-3 transition-colors duration-300 hover:border-lime/40"
                >
                  <div className="relative mb-4 h-[230px] overflow-hidden border border-line bg-ink sm:h-[260px]">
                    <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" aria-hidden />
                    {items.slice(0, 3).map((item, itemIndex) => (
                      <div
                        key={item.slug}
                        className="absolute top-8 left-1/2 h-[190px] w-[148px] -translate-x-1/2 border border-line transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-2 sm:h-[210px] sm:w-[160px]"
                        style={{
                          zIndex: 3 - itemIndex,
                          marginLeft: `${(itemIndex - 1) * 28}px`,
                          marginTop: `${itemIndex * 14}px`,
                        }}
                      >
                        <CoverArt
                          title={item.title}
                          category={item.creator}
                          seed={item.cover.seed}
                          pattern={item.cover.pattern}
                          palette={item.cover.palette}
                          variant={itemIndex + 1}
                          showText={false}
                          className="h-full w-full border border-ink shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
                        />
                      </div>
                    ))}
                    <div className="absolute right-3 bottom-3 z-10">
                      <span className="cut-corner-sm bg-lime px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink">
                        {String(items.length).padStart(2, "0")} files
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-4 px-1">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                        STACK / {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-2 font-display text-3xl font-semibold uppercase leading-none tracking-[-0.03em] text-fog transition-colors group-hover:text-lime">
                        {collection.title}
                      </h3>
                      <p className="mt-3 max-w-[32ch] text-sm leading-6 text-steel">
                        {collection.description}
                      </p>
                    </div>
                    <span className="flex size-10 shrink-0 items-center justify-center border border-line text-steel transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
                      <ArrowUpRight className="size-4" strokeWidth={1.75} />
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-1 pt-4 pb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-steel">
                    <span>Curated by MOD/ARC</span>
                    <span className="text-lime">Open stack</span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
          </Stagger>
        )}
      </div>
    </section>
  );
}
