import { cn, platformShort } from "@/lib/utils";

export function PlatformChips({
  platforms,
  className,
  tone = "dark",
}: {
  platforms: string[];
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {platforms.map((platform) => (
        <span
          key={platform}
          className={cn(
            "inline-flex h-5 items-center border px-1.5 font-mono text-[8px] uppercase tracking-[0.12em]",
            tone === "light"
              ? "border-ink/20 text-ink/65"
              : "border-line text-steel",
          )}
        >
          {platformShort(platform)}
        </span>
      ))}
    </div>
  );
}
