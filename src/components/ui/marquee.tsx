import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export function Marquee({
  children,
  speed = 36,
  className,
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  return (
    <div className={cn("marquee", className)}>
      <div
        className="marquee-track"
        style={{ "--marquee-duration": `${speed}s` } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden inert>
          {children}
        </div>
      </div>
    </div>
  );
}
