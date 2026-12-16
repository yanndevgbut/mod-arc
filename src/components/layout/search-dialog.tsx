"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Command,
  CornerDownLeft,
  FileDown,
  Folder,
  Search,
  X,
} from "lucide-react";
import { useCategories } from "@/components/providers/categories-provider";
import type { Collection, Mod } from "@/lib/types";
import { cn } from "@/lib/utils";

type SearchItem = {
  id: string;
  type: "file" | "category" | "collection" | "page";
  label: string;
  detail: string;
  href: string;
  meta?: string;
};

const PAGES: SearchItem[] = [
  {
    id: "page-archive",
    type: "page",
    label: "The archive",
    detail: "Browse every file",
    href: "/browse",
  },
  {
    id: "page-ritual",
    type: "page",
    label: "How files are checked",
    detail: "Scan, hash, install",
    href: "/#ritual",
  },
  {
    id: "page-submit",
    type: "page",
    label: "Submit a build",
    detail: "Send a file to the archive",
    href: "/#submit",
  },
];

export function SearchDialog({
  open,
  onOpenChange,
  mods,
  collections,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mods: Mod[];
  collections: Collection[];
}) {
  const router = useRouter();
  const categories = useCategories();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SearchItem[]>(
    () => [
      ...mods.map((mod) => ({
        id: `file-${mod.slug}`,
        type: "file" as const,
        label: mod.title,
        detail: `${categories.find((category) => category.id === mod.category)?.label ?? "File"} · ${mod.creator}`,
        href: `/mod/${mod.slug}`,
        meta: `v${mod.version}`,
      })),
      ...categories.map((category) => ({
        id: `category-${category.id}`,
        type: "category" as const,
        label: category.label,
        detail: category.description,
        href: `/browse?cat=${category.id}`,
        meta: `${mods.filter((mod) => mod.category === category.id).length} files`,
      })),
      ...collections.map((collection) => ({
        id: `collection-${collection.slug}`,
        type: "collection" as const,
        label: collection.title,
        detail: collection.description,
        href: `/browse?collection=${collection.slug}`,
        meta: `${collection.modSlugs.length} files`,
      })),
      ...PAGES,
    ],
    [collections, categories, mods],
  );

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return [
        ...mods
          .filter((mod) => mod.featured)
          .slice(0, 3)
          .map<SearchItem>((mod) => ({
            id: `file-${mod.slug}`,
            type: "file",
            label: mod.title,
            detail: `${categories.find((category) => category.id === mod.category)?.label ?? "File"} · ${mod.creator}`,
            href: `/mod/${mod.slug}`,
            meta: `v${mod.version}`,
          })),
        ...PAGES.slice(0, 2),
      ];
    }

    return allItems
      .map((item) => {
        const haystack = `${item.label} ${item.detail} ${item.meta ?? ""}`.toLowerCase();
        if (!haystack.includes(normalized)) return null;
        const startsWith = item.label.toLowerCase().startsWith(normalized);
        return { item, score: startsWith ? 2 : 1 };
      })
      .filter((entry): entry is { item: SearchItem; score: number } => entry !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 9)
      .map((entry) => entry.item);
  }, [allItems, categories, mods, query]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setQuery("");
      setActive(0);
    }
    onOpenChange(next);
  }

  function updateQuery(value: string) {
    setQuery(value);
    setActive(0);
  }

  function go(item: SearchItem | undefined) {
    if (!item) return;
    handleOpenChange(false);
    router.push(item.href);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (results.length === 0 ? 0 : (index + 1) % results.length));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) =>
        results.length === 0 ? 0 : (index - 1 + results.length) % results.length,
      );
    }
    if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/80 backdrop-blur-[6px] data-[state=open]:animate-none" />
        <Dialog.Content
          className="fixed top-[10vh] left-1/2 z-[91] w-[min(680px,calc(100vw-24px))] -translate-x-1/2 glass-strong shadow-[0_32px_120px_rgba(0,0,0,0.65)] outline-none"
          aria-describedby="search-description"
        >
          <Dialog.Title className="sr-only">Search the archive</Dialog.Title>
          <Dialog.Description id="search-description" className="sr-only">
            Search files, categories, collections, and pages. Use the arrow keys to move and
            Enter to open a result.
          </Dialog.Description>

          <div className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-5">
            <Search className="size-4 shrink-0 text-lime" strokeWidth={1.75} />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search files, categories, creators…"
              className="h-8 w-full bg-transparent font-mono text-xs uppercase tracking-[0.08em] text-fog outline-none placeholder:text-steel/70"
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="search-results"
              aria-activedescendant={results[active] ? `search-${results[active].id}` : undefined}
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex size-8 shrink-0 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:text-lime"
              aria-label="Close search"
            >
              <X className="size-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div id="search-results" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="flex flex-col items-start gap-3 px-4 py-10">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
                  ZERO RESULTS
                </span>
                <p className="font-display text-2xl text-fog">Nothing matches that.</p>
                <button
                  type="button"
                  onClick={() => updateQuery("")}
                  className="border-b border-line pb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-lime"
                >
                  Clear search
                </button>
              </div>
            ) : (
              results.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  id={`search-${item.id}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-3 text-left transition-colors",
                    index === active ? "bg-lime text-ink" : "text-fog hover:bg-ink-3",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center border",
                      index === active ? "border-ink/25" : "border-line",
                    )}
                  >
                    {item.type === "file" ? (
                      <FileDown className="size-3.5" strokeWidth={1.75} />
                    ) : item.type === "category" || item.type === "collection" ? (
                      <Folder className="size-3.5" strokeWidth={1.75} />
                    ) : (
                      <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.label}</span>
                    <span
                      className={cn(
                        "mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[0.1em]",
                        index === active ? "text-ink/65" : "text-steel",
                      )}
                    >
                      {item.detail}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 font-mono text-[9px] uppercase tracking-[0.12em]",
                      index === active ? "text-ink/65" : "text-steel",
                    )}
                  >
                    {item.meta}
                  </span>
                  {index === active && (
                    <CornerDownLeft className="size-3.5 shrink-0" strokeWidth={1.75} />
                  )}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-steel sm:px-5">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Command className="size-3" strokeWidth={1.75} />K to open
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <ArrowUpRight className="size-3" strokeWidth={1.75} />
                Arrow keys to move
              </span>
            </div>
            <span>Esc to close</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SearchShortcutButton({
  onClick,
  compact = false,
}: {
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex items-center border border-line text-steel transition-colors hover:border-lime hover:text-lime",
        compact ? "size-10 justify-center" : "h-10 gap-3 px-3",
      )}
      aria-label="Search the archive"
    >
      <Search className="size-3.5" strokeWidth={1.75} />
      {!compact && (
        <>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em]">Search</span>
          <kbd className="ml-3 border border-line px-1.5 py-0.5 font-mono text-[8px] tracking-[0.08em] text-steel group-hover:border-lime/40 group-hover:text-lime">
            ⌘K
          </kbd>
        </>
      )}
    </button>
  );
}
