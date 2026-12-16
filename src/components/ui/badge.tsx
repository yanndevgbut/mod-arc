import { cn } from "@/lib/utils";

type BadgeTone = "lime" | "outline" | "signal" | "dark" | "paper";

export function Badge({
  children,
  tone = "outline",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "cut-corner-sm inline-flex h-6 items-center gap-1.5 px-2 font-mono text-[9px] uppercase leading-none tracking-[0.13em]",
        {
          lime: "bg-lime text-ink",
          outline: "border border-line text-steel",
          signal: "bg-signal text-ink",
          dark: "bg-ink text-fog",
          paper: "bg-paper text-ink",
        }[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusDot({
  className,
  tone = "lime",
}: {
  className?: string;
  tone?: "lime" | "signal" | "steel";
}) {
  return (
    <span
      className={cn(
        "inline-block size-1.5 rounded-full",
        {
          lime: "bg-lime",
          signal: "bg-signal",
          steel: "bg-steel",
        }[tone],
        className,
      )}
      aria-hidden
    />
  );
}
