"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleEmailPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push("/admin");
    }
  }

  async function handleGoogle() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <p className="display text-3xl text-fog">
            MOD<span className="text-lime">/</span>ARC
          </p>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
            Admin sign-in
          </p>
        </div>

        <form onSubmit={handleEmailPassword} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block font-mono text-[9px] uppercase tracking-[0.14em] text-steel"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full border border-line bg-ink-2 px-4 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/60 focus:border-lime"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block font-mono text-[9px] uppercase tracking-[0.14em] text-steel"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full border border-line bg-ink-2 px-4 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/60 focus:border-lime"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="border border-signal/40 bg-signal/10 px-3 py-2 font-mono text-[10px] text-signal">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center border border-lime bg-lime text-ink font-mono text-[10px] uppercase tracking-[0.14em] transition-colors hover:bg-fog hover:border-fog disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in with email"}
          </button>
        </form>

        <div className="mt-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
            or
          </span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="mt-4 flex h-12 w-full items-center justify-center gap-3 border border-line bg-ink-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fog transition-colors hover:border-lime/40 hover:text-lime disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </button>

        <div className="mt-8 border-t border-line pt-6 text-center">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
            No account yet? Ask an existing admin to create one for you.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="font-mono text-[9px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-lime"
          >
            ← Back to the archive
          </Link>
        </div>
      </div>
    </div>
  );
}