import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  Fingerprint,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge, StatusDot } from "@/components/ui/badge";
import { PlatformChips } from "@/components/ui/platform-chips";
import { SectionHeading } from "@/components/ui/section-heading";
import { ModCard } from "@/components/catalog/mod-card";
import { Gallery } from "@/components/detail/gallery";
import { DownloadPanel, MobileDownloadBar } from "@/components/detail/download-panel";
import { DownloadAction } from "@/components/detail/download-action";
import { Changelog } from "@/components/detail/changelog";
import {
  findCategory,
} from "@/data/categories";
import { getCategories } from "@/data/category-queries";
import {
  getRelatedMods,
  getMod,
  hasSupabaseEnv,
} from "@/data/mods";
import { getCurrentUser } from "@/lib/auth-server";
import {
  demoHash,
  formatDate,
  formatDownloads,
  formatSize,
  getInitials,
  platformShort,
} from "@/lib/utils";

// No generateStaticParams: the archive is data-driven and may be empty, so the
// route resolves per request. `getMods` is cached and tagged for revalidation.

// The detail route is fully prerendered per slug; opt out of instant-navigation
// validation for the URL-specific params read.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [mod, categories] = await Promise.all([getMod(slug), getCategories()]);

  if (!mod) {
    return { title: "File not found" };
  }

  const category = findCategory(categories, mod.category);

  return {
    title: `${mod.title} — ${mod.creator}`,
    description: mod.description,
    alternates: { canonical: `/mod/${mod.slug}` },
    openGraph: {
      title: `${mod.title} — MOD/ARC`,
      description: `${mod.description.slice(0, 150)}… v${mod.version} for ${mod.platforms.join(", ")}.`,
      url: `/mod/${mod.slug}`,
      type: "website",
    },
    other: {
      "modarc:category": category?.label ?? "File",
      "modarc:version": mod.version,
      "modarc:creator": mod.creator,
    },
  };
}

function Marker({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
      <span className="text-lime">{index}</span>
      <span className="h-px w-8 bg-line" />
      <span>{label}</span>
    </div>
  );
}

export default async function ModPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [mod, categories] = await Promise.all([getMod(slug), getCategories()]);

  if (!mod) {
    notFound();
  }

  if (hasSupabaseEnv()) {
    const user = await getCurrentUser();
    if (!user) {
      redirect(`/login?next=${encodeURIComponent(`/mod/${slug}`)}`);
    }
  }

  const category = findCategory(categories, mod.category);
  const related = await getRelatedMods(mod, 3);
  const hash = demoHash(`${mod.slug}:${mod.version}`);
  const latest = mod.versions[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: mod.title,
    applicationCategory: "GameApplication",
    operatingSystem: mod.platforms.join(", "),
    softwareVersion: mod.version,
    fileSize: `${mod.sizeMB}MB`,
    datePublished: latest?.date ?? mod.updatedAt,
    description: mod.description,
    author: { "@type": "Organization", name: mod.creator },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    downloadUrl: `https://modarc.example/api/manifest/${mod.slug}`,
    interactionStatistic: {
      "@type": "InteractionCounter",
      interactionType: "https://schema.org/DownloadAction",
      userInteractionCount: mod.downloads,
    },
  };

  return (
    <article className="pb-16 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 dot-grid opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-lime/[0.07] blur-3xl"
          aria-hidden
        />

        <div className="wrap relative pt-6 pb-12 sm:pt-8 sm:pb-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel"
          >
            <Link href="/browse" className="transition-colors hover:text-lime">
              Archive
            </Link>
            <span aria-hidden>/</span>
            <Link
              href={`/browse?cat=${mod.category}`}
              className="transition-colors hover:text-lime"
            >
              {category?.label}
            </Link>
            <span aria-hidden>/</span>
            <span className="max-w-[40ch] truncate text-fog/80">{mod.title}</span>
          </nav>

          <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lime">
                  <StatusDot className="bg-ink" />
                  VERIFIED / CHECKED
                </Badge>
                <Badge tone="outline">{category?.label}</Badge>
                {mod.isNew && <Badge tone="signal">NEW THIS WEEK</Badge>}
              </div>

              <h1 className="display mt-5 text-[clamp(2.9rem,7vw,6.4rem)] text-fog">
                {mod.title}
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <span className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center border border-line bg-ink-2 font-mono text-[10px] tracking-[0.08em] text-lime">
                    {getInitials(mod.creator)}
                  </span>
                  <span>
                    <span className="block font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
                      Built by
                    </span>
                    <span className="mt-0.5 block text-sm text-fog">{mod.creator}</span>
                  </span>
                </span>
                <span className="hidden h-8 w-px bg-line sm:block" aria-hidden />
                <span>
                  <span className="block font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
                    Updated
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-fog">
                    {formatDate(mod.updatedAt)}
                  </span>
                </span>
                <span className="hidden h-8 w-px bg-line sm:block" aria-hidden />
                <span>
                  <span className="block font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
                    Downloads
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-fog">
                    <Download className="size-3 text-lime" strokeWidth={1.5} />
                    {formatDownloads(mod.downloads)}
                  </span>
                </span>
              </div>

              <p className="mt-7 max-w-[58ch] text-base leading-7 text-steel sm:text-lg sm:leading-8">
                {mod.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-1.5">
                {mod.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-line px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-steel"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 hidden flex-wrap items-center gap-4 lg:flex">
                <DownloadAction mod={mod} label="Download build" />
                <span className="font-mono text-[8px] uppercase leading-4 tracking-[0.12em] text-steel">
                  {formatSize(mod.sizeMB)} / v{mod.version}
                  <br />
                  Plain-text manifest
                </span>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
                {[
                  { label: "Version", value: `v${mod.version}` },
                  { label: "Size", value: formatSize(mod.sizeMB) },
                  { label: "Platforms", value: mod.platforms.map(platformShort).join(" / ") },
                  { label: "Manifest", value: "Included" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-ink px-3.5 py-3">
                    <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 font-mono text-xs text-fog">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <Gallery mod={mod} />
            </div>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-ink-2">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-3 font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 text-lime" strokeWidth={1.5} />
            SHA-256 checked / no bundled installers
          </span>
          <span className="hidden items-center gap-2 sm:flex">
            <Fingerprint className="size-3.5" strokeWidth={1.5} />
            {hash.slice(0, 12)}…{hash.slice(-8)}
          </span>
          <span className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-lime" strokeWidth={1.5} />
            Archive build
          </span>
        </div>
      </div>

      <div className="wrap pt-12 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <section id="about">
              <Marker index="01" label="About the build" />
              <h2 className="display mt-5 max-w-[16ch] text-[clamp(2.4rem,4.6vw,4rem)] text-fog">
                What it changes.
              </h2>
              <p className="mt-5 max-w-[62ch] text-sm leading-7 text-steel sm:text-base">
                This build is a focused pass, not a kitchen-sink overhaul. Each feature below
                ships with the version and a way back to the previous release.
              </p>

              <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
                {mod.features.map((feature, index) => (
                  <div key={feature} className="group bg-ink-2 p-5 transition-colors hover:bg-ink-3">
                    <span className="font-mono text-[9px] tracking-[0.13em] text-lime">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-3 text-sm leading-6 text-fog/90">{feature}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="requirements" className="mt-14">
              <Marker index="02" label="Before you install" />
              <div className="mt-5 bg-paper text-ink">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/20 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/60 sm:px-6">
                  <span className="flex items-center gap-2 text-ink">
                    <span className="size-1.5 bg-signal" aria-hidden />
                    READ FIRST / REQUIREMENTS
                  </span>
                  <span>v{mod.version} / {formatSize(mod.sizeMB)}</span>
                </div>
                <ul className="grid gap-px bg-ink/15 sm:grid-cols-2">
                  {mod.requirements.map((requirement, index) => (
                    <li
                      key={requirement}
                      className={`flex items-start gap-3 bg-paper px-5 py-4 text-sm leading-6 text-ink/80 sm:px-6 ${
                        index === mod.requirements.length - 1 &&
                        mod.requirements.length % 2 === 1
                          ? "sm:col-span-2"
                          : ""
                      }`}
                    >
                      <span className="mt-2.5 size-1 shrink-0 bg-ink" aria-hidden />
                      {requirement}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/20 px-5 py-3 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/50 sm:px-6">
                  <span>Back up your saves before the first launch</span>
                  <span className="text-ink">Rollback included</span>
                </div>
              </div>
            </section>

            <section id="install" className="mt-14">
              <Marker index="03" label="Install path" />
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <h2 className="display max-w-[14ch] text-[clamp(2.4rem,4.6vw,4rem)] text-fog">
                  {mod.installSteps.length} steps to first run.
                </h2>
                <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
                  {String(mod.installSteps.length).padStart(2, "0")} steps / ~
                  {mod.installSteps.length * 2} min
                </span>
              </div>

              <ol className="mt-8 border-t border-line">
                {mod.installSteps.map((step, index) => (
                  <li
                    key={step}
                    className="group grid grid-cols-[40px_1fr_auto] items-start gap-4 border-b border-line py-5 sm:gap-6"
                  >
                    <span className="relative flex size-10 items-center justify-center border border-line font-mono text-[10px] tracking-[0.08em] text-steel transition-colors group-hover:border-lime group-hover:text-lime">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="pt-2 text-sm leading-6 text-fog/85 sm:text-base sm:leading-7">
                      {step}
                    </p>
                    <span className="pt-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/50">
                      {index === mod.installSteps.length - 1 ? "Done" : `0${index + 2}`}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex flex-wrap items-center gap-4 border border-line bg-ink-2 px-4 py-3 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                <span className="flex items-center gap-2 text-lime">
                  <Download className="size-3.5" strokeWidth={1.5} />
                  Manifest included
                </span>
                <span>Folder map / version / rollback path</span>
              </div>
            </section>

            <section id="changelog" className="mt-14">
              <Marker index="04" label="Version history" />
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <h2 className="display text-[clamp(2.4rem,4.6vw,4rem)] text-fog">
                  Changelog.
                </h2>
                <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-steel">
                  {String(mod.versions.length).padStart(2, "0")} versions kept
                </span>
              </div>
              <div className="mt-6">
                <Changelog mod={mod} />
              </div>
            </section>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <Link
                href="/browse"
                className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-lime"
              >
                <ArrowLeft
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
                  strokeWidth={1.75}
                />
                Back to the archive
              </Link>
              <Link
                href={`/browse?cat=${mod.category}`}
                className="group inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.13em] text-steel transition-colors hover:text-lime"
              >
                More {category?.label.toLowerCase()}
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <DownloadPanel mod={mod} />

              <div className="mt-3 border border-line bg-ink p-4">
                <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-steel">
                  About this download
                </p>
                <p className="mt-2 text-xs leading-5 text-steel/80">
                  Files are hosted externally. This button downloads a plain-text manifest
                  that describes the build, its hash, and its version history.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <PlatformChips platforms={mod.platforms} />
                  <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.11em] text-steel/50">
                    {categories.length} shelves
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line bg-ink-2/40">
          <div className="wrap section">
            <SectionHeading
              index="05"
              eyebrow="SAME SHELF / NEXT"
              title="Related files"
              description="Builds that share the shelf, the install path, or the same stubborn problem."
              action={{ label: "All files", href: "/browse" }}
            />
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ModCard key={item.slug} mod={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="h-20 lg:hidden" aria-hidden />
      <MobileDownloadBar mod={mod} />
    </article>
  );
}
