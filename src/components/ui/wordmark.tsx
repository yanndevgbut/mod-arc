import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-baseline font-display text-xl font-semibold uppercase leading-none tracking-[-0.06em] text-fog",
        className,
      )}
      aria-label="MOD/ARC home"
    >
      MOD<span className="mx-[0.02em] text-lime transition-colors group-hover:text-signal">/</span>ARC
    </Link>
  );
}
