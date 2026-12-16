import type { CoverPalette, CoverPattern } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

const PALETTES: Record<
  CoverPalette,
  { bg: string; fg: string; alt: string; soft: string; text: string }
> = {
  lime: {
    bg: "#0A0A0C",
    fg: "#D6FF3F",
    alt: "#F1EFE7",
    soft: "#1A1D20",
    text: "#F1EFE7",
  },
  orange: {
    bg: "#0A0A0C",
    fg: "#FF5A2E",
    alt: "#F1EFE7",
    soft: "#1A1D20",
    text: "#F1EFE7",
  },
  paper: {
    bg: "#F1EFE7",
    fg: "#0A0A0C",
    alt: "#D6FF3F",
    soft: "#DFDBcf",
    text: "#0A0A0C",
  },
  mono: {
    bg: "#15161A",
    fg: "#F1EFE7",
    alt: "#9AA0A6",
    soft: "#202228",
    text: "#F1EFE7",
  },
};

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Round generated geometry so the server and client serialize identical SVG. */
function r(value: number) {
  return Math.round(value * 100) / 100;
}

function Pattern({
  pattern,
  seed,
  variant,
  colors,
  title,
}: {
  pattern: CoverPattern;
  seed: number;
  variant: number;
  colors: (typeof PALETTES)[CoverPalette];
  title: string;
}) {
  const random = createRandom(seed * 31 + variant * 97 + pattern * 13);
  const { bg, fg, alt, soft } = colors;

  if (pattern === 1) {
    const cx = r(80 + random() * 440);
    const cy = r(120 + random() * 480);
    const rings = 4 + Math.floor(random() * 4);
    return (
      <>
        <rect width="600" height="750" fill={bg} />
        <g fill="none" stroke={fg} strokeWidth="1.5">
          {Array.from({ length: rings }).map((_, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r(40 + i * (36 + random() * 40))}
              opacity={0.9 - i * 0.1}
            />
          ))}
        </g>
        <circle cx={r(cx - 120)} cy={r(cy + 130)} r={r(60 + random() * 80)} fill={fg} />
        <circle cx={r(cx + 190)} cy={r(cy - 140)} r={r(24 + random() * 40)} fill={alt} />
        <path d={`M0 ${r(540 + random() * 80)} H600`} stroke={alt} strokeOpacity=".35" />
      </>
    );
  }

  if (pattern === 2) {
    const step = r(46 + random() * 26);
    const skew = r(16 + random() * 22);
    return (
      <>
        <rect width="600" height="750" fill={bg} />
        <g stroke={fg} strokeOpacity=".45" strokeWidth="1">
          {Array.from({ length: 18 }).map((_, i) => (
            <path key={`h${i}`} d={`M0 ${r(i * step + 20)} H600`} />
          ))}
          {Array.from({ length: 15 }).map((_, i) => (
            <path key={`v${i}`} d={`M${i * 48} 0 L${i * 48 - 260} 750`} />
          ))}
        </g>
        <rect x={r(300 + random() * 80)} y={140} width={220} height={360} fill={fg} />
        <rect x={60} y={430} width={170} height={170} fill="none" stroke={alt} strokeWidth="2" />
        <path d={`M0 ${560} L${r(280 - skew)} 750`} stroke={alt} strokeWidth="8" opacity=".8" />
      </>
    );
  }

  if (pattern === 3) {
    const bars = 14 + Math.floor(random() * 6);
    return (
      <>
        <rect width="600" height="750" fill={bg} />
        <g>
          {Array.from({ length: bars }).map((_, i) => {
            const w = 600 / bars;
            const h = r(120 + random() * 560);
            const fill = random() > 0.55 ? fg : random() > 0.4 ? alt : soft;
            return (
              <rect
                key={i}
                x={r(i * w + 3)}
                y={r(750 - h)}
                width={r(w - 8)}
                height={h}
                fill={fill}
                opacity={fill === soft ? 1 : 0.92}
              />
            );
          })}
        </g>
        <g stroke={bg} strokeWidth="2" opacity=".55">
          {Array.from({ length: 11 }).map((_, i) => (
            <path key={i} d={`M0 ${i * 70 + 40} H600`} />
          ))}
        </g>
        <rect x={40} y={40} width={92} height={92} fill="none" stroke={alt} strokeWidth="2" />
      </>
    );
  }

  if (pattern === 4) {
    return (
      <>
        <rect width="600" height="750" fill={bg} />
        <rect x={0} y={250} width={600} height={210} fill={fg} />
        <text
          x={300}
          y={478}
          fill={bg}
          fontFamily="var(--font-display), Arial Black, sans-serif"
          fontWeight="800"
          fontSize="340"
          letterSpacing="-30"
          textAnchor="middle"
        >
          {getInitials(title)}
        </text>
        <g stroke={alt} strokeWidth="1.5" opacity=".8">
          <circle cx="300" cy="355" r="214" fill="none" />
          <circle cx="300" cy="355" r="256" fill="none" strokeDasharray="4 8" />
        </g>
      </>
    );
  }

  if (pattern === 5) {
    const lines = 5 + Math.floor(random() * 4);
    return (
      <>
        <rect width="600" height="750" fill={bg} />
        <circle cx={r(420 + random() * 90)} cy={r(150 + random() * 80)} r={90} fill={soft} />
        <g fill="none" strokeLinecap="round">
          {Array.from({ length: lines }).map((_, i) => {
            const amp = r(18 + random() * 48);
            const offset = r(150 + i * (70 + random() * 30));
            const width = i % 2 === 0 ? fg : alt;
            const points = Array.from({ length: 13 }).map((__, p) => {
              const x = r((p / 12) * 600);
              const y = r(offset + Math.sin(p * 0.8 + i) * amp);
              return `${x},${y}`;
            });
            return (
              <polyline
                key={i}
                points={points.join(" ")}
                stroke={width}
                strokeWidth={r(i === 1 ? 10 : 1.5 + random() * 2)}
                opacity={i === 1 ? 1 : 0.7}
              />
            );
          })}
        </g>
        <circle cx={r(90 + random() * 100)} cy={620} r={34} fill={fg} />
      </>
    );
  }

  const cols = 9;
  const rows = 12;
  return (
    <>
      <rect width="600" height="750" fill={bg} />
      <g>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const roll = random();
          if (roll < 0.42) return null;
          const fill = roll > 0.82 ? alt : roll > 0.62 ? soft : fg;
          return (
            <rect
              key={i}
              x={r(col * (600 / cols))}
              y={r(row * (750 / rows))}
              width={r(600 / cols)}
              height={r(750 / rows)}
              fill={fill}
              opacity={fill === soft ? 1 : 0.9}
            />
          );
        })}
      </g>
      <rect x={120} y={0} width={140} height={750} fill={bg} opacity=".72" />
      <rect x={120} y={420} width={140} height={330} fill={fg} />
    </>
  );
}

function Barcode({ color, className }: { color: string; className?: string }) {
  const widths = [3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3];
  return (
    <div className={cn("flex h-5 items-stretch gap-[2px]", className)} aria-hidden>
      {widths.map((w, index) => (
        <span
          key={index}
          style={{ width: `${w * 2}px`, backgroundColor: color, opacity: index % 3 === 0 ? 0.9 : 0.5 }}
        />
      ))}
    </div>
  );
}

export type CoverArtProps = {
  title: string;
  category: string;
  seed: number;
  pattern: CoverPattern;
  palette: CoverPalette;
  meta?: string;
  variant?: number;
  className?: string;
  showText?: boolean;
  swapOnHover?: boolean;
  wide?: boolean;
  ariaLabel?: string;
};

export function CoverArt({
  title,
  category,
  seed,
  pattern,
  palette,
  meta,
  variant = 0,
  className,
  showText = true,
  swapOnHover = false,
  wide = false,
  ariaLabel,
}: CoverArtProps) {
  const colors = PALETTES[palette];

  return (
    <div
      className={cn("group/cover relative isolate overflow-hidden bg-ink", className)}
      role={showText ? undefined : "img"}
      aria-label={showText ? undefined : (ariaLabel ?? `${title} cover art`)}
    >
      <svg
        viewBox="0 0 600 750"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        aria-hidden
      >
        <Pattern
          pattern={pattern}
          seed={seed}
          variant={variant}
          colors={colors}
          title={title}
        />
      </svg>

      {swapOnHover && (
        <svg
          viewBox="0 0 600 750"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden
        >
          <Pattern
            pattern={((pattern % 6) + 1) as CoverPattern}
            seed={seed + 17}
            variant={variant + 1}
            colors={colors}
            title={title}
          />
        </svg>
      )}

      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${colors.bg}55 0%, ${colors.bg}00 30%, ${colors.bg}00 42%, ${colors.bg}cc 66%, ${colors.bg}f5 82%, ${colors.bg} 100%)`,
        }}
        aria-hidden
      />

      {showText && (
        <div
          className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5"
          style={{ color: colors.text }}
        >
          <div className="flex items-start justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] opacity-80">
            <span>MOD/ARC</span>
            <span className="text-right">
              {wide ? "WIDE / 001" : `FILE / ${String(seed).slice(-3)}`}
            </span>
          </div>

          <div>
            <div className="mb-2 font-mono text-[9px] uppercase tracking-[0.2em] opacity-70">
              {category}
            </div>
            <div
              className={cn(
                "font-display font-semibold uppercase leading-[0.9] tracking-[-0.035em]",
                wide ? "max-w-[90%] text-4xl sm:text-5xl" : "text-[clamp(1.35rem,2.1vw,2rem)]",
              )}
            >
              {title}
            </div>
            <div
              className="mt-3 flex items-end justify-between gap-4 border-t pt-3 font-mono text-[9px] uppercase tracking-[0.15em] opacity-80"
              style={{ borderColor: `${colors.text}33` }}
            >
              <span>{meta ?? category}</span>
              <Barcode color={colors.text} className="h-4 opacity-80" />
            </div>
          </div>
        </div>
      )}

      {!showText && (
        <div className="absolute inset-0 p-3" style={{ color: colors.text }} aria-hidden>
          <div className="flex justify-between font-mono text-[8px] uppercase tracking-[0.16em] opacity-70">
            <span>MOD/ARC</span>
            <span>{String(seed).slice(-3)}</span>
          </div>
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-soft-light"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />
    </div>
  );
}
