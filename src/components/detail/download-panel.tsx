"use client";

import { FileCheck2, Fingerprint, ShieldCheck } from "lucide-react";
import { Badge, StatusDot } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { PlatformChips } from "@/components/ui/platform-chips";
import { useCategory } from "@/components/providers/categories-provider";
import type { Mod } from "@/lib/types";
import {
  demoHash,
  formatDate,
  formatDownloads,
  formatSize,
} from "@/lib/utils";
import { DownloadAction } from "@/components/detail/download-action";

export function DownloadPanel({ mod }: { mod: Mod }) {
  const hash = demoHash(`${mod.slug}:${mod.version}`);
  const category = useCategory(mod.category);

  return (
    <div className="border border-line bg-ink-2">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        <span className="flex items-center gap-2 text-lime">
          <StatusDot className="animate-soft-pulse" />
          File receipt
        </span>
        <span>FILE RECEIPT</span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              Current build
            </p>
            <p className="mt-1.5 font-display text-3xl font-semibold uppercase leading-none tracking-[-0.035em] text-fog">
              v{mod.version}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">Size</p>
            <p className="mt-1.5 font-mono text-sm text-fog">{formatSize(mod.sizeMB)}</p>
          </div>
        </div>

        <DownloadAction mod={mod} className="mt-5 w-full justify-between" />
        <p className="mt-2 font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/60">
          {mod.downloadUrl
            ? "Opens the external host in a new tab"
            : "Plain-text manifest, not the build itself"}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-px border border-line bg-line">
          <div className="bg-ink-2 p-3">
            <dt className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
              Downloads
            </dt>
            <dd className="mt-1 font-mono text-xs text-fog">{formatDownloads(mod.downloads)}</dd>
          </div>
          <div className="bg-ink-2 p-3">
            <dt className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
              Updated
            </dt>
            <dd className="mt-1 font-mono text-xs text-fog">{formatDate(mod.updatedAt)}</dd>
          </div>
          <div className="bg-ink-2 p-3">
            <dt className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
              Category
            </dt>
            <dd className="mt-1 font-mono text-xs text-fog">{category?.label ?? "File"}</dd>
          </div>
          <div className="bg-ink-2 p-3">
            <dt className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
              Versions kept
            </dt>
            <dd className="mt-1 font-mono text-xs text-fog">
              {String(mod.versions.length).padStart(2, "0")}
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
              <Fingerprint className="size-3.5" strokeWidth={1.5} />
              SHA-256
            </p>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-lime">
              <ShieldCheck className="size-3.5" strokeWidth={1.5} />
              Match
            </span>
          </div>
          <div className="mt-2 border border-line bg-ink p-2.5">
            <p className="font-mono text-[9px] leading-5 break-all text-steel">{hash}</p>
            <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
              <span className="font-mono text-[8px] uppercase tracking-[0.11em] text-steel/60">
                Per-release hash
              </span>
              <CopyButton value={hash} label="Copy hash" />
            </div>
          </div>
        </div>

        <div className="mt-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
            Platforms
          </p>
          <PlatformChips platforms={mod.platforms} className="mt-2" />
        </div>

        <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
          {[
            "Archive structure checked",
            "No bundled installers",
            "Rollback version kept",
          ].map((check) => (
            <li key={check} className="flex items-center gap-2.5 text-xs text-steel">
              <FileCheck2 className="size-3.5 shrink-0 text-lime" strokeWidth={1.5} />
              {check}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <Badge tone="outline">Checked by hand</Badge>
        <span className="font-mono text-[8px] uppercase tracking-[0.11em] text-steel/60">
          Manifest first
        </span>
      </div>
    </div>
  );
}

export function MobileDownloadBar({ mod }: { mod: Mod }) {
  return (
    <div
      data-mobile-download-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 backdrop-blur-xl lg:hidden"
    >
      <div className="flex items-center gap-3 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            {mod.creator} / v{mod.version}
          </p>
          <p className="mt-0.5 truncate font-display text-base font-semibold uppercase leading-none tracking-[-0.02em] text-fog">
            {mod.title}
          </p>
        </div>
        <DownloadAction mod={mod} size="md" label="Download" className="shrink-0" />
      </div>
    </div>
  );
}
