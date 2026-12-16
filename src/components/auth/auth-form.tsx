"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2, LogOut, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

const AUTH_ERRORS: Record<string, string> = {
  banned: "This account is suspended. Contact an admin if you think that is wrong.",
  denied: "That account is not an admin. Sign in with an admin account.",
  auth: "That sign-in link is invalid or has expired. Try again.",
  missing: "Enter your email and password.",
};

function friendlyError(message: string) {
  const value = message.toLowerCase();
  if (value.includes("invalid login credentials")) return "Email or password is wrong.";
  if (value.includes("email not confirmed"))
    return "Confirm your email first. Check your inbox for the link.";
  if (value.includes("user already registered"))
    return "That email already has an account. Sign in instead.";
  if (value.includes("password should be")) return "Use at least 6 characters for the password.";
  if (value.includes("rate limit") || value.includes("too many"))
    return "Too many attempts. Wait a minute and try again.";
  if (value.includes("invalid email")) return "That email address does not look right.";
  return message;
}

export function AuthForm({
  initialMode = "login",
  next = "/",
  initialError,
  signedInEmail,
  variant = "page",
  onSuccess,
}: {
  initialMode?: Mode;
  next?: string;
  initialError?: string;
  signedInEmail?: string;
  variant?: "page" | "modal";
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(initialError ? (AUTH_ERRORS[initialError] ?? initialError) : "");
  const [notice, setNotice] = useState("");
  const [sentTo, setSentTo] = useState("");

  function finish() {
    if (onSuccess) {
      onSuccess();
      router.refresh();
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (mode === "register" && password.length < 6) {
      setError("Use at least 6 characters for the password.");
      return;
    }
    if (mode === "register" && password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setPending(true);
    let supabase;
    try {
      supabase = createClient();
    } catch {
      setError("Authentication is not configured yet. Add the Supabase keys first.");
      setPending(false);
      return;
    }

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(friendlyError(signInError.message));
          return;
        }
        finish();
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: redirectTo },
      });

      if (signUpError) {
        setError(friendlyError(signUpError.message));
        return;
      }

      if (data.session) {
        finish();
        return;
      }

      setSentTo(email.trim());
      setNotice("Account created. Confirm your email to finish signing in.");
      setPassword("");
      setConfirm("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setPending(true);
    let supabase;
    try {
      supabase = createClient();
    } catch {
      setError("Authentication is not configured yet. Add the Supabase keys first.");
      setPending(false);
      return;
    }

    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (oauthError) {
      setError(friendlyError(oauthError.message));
      setPending(false);
    }
  }

  async function signOut() {
    try {
      await createClient().auth.signOut();
    } catch {
      // Nothing else to do.
    }
    setError("");
    router.refresh();
  }

  const isModal = variant === "modal";

  return (
    <div className={cn(isModal ? "" : "glass-strong w-full max-w-md p-6 sm:p-8")}>
      <div className="grid grid-cols-2 border-b border-line">
        {(["login", "register"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setMode(value);
              setError("");
              setNotice("");
            }}
            className={cn(
              "-mb-px border-b px-2 pb-3 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
              mode === value
                ? "border-lime text-lime"
                : "border-transparent text-steel hover:text-fog",
            )}
          >
            {value === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      {notice ? (
        <div className="mt-6 border border-lime/40 bg-lime/10 p-4">
          <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-lime">
            <Mail className="size-3.5" strokeWidth={1.5} />
            Check your inbox
          </p>
          <p className="mt-2 text-sm leading-6 text-fog/85">{notice}</p>
          <p className="mt-2 font-mono text-[10px] break-all text-steel">{sentTo}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setNotice("");
                setMode("login");
                setEmail(sentTo);
              }}
              className="h-9 border border-lime bg-lime px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-fog hover:border-fog"
            >
              Back to sign in
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block font-mono text-[9px] uppercase tracking-[0.14em] text-steel"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 h-11 w-full border border-line bg-ink px-4 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block font-mono text-[9px] uppercase tracking-[0.14em] text-steel"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 h-11 w-full border border-line bg-ink px-4 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime"
              placeholder="••••••••"
            />
          </div>

          {mode === "register" && (
            <div>
              <label
                htmlFor="auth-confirm"
                className="block font-mono text-[9px] uppercase tracking-[0.14em] text-steel"
              >
                Repeat password
              </label>
              <input
                id="auth-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="mt-1.5 h-11 w-full border border-line bg-ink px-4 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime"
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="border border-signal/40 bg-signal/10 px-3 py-2 font-mono text-[10px] leading-5 text-signal"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="flex h-12 w-full items-center justify-center gap-2 border border-lime bg-lime font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-fog hover:bg-fog disabled:opacity-50"
          >
            {pending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                Working…
              </>
            ) : (
              <>
                {mode === "login" ? "Sign in" : "Create account"}
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </>
            )}
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={pending}
            className="flex h-12 w-full items-center justify-center gap-3 border border-line bg-ink-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fog transition-colors hover:border-lime/40 hover:text-lime disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-line pt-4">
        <p className="font-mono text-[8px] uppercase leading-4 tracking-[0.11em] text-steel/60">
          New accounts get member access: open files and download manifests. Admin access is
          assigned by an existing admin.
        </p>
        {signedInEmail && (
          <button
            type="button"
            onClick={signOut}
            className="mt-3 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors hover:text-signal"
          >
            <LogOut className="size-3" strokeWidth={1.5} />
            Sign out of {signedInEmail}
          </button>
        )}
      </div>

      {notice && (
        <p className="mt-4 flex items-start gap-2 font-mono text-[9px] leading-4 uppercase tracking-[0.1em] text-lime">
          <Check className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
          After confirming, return here and sign in.
        </p>
      )}
    </div>
  );
}
