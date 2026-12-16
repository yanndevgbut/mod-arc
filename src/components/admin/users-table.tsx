"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Loader2,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  UserCog,
  X,
} from "lucide-react";
import {
  deleteUser,
  setUserBanned,
  setUserRole,
} from "@/app/admin/(dashboard)/actions";
import { useToast } from "@/components/providers";
import { buttonStyles } from "@/components/ui/button";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

export function UsersTable({
  profiles,
  currentUserId,
  canDelete,
}: {
  profiles: Profile[];
  currentUserId: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "admin" | "banned">("all");
  const [removing, setRemoving] = useState<Profile | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return profiles.filter((profile) => {
      if (filter === "admin" && profile.role !== "admin") return false;
      if (filter === "banned" && !profile.banned) return false;
      if (!needle) return true;
      return `${profile.email} ${profile.id}`.toLowerCase().includes(needle);
    });
  }, [profiles, query, filter]);

  const adminCount = profiles.filter((profile) => profile.role === "admin").length;
  const bannedCount = profiles.filter((profile) => profile.banned).length;

  function run(userId: string, task: () => Promise<void>, success: string) {
    setPendingId(userId);
    startTransition(async () => {
      try {
        await task();
        toast(success);
        setRemoving(null);
        router.refresh();
      } catch (error) {
        toast(`Failed: ${(error as Error).message}`);
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Accounts", value: profiles.length, tone: "text-fog" },
          { label: "Admins", value: adminCount, tone: "text-lime" },
          { label: "Suspended", value: bannedCount, tone: "text-signal" },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-ink-2 px-4 py-3">
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
              {stat.label}
            </p>
            <p className={cn("mt-1 font-display text-3xl leading-none tracking-[-0.03em]", stat.tone)}>
              {String(stat.value).padStart(2, "0")}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 border border-line bg-ink-2 p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-6 -translate-y-1/2 text-steel"
            strokeWidth={1.5}
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search email or id…"
            aria-label="Search users"
            className="h-10 w-full border border-line bg-ink pr-9 pl-9 font-mono text-[11px] text-fog outline-none transition-colors placeholder:text-steel/50 focus:border-lime"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 items-center justify-center text-steel hover:text-lime"
            >
              <X className="size-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <div className="flex gap-1">
          {(["all", "admin", "banned"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "h-9 border px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                filter === value
                  ? "border-lime bg-lime text-ink"
                  : "border-line text-steel hover:text-fog",
              )}
            >
              {value}
            </button>
          ))}
        </div>

        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60 lg:ml-auto">
          {filtered.length} of {profiles.length} shown
        </span>
      </div>

      <ul className="space-y-2">
        {filtered.map((profile) => {
          const self = profile.id === currentUserId;
          const pending = pendingId === profile.id;
          const isAdmin = profile.role === "admin";

          return (
            <li
              key={profile.id}
              className={cn(
                "border border-line bg-ink-2 p-4",
                profile.banned && "border-signal/30",
              )}
            >
              <div className="flex flex-wrap items-start gap-4">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center border font-mono text-[10px] uppercase",
                    isAdmin
                      ? "border-lime bg-lime text-ink"
                      : "border-line text-steel",
                  )}
                >
                  {profile.email.slice(0, 2).toUpperCase()}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="max-w-full truncate font-mono text-[11px] text-fog">
                      {profile.email || "no email"}
                    </p>
                    {self && (
                      <span className="border border-line px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-steel">
                        you
                      </span>
                    )}
                    {isAdmin && (
                      <span className="border border-lime/40 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-lime">
                        admin
                      </span>
                    )}
                    {profile.banned && (
                      <span className="border border-signal/50 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-signal">
                        suspended
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.11em] text-steel/60">
                    {profile.id.slice(0, 8)}… / joined {profile.createdAt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {pending ? (
                    <span className="flex h-8 items-center gap-2 px-2 font-mono text-[8px] uppercase tracking-[0.12em] text-lime">
                      <Loader2 className="size-3 animate-spin" strokeWidth={2} />
                      Saving
                    </span>
                  ) : (
                    <>
                      {!self && (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            run(
                              profile.id,
                              () => setUserRole(profile.id, isAdmin ? "member" : "admin"),
                              isAdmin ? `Demoted ${profile.email}` : `Promoted ${profile.email}`,
                            )
                          }
                          className="flex h-8 items-center gap-1.5 border border-line px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-lime hover:text-lime"
                        >
                          <UserCog className="size-3" strokeWidth={1.5} />
                          {isAdmin ? "Demote" : "Make admin"}
                        </button>
                      )}

                      {!self && (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            run(
                              profile.id,
                              () => setUserBanned(profile.id, !profile.banned),
                              profile.banned
                                ? `Restored ${profile.email}`
                                : `Suspended ${profile.email}`,
                            )
                          }
                          className={cn(
                            "flex h-8 items-center gap-1.5 border px-2.5 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors",
                            profile.banned
                              ? "border-line text-steel hover:border-lime hover:text-lime"
                              : "border-line text-steel hover:border-signal/50 hover:text-signal",
                          )}
                        >
                          {profile.banned ? (
                            <Shield className="size-3" strokeWidth={1.5} />
                          ) : (
                            <Ban className="size-3" strokeWidth={1.5} />
                          )}
                          {profile.banned ? "Unban" : "Ban"}
                        </button>
                      )}

                      {!self && (
                        <button
                          type="button"
                          disabled={!canDelete || pending}
                          onClick={() => setRemoving(profile)}
                          title={
                            canDelete
                              ? `Delete ${profile.email}`
                              : "Add SUPABASE_SERVICE_ROLE_KEY to enable deletion"
                          }
                          className="flex size-8 items-center justify-center border border-line text-steel transition-colors hover:border-signal/50 hover:text-signal disabled:opacity-40"
                          aria-label={`Delete ${profile.email}`}
                        >
                          <Trash2 className="size-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <div className="border border-dashed border-line px-6 py-16 text-center">
          <p className="display text-5xl text-line">0</p>
          <p className="mt-3 font-display text-xl uppercase text-fog">No accounts match.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className={buttonStyles({ variant: "outline", size: "sm", className: "mt-4" })}
          >
            Reset filters
          </button>
        </div>
      )}

      {removing && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={`Delete ${removing.email}`}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/85 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setRemoving(null);
          }}
        >
          <div className="glass-strong w-full max-w-md border p-5">
            <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-signal">
              <ShieldOff className="size-3.5" strokeWidth={1.5} />
              Permanent delete
            </p>
            <p className="mt-3 font-display text-2xl uppercase tracking-[-0.02em] text-fog">
              Remove this account?
            </p>
            <p className="mt-2 break-all text-sm leading-6 text-steel">
              <span className="text-fog">{removing.email}</span> loses access immediately. The auth
              record and profile are deleted; files they added stay in the archive.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setRemoving(null)}
                className={buttonStyles({ variant: "outline", size: "sm" })}
              >
                <Check className="size-3" strokeWidth={2} />
                Keep account
              </button>
              <button
                type="button"
                disabled={pendingId === removing.id}
                onClick={() =>
                  run(removing.id, () => deleteUser(removing.id), `Deleted ${removing.email}`)
                }
                className={buttonStyles({
                  variant: "light",
                  size: "sm",
                  className: "border-signal/60 text-signal hover:border-signal",
                })}
              >
                {pendingId === removing.id ? (
                  <Loader2 className="size-3 animate-spin" strokeWidth={2} />
                ) : (
                  <Trash2 className="size-3" strokeWidth={1.75} />
                )}
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
