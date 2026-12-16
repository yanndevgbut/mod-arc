import "server-only";
import type {
  CategoryId,
  Collection,
  CoverPalette,
  CoverPattern,
  Mod,
  ModVersion,
  Platform,
} from "@/lib/types";
import { createPublicClient } from "@/lib/supabase/server";

export const MODS_TAG = "mods";

/** True when the Supabase env vars are present. */
export function hasSupabaseEnv() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/**
 * True when PostgREST reports a table/relation that has not been created yet
 * (the migration has not been applied). Treated as an empty archive.
 */
export function isMissingTable(error: { code?: string; message?: string }) {
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    /could not find the table|does not exist/i.test(error.message ?? "")
  );
}

export type ModRow = {
  slug: string;
  title: string;
  creator: string;
  category_id: string;
  version: string;
  size_mb: number | string;
  downloads: number;
  platforms: string[] | null;
  tags: string[] | null;
  summary: string | null;
  description: string | null;
  features: unknown;
  requirements: unknown;
  install_steps: unknown;
  versions: unknown;
  cover: unknown;
  download_url: string | null;
  manifest_url: string | null;
  featured: boolean | null;
  is_new: boolean | null;
  status: string;
  updated_at: string;
};

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asVersions(value: unknown): ModVersion[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      version: String(item.version ?? ""),
      date: String(item.date ?? ""),
      sizeMB: Number(item.sizeMB ?? 0),
      notes: asStringArray(item.notes),
    }));
}

function asCover(value: unknown): Mod["cover"] {
  const cover = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const pattern = Number(cover.pattern);
  const palette = String(cover.palette ?? "lime");
  return {
    seed: Number(cover.seed ?? 1),
    pattern: (pattern >= 1 && pattern <= 6 ? pattern : 1) as CoverPattern,
    palette: (["lime", "orange", "paper", "mono"].includes(palette)
      ? palette
      : "lime") as CoverPalette,
  };
}

/** Map a Supabase row to the app's `Mod` shape. */
export function toMod(row: ModRow): Mod {
  return {
    slug: row.slug,
    title: row.title,
    creator: row.creator,
    category: row.category_id as CategoryId,
    platforms: (row.platforms ?? []) as Platform[],
    version: row.version,
    sizeMB: Number(row.size_mb),
    downloads: row.downloads,
    updatedAt: row.updated_at.slice(0, 10),
    tags: row.tags ?? [],
    description: row.description ?? row.summary ?? "",
    features: asStringArray(row.features),
    requirements: asStringArray(row.requirements),
    installSteps: asStringArray(row.install_steps),
    versions: asVersions(row.versions),
    cover: asCover(row.cover),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    status: row.status === "hidden" ? "hidden" : "published",
    downloadUrl: row.download_url ?? undefined,
    manifestUrl: row.manifest_url ?? undefined,
  };
}

/** All published mods. Cached and tagged for on-demand revalidation. */
export async function getMods(): Promise<Mod[]> {
  "use cache";
  if (!hasSupabaseEnv()) return [];
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("mods")
    .select("*")
    .eq("status", "published")
    .order("downloads", { ascending: false });

  // Before the schema is applied the archive is simply empty, not broken.
  if (error) {
    if (isMissingTable(error)) return [];
    throw new Error(`getMods: ${error.message}`);
  }
  return ((data ?? []) as ModRow[]).map(toMod);
}

export async function getMod(slug: string): Promise<Mod | null> {
  const mods = await getMods();
  return mods.find((mod) => mod.slug === slug) ?? null;
}

export async function getFeaturedMod(): Promise<Mod | null> {
  const mods = await getMods();
  return mods.find((mod) => mod.featured) ?? mods[0] ?? null;
}

export async function getTrendingMods(limit = 10): Promise<Mod[]> {
  const mods = await getMods();
  return [...mods].sort((a, b) => b.downloads - a.downloads).slice(0, limit);
}

export async function getRelatedMods(mod: Mod, limit = 3): Promise<Mod[]> {
  const mods = await getMods();
  return mods
    .filter((item) => item.slug !== mod.slug && item.category === mod.category)
    .slice(0, limit);
}

/** Download counts per category id. */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const mods = await getMods();
  return mods.reduce<Record<string, number>>((acc, mod) => {
    acc[mod.category] = (acc[mod.category] ?? 0) + 1;
    return acc;
  }, {});
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  if (!hasSupabaseEnv()) return [];
  const supabase = createPublicClient();
  const { data: rows, error } = await supabase
    .from("collections")
    .select("slug, title, description, collection_mods(mod_slug, position)")
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTable(error)) return [];
    throw new Error(`getCollections: ${error.message}`);
  }

  return (rows ?? []).map((row) => {
    const links = Array.isArray(row.collection_mods) ? row.collection_mods : [];
    return {
      slug: row.slug,
      title: row.title,
      description: row.description,
      modSlugs: [...links]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((link) => link.mod_slug),
    };
  });
}

export async function getCollection(slug: string): Promise<Collection | null> {
  const collections = await getCollections();
  return collections.find((collection) => collection.slug === slug) ?? null;
}
