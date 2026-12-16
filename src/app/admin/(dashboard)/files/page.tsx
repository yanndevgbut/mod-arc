import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Plus } from "lucide-react";
import { FilesTable } from "@/components/admin/files-table";
import { buttonStyles } from "@/components/ui/button";
import { getFilesForAdmin } from "@/data/admin";

export const metadata: Metadata = {
  title: "Files",
  robots: { index: false, follow: false },
};

export default async function AdminFilesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const created = typeof params.created === "string" ? params.created : "";
  const mods = await getFilesForAdmin();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
          {mods.length} rows / Supabase
        </p>
        <Link
          href="/admin/files/new"
          className={buttonStyles({ variant: "primary", size: "sm" })}
        >
          Add file
          <Plus className="size-3.5" strokeWidth={2} />
        </Link>
      </div>

      {created && (
        <p className="flex items-center gap-2 border border-lime/40 bg-lime/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-lime">
          <CheckCircle2 className="size-4" strokeWidth={1.75} />
          File added: {created}
        </p>
      )}

      <FilesTable mods={mods} />
    </div>
  );
}
