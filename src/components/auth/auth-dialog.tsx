"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";

export function AuthDialog({
  open,
  onOpenChange,
  banned = false,
  signedInEmail,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banned?: boolean;
  signedInEmail?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-ink/85 backdrop-blur-sm" />
        <Dialog.Content className="glass-strong fixed top-1/2 left-1/2 z-[111] max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto border p-6 outline-none sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-lime">
                Members only / MOD ARC
              </p>
              <Dialog.Title className="mt-2 font-display text-2xl font-semibold uppercase tracking-[-0.03em] text-fog">
                Enter the archive.
              </Dialog.Title>
              <Dialog.Description className="mt-2 max-w-[40ch] text-[13px] leading-5 text-steel">
                Sign in to open file pages and download manifests. New accounts are free.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close sign-in"
                className="flex size-8 shrink-0 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:text-lime"
              >
                <X className="size-3.5" strokeWidth={1.75} />
              </button>
            </Dialog.Close>
          </div>

          {banned && (
            <p className="mb-5 border border-signal/40 bg-signal/10 px-3 py-2 font-mono text-[10px] leading-5 text-signal">
              This account is suspended. Sign in with another account or contact an admin.
            </p>
          )}

          <AuthForm
            variant="modal"
            next="/"
            initialError={banned ? "banned" : undefined}
            signedInEmail={signedInEmail}
            onSuccess={() => onOpenChange(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
