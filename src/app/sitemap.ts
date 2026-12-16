import type { MetadataRoute } from "next";
import { getMods } from "@/data/mods";

const BASE_URL = "https://modarc.example";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const mods = await getMods();
  const latest = mods.reduce(
    (acc, mod) => (mod.updatedAt > acc ? mod.updatedAt : acc),
    mods[0]?.updatedAt ?? "2026-12-01",
  );

  return [
    {
      url: BASE_URL,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/browse`,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...mods.map((mod) => ({
      url: `${BASE_URL}/mod/${mod.slug}`,
      lastModified: mod.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
