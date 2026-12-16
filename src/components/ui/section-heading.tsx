import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  tone = "dark",
  className,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: { label: string; href: string };
  tone?: "dark" | "light";
  className?: string;
}) {
  const isLight = tone === "light";

  return (
    <div className={cn("border-t pt-4", isLight ? "border-ink/20" : "border-line", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className={cn(
            "label flex items-center gap-3",
            isLight ? "text-ink/60" : "text-steel",
          )}
        >
          <span className={isLight ? "text-ink" : "text-lime"}>{index}</span>
          <span className={isLight ? "h-px w-8 bg-ink/30" : "h-px w-8 bg-line"} />
          <span>{eyebrow}</span>
        </div>

        {action && (
          <Link
            href={action.href}
            className={cn(
              "group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
              isLight ? "text-ink hover:text-signal" : "text-steel hover:text-lime",
            )}
          >
            {action.label}
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12 lg:gap-8">
        <h2
          className={cn(
            "display max-w-[15ch] text-[clamp(2.6rem,6vw,5.7rem)]",
            isLight ? "text-ink" : "text-fog",
            description ? "lg:col-span-8" : "lg:col-span-12",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "max-w-[42ch] self-end text-sm leading-6 lg:col-span-4 lg:justify-self-end",
              isLight ? "text-ink/65" : "text-steel",
            )}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export function ArrowLink({
  href,
  children,
  className,
  light = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 border-b pb-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
        light
          ? "border-ink/30 text-ink hover:border-signal hover:text-signal"
          : "border-line text-steel hover:border-lime hover:text-lime",
        className,
      )}
    >
      {children}
      <ArrowUpRight
        className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={1.75}
      />
    </Link>
  );
}
