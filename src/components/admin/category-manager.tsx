"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Disc3,
  Gamepad2,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Smartphone,
  Trash2,
  Wrench,
} from "lucide-react";
import {
  createCategory,
  deleteCategory,
  type FormState,
} from "@/app/admin/(dashboard)/actions";
import { useToast } from "@/components/providers";
import { buttonStyles } from "@/components/ui/button";
import { CATEGORY_ICONS } from "@/data/categories";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: FormState = { status: "idle", message: "" };

const ICONS = {
  gamepad: Gamepad2,
  smartphone: Smartphone,
  wrench: Wrench,
  disc: Disc3,
  image: ImageIcon,
  save: Save,
} satisfies Record<Category["icon"], typeof Gamepad2>;

const inputClass =
  "mt-1.5 h-10 w-full border border-line bg-ink px-3 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime";

export function CategoryManager({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, formAction, pending] = useActionState(createCategory, initialState);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  function remove(id: string) {
    startDelete(async () => {
      try {
        await deleteCategory(id);
        toast(`Category deleted: ${id}`);
        setConfirming(null);
        router.refresh();
      } catch (error) {
        toast(`Delete failed: ${(error as Error).message}`);
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <section className="border border-line bg-ink-2 xl:col-span-7">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em]">
          <span className="text-lime">Shelves</span>
          <span className="text-steel">{categories.length} total</span>
        </div>

        {categories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="display text-5xl text-line">0</p>
            <p className="mt-3 font-display text-xl uppercase text-fog">No shelves yet.</p>
            <p className="mt-2 text-sm text-steel">Add the first category on the right.</p>
          </div>
        ) : (
          <ul>
            {categories.map((category) => {
              const Icon = ICONS[category.icon];
              const count = counts[category.id] ?? 0;
              const isConfirming = confirming === category.id;
              return (
                <li
                  key={category.id}
                  className="flex flex-wrap items-start gap-3 border-b border-line px-4 py-4 last:border-b-0 sm:flex-nowrap"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center border border-line text-lime">
                    <Icon className="size-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="font-display text-lg uppercase leading-none tracking-[-0.02em] text-fog">
                        {category.label}
                      </p>
                      <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                        {category.id} / {category.short}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-steel">
                      {category.description}
                    </p>
                    <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.11em] text-steel/50">
                      {count} file{count === 1 ? "" : "s"} on this shelf
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirming(null)}
                          className={buttonStyles({ variant: "outline", size: "sm" })}
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          disabled={deleting || count > 0}
                          onClick={() => remove(category.id)}
                          className={buttonStyles({
                            variant: "light",
                            size: "sm",
                            className: "border-signal/50 text-signal hover:border-signal",
                          })}
                        >
                          {deleting ? (
                            <Loader2 className="size-3 animate-spin" strokeWidth={2} />
                          ) : (
                            <Trash2 className="size-3" strokeWidth={1.75} />
                          )}
                          Delete
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirming(category.id)}
                        className="flex size-8 items-center justify-center border border-line text-steel transition-colors hover:border-signal/50 hover:text-signal"
                        aria-label={`Delete ${category.label}`}
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>

                  {isConfirming && count > 0 && (
                    <p className="w-full border border-signal/30 bg-signal/5 px-3 py-2 font-mono text-[9px] leading-4 uppercase tracking-[0.1em] text-signal">
                      Move {count} file{count === 1 ? "" : "s"} to another shelf before deleting.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="border border-line bg-ink-2 xl:col-span-5">
        <div className="border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-lime">
          Add a shelf
        </div>
        <form action={formAction} className="space-y-4 p-4">
          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              Label *
            </span>
            <input name="label" required className={inputClass} placeholder="e.g. Audio Packs" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                Id
              </span>
              <input name="id" className={inputClass} placeholder="audio-packs" />
            </label>
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                Short
              </span>
              <input name="short" maxLength={5} className={inputClass} placeholder="AUDIO" />
            </label>
          </div>

          <label className="block">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
              Description *
            </span>
            <textarea
              name="description"
              required
              rows={3}
              className="mt-1.5 w-full border border-line bg-ink px-3 py-2 font-mono text-[11px] leading-5 text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime"
              placeholder="One sentence about what belongs on this shelf."
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                Icon
              </span>
              <select name="icon" className={inputClass} defaultValue="gamepad">
                {CATEGORY_ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                Sort
              </span>
              <input
                name="sort"
                type="number"
                min="1"
                defaultValue={categories.length + 1}
                className={inputClass}
              />
            </label>
          </div>

          {state.status === "error" && (
            <p
              role="alert"
              className="flex items-start gap-2 border border-signal/40 bg-signal/10 px-3 py-2 font-mono text-[10px] leading-5 text-signal"
            >
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} />
              {state.message}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className={cn(buttonStyles({ variant: "primary", size: "lg", className: "w-full justify-between" }))}
          >
            {pending ? "Adding…" : "Add category"}
            {pending ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            ) : (
              <Plus className="size-4" strokeWidth={2} />
            )}
          </button>

          <p className="font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/50">
            The id becomes part of the browse URL. A shelf can be deleted only when no file uses
            it.
          </p>
        </form>
      </section>
    </div>
  );
}
