import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "outline" | "light" | "paper" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[3px] font-mono text-[10px] font-medium uppercase tracking-[0.14em] transition-[background-color,color,border-color,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
    {
      primary: "border border-lime bg-lime text-ink hover:border-fog hover:bg-fog",
      outline:
        "glass-soft border text-fog transition-colors hover:border-lime/40 hover:text-lime",
      light: "glass-strong border text-fog hover:border-lime/40 hover:text-lime",
      paper: "border border-paper bg-paper text-ink hover:border-lime hover:bg-lime",
      ghost: "text-fog hover:text-lime",
    }[variant],
    {
      sm: "h-10 px-4",
      md: "h-12 px-5",
      lg: "h-14 px-6 text-[11px]",
    }[size],
    className,
  );
}
