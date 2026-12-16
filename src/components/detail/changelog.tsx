"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown, FileDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import type { Mod } from "@/lib/types";
import { demoHash, formatDate, formatSize } from "@/lib/utils";

export function Changelog({ mod }: { mod: Mod }) {
  return (
    <Accordion.Root
      type="single"
      collapsible
      defaultValue={mod.versions[0]?.version}
      className="border-t border-line"
    >
      {mod.versions.map((entry, index) => {
        const hash = demoHash(`${mod.slug}:${entry.version}`);
        return (
          <Accordion.Item
            key={entry.version}
            value={entry.version}
            className="border-b border-line"
          >
            <Accordion.Header>
              <Accordion.Trigger className="group flex w-full items-center gap-4 py-5 text-left">
                <span className="w-7 shrink-0 font-mono text-[9px] tracking-[0.12em] text-steel">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-xl font-semibold uppercase leading-none tracking-[-0.02em] text-fog transition-colors group-hover:text-lime sm:text-2xl">
                      v{entry.version}
                    </span>
                    {index === 0 && <Badge tone="lime">CURRENT</Badge>}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-steel">
                    <span>{formatDate(entry.date)}</span>
                    <span aria-hidden>·</span>
                    <span>{formatSize(entry.sizeMB)}</span>
                    <span aria-hidden>·</span>
                    <span>{entry.notes.length} changes</span>
                  </span>
                </span>
                <span className="flex size-9 shrink-0 items-center justify-center border border-line text-steel transition-colors group-hover:border-lime group-hover:text-lime">
                  <ChevronDown
                    className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-180"
                    strokeWidth={1.5}
                  />
                </span>
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Content className="accordion-content">
              <div className="pb-6 pl-0 sm:pl-11">
                <ul className="space-y-3">
                  {entry.notes.map((note) => (
                    <li key={note} className="flex gap-3 text-sm leading-6 text-steel">
                      <span className="mt-2.5 size-1 shrink-0 bg-lime" aria-hidden />
                      {note}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-line bg-ink-2 px-3 py-2.5">
                  <span className="flex min-w-0 items-center gap-2 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">
                    <FileDown className="size-3 shrink-0" strokeWidth={1.5} />
                    <span className="truncate normal-case tracking-normal">{hash}</span>
                  </span>
                  <CopyButton value={hash} label="Copy hash" />
                </div>
              </div>
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );
}
