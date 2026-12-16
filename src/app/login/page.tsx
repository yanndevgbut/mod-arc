import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth-server";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeNext(typeof params.next === "string" ? params.next : "/");
  const error = typeof params.error === "string" ? params.error : undefined;
  const mode = params.mode === "register" ? "register" : "login";
  const user = await getCurrentUser();

  if (user && !error) {
    redirect(next);
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 dot-grid opacity-20 [mask-image:radial-gradient(circle_at_50%_30%,black,transparent_75%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-lime/[0.06] blur-3xl"
        aria-hidden
      />

      <header className="relative wrap flex items-center justify-between py-5">
        <Link href="/" className="display text-xl text-fog transition-colors hover:text-lime">
          MOD<span className="text-lime">/</span>ARC
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-lime"
        >
          <ArrowLeft className="size-3" strokeWidth={1.75} />
          Back to archive
        </Link>
      </header>

      <main id="main" className="relative flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-lime">
              Members only archive
            </p>
            <h1 className="display mt-3 text-[clamp(2.3rem,5vw,3.4rem)] leading-[1] text-fog">
              Sign in to the shelves.
            </h1>
            <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-6 text-steel">
              Open file details and download builds. Registration is open; admin access is
              assigned manually.
            </p>
          </div>

          <AuthForm
            initialMode={mode}
            next={next}
            initialError={error}
            signedInEmail={user?.email}
          />

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-5 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
            <ShieldCheck className="size-3" strokeWidth={1.5} />
            Supabase auth / email + Google
          </div>
        </div>
      </main>
    </div>
  );
}
