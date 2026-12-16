"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Expand,
  X,
} from "lucide-react";
import { CoverArt } from "@/components/ui/cover-art";
import { StatusDot } from "@/components/ui/badge";
import type { Mod } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useCategory } from "@/components/providers/categories-provider";

const VARIANTS = [0, 1, 2, 3];

export function Gallery({ mod }: { mod: Mod }) {
  const category = useCategory(mod.category);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  function step(direction: number) {
    setActive((current) => (current + direction + VARIANTS.length) % VARIANTS.length);
  }

  return (
    <div>
      <div className="relative">
        <div className="flex items-center justify-between gap-3 border border-line bg-ink-2 px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="flex items-center gap-2 text-lime">
            <StatusDot className="animate-soft-pulse" />
            Cover plate / {String(active + 1).padStart(2, "0")}
          </span>
          <span className="flex items-center gap-3">
            <span>{category?.short ?? "FILE"} / RECEIPT</span>
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="flex size-9 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:bg-lime hover:text-ink"
              aria-label="Expand cover art"
            >
              <Expand className="size-3.5" strokeWidth={1.75} />
            </button>
          </span>
        </div>

        <div className="relative -mt-px overflow-hidden border border-line">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <CoverArt
                title={mod.title}
                category={category?.label ?? "File"}
                seed={mod.cover.seed}
                pattern={mod.cover.pattern}
                palette={mod.cover.palette}
                variant={VARIANTS[active]}
                meta={`v${mod.version} / ${category?.label ?? "File"}`}
                className="aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/5]"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-2">
        {VARIANTS.map((variant) => (
          <button
            key={variant}
            type="button"
            onClick={() => setActive(variant)}
            aria-label={`Show cover variant ${variant + 1}`}
            aria-pressed={active === variant}
            className={cn(
              "relative overflow-hidden border transition-colors",
              active === variant
                ? "border-lime"
                : "border-line opacity-65 hover:border-steel hover:opacity-100",
            )}
          >
            <CoverArt
              title={mod.title}
              category={category?.label ?? "File"}
              seed={mod.cover.seed}
              pattern={mod.cover.pattern}
              palette={mod.cover.palette}
              variant={variant}
              showText={false}
              ariaLabel={`${mod.title} cover variant ${variant + 1}`}
              className="aspect-[4/5] w-full"
            />
            <span
              className={cn(
                "absolute inset-x-0 bottom-0 py-0.5 text-center font-mono text-[8px] tracking-[0.1em]",
                active === variant ? "bg-lime text-ink" : "bg-ink/80 text-steel",
              )}
            >
              {String(variant + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
        <span>Generated cover / 04 plates</span>
        <span>Click a plate to inspect</span>
      </div>

      <Dialog.Root open={lightbox} onOpenChange={setLightbox}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[95] bg-ink/92 backdrop-blur-md" />
          <Dialog.Content className="fixed inset-0 z-[96] flex flex-col overflow-y-auto p-4 outline-none sm:p-8">
            <Dialog.Title className="sr-only">{mod.title} cover art</Dialog.Title>
            <Dialog.Description className="sr-only">
              Full-size generative cover art for {mod.title}. Use the arrow buttons to change
              plate, then close to return to the file.
            </Dialog.Description>

            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                Cover plate / {String(active + 1).padStart(2, "0")} of 04
              </span>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center border border-line text-fog transition-colors hover:border-lime hover:text-lime"
                  aria-label="Close cover art"
                >
                  <X className="size-4" strokeWidth={1.75} />
                </button>
              </Dialog.Close>
            </div>

            <div className="mx-auto mt-4 flex w-full max-w-5xl flex-1 items-center justify-center">
              <div className="relative w-full max-w-[560px]">
                <CoverArt
                  title={mod.title}
                  category={category?.label ?? "File"}
                  seed={mod.cover.seed}
                  pattern={mod.cover.pattern}
                  palette={mod.cover.palette}
                  variant={VARIANTS[active]}
                  meta={`v${mod.version} / ${category?.label ?? "File"}`}
                  className="aspect-[4/5] w-full border border-line shadow-[0_40px_120px_rgba(0,0,0,0.6)]"
                />
              </div>
            </div>

            <div className="mx-auto mt-6 flex w-full max-w-5xl items-center justify-between gap-4 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => step(-1)}
                className="flex h-10 items-center gap-2 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
              >
                <ArrowLeft className="size-3.5" strokeWidth={1.75} />
                Previous
              </button>
              <div className="flex items-center gap-2">
                {VARIANTS.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setActive(variant)}
                    aria-label={`Show cover variant ${variant + 1}`}
                    aria-pressed={active === variant}
                    className={cn(
                      "size-2 transition-colors",
                      active === variant ? "bg-lime" : "bg-line hover:bg-steel",
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => step(1)}
                className="flex h-10 items-center gap-2 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
              >
                Next
                <ArrowRight className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
