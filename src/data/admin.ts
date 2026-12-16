import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  getMods,
  hasSupabaseEnv,
  isMissingTable,
  toMod,
  type ModRow,
} from "@/data/mods";
import { getCategories } from "@/data/category-queries";
import { PLATFORMS } from "@/data/categories";
import type {
  AdminActivity,
  AdminReport,
  AdminSubmission,
  Profile,
  SubmissionStatus,
} from "@/lib/types";

export const ADMIN_TAG = "admin";

/** Placeholder storage meter until builds are hosted in a bucket. */
export const storage = { usedGB: 0, quotaGB: 40 };

export async function getAdminStats() {
  const supabase = await createClient();
  const mods = await getMods();

  const [{ data: submissions }, { data: reports }, { data: profiles }] = await Promise.all([
    supabase.from("submissions").select("status"),
    supabase.from("reports").select("status"),
    supabase.from("profiles").select("id"),
  ]);

  const pending = (submissions ?? []).filter((item) => item.status === "pending").length;
  const reviewing = (submissions ?? []).filter((item) => item.status === "reviewing").length;
  const openReports = (reports ?? []).filter((item) => item.status === "open").length;

  return {
    files: mods.length,
    downloads: mods.reduce((sum, mod) => sum + mod.downloads, 0),
    creators: new Set(mods.map((mod) => mod.creator)).size,
    accounts: (profiles ?? []).length,
    featured: mods.filter((mod) => mod.featured).length,
    pending,
    reviewing,
    openReports,
  };
}

/** Sidebar counters. Kept cheap: two head-only count queries. */
export async function getAdminCounts() {
  if (!hasSupabaseEnv()) return { files: 0, users: 0, categories: 0 };

  try {
    const supabase = await createClient();
    const [files, users, categories] = await Promise.all([
      supabase.from("mods").select("slug", { count: "exact", head: true }),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]);
    return {
      files: files.count ?? 0,
      users: users.count ?? 0,
      categories: categories.count ?? 0,
    };
  } catch {
    return { files: 0, users: 0, categories: 0 };
  }
}

/** Weekly downloads for the last 12 weeks, newest last. */
export async function getDownloadTrend() {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - 12 * 7);
  const { data, error } = await supabase
    .from("download_events")
    .select("occurred_at")
    .gte("occurred_at", since.toISOString());

  if (error && !isMissingTable(error)) throw new Error(`getDownloadTrend: ${error.message}`);

  const buckets = Array.from({ length: 12 }, (_, index) => ({
    week: `W${String(index + 1).padStart(2, "0")}`,
    value: 0,
  }));

  const start = since.getTime();
  for (const event of data ?? []) {
    const offset = new Date(event.occurred_at).getTime() - start;
    const week = Math.min(Math.floor(offset / (7 * 24 * 60 * 60 * 1000)), 11);
    if (week >= 0) buckets[week].value += 1;
  }

  return buckets;
}

export async function getCategoryShare() {
  const [categories, mods] = await Promise.all([getCategories(), getMods()]);
  return categories
    .map((category) => {
      const shelf = mods.filter((mod) => mod.category === category.id);
      return {
        id: category.id,
        label: category.label,
        short: category.short,
        files: shelf.length,
        downloads: shelf.reduce((sum, mod) => sum + mod.downloads, 0),
      };
    })
    .sort((a, b) => b.downloads - a.downloads);
}

export async function getPlatformShare() {
  const mods = await getMods();
  return PLATFORMS.map((platform) => ({
    platform,
    files: mods.filter((mod) => mod.platforms.includes(platform)).length,
  })).sort((a, b) => b.files - a.files);
}

export async function getTopFiles(limit = 5) {
  const mods = await getMods();
  return [...mods].sort((a, b) => b.downloads - a.downloads).slice(0, limit);
}

export async function getSubmissions(): Promise<AdminSubmission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error && !isMissingTable(error)) throw new Error(`getSubmissions: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    creator: row.creator,
    category: row.category_id,
    platforms: row.platforms ?? [],
    sizeMB: Number(row.size_mb),
    submittedAt: String(row.submitted_at).slice(0, 10),
    status: row.status as SubmissionStatus,
    note: row.note ?? "",
  }));
}

export async function getSubmissionCounts() {
  const submissions = await getSubmissions();
  return submissions.reduce<Record<SubmissionStatus, number>>(
    (counts, submission) => {
      counts[submission.status] += 1;
      return counts;
    },
    { pending: 0, reviewing: 0, approved: 0, rejected: 0 },
  );
}

export async function getReports(): Promise<AdminReport[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .order("opened_at", { ascending: false });

  if (error && !isMissingTable(error)) throw new Error(`getReports: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    modSlug: row.mod_slug,
    reason: row.reason,
    openedAt: String(row.opened_at).slice(0, 10),
    status: row.status,
  }));
}

export async function getActivity(): Promise<AdminActivity[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("activity")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error && !isMissingTable(error)) throw new Error(`getActivity: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    kind: row.kind,
    message: row.message,
    meta: row.meta ?? "",
    at: String(row.created_at).slice(0, 16).replace("T", " "),
    actor: row.actor ?? "system",
  }));
}

export async function getFilesForAdmin() {
  if (!hasSupabaseEnv()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("mods").select("*").order("title");
  if (error) {
    if (isMissingTable(error)) return [];
    throw new Error(`getFilesForAdmin: ${error.message}`);
  }
  return ((data ?? []) as ModRow[]).map(toMod);
}

/** Every profile, for the users screen. Admin RLS allows the full list. */
export async function getProfiles(): Promise<Profile[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, role, banned, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTable(error)) return [];
    throw new Error(`getProfiles: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role === "admin" ? "admin" : "member",
    banned: Boolean(row.banned),
    createdAt: String(row.created_at).slice(0, 10),
  }));
}

export type SiteSettings = Record<string, string>;

/** Settings as a key/value map. */
export async function getSettings(): Promise<SiteSettings> {
  if (!hasSupabaseEnv()) return {};
  const supabase = await createClient();
  const { data, error } = await supabase.from("settings").select("key, value");
  if (error) {
    if (isMissingTable(error)) return {};
    throw new Error(`getSettings: ${error.message}`);
  }
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
}
