import type { Metadata } from "next";
import { FilesTable } from "@/components/admin/files-table";
import { getFilesForAdmin } from "@/data/admin";

export const metadata: Metadata = {
  title: "Files",
  robots: { index: false, follow: false },
};

export default async function AdminFilesPage() {
  const mods = await getFilesForAdmin();
  return <FilesTable mods={mods} />;
}
