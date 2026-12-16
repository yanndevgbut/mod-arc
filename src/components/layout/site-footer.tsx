import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";

const COLUMNS = [
  {
    title: "Archive",
    links: [
      { label: "All files", href: "/browse" },
      { label: "Game Mods", href: "/browse?cat=game-mods" },
      { label: "App Mods", href: "/browse?cat=app-mods" },
      { label: "Tools", href: "/browse?cat=tools" },
      { label: "Emulators", href: "/browse?cat=emulators" },
    ],
  },
  {
    title: "Collections",
    links: [
      { label: "Second Wind", href: "/browse?collection=second-wind" },
      { label: "Pocket Toolkit", href: "/browse?collection=pocket-toolkit" },
      { label: "Clean Install", href: "/browse?collection=clean-install" },
      { label: "Texture Packs", href: "/browse?cat=texture-packs" },
      { label: "Save Editors", href: "/browse?cat=save-editors" },
    ],
  },
  {
    title: "The archive",
    links: [
      { label: "How checks work", href: "/#ritual" },
      { label: "Submit a build", href: "/#submit" },
      { label: "Contact", href: "mailto:hello@modarc.example" },
      { label: "Back to top", href: "#top" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink">
      <div className="wrap pt-16 pb-8 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label text-steel">THE MOD ARCHIVE / EST. 2026</p>
            <p className="display mt-5 max-w-[12ch] text-4xl text-fog sm:text-5xl">
              Every file checked. Every version kept.
            </p>
            <a
              href="mailto:hello@modarc.example"
              className="mt-8 inline-flex items-center gap-2 border-b border-line pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-steel transition-colors hover:border-lime hover:text-lime"
            >
              hello@modarc.example
              <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="label mb-4 text-lime">{column.title}</p>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="link-underline inline-block text-sm text-steel transition-colors hover:text-fog"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 flex items-end justify-between gap-4 border-t border-line pt-6">
          <Link
            href="/"
            className="display max-w-[9ch] text-[clamp(4rem,15vw,13rem)] leading-[0.72] text-fog transition-colors hover:text-lime sm:max-w-none"
          >
            MOD<span className="text-lime">/</span>ARC
          </Link>
          <a
            href="#top"
            className="mb-1 flex size-11 shrink-0 items-center justify-center border border-line text-steel transition-colors hover:border-lime hover:text-lime"
            aria-label="Back to top"
          >
            <ArrowUp className="size-4" strokeWidth={1.5} />
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 font-mono text-[9px] uppercase leading-5 tracking-[0.12em] text-steel/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MOD/ARC. Frontend demo — all catalog entries are fictional.</p>
          <p className="flex items-center gap-3">
            <span className="size-1.5 bg-lime" aria-hidden />
            Built for the archive
          </p>
        </div>
      </div>
    </footer>
  );
}
