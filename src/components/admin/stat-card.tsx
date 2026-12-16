import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  delta,
  tone = "default",
}: {
  label: string;
  value: string;
  detail: string;
  delta?: number;
  tone?: "default" | "lime" | "signal";
}) {
  return (
    <div className="glass-soft relative p-4">
      <div className="flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
        <span>{label}</span>
        {typeof delta === "number" && (
          <span
            className={cn(
              "flex items-center gap-1",
              delta >= 0 ? "text-lime" : "text-signal",
            )}
          >
            {delta >= 0 ? (
              <ArrowUpRight className="size-3" strokeWidth={2} />
            ) : (
              <ArrowDownRight className="size-3" strokeWidth={2} />
            )}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p
        className={cn(
          "mt-4 font-display text-4xl leading-none tracking-[-0.04em] sm:text-[42px]",
          tone === "lime" && "text-lime",
          tone === "signal" && "text-signal",
          tone === "default" && "text-fog",
        )}
      >
        {value}
      </p>
      <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/70">
        {detail}
      </p>
      <span
        aria-hidden
        className="absolute top-0 right-0 size-2 border-t border-r border-line"
      />
    </div>
  );
}

export function MiniStat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 font-mono text-[9px] uppercase tracking-[0.12em]">
      <span className="text-steel">{label}</span>
      <span className="text-right text-fog">
        {value}
        {detail && <span className="ml-2 text-steel/60">{detail}</span>}
      </span>
    </div>
  );
}

export function SectionTitle({
  index,
  title,
  action,
}: {
  index: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.15em] text-fog">
        <span className="text-lime">{index}</span>
        <span className="h-px w-6 bg-line" aria-hidden />
        {title}
      </h2>
      {action}
    </div>
  );
}

export { formatNumber };
