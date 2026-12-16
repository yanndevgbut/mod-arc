"use client";

import { Download } from "lucide-react";
import { useToast } from "@/components/providers";
import { buttonStyles } from "@/components/ui/button";
import type { Mod } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DownloadAction({
  mod,
  label = "Download build",
  size = "lg",
  className,
}: {
  mod: Mod;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const toast = useToast();

  return (
    <a
      href={`/api/manifest/${mod.slug}`}
      download={`modarc-${mod.slug}-v${mod.version}.txt`}
      onClick={() => toast("Demo manifest downloaded")}
      className={cn(buttonStyles({ variant: "primary", size }), className)}
    >
      {label}
      <Download className={size === "lg" ? "size-4" : "size-3.5"} strokeWidth={2} />
    </a>
  );
}
