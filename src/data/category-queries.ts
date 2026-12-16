import "server-only";
import type { Category } from "@/lib/types";
import { createPublicClient } from "@/lib/supabase/server";
import { DEFAULT_CATEGORIES, CATEGORY_ICONS } from "@/data/categories";
import { hasSupabaseEnv, isMissingTable } from "@/data/mods";

export const CATEGORIES_TAG = "categories";

type CategoryRow = {
  id: string;
  label: string;
  short: string;
  description: string;
  icon: string;
};

function toCategory(row: CategoryRow): Category {
  const icon = CATEGORY_ICONS.includes(row.icon as (typeof CATEGORY_ICONS)[number])
    ? (row.icon as Category["icon"])
    : "gamepad";
  return {
    id: row.id,
    label: row.label,
    short: row.short,
    description: row.description,
    icon,
  };
}

/** Every shelf, ordered for the index. Falls back to the static taxonomy. */
export async function getCategories(): Promise<Category[]> {
  "use cache";
  if (!hasSupabaseEnv()) return DEFAULT_CATEGORIES;
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, label, short, description, icon")
    .order("sort", { ascending: true });

  if (error) {
    if (isMissingTable(error)) return DEFAULT_CATEGORIES;
    throw new Error(`getCategories: ${error.message}`);
  }

  if (!data || data.length === 0) return DEFAULT_CATEGORIES;
  return (data as CategoryRow[]).map(toCategory);
}
