"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { createClient } from "@/lib/supabase/client";

type AuthUser = { id: string; email: string };

type AuthGateState = {
  user: AuthUser | null;
  checked: boolean;
  banned: boolean;
  openAuth: () => void;
  signOut: () => Promise<void>;
};

const AuthGateContext = createContext<AuthGateState>({
  user: null,
  checked: false,
  banned: false,
  openAuth: () => {},
  signOut: async () => {},
});

export function useAuthGate() {
  return useContext(AuthGateContext);
}

/**
 * Site-wide member gate. Shows the sign-in dialog when a visitor has no
 * session, and exposes the session to the header. Mounted inside the public
 * layout only, so admin and auth pages stay untouched.
 */
export function AuthGateProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [banned, setBanned] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!supabase) {
      const timer = window.setTimeout(() => setChecked(true), 0);
      return () => window.clearTimeout(timer);
    }

    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const nextUser = data.user
        ? { id: data.user.id, email: data.user.email ?? "" }
        : null;
      setUser(nextUser);
      setChecked(true);
      if (!nextUser) setOpen(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = session?.user
        ? { id: session.user.id, email: session.user.email ?? "" }
        : null;
      setUser(nextUser);
      setChecked(true);
      if (nextUser) {
        setOpen(false);
      } else {
        setBanned(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !user) {
      return;
    }

    let active = true;
    supabase
      .from("profiles")
      .select("banned")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        const isBanned = Boolean(data?.banned);
        setBanned(isBanned);
        if (isBanned) setOpen(true);
      });

    return () => {
      active = false;
    };
  }, [supabase, user]);

  const openAuth = useCallback(() => setOpen(true), []);

  const signOut = useCallback(async () => {
    try {
      await supabase?.auth.signOut();
    } catch {
      // Ignore: the UI resets either way.
    }
    setUser(null);
    setBanned(false);
    setOpen(false);
    router.refresh();
  }, [router, supabase]);

  return (
    <AuthGateContext.Provider value={{ user, checked, banned, openAuth, signOut }}>
      {children}
      <AuthDialog
        open={open}
        onOpenChange={setOpen}
        banned={banned}
        signedInEmail={user?.email}
      />
    </AuthGateContext.Provider>
  );
}
