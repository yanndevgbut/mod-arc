import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseClient } from "@/components/catalog/browse-client";
import {
  getCategoryCounts,
  getCollections,
  getMods,
} from "@/data/mods";

export const metadata: Metadata = {
  title: "The archive",
  description:
    "Search and filter every file in the MOD/ARC archive. Game mods, patched apps, tools, emulators, texture packs, and save editors.",
  alternates: { canonical: "/browse" },
  openGraph: {
    title: "The archive — MOD/ARC",
    description:
      "Search and filter every file in the MOD/ARC archive. Hashed, versioned, and ready to install.",
    url: "/browse",
  },
};

function BrowseFallback() {
  return (
    <div>
      <section className="border-b border-line">
        <div className="wrap pt-12 pb-10 sm:pt-16 sm:pb-12">
          <div className="h-4 w-40 animate-pulse bg-line" />
          <div className="mt-7 h-[clamp(3rem,7.5vw,7rem)] w-3/4 animate-pulse bg-line" />
          <div className="mt-5 h-4 w-1/2 animate-pulse bg-line" />
          <div className="mt-8 h-14 w-full animate-pulse border border-line bg-ink-2 sm:h-16" />
        </div>
      </section>
      <section className="section pt-8 sm:pt-10">
        <div className="wrap">
          <div className="mb-5 h-3 w-40 animate-pulse bg-line" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="border border-line bg-ink-2">
                <div className="aspect-[4/5] animate-pulse bg-ink-3" />
                <div className="space-y-3 p-4">
                  <div className="h-2 w-1/3 animate-pulse bg-line" />
                  <div className="h-3 w-2/3 animate-pulse bg-line" />
                  <div className="h-2 w-1/2 animate-pulse bg-line" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default async function BrowsePage() {
  const [mods, categoryCounts, collections] = await Promise.all([
    getMods(),
    getCategoryCounts(),
    getCollections(),
  ]);

  return (
    <Suspense fallback={<BrowseFallback />}>
      <BrowseClient
        mods={mods}
        categoryCounts={categoryCounts}
        collections={collections}
      />
    </Suspense>
  );
}
