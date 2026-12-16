import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { CategoryManager } from "@/components/admin/category-manager";
import { getFilesForAdmin } from "@/data/admin";
import { getCategories } from "@/data/category-queries";

export const metadata: Metadata = {
  title: "Categories",
  robots: { index: false, follow: false },
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const created = typeof params.created === "string" ? params.created : "";
  const [categories, files] = await Promise.all([getCategories(), getFilesForAdmin()]);

  const counts = files.reduce<Record<string, number>>((acc, file) => {
    acc[file.category] = (acc[file.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-7">
      <div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="text-lime">Taxonomy</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>shelves and ids</span>
        </div>
        <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          Category <span className="text-outline-paper">desk.</span>
        </h1>
        <p className="mt-3 max-w-[60ch] text-sm leading-6 text-steel">
          Add a shelf, rename it, or retire an empty one. The public archive updates immediately.
        </p>
      </div>

      {created && (
        <p className="flex items-center gap-2 border border-lime/40 bg-lime/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-lime">
          <CheckCircle2 className="size-4" strokeWidth={1.75} />
          Category created: {created}
        </p>
      )}

      <CategoryManager categories={categories} counts={counts} />
    </div>
  );
}
