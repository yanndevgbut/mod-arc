"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { MODS_TAG } from "@/data/mods";
import { ADMIN_TAG } from "@/data/admin";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") throw new Error("Admin only");
  return supabase;
}

function revalidate() {
  revalidateTag(MODS_TAG, "max");
  revalidateTag(ADMIN_TAG, "max");
}

export async function setModStatus(slug: string, status: "published" | "hidden") {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("mods").update({ status }).eq("slug", slug);
  if (error) throw new Error(error.message);
  await supabase.from("activity").insert({
    id: `ACT-${crypto.randomUUID().slice(0, 8)}`,
    kind: status === "hidden" ? "hide" : "publish",
    message: `${status === "hidden" ? "Hidden" : "Published"} ${slug}`,
    meta: "from the admin panel",
    actor: "admin",
  });
  revalidate();
}

export async function setModFeatured(slug: string, featured: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("mods").update({ featured }).eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function updateMod(
  slug: string,
  patch: { title?: string; version?: string; download_url?: string },
) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("mods").update(patch).eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function setSubmissionStatus(
  id: string,
  status: "approved" | "rejected" | "reviewing",
) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("submissions")
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  await supabase.from("activity").insert({
    id: `ACT-${crypto.randomUUID().slice(0, 8)}`,
    kind: status === "approved" ? "approve" : status === "rejected" ? "reject" : "upload",
    message: `Submission ${id} marked ${status}`,
    meta: "queue",
    actor: "admin",
  });
  revalidate();
}

export async function setReportStatus(id: string, status: "triaged" | "closed") {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("reports").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function recordDownload(slug: string) {
  const supabase = await createClient();
  await supabase.from("download_events").insert({ mod_slug: slug });
}
