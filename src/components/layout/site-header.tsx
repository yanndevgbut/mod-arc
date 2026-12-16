"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, LogIn, LogOut, Menu, X } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/wordmark";
import {
  SearchDialog,
  SearchShortcutButton,
} from "@/components/layout/search-dialog";
import { useCategories } from "@/components/providers/categories-provider";
import { useAuthGate } from "@/components/auth/auth-gate";
import type { Collection, Mod } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Archive", href: "/browse" },
  { label: "Categories", href: "/#categories" },
  { label: "How it checks", href: "/#ritual" },
  { label: "Collections", href: "/#collections" },
];

const MOBILE_LINKS_BASE = [
  { label: "Archive", href: "/browse" },
  { label: "Categories", href: "/#categories" },
  { label: "How it checks", href: "/#ritual" },
  { label: "Collections", href: "/#collections" },
  { label: "Submit a build", href: "/#submit" },
];

export function SiteHeader({
  mods,
  collections,
}: {
  mods: Mod[];
  collections: Collection[];
}) {
  const pathname = usePathname();
  const categories = useCategories();
  const { user, checked, openAuth, signOut } = useAuthGate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const mobileLinks = MOBILE_LINKS_BASE.map((item) => ({
    ...item,
    meta:
      item.href === "/browse"
        ? `${mods.length} files`
        : item.href === "/#categories"
          ? `${String(categories.length).padStart(2, "0")} shelves`
          : item.href === "/#collections"
            ? `${String(collections.length).padStart(2, "0")} stacks`
            : item.href === "/#ritual"
              ? "03 steps"
              : "Open call",
  }));

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }

      if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-colors duration-300",
          scrolled
            ? "border-line glass-strong"
            : "border-transparent bg-ink/70 backdrop-blur-md",
        )}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-4">
          <div className="flex items-center gap-10">
            <Wordmark />
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
              {NAV.map((item) => {
                const active =
                  item.href === "/browse"
                    ? pathname.startsWith("/browse")
                    : false;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "link-underline font-mono text-[9px] uppercase tracking-[0.15em] transition-colors",
                      active ? "text-lime" : "text-steel hover:text-fog",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:block">
              <SearchShortcutButton onClick={() => setSearchOpen(true)} />
            </span>
            <span className="sm:hidden">
              <SearchShortcutButton onClick={() => setSearchOpen(true)} compact />
            </span>

            {checked &&
              (user ? (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  title={user.email}
                  className="hidden h-9 items-center gap-2 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-steel transition-colors hover:border-signal/50 hover:text-signal sm:inline-flex"
                >
                  <LogOut className="size-3" strokeWidth={1.75} />
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openAuth}
                  className="hidden h-9 items-center gap-2 border border-line px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-fog transition-colors hover:border-lime hover:text-lime sm:inline-flex"
                >
                  <LogIn className="size-3" strokeWidth={1.75} />
                  Sign in
                </button>
              ))}

            <Link
              href="/browse"
              className={buttonStyles({ variant: "primary", size: "sm", className: "hidden sm:inline-flex" })}
            >
              Browse files
              <ArrowUpRight className="size-3.5" strokeWidth={2} />
            </Link>

            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center border border-line text-fog transition-colors hover:border-lime hover:text-lime lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-4" strokeWidth={1.75} />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[92] bg-ink/80 backdrop-blur-sm" />
                <Dialog.Content className="fixed inset-0 z-[93] flex flex-col overflow-y-auto bg-ink p-5 outline-none sm:p-8">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Site navigation. Close the menu to return to the page.
                  </Dialog.Description>
                  <div className="flex items-center justify-between">
                    <Wordmark />
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="flex size-11 items-center justify-center border border-line text-fog transition-colors hover:border-lime hover:text-lime"
                        aria-label="Close menu"
                      >
                        <X className="size-5" strokeWidth={1.5} />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav className="mt-14 flex flex-col border-t border-line" aria-label="Mobile navigation">
                    {mobileLinks.map((item, index) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-center justify-between gap-4 border-b border-line py-5"
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="font-mono text-[9px] tracking-[0.15em] text-steel">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="display text-4xl text-fog transition-colors group-hover:text-lime sm:text-5xl">
                            {item.label}
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-steel sm:block">
                            {item.meta}
                          </span>
                          <ArrowUpRight
                            className="size-5 text-steel transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime"
                            strokeWidth={1.5}
                          />
                        </span>
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-auto flex flex-col gap-4 pt-10">
                    {checked && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          if (user) {
                            void signOut();
                          } else {
                            window.setTimeout(openAuth, 120);
                          }
                        }}
                        className="flex h-12 items-center justify-between border border-line px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-fog transition-colors hover:border-lime hover:text-lime"
                      >
                        <span className="flex items-center gap-2">
                          {user ? (
                            <LogOut className="size-3.5" strokeWidth={1.75} />
                          ) : (
                            <LogIn className="size-3.5" strokeWidth={1.75} />
                          )}
                          {user ? "Sign out" : "Sign in / Create account"}
                        </span>
                        <span className="max-w-[45%] truncate text-[8px] tracking-[0.1em] text-steel">
                          {user?.email ?? "Members"}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        window.setTimeout(() => setSearchOpen(true), 120);
                      }}
                      className="flex h-12 items-center justify-between border border-line px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-steel"
                    >
                      Search the archive
                      <span className="text-lime">⌘K</span>
                    </button>
                    <a
                      href="mailto:hello@modarc.example"
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-steel transition-colors hover:text-lime"
                    >
                      hello@modarc.example
                    </a>
                    <p className="font-mono text-[9px] uppercase leading-5 tracking-[0.12em] text-steel/60">
                      MOD/ARC keeps a curated archive of mods, patches, and tools.
                    </p>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>

      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        mods={mods}
        collections={collections}
      />
    </>
  );
}
