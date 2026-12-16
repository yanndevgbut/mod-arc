"use client";

import { Download } from "lucide-react";
import { recordDownload } from "@/app/admin/(dashboard)/actions";
import { useToast } from "@/components/providers";
import { buttonStyles } from "@/components/ui/button";
import type { Mod } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DownloadAction({
  mod,
  label,
  size = "lg",
  className,
}: {
  mod: Mod;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const toast = useToast();
  const external = Boolean(mod.downloadUrl);
  const href = mod.downloadUrl ?? `/api/manifest/${mod.slug}`;

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      download={external ? undefined : `modarc-${mod.slug}-v${mod.version}.txt`}
      onClick={() => {
        toast(external ? "Opening the download host" : "Manifest downloaded");
        void recordDownload(mod.slug);
      }}
      className={cn(buttonStyles({ variant: "primary", size }), className)}
    >
      {label ?? (external ? "Download build" : "Download manifest")}
      <Download className={size === "lg" ? "size-4" : "size-3.5"} strokeWidth={2} />
    </a>
  );
}
