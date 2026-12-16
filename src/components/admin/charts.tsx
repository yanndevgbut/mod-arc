import { formatNumber } from "@/lib/utils";

/** Horizontal bars of per-category downloads, pure SVG, no dependencies. */
export function CategoryBars({
  data,
}: {
  data: { id: string; label: string; short: string; files: number; downloads: number }[];
}) {
  const max = Math.max(...data.map((item) => item.downloads), 1);

  return (
    <div>
      <div className="glass-soft flex items-center justify-between px-4 py-2.5 font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
        <span>Downloads by shelf</span>
        <span>Last 30 days</span>
      </div>
      <div className="glass-soft mt-2 divide-y divide-line">
        {data.map((item, index) => {
          const pct = (item.downloads / max) * 100;
          return (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4">
              <span className="w-6 shrink-0 font-mono text-[9px] tracking-[0.1em] text-steel">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="w-24 shrink-0 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-fog sm:w-32">
                {item.label}
              </span>
              <div className="relative h-2.5 min-w-0 flex-1 bg-ink">
                <div
                  className="h-full bg-lime"
                  style={{ width: `${Math.max(pct, 1.5)}%` }}
                  aria-hidden
                />
              </div>
              <span className="w-12 shrink-0 text-right font-mono text-[10px] text-fog">
                {formatNumber(item.downloads)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 12-point area sparkline. */
export function Sparkline({
  data,
  height = 120,
}: {
  data: { week: string; value: number }[];
  height?: number;
}) {
  if (data.length < 2) return null;
  const width = 100;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;
  const step = width / (data.length - 1);

  const points = data.map((d, index) => {
    const x = index * step;
    const y = (1 - (d.value - min) / range) * (height - 4) + 2;
    return { x, y };
  });

  const line = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const area = `0,${height} ${line} ${width},${height}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="h-32 w-full"
      role="img"
      aria-label="Download trend over the last 12 weeks"
    >
      <polygon points={area} fill="rgba(214,255,63,0.10)" />
      <polyline
        points={line}
        fill="none"
        stroke="var(--color-lime)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      {points.map((p) => (
        <circle
          key={`${p.x}-${p.y}`}
          cx={p.x}
          cy={p.y}
          r="1.6"
          fill="var(--color-lime)"
        />
      ))}
    </svg>
  );
}
