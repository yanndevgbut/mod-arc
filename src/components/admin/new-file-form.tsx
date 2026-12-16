"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertTriangle, ArrowLeft, Loader2, Plus } from "lucide-react";
import { createMod, type FormState } from "@/app/admin/(dashboard)/actions";
import { buttonStyles } from "@/components/ui/button";
import { PLATFORMS } from "@/data/categories";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: FormState = { status: "idle", message: "" };

const inputClass =
  "mt-1.5 h-11 w-full border border-line bg-ink px-3 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime";
const areaClass =
  "mt-1.5 w-full border border-line bg-ink px-3 py-2.5 font-mono text-[11px] leading-5 text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime";

function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="flex items-baseline justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
        {label}
        {hint && <span className="text-[8px] tracking-[0.1em] text-steel/50">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-ink-2">
      <div className="border-b border-line px-4 py-3 font-mono text-[9px] uppercase tracking-[0.15em] text-lime">
        {title}
      </div>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

export function NewFileForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createMod, initialState);

  return (
    <form action={formAction} className="grid gap-5 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-8">
        <Panel title="Identity">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title *">
              <input name="title" required className={inputClass} placeholder="e.g. Night Shift UI" />
            </Field>
            <Field label="Slug" hint="optional, built from the title">
              <input name="slug" className={inputClass} placeholder="night-shift-ui" />
            </Field>
            <Field label="Creator *">
              <input name="creator" required className={inputClass} placeholder="Studio or handle" />
            </Field>
            <Field label="Category *">
              <select name="category_id" required className={inputClass} defaultValue="">
                <option value="" disabled>
                  Pick a shelf
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Panel>

        <Panel title="Build">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Version">
              <input name="version" className={inputClass} defaultValue="1.0.0" />
            </Field>
            <Field label="Size (MB)">
              <input
                name="size_mb"
                type="number"
                min="0"
                step="0.1"
                defaultValue={0}
                className={inputClass}
              />
            </Field>
          </div>

          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel">Platforms</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PLATFORMS.map((platform) => (
                <label
                  key={platform}
                  className="flex cursor-pointer items-center gap-2 border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors has-[:checked]:border-lime has-[:checked]:bg-lime has-[:checked]:text-ink"
                >
                  <input
                    type="checkbox"
                    name="platforms"
                    value={platform}
                    className="size-3 accent-lime"
                  />
                  {platform}
                </label>
              ))}
            </div>
          </div>

          <Field label="Tags" hint="comma separated">
            <input name="tags" className={inputClass} placeholder="ui, hud, dark-mode" />
          </Field>
        </Panel>

        <Panel title="Copy">
          <Field label="Summary" hint="one line, shown in search">
            <input name="summary" className={inputClass} placeholder="A quiet HUD pass for long sessions." />
          </Field>
          <Field label="Description">
            <textarea
              name="description"
              rows={4}
              className={areaClass}
              placeholder="What the build changes, who it is for, and what it deliberately leaves alone."
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Features" hint="one per line">
              <textarea name="features" rows={4} className={areaClass} />
            </Field>
            <Field label="Requirements" hint="one per line">
              <textarea name="requirements" rows={4} className={areaClass} />
            </Field>
          </div>
          <Field label="Install steps" hint="one per line">
            <textarea name="install_steps" rows={4} className={areaClass} />
          </Field>
        </Panel>

        <Panel title="Links">
          <Field label="Download URL" hint="MediaFire, Drive, direct">
            <input
              name="download_url"
              type="url"
              className={inputClass}
              placeholder="https://www.mediafire.com/file/…"
            />
          </Field>
          <Field label="Manifest URL" hint="optional">
            <input name="manifest_url" type="url" className={inputClass} placeholder="https://…" />
          </Field>
          <p className="font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/60">
            Files stay on the external host. The archive stores the link and the metadata.
          </p>
        </Panel>
      </div>

      <aside className="space-y-5 xl:col-span-4">
        <Panel title="Publish">
          <Field label="Visibility">
            <select name="status" className={inputClass} defaultValue="published">
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </Field>

          <Field label="Cover palette">
            <select name="palette" className={inputClass} defaultValue="lime">
              <option value="lime">Lime</option>
              <option value="orange">Signal orange</option>
              <option value="paper">Paper</option>
              <option value="mono">Mono</option>
            </select>
          </Field>

          <label className="flex cursor-pointer items-start gap-2.5 border border-line p-3">
            <input type="checkbox" name="featured" className="mt-0.5 size-3.5 accent-lime" />
            <span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.13em] text-fog">
                Feature on the home page
              </span>
              <span className="mt-1 block font-mono text-[8px] uppercase leading-4 tracking-[0.1em] text-steel/60">
                Takes the hero slot when no other file is featured.
              </span>
            </span>
          </label>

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
            className={buttonStyles({
              variant: "primary",
              size: "lg",
              className: "w-full justify-between",
            })}
          >
            {pending ? (
              <>
                Adding file…
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              </>
            ) : (
              <>
                Add to the archive
                <Plus className="size-4" strokeWidth={2} />
              </>
            )}
          </button>

          <Link
            href="/admin/files"
            className={buttonStyles({
              variant: "outline",
              size: "md",
              className: "w-full justify-between",
            })}
          >
            Cancel
            <ArrowLeft className="size-3.5" strokeWidth={1.75} />
          </Link>
        </Panel>

        <div className="border border-line bg-ink p-4 font-mono text-[8px] uppercase leading-5 tracking-[0.11em] text-steel/60">
          <p className="text-lime">Before you publish</p>
          <p className="mt-2">
            Scan the build, host it externally, then paste the link. New rows are marked as new
            for the home page ticker.
          </p>
        </div>
      </aside>
    </form>
  );
}
