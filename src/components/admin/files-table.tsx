"use client";

import { useMemo, useState, useTransition } from "react";
import { ArrowUpDown, Eye, EyeOff, Search, Sparkles, X } from "lucide-react";
import { useToast } from "@/components/providers";
import { CoverArt } from "@/components/ui/cover-art";
import { buttonStyles } from "@/components/ui/button";
import { useCategories } from "@/components/providers/categories-provider";
import { findCategory } from "@/data/categories";
import { setModFeatured, setModStatus, updateMod } from "@/app/admin/(dashboard)/actions";
import type { Mod } from "@/lib/types";
import { cn, formatDate, formatDownloads, formatSize } from "@/lib/utils";

type Status = "published" | "hidden";

type Row = Mod & { status: Status };

const SORTS = [
  { value: "downloads", label: "Downloads" },
  { value: "updated", label: "Recently updated" },
  { value: "az", label: "A to Z" },
  { value: "size", label: "Largest" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

export function FilesTable({ mods }: { mods: Mod[] }) {
  const toast = useToast();
  const categories = useCategories();
  const [, startTransition] = useTransition();
  const [rows, setRows] = useState<Row[]>(() =>
    mods.map((mod) => ({ ...mod, status: mod.status ?? "published" })),
  );
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<SortValue>("downloads");
  const [editing, setEditing] = useState<Row | null>(null);
  const [hiding, setHiding] = useState<Row | null>(null);

  const filtered = useMemo(() => {
    let list = [...rows];
    if (cat !== "all") list = list.filter((row) => row.category === cat);
    if (query.trim()) {
      const needle = query.toLowerCase();
      list = list.filter((row) =>
        `${row.title} ${row.creator} ${row.tags.join(" ")}`.toLowerCase().includes(needle),
      );
    }
    if (sort === "downloads") list.sort((a, b) => b.downloads - a.downloads);
    else if (sort === "updated") list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    else if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title));
    else list.sort((a, b) => b.sizeMB - a.sizeMB);
    return list;
  }, [rows, cat, query, sort]);

  const hiddenCount = rows.filter((row) => row.status === "hidden").length;
  const featuredCount = rows.filter((row) => row.featured).length;

  function confirmHide(row: Row) {
    setRows((current) =>
      current.map((item) =>
        item.slug === row.slug ? { ...item, status: "hidden" } : item,
      ),
    );
    toast(`Hidden from archive: ${row.title}`);
    setHiding(null);
    startTransition(async () => {
      try {
        await setModStatus(row.slug, "hidden");
      } catch (error) {
        toast(`Hide failed: ${(error as Error).message}`);
      }
    });
  }

  function publish(row: Row) {
    setRows((current) =>
      current.map((item) =>
        item.slug === row.slug ? { ...item, status: "published" } : item,
      ),
    );
    toast(`Back in the archive: ${row.title}`);
    startTransition(async () => {
      try {
        await setModStatus(row.slug, "published");
      } catch (error) {
        toast(`Publish failed: ${(error as Error).message}`);
      }
    });
  }

  function toggleFeatured(row: Row) {
    setRows((current) =>
      current.map((item) =>
        item.slug === row.slug ? { ...item, featured: !item.featured } : item,
      ),
    );
    toast(row.featured ? `Unfeatured: ${row.title}` : `Featured: ${row.title}`);
    startTransition(async () => {
      try {
        await setModFeatured(row.slug, !row.featured);
      } catch (error) {
        toast(`Update failed: ${(error as Error).message}`);
      }
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              <span className="text-lime">File index</span>
              <span className="h-px w-6 bg-line" aria-hidden />
              <span>
                {filtered.length} of {rows.length} shown
              </span>
            </div>
            <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
              Files on the <span className="text-outline-paper">shelves.</span>
            </h1>
            <p className="mt-3 max-w-[56ch] text-sm leading-6 text-steel">
              Search, sort, and toggle visibility. Changes are saved to the archive.
            </p>
          </div>
          <div className="flex gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            <span className="border border-line px-2.5 py-1.5">{hiddenCount} hidden</span>
            <span className="border border-line px-2.5 py-1.5">{featuredCount} featured</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-sm">
            <label htmlFor="admin-file-search" className="sr-only">
              Search files
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-steel"
              strokeWidth={1.75}
            />
            <input
              id="admin-file-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, creator, tag…"
              className="h-10 w-full border border-line bg-ink-2 pr-9 pl-9 font-mono text-[11px] uppercase tracking-[0.06em] text-fog outline-none transition-colors placeholder:text-steel/60 focus:border-lime"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 items-center justify-center text-steel transition-colors hover:text-lime"
              >
                <X className="size-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setCat("all")}
              aria-pressed={cat === "all"}
              className={cn(
                "h-9 shrink-0 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                cat === "all"
                  ? "border-lime bg-lime text-ink"
                  : "border-line text-steel hover:text-fog",
              )}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCat(category.id)}
                aria-pressed={cat === category.id}
                className={cn(
                  "h-9 shrink-0 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                  cat === category.id
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-steel hover:text-fog",
                )}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 lg:ml-auto">
            <label htmlFor="admin-sort" className="sr-only">
              Sort files
            </label>
            <div className="relative">
              <ArrowUpDown
                className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-steel"
                strokeWidth={1.5}
              />
              <select
                id="admin-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortValue)}
                className="h-9 w-full appearance-none border border-line bg-ink-2 pr-3 pl-7 font-mono text-[9px] uppercase tracking-[0.12em] text-fog outline-none transition-colors focus:border-lime lg:w-auto"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center border border-dashed border-line px-6 py-16 text-center">
          <p className="display text-6xl text-line">0</p>
          <p className="mt-4 font-display text-2xl uppercase text-fog">No files match.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCat("all");
            }}
            className={buttonStyles({ variant: "primary", size: "md", className: "mt-5" })}
          >
            Reset filters
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row) => {
            const category = findCategory(categories, row.category);
            return (
              <li
                key={row.slug}
                className={cn(
                  "glass-soft group relative flex gap-3 p-3 transition-colors",
                  row.status === "hidden" && "opacity-55",
                )}
              >
                <div className="relative hidden w-16 shrink-0 overflow-hidden border border-line sm:block">
                  <CoverArt
                    title={row.title}
                    category={category?.label ?? "File"}
                    seed={row.cover.seed}
                    pattern={row.cover.pattern}
                    palette={row.cover.palette}
                    variant={2}
                    showText={false}
                    className="aspect-[4/5] h-full w-full"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.12em]">
                    <span className="text-lime">{category?.short}</span>
                    <span className={row.status === "hidden" ? "text-signal" : "text-steel"}>
                      {row.status}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-display text-lg leading-none uppercase tracking-[-0.02em] text-fog">
                    {row.title}
                  </p>
                  <p className="mt-1 truncate font-mono text-[8px] uppercase tracking-[0.12em] text-steel/70">
                    {row.creator} / v{row.version} / {formatSize(row.sizeMB)}
                  </p>
                  <div className="mt-2 flex items-center gap-3 border-t border-line pt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                    <span>{formatDate(row.updatedAt)}</span>
                    <span className="ml-auto flex items-center gap-1 text-steel">
                      <span className="size-1 bg-steel/60" aria-hidden />
                      {formatDownloads(row.downloads)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {row.status === "published" ? (
                      <button
                        type="button"
                        onClick={() => setHiding(row)}
                        className="flex h-8 items-center gap-1.5 border border-line px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
                        aria-label={`Hide ${row.title}`}
                      >
                        <EyeOff className="size-3" strokeWidth={1.5} />
                        Hide
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => publish(row)}
                        className="flex h-8 items-center gap-1.5 border border-line px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
                        aria-label={`Publish ${row.title}`}
                      >
                        <Eye className="size-3" strokeWidth={1.5} />
                        Publish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFeatured(row)}
                      aria-pressed={Boolean(row.featured)}
                      className={cn(
                        "flex h-8 items-center gap-1.5 border px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors",
                        row.featured
                          ? "border-lime bg-lime text-ink"
                          : "border-line text-steel hover:border-lime/60 hover:text-lime",
                      )}
                      aria-label={row.featured ? `Unfeature ${row.title}` : `Feature ${row.title}`}
                    >
                      <Sparkles className="size-3" strokeWidth={1.5} />
                      Feature
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(row)}
                      className="flex h-8 items-center border border-line px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
                      aria-label={`Edit ${row.title}`}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editing.title}`}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/85 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setEditing(null);
          }}
        >
          <div className="glass-strong w-full max-w-md">
            <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              <span className="text-lime">Edit / {editing.slug}</span>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
                className="flex size-7 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:text-lime"
              >
                <X className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <p className="text-[13px] leading-5 text-steel">
                Edits the title and version in the archive.
              </p>
              <div>
                <label
                  htmlFor="edit-title"
                  className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel"
                >
                  Title
                </label>
                <input
                  id="edit-title"
                  value={editing.title}
                  onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                  className="mt-1.5 h-10 w-full border border-line bg-ink px-3 font-mono text-xs text-fog outline-none transition-colors focus:border-lime"
                />
              </div>
              <div>
                <label
                  htmlFor="edit-version"
                  className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel"
                >
                  Version
                </label>
                <input
                  id="edit-version"
                  value={editing.version}
                  onChange={(event) => setEditing({ ...editing, version: event.target.value })}
                  className="mt-1.5 h-10 w-full border border-line bg-ink px-3 font-mono text-xs text-fog outline-none transition-colors focus:border-lime"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRows((current) =>
                      current.map((item) =>
                        item.slug === editing.slug
                          ? { ...item, title: editing.title, version: editing.version }
                          : item,
                      ),
                    );
                    toast(`Saved: ${editing.title}`);
                    const saved = { title: editing.title, version: editing.version };
                    setEditing(null);
                    startTransition(async () => {
                      try {
                        await updateMod(editing.slug, saved);
                      } catch (error) {
                        toast(`Save failed: ${(error as Error).message}`);
                      }
                    });
                  }}
                  className={buttonStyles({ variant: "primary", size: "sm" })}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {hiding && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={`Confirm hiding ${hiding.title}`}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/85 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setHiding(null);
          }}
        >
          <div className="glass-strong w-full max-w-sm p-4">
            <p className="font-display text-xl uppercase tracking-[-0.02em] text-fog">
              Hide {hiding.title}?
            </p>
            <p className="mt-2 text-[13px] leading-5 text-steel">
              The file leaves the public archive until you publish it again.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHiding(null)}
                className={buttonStyles({ variant: "outline", size: "sm" })}
              >
                Keep it live
              </button>
              <button
                type="button"
                onClick={() => confirmHide(hiding)}
                className={buttonStyles({ variant: "light", size: "sm" })}
              >
                Hide file
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
