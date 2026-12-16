"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Hammer, Loader2, Power, ShieldCheck } from "lucide-react";
import { setMaintenance } from "@/app/admin/(dashboard)/actions";
import { useToast } from "@/components/providers";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MaintenanceToggle({ initialOn }: { initialOn: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [on, setOn] = useState(initialOn);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function apply(next: boolean) {
    startTransition(async () => {
      try {
        await setMaintenance(next);
        setOn(next);
        setConfirming(false);
        toast(next ? "Maintenance mode is on" : "The archive is live again");
        router.refresh();
      } catch (error) {
        toast(`Failed: ${(error as Error).message}`);
      }
    });
  }

  return (
    <div
      className={cn(
        "border bg-ink-2",
        on ? "border-signal/50" : "border-line",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          {on ? (
            <Hammer className="size-3.5 text-signal" strokeWidth={1.5} />
          ) : (
            <ShieldCheck className="size-3.5 text-lime" strokeWidth={1.5} />
          )}
          Site status
        </span>
        <span
          className={cn(
            "flex items-center gap-2 border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.13em]",
            on ? "border-signal/50 text-signal" : "border-lime/40 text-lime",
          )}
        >
          <span className={cn("size-1.5 rounded-full", on ? "bg-signal" : "bg-lime")} aria-hidden />
          {on ? "Maintenance" : "Live"}
        </span>
      </div>

      <div className="p-5">
        <p className="font-display text-3xl uppercase leading-none tracking-[-0.03em] text-fog">
          {on ? "Archive paused." : "Archive open."}
        </p>
        <p className="mt-3 max-w-[58ch] text-sm leading-6 text-steel">
          {on
            ? "Visitors are redirected to the maintenance notice. File pages and manifests are closed. Admins can still use this panel."
            : "Every public page, file detail, and manifest is reachable by signed-in members. Turn this on before schema changes or bulk edits."}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {on ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => apply(false)}
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              {pending ? (
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
              ) : (
                <Power className="size-3.5" strokeWidth={1.75} />
              )}
              {pending ? "Switching…" : "Bring the archive back"}
            </button>
          ) : confirming ? (
            <>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => apply(true)}
                className={buttonStyles({
                  variant: "light",
                  size: "md",
                  className: "border-signal/60 text-signal hover:border-signal",
                })}
              >
                {pending ? (
                  <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                ) : (
                  <Hammer className="size-3.5" strokeWidth={1.75} />
                )}
                Yes, go offline
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className={buttonStyles({
                variant: "light",
                size: "md",
                className: "border-signal/50 text-signal hover:border-signal",
              })}
            >
              <Hammer className="size-3.5" strokeWidth={1.75} />
              Turn on maintenance
            </button>
          )}
        </div>

        {confirming && !on && (
          <p className="mt-4 border border-signal/30 bg-signal/5 px-3 py-2 font-mono text-[9px] uppercase leading-5 tracking-[0.1em] text-signal">
            Visitors will see the maintenance page until you switch back.
          </p>
        )}
      </div>
    </div>
  );
}
