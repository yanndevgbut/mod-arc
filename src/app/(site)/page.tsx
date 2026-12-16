import { Hero } from "@/components/home/hero";
import { Ticker } from "@/components/home/ticker";
import { FeaturedDrops } from "@/components/home/featured-drops";
import { CategoryIndex } from "@/components/home/category-index";
import { InstallRitual } from "@/components/home/install-ritual";
import { TrendingList } from "@/components/home/trending-list";
import { CollectionsSection } from "@/components/home/collections";
import { TrustSubmit } from "@/components/home/trust-submit";
import {
  getCategoryCounts,
  getCollections,
  getFeaturedMod,
  getMods,
  getTrendingMods,
} from "@/data/mods";

export default async function HomePage() {
  const [mods, featured, trending, collections, categoryCounts] = await Promise.all([
    getMods(),
    getFeaturedMod(),
    getTrendingMods(10),
    getCollections(),
    getCategoryCounts(),
  ]);

  return (
    <>
      <Hero mod={featured} total={mods.length} />
      <Ticker mods={mods} />
      <FeaturedDrops mods={mods} />
      <CategoryIndex categoryCounts={categoryCounts} mods={mods} />
      <InstallRitual featured={featured} />
      <TrendingList trending={trending} />
      <CollectionsSection collections={collections} mods={mods} />
      <TrustSubmit />
    </>
  );
}
