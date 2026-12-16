"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/providers";
import { cn } from "@/lib/utils";

export function CopyButton({
  value,
  label = "Copy",
  className,
  iconOnly = false,
}: {
  value: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast("Copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Copy blocked — select the text instead");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={iconOnly ? label : undefined}
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
        iconOnly
          ? "size-8 justify-center border border-line text-steel hover:border-lime hover:text-lime"
          : copied
            ? "text-lime"
            : "text-steel hover:text-fog",
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5" strokeWidth={2} />
      ) : (
        <Copy className="size-3.5" strokeWidth={1.75} />
      )}
      {!iconOnly && (copied ? "Copied" : label)}
    </button>
  );
}
