"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { MODS_TAG } from "@/data/mods";
import { ADMIN_TAG } from "@/data/admin";
import { CATEGORIES_TAG } from "@/data/category-queries";
import { CATEGORY_ICONS, PLATFORMS } from "@/data/categories";
import { slugify } from "@/lib/utils";
import type { Platform } from "@/lib/types";

export type FormState = {
  status: "idle" | "error";
  message: string;
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, banned")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") throw new Error("Admin only");
  if (profile.banned) throw new Error("This account is suspended");
  return { supabase, user };
}

function revalidate() {
  revalidateTag(MODS_TAG, "max");
  revalidateTag(ADMIN_TAG, "max");
  revalidateTag(CATEGORIES_TAG, "max");
}

async function logActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  kind:
    | "upload"
    | "publish"
    | "hide"
    | "approve"
    | "reject"
    | "report"
    | "user"
    | "category"
    | "settings",
  message: string,
  meta = "from the admin panel",
) {
  try {
    await supabase.from("activity").insert({
      id: `ACT-${crypto.randomUUID().slice(0, 8)}`,
      kind,
      message,
      meta,
      actor: "admin",
    });
  } catch {
    // Activity logging must never block the real action.
  }
}

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function csv(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function coverFor(title: string, formData: FormData) {
  const seed =
    Array.from(title).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 9973 || 1;
  const paletteValue = String(formData.get("palette") ?? "lime");
  const palette = ["lime", "orange", "paper", "mono"].includes(paletteValue)
    ? (paletteValue as "lime" | "orange" | "paper" | "mono")
    : "lime";
  return { seed, pattern: (seed % 6) + 1, palette };
}

export async function createMod(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  let supabase;
  try {
    const result = await requireAdmin();
    supabase = result.supabase;
  } catch (error) {
    return { status: "error", message: (error as Error).message };
  }

  const title = String(formData.get("title") ?? "").trim();
  const creator = String(formData.get("creator") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim();
  const version = String(formData.get("version") ?? "").trim() || "1.0.0";
  const sizeMB = Number(formData.get("size_mb") ?? 0);
  const slug = slugify(String(formData.get("slug") || title));
  const downloadUrl = String(formData.get("download_url") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || summary;

  if (!title) return { status: "error", message: "Title is required." };
  if (!creator) return { status: "error", message: "Creator is required." };
  if (!categoryId) return { status: "error", message: "Pick a category." };
  if (!slug) return { status: "error", message: "Could not build a slug from that title." };
  if (!Number.isFinite(sizeMB) || sizeMB < 0) {
    return { status: "error", message: "Size must be a positive number of MB." };
  }

  const platforms = PLATFORMS.filter((platform) =>
    formData.getAll("platforms").map(String).includes(platform),
  ) as Platform[];

  const { error } = await supabase.from("mods").insert({
    slug,
    title,
    creator,
    category_id: categoryId,
    version,
    size_mb: sizeMB,
    platforms,
    tags: csv(formData.get("tags")),
    summary: summary || description.slice(0, 180),
    description,
    features: lines(formData.get("features")),
    requirements: lines(formData.get("requirements")),
    install_steps: lines(formData.get("install_steps")),
    versions: [],
    cover: coverFor(title, formData),
    download_url: downloadUrl || null,
    manifest_url: String(formData.get("manifest_url") ?? "").trim() || null,
    featured: formData.get("featured") === "on",
    is_new: true,
    status: formData.get("status") === "hidden" ? "hidden" : "published",
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: `The slug "${slug}" is already taken.` };
    }
    if (error.code === "23503") {
      return {
        status: "error",
        message:
          "That category does not exist in the database yet. Run 0002_categories.sql or add it first.",
      };
    }
    return { status: "error", message: error.message };
  }

  await logActivity(supabase, "upload", `Added ${title} (${slug})`);
  revalidate();
  redirect(`/admin/files?created=${encodeURIComponent(slug)}`);
}

export async function createCategory(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  let supabase;
  try {
    const result = await requireAdmin();
    supabase = result.supabase;
  } catch (error) {
    return { status: "error", message: (error as Error).message };
  }

  const label = String(formData.get("label") ?? "").trim();
  const id = slugify(String(formData.get("id") || label));
  const short = String(formData.get("short") ?? "").trim().slice(0, 5).toUpperCase() || label.slice(0, 4).toUpperCase();
  const description = String(formData.get("description") ?? "").trim();
  const iconValue = String(formData.get("icon") ?? "gamepad");
  const icon = (CATEGORY_ICONS as readonly string[]).includes(iconValue)
    ? (iconValue as (typeof CATEGORY_ICONS)[number])
    : "gamepad";
  const sort = Number(formData.get("sort") ?? 0);

  if (!label) return { status: "error", message: "Label is required." };
  if (!id) return { status: "error", message: "Could not build an id from that label." };
  if (!description) return { status: "error", message: "Add a short description." };

  const { error } = await supabase.from("categories").insert({
    id,
    label,
    short: short || "SHELF",
    description,
    icon,
    sort: Number.isFinite(sort) ? sort : 99,
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "error", message: `Category "${id}" already exists.` };
    }
    return { status: "error", message: error.message };
  }

  await logActivity(supabase, "category", `Added category ${label} (${id})`);
  revalidate();
  redirect(`/admin/categories?created=${encodeURIComponent(id)}`);
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireAdmin();

  const { count } = await supabase
    .from("mods")
    .select("slug", { count: "exact", head: true })
    .eq("category_id", id);

  if ((count ?? 0) > 0) {
    throw new Error(`Move the ${count} file(s) on this shelf before deleting it.`);
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logActivity(supabase, "category", `Deleted category ${id}`);
  revalidate();
}

export async function setUserBanned(userId: string, banned: boolean) {
  const { supabase, user } = await requireAdmin();
  if (userId === user.id) throw new Error("You cannot ban your own account.");

  const { error } = await supabase.from("profiles").update({ banned }).eq("id", userId);
  if (error) throw new Error(error.message);

  await logActivity(
    supabase,
    "user",
    `${banned ? "Banned" : "Unbanned"} account ${userId.slice(0, 8)}`,
  );
  revalidateTag(ADMIN_TAG, "max");
}

export async function setUserRole(userId: string, role: "admin" | "member") {
  const { supabase, user } = await requireAdmin();
  if (userId === user.id && role !== "admin") {
    throw new Error("You cannot remove your own admin role.");
  }

  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) throw new Error(error.message);

  await logActivity(
    supabase,
    "user",
    `${role === "admin" ? "Promoted" : "Demoted"} account ${userId.slice(0, 8)}`,
  );
  revalidateTag(ADMIN_TAG, "max");
}

export async function deleteUser(userId: string) {
  const { supabase, user } = await requireAdmin();
  if (userId === user.id) throw new Error("You cannot delete your own account.");

  let admin;
  try {
    admin = getAdminClient();
  } catch {
    throw new Error(
      "Account deletion needs SUPABASE_SERVICE_ROLE_KEY on the server. Add it to .env.local and Vercel.",
    );
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);

  await logActivity(supabase, "user", `Deleted account ${userId.slice(0, 8)}`, "permanent");
  revalidateTag(ADMIN_TAG, "max");
}

export async function setMaintenance(on: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("settings")
    .upsert({ key: "maintenance", value: on ? "on" : "off", updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);

  await logActivity(
    supabase,
    "settings",
    on ? "Maintenance mode enabled" : "Maintenance mode disabled",
  );
  revalidateTag(ADMIN_TAG, "max");
}

export async function setModStatus(slug: string, status: "published" | "hidden") {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("mods").update({ status }).eq("slug", slug);
  if (error) throw new Error(error.message);
  await logActivity(
    supabase,
    status === "hidden" ? "hide" : "publish",
    `${status === "hidden" ? "Hidden" : "Published"} ${slug}`,
  );
  revalidate();
}

export async function setModFeatured(slug: string, featured: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("mods").update({ featured }).eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function updateMod(
  slug: string,
  patch: { title?: string; version?: string; download_url?: string },
) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("mods").update(patch).eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function setSubmissionStatus(
  id: string,
  status: "approved" | "rejected" | "reviewing",
) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("submissions")
    .update({ status, reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  await logActivity(
    supabase,
    status === "approved" ? "approve" : status === "rejected" ? "reject" : "upload",
    `Submission ${id} marked ${status}`,
    "queue",
  );
  revalidate();
}

export async function setReportStatus(id: string, status: "triaged" | "closed") {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("reports").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function recordDownload(slug: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  try {
    const admin = getAdminClient();
    await admin.from("download_events").insert({ mod_slug: slug });
  } catch {
    // Counting downloads is best-effort.
  }
}
