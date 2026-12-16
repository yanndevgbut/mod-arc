import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewFileForm } from "@/components/admin/new-file-form";
import { getCategories } from "@/data/category-queries";

export const metadata: Metadata = {
  title: "New file",
  robots: { index: false, follow: false },
};

export default async function NewFilePage() {
  const categories = await getCategories();

  return (
    <div className="space-y-7">
      <div>
        <Link
          href="/admin/files"
          className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-lime"
        >
          <ArrowLeft className="size-3" strokeWidth={1.75} />
          Back to files
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="text-lime">Add file</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>apps, tools, mods</span>
        </div>
        <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          A new <span className="text-outline-paper">build.</span>
        </h1>
        <p className="mt-3 max-w-[60ch] text-sm leading-6 text-steel">
          Metadata and an external download link. The file itself is not uploaded here.
        </p>
      </div>

      <NewFileForm categories={categories} />
    </div>
  );
}
