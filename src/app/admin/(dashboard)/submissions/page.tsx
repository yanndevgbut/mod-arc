import Link from "next/link";

export const metadata = {
  title: "Submissions",
  robots: { index: false, follow: false },
};

export default function SubmissionsPage() {
  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-line pb-5">
        <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
          <span className="text-lime">Queue</span>
          <span className="h-px w-6 bg-line" aria-hidden />
          <span>Submissions</span>
        </div>
        <h1 className="display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] text-fog">
          Incoming builds <span className="text-outline-paper">soon.</span>
        </h1>
        <p className="mt-3 max-w-[48ch] text-sm leading-6 text-steel">
          The submission queue is coming next. This screen is a placeholder: mock
          rows, approve/reject actions, and report triage will land after Files.
        </p>
      </div>

      <div className="mt-4 border border-line bg-ink-2 p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel/60">
          Route: /admin/submissions / status: placeholder
        </p>
      </div>

      <Link
        href="/admin"
        className="mt-5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.13em] text-lime hover:text-fog"
      >
        Back to overview
      </Link>
    </div>
  );
}
