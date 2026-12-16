import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-svh flex-col items-center justify-center px-5 text-center"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
        404 / no matching route
      </p>
      <h1 className="display mt-6 text-[clamp(4rem,18vw,12rem)] leading-[0.8] text-outline-paper">
        404
      </h1>
      <p className="mt-6 max-w-[40ch] text-sm leading-6 text-steel">
        This path is not in the archive. The link may be old or the file was pulled.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonStyles({ variant: "primary", size: "lg" })}>
          <ArrowLeft className="size-3.5" strokeWidth={1.75} />
          Back home
        </Link>
        <Link href="/browse" className={buttonStyles({ variant: "outline", size: "lg" })}>
          Browse the archive
          <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
        </Link>
      </div>
    </main>
  );
}
