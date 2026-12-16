import {
  FileArchive,
  Inbox,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  getActivity,
  getAdminStats,
  getCategoryShare,
  getDownloadTrend,
  getPlatformShare,
  getReports,
  getSubmissions,
  getTopFiles,
  storage,
} from "@/data/admin";
import { findCategory } from "@/data/categories";
import { getCategories } from "@/data/category-queries";
import { CategoryBars, Sparkline } from "@/components/admin/charts";
import { MiniStat, SectionTitle, StatCard } from "@/components/admin/stat-card";
import { StatusDot } from "@/components/ui/badge";
import {
  formatDate,
  formatDownloads,
  formatNumber,
  formatSize,
} from "@/lib/utils";

const ACTIVITY_TONE = {
  upload: "text-lime",
  approve: "text-lime",
  reject: "text-signal",
  report: "text-signal",
  hide: "text-steel",
  publish: "text-lime",
  user: "text-signal",
  category: "text-lime",
  settings: "text-signal",
} as const;

export default async function AdminOverviewPage() {
  const [stats, trend, categoryShare, submissions, reports, activity, topFiles, platformShare, categories] =
    await Promise.all([
      getAdminStats(),
      getDownloadTrend(),
      getCategoryShare(),
      getSubmissions(),
      getReports(),
      getActivity(),
      getTopFiles(5),
      getPlatformShare(),
      getCategories(),
    ]);

  const lastWeek = trend[trend.length - 1];
  const trendDelta =
    trend.length >= 2
      ? Math.round(
          ((trend[trend.length - 1].value - trend[0].value) /
            Math.max(trend[0].value, 1)) *
            1000,
        ) / 10
      : 0;

  const totalDownloads = stats.downloads;
  const totalSizeMB = 0;

  return (
    <div className="space-y-10">
      <div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="flex items-center gap-2 text-lime">
            <StatusDot />
            Queue online
          </span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>
            {stats.files} files /{" "}
            {stats.accounts > 0 ? `${stats.accounts} accounts` : "no accounts yet"}
          </span>
        </div>
        <h1 className="display mt-5 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          Archive <span className="text-outline-paper">overview.</span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-sm leading-6 text-steel sm:text-base sm:leading-7">
          {stats.files === 0
            ? "The archive is empty. Add files from the admin panel or insert them directly in the Supabase dashboard."
            : "One screen for the health of the archive: what shipped, what is waiting, and what needs a human."}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Live files"
          value={String(stats.files).padStart(2, "0")}
          detail="Published across every shelf"
          tone="lime"
        />
        <StatCard
          label="Total downloads"
          value={formatDownloads(totalDownloads)}
          detail={`${formatNumber(totalDownloads)} clean pulls`}
          delta={trendDelta}
        />
        <StatCard
          label="In the queue"
          value={String(stats.pending + stats.reviewing).padStart(2, "0")}
          detail={`${stats.pending} pending / ${stats.reviewing} reviewing`}
        />
        <StatCard
          label="Open reports"
          value={String(stats.openReports).padStart(2, "0")}
          detail="Needs triage this week"
          tone={stats.openReports > 0 ? "signal" : "default"}
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-12">
        <div className="space-y-8 xl:col-span-7">
          <div>
            <SectionTitle
              index="01"
              title="Download trend"
              action={
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                  Last 12 weeks
                </span>
              }
            />
            <div className="border border-line bg-ink-2">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-4 py-3">
                <div>
                  <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                    This week
                  </p>
                  <p className="mt-1 font-display text-3xl leading-none tracking-[-0.03em] text-fog">
                    {formatNumber(lastWeek?.value ?? 0)}
                  </p>
                </div>
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-lime">
                  {trendDelta >= 0 ? "+" : ""}
                  {trendDelta}% vs week 01
                </span>
              </div>
              <div className="px-2 pt-4 pb-2">
                <Sparkline data={trend} />
              </div>
              <div className="flex justify-between border-t border-line px-4 py-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                <span>W01</span>
                <span>W06</span>
                <span>W12</span>
              </div>
            </div>
          </div>

          <CategoryBars data={categoryShare} />
        </div>

        <div className="space-y-8 xl:col-span-5">
          <div>
            <SectionTitle index="02" title="Queue snapshot" />
            <div className="border border-line bg-ink-2 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-fog">
                  <Inbox className="size-3.5 text-lime" strokeWidth={1.5} />
                  Submissions
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                  {submissions.length} total
                </span>
              </div>
              <div className="mt-3">
                {submissions.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 border-t border-line py-2.5"
                  >
                    <span className="min-w-0 truncate font-mono text-[9px] uppercase tracking-[0.1em] text-fog/90">
                      {item.title}
                    </span>
                    <span
                      className={
                        item.status === "pending"
                          ? "shrink-0 font-mono text-[8px] uppercase tracking-[0.12em] text-lime"
                          : "shrink-0 font-mono text-[8px] uppercase tracking-[0.12em] text-steel"
                      }
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                  Review screen next
                </span>
                <span className="border border-line px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
                  Soon
                </span>
              </div>
            </div>
          </div>

          <div>
            <SectionTitle index="03" title="Archive vitals" />
            <div className="border border-line bg-ink-2 px-4 py-1">
              <MiniStat label="Creators" value={String(stats.creators).padStart(2, "0")} detail={`${stats.featured} featured`} />
              <MiniStat label="Payload" value={formatSize(totalSizeMB)} detail={`${storage.usedGB} / ${storage.quotaGB} GB`} />
              <MiniStat label="Platforms" value={`${platformShare.length} targets`} detail="Win-led" />
              <MiniStat label="Reports" value={`${stats.openReports} open`} detail={`${reports.length} tracked`} />
            </div>
            <div className="mt-2 border border-line bg-ink-2 p-4">
              <div className="flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.14em] text-steel">
                <span>Storage</span>
                <span className="text-fog">
                  {Math.round((storage.usedGB / storage.quotaGB) * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-ink">
                <div
                  className="h-full bg-lime"
                  style={{ width: `${Math.min((storage.usedGB / storage.quotaGB) * 100, 100)}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                {storage.usedGB} GB of {storage.quotaGB} GB reserved quota
              </p>
            </div>
          </div>

          <div>
            <SectionTitle index="04" title="Top files" />
            <div className="border border-line bg-ink-2">
              {topFiles.map((mod, index) => (
                <a
                  key={mod.slug}
                  href={`/mod/${mod.slug}`}
                  className="group flex items-center gap-3 border-b border-line px-4 py-3 transition-colors last:border-b-0 hover:bg-ink-3"
                >
                  <span className="font-mono text-[9px] text-steel">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-base uppercase leading-none tracking-[-0.02em] text-fog transition-colors group-hover:text-lime">
                      {mod.title}
                    </span>
                    <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                      {findCategory(categories, mod.category)?.label} / {mod.creator}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[9px] text-steel">
                    {formatDownloads(mod.downloads)}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <SectionTitle index="05" title="Activity log" />
          <ol className="border border-line bg-ink-2">
            {activity.map((entry) => (
              <li
                key={entry.id}
                className="grid grid-cols-[64px_1fr] gap-3 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[80px_1fr_auto]"
              >
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                  {entry.at.slice(5, 10)}
                </span>
                <span className="min-w-0">
                  <span className={`block font-mono text-[8px] uppercase tracking-[0.14em] ${ACTIVITY_TONE[entry.kind]}`}>
                    {entry.kind}
                  </span>
                  <span className="mt-1 block text-[13px] leading-5 text-fog/85">
                    {entry.message}
                  </span>
                </span>
                <span className="hidden self-start font-mono text-[8px] uppercase tracking-[0.12em] text-steel/50 sm:block">
                  {entry.meta}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="xl:col-span-5">
          <SectionTitle
            index="06"
            title="Reports"
            action={
              <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-signal">
                <ShieldAlert className="size-3" strokeWidth={1.5} />
                {stats.openReports} open
              </span>
            }
          />
          <div className="border border-line bg-ink-2">
            {reports.map((report) => (
              <div key={report.id} className="border-b border-line px-4 py-3 last:border-b-0">
                <div className="flex items-center justify-between gap-3 font-mono text-[8px] uppercase tracking-[0.12em]">
                  <span className="text-lime">{report.id}</span>
                  <span
                    className={report.status === "open" ? "text-signal" : "text-steel"}
                  >
                    {report.status}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-5 text-fog/85">{report.reason}</p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-steel/60">
                  {report.modSlug} / {formatDate(report.openedAt)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <SectionTitle index="07" title="Platform reach" />
            <div className="border border-line bg-ink-2 px-4 py-1">
              {platformShare.map((item) => (
                <MiniStat key={item.platform} label={item.platform} value={`${item.files} files`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-mono text-[8px] uppercase tracking-[0.13em] text-steel/60">
        <span className="flex items-center gap-2">
          <FileArchive className="size-3" strokeWidth={1.5} />
          Snapshot as of now / data from Supabase
        </span>
        <span className="flex items-center gap-2">
          <Users className="size-3" strokeWidth={1.5} />
          {stats.creators} creators
        </span>
      </div>
    </div>
  );
}