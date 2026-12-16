"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ChevronDown,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ModCard } from "@/components/catalog/mod-card";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { useCategories } from "@/components/providers/categories-provider";
import type { Collection, Mod, Platform } from "@/lib/types";
import { cn } from "@/lib/utils";

const PLATFORMS: Platform[] = ["Windows", "Android", "macOS", "Linux", "Steam Deck"];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "downloads", label: "Most downloaded" },
  { value: "newest", label: "Newest" },
  { value: "az", label: "A — Z" },
];

function SelectControl({
  value,
  onChange,
  label,
  options,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  options: { value: string; label: string }[];
  id: string;
}) {
  return (
    <div className="relative flex h-10 items-center border border-line bg-ink">
      <label
        htmlFor={id}
        className="border-r border-line px-3 font-mono text-[8px] uppercase tracking-[0.14em] text-steel"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full appearance-none bg-transparent pr-8 pl-3 font-mono text-[9px] uppercase tracking-[0.12em] text-fog outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-ink text-fog">
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-3 text-steel"
        strokeWidth={1.5}
      />
    </div>
  );
}

function CatalogResults({
  results,
  view,
  q,
  sort,
  hasFilters,
  clearAll,
}: {
  results: Mod[];
  view: "grid" | "list";
  q: string;
  sort: string;
  hasFilters: boolean;
  clearAll: () => void;
}) {
  const [visible, setVisible] = useState(9);
  const shown = results.slice(0, visible);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <p
          className="font-mono text-[9px] uppercase tracking-[0.13em] text-steel"
          aria-live="polite"
        >
          Showing <span className="text-fog">{shown.length}</span> of{" "}
          <span className="text-fog">{results.length}</span> files
          {q && <span className="text-lime"> / “{q}”</span>}
        </p>
        <div className="flex items-center gap-3 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
          <span>Sorted by {SORTS.find((item) => item.value === sort)?.label}</span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-lime transition-colors hover:text-signal"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="flex min-h-[46vh] flex-col items-center justify-center border border-dashed border-line px-6 py-16 text-center">
          <span className="font-display text-[clamp(5rem,14vw,11rem)] leading-none tracking-[-0.06em] text-line">
            0
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold uppercase tracking-[-0.03em] text-fog">
            Nothing matches that.
          </h2>
          <p className="mt-3 max-w-[36ch] text-sm leading-6 text-steel">
            Loosen a platform filter or clear the search. The archive is small on purpose.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className={`${buttonStyles({ variant: "primary", size: "md" })} mt-6`}
          >
            Clear all filters
            <X className="size-3.5" strokeWidth={2} />
          </button>
        </div>
      ) : view === "grid" ? (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            layout
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
          >
            {shown.map((mod) => (
              <motion.div
                key={mod.slug}
                layout
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <ModCard mod={mod} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div layout className="border-t border-line">
            {shown.map((mod) => (
              <motion.div
                key={mod.slug}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ModCard mod={mod} view="list" />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {visible < results.length && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => setVisible((count) => count + 8)}
            className={buttonStyles({
              variant: "outline",
              size: "md",
              className: "min-w-[220px]",
            })}
          >
            Load more files
            <ArrowDown className="size-3.5" strokeWidth={1.75} />
          </button>
          <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            {results.length - visible} files remaining
          </span>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
        <span>End of the current index</span>
        <Link href="/#submit" className="text-lime transition-colors hover:text-signal">
          Submit a build →
        </Link>
      </div>
    </>
  );
}

export function BrowseClient({
  mods,
  categoryCounts,
  collections,
}: {
  mods: Mod[];
  categoryCounts: Record<string, number>;
  collections: Collection[];
}) {
  const categories = useCategories();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const cat = searchParams.get("cat") ?? "all";
  const sort = searchParams.get("sort") ?? "featured";
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const collectionSlug = searchParams.get("collection") ?? "";
  const platforms = (searchParams.get("platform") ?? "")
    .split(",")
    .filter((value): value is Platform => PLATFORMS.includes(value as Platform));

  const [query, setQuery] = useState(q);
  const [syncedQuery, setSyncedQuery] = useState(q);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const collection = collectionSlug
    ? collections.find((item) => item.slug === collectionSlug)
    : undefined;

  // Keep the input in step with URL changes (back button, chips, cleared
  // search) without an extra effect round-trip.
  if (q !== syncedQuery) {
    setSyncedQuery(q);
    setQuery(q);
  }

  const updateParams = useCallback(
    (next: URLSearchParams) => {
      const string = next.toString();
      router.replace(string ? `${pathname}?${string}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (!value || (key === "cat" && value === "all") || (key === "view" && value === "grid")) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      updateParams(next);
    },
    [searchParams, updateParams],
  );

  const togglePlatform = useCallback(
    (platform: Platform) => {
      const next = new URLSearchParams(searchParams.toString());
      const current = new Set(platforms);
      if (current.has(platform)) current.delete(platform);
      else current.add(platform);
      const value = Array.from(current).join(",");
      if (value) next.set("platform", value);
      else next.delete("platform");
      updateParams(next);
    },
    [platforms, searchParams, updateParams],
  );

  const clearAll = useCallback(() => {
    setFiltersOpen(false);
    router.replace(pathname, { scroll: false });
  }, [pathname, router, setFiltersOpen]);

  useEffect(() => {
    if (query === q) return;
    const timer = window.setTimeout(() => setParam("q", query.trim()), 240);
    return () => window.clearTimeout(timer);
  }, [q, query, setParam]);

  const filtered = useMemo(() => {
    let list = [...mods];

    if (collection) {
      list = list.filter((mod) => collection.modSlugs.includes(mod.slug));
    }
    if (cat !== "all") {
      list = list.filter((mod) => mod.category === cat);
    }
    if (platforms.length > 0) {
      list = list.filter((mod) =>
        mod.platforms.some((platform) => platforms.includes(platform)),
      );
    }
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter((mod) => {
        const haystack = `${mod.title} ${mod.creator} ${mod.tags.join(" ")} ${mod.category}`.toLowerCase();
        return haystack.includes(needle);
      });
    }

    if (sort === "downloads") {
      list.sort((a, b) => b.downloads - a.downloads);
    } else if (sort === "newest") {
      list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } else if (sort === "az") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          b.downloads - a.downloads,
      );
    }

    return list;
  }, [cat, collection, mods, platforms, q, sort]);

  const filterSignature = `${q}|${cat}|${platforms.join(",")}|${sort}|${collectionSlug}`;
  const hasFilters =
    Boolean(q) || cat !== "all" || platforms.length > 0 || Boolean(collectionSlug);
  const activeCount = platforms.length + (cat !== "all" ? 1 : 0) + (q ? 1 : 0) + (collectionSlug ? 1 : 0);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" aria-hidden />
        <div className="wrap relative pt-12 pb-10 sm:pt-16 sm:pb-12">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="lime">THE ARCHIVE / 2026</Badge>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              {mods.length} files / {categories.length} categories /{" "}
              {new Set(mods.map((mod) => mod.creator)).size} creators
            </span>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="display text-[clamp(3rem,7.5vw,7rem)] text-fog">
                Find your next <span className="text-outline-paper">install.</span>
              </h1>
              <p className="mt-5 max-w-[52ch] text-sm leading-6 text-steel sm:text-base sm:leading-7">
                Search the whole archive, filter by shelf and platform, then open the file
                receipt. No account, no redirect maze.
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <div className="border border-line bg-ink-2 p-3">
                <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                  <span>Index status</span>
                  <span className="flex items-center gap-1.5 text-lime">
                    <span className="size-1.5 animate-soft-pulse bg-lime" aria-hidden />
                    LIVE
                  </span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-4">
                  <span className="font-display text-4xl font-semibold leading-none tracking-[-0.04em] text-fog">
                    {mods.length}
                  </span>
                  <span className="font-mono text-[8px] uppercase leading-4 tracking-[0.12em] text-steel">
                    Live files
                    <br />
                    every hash checked
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-8">
            <label htmlFor="archive-search" className="sr-only">
              Search the archive
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-lime"
              strokeWidth={1.75}
            />
            <input
              id="archive-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search files, creators, tags…"
              className="h-14 w-full border border-line bg-ink-2 pr-12 pl-12 font-mono text-xs uppercase tracking-[0.08em] text-fog outline-none transition-colors placeholder:text-steel/60 focus:border-lime sm:h-16 sm:pr-24 sm:text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setParam("q", "");
                }}
                className="absolute top-1/2 right-4 flex size-8 -translate-y-1/2 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:text-lime"
                aria-label="Clear search"
              >
                <X className="size-3.5" strokeWidth={1.75} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 border border-line px-2 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-steel sm:block">
                /
              </kbd>
            )}
          </div>
        </div>
      </section>

      <div className="sticky top-[var(--header-h)] z-30 border-b border-line bg-ink/95 backdrop-blur-xl">
        <div className="wrap py-3">
          <div className="flex items-center gap-3">
            <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setParam("cat", "all")}
                aria-pressed={cat === "all"}
                className={cn(
                  "h-9 shrink-0 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                  cat === "all"
                    ? "border-lime bg-lime text-ink"
                    : "border-line text-steel hover:border-lime/50 hover:text-fog",
                )}
              >
                All <span className="ml-1 opacity-60">{mods.length}</span>
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setParam("cat", category.id)}
                  aria-pressed={cat === category.id}
                  className={cn(
                    "h-9 shrink-0 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                    cat === category.id
                      ? "border-lime bg-lime text-ink"
                      : "border-line text-steel hover:border-lime/50 hover:text-fog",
                  )}
                >
                  {category.label}
                  <span className="ml-1 opacity-60">{categoryCounts[category.id] ?? 0}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors lg:hidden",
                filtersOpen || activeCount > 0
                  ? "border-lime text-lime"
                  : "border-line text-steel",
              )}
            >
              <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
              Filters
              {activeCount > 0 && (
                <span className="flex size-4 items-center justify-center bg-lime text-[8px] text-ink">
                  {activeCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 lg:flex">
              <SelectControl
                id="sort-desktop"
                label="Sort"
                value={sort}
                onChange={(value) => setParam("sort", value)}
                options={SORTS}
              />
              <div className="flex h-10 items-center border border-line">
                <button
                  type="button"
                  onClick={() => setParam("view", "grid")}
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={cn(
                    "flex size-9 items-center justify-center transition-colors",
                    view === "grid" ? "bg-lime text-ink" : "text-steel hover:text-fog",
                  )}
                >
                  <LayoutGrid className="size-3.5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setParam("view", "list")}
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={cn(
                    "flex size-9 items-center justify-center transition-colors",
                    view === "list" ? "bg-lime text-ink" : "text-steel hover:text-fog",
                  )}
                >
                  <List className="size-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>

          <div
            className={cn(
              "mt-3 border-t border-line pt-3 lg:block",
              filtersOpen ? "block" : "hidden",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-2 font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                  Platform
                </span>
                {PLATFORMS.map((platform) => {
                  const active = platforms.includes(platform);
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => togglePlatform(platform)}
                      aria-pressed={active}
                      className={cn(
                        "h-7 border px-2 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors",
                        active
                          ? "border-lime bg-lime text-ink"
                          : "border-line text-steel hover:border-lime/50 hover:text-fog",
                      )}
                    >
                      {platform}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="lg:hidden">
                  <SelectControl
                    id="sort-mobile"
                    label="Sort"
                    value={sort}
                    onChange={(value) => setParam("sort", value)}
                    options={SORTS}
                  />
                </div>
                <div className="flex h-10 items-center border border-line lg:hidden">
                  <button
                    type="button"
                    onClick={() => setParam("view", "grid")}
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={cn(
                      "flex size-9 items-center justify-center transition-colors",
                      view === "grid" ? "bg-lime text-ink" : "text-steel",
                    )}
                  >
                    <LayoutGrid className="size-3.5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setParam("view", "list")}
                    aria-label="List view"
                    aria-pressed={view === "list"}
                    className={cn(
                      "flex size-9 items-center justify-center transition-colors",
                      view === "list" ? "bg-lime text-ink" : "text-steel",
                    )}
                  >
                    <List className="size-3.5" strokeWidth={1.5} />
                  </button>
                </div>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="flex h-10 items-center gap-2 border border-line px-3 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-signal hover:text-signal"
                  >
                    <X className="size-3" strokeWidth={1.75} />
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="section pt-8 sm:pt-10">
        <div className="wrap">
          {collection && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-line bg-ink-2 p-4">
              <div className="flex items-center gap-3">
                <Badge tone="lime">COLLECTION</Badge>
                <div>
                  <p className="font-display text-xl font-semibold uppercase leading-none tracking-[-0.02em] text-fog">
                    {collection.title}
                  </p>
                  <p className="mt-1 text-xs text-steel">{collection.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setParam("collection", "")}
                className="flex items-center gap-2 border border-line px-3 py-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
              >
                <X className="size-3" strokeWidth={1.75} />
                Clear collection
              </button>
            </div>
          )}

          <CatalogResults
            key={filterSignature}
            results={filtered}
            view={view}
            q={q}
            sort={sort}
            hasFilters={hasFilters}
            clearAll={clearAll}
          />
        </div>
      </section>
    </div>
  );
}
