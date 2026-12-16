import Link from "next/link";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { Counter } from "@/components/ui/counter";
import { buttonStyles } from "@/components/ui/button";

const STATS = [
  { value: 24, label: "Files in the archive", suffix: "" },
  { value: 6, label: "Categories", suffix: "" },
  { value: 9, label: "Creators", suffix: "" },
  { value: 100, label: "Hash checked", suffix: "%" },
];

const CHECKS = [
  "Archive structure and script blocks",
  "One SHA-256 per release",
  "Version history with rollback",
  "A plain install manifest",
];

export function TrustSubmit() {
  return (
    <section id="submit" className="section relative overflow-hidden bg-paper text-ink">
      <div className="pointer-events-none absolute inset-0 paper-noise opacity-70" aria-hidden />
      <div className="wrap relative">
        <Reveal>
          <SectionHeading
            index="06"
            eyebrow="VERIFIED / SUBMIT"
            title="Checked before it lands."
            description="No auto-imports. Every build is opened, inspected, hashed, and written into the archive by a person."
            tone="light"
          />
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-7" delay={0.05}>
            <div className="grid grid-cols-2 gap-px border border-ink/20 bg-ink/20">
              {STATS.map((stat) => (
                <div key={stat.label} className="bg-paper p-5 sm:p-7">
                  <p className="font-display text-[clamp(2.8rem,5vw,4.8rem)] font-semibold leading-none tracking-[-0.05em]">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="mt-3 font-mono text-[9px] uppercase leading-4 tracking-[0.13em] text-ink/55">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {CHECKS.map((check) => (
                <div
                  key={check}
                  className="flex items-center gap-3 border-b border-ink/20 py-3 text-sm text-ink/75"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center bg-ink text-lime">
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  {check}
                </div>
              ))}
            </div>

            <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/45">
              Demo dataset / figures describe the sample archive
            </p>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.12}>
            <div className="relative flex h-full flex-col overflow-hidden bg-lime p-6 text-ink sm:p-8">
              <div className="pointer-events-none absolute -right-10 -bottom-16 font-display text-[15rem] font-semibold leading-none tracking-[-0.08em] text-ink/[0.07] select-none" aria-hidden>
                SUB
              </div>
              <div className="relative flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em]">
                <span className="flex items-center gap-2">
                  <span className="size-1.5 bg-ink" aria-hidden />
                  OPEN CALL / 2026
                </span>
                <span>01 — 04</span>
              </div>

              <h3 className="relative mt-10 max-w-[12ch] font-display text-[clamp(2.4rem,4vw,3.8rem)] font-semibold uppercase leading-[0.9] tracking-[-0.045em]">
                Built something worth installing?
              </h3>
              <p className="relative mt-5 max-w-[36ch] text-sm leading-6 text-ink/70">
                Send the build, a changelog, a SHA-256, and a way to reach you. If it
                holds up, it gets a file receipt and a place in the archive.
              </p>

              <div className="relative mt-auto flex flex-col gap-3 pt-10">
                <a
                  href="mailto:submit@modarc.example?subject=MOD%2FARC%20submission"
                  className={`${buttonStyles({ variant: "light", size: "lg" })} w-full justify-between`}
                >
                  Submit a build
                  <Mail className="size-4" strokeWidth={1.75} />
                </a>
                <Link
                  href="/#ritual"
                  className="group flex items-center justify-between border-b border-ink/30 pb-2 font-mono text-[9px] uppercase tracking-[0.13em] text-ink/70 transition-colors hover:border-ink hover:text-ink"
                >
                  Read the check first
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                  />
                </Link>
              </div>

              <div className="relative mt-6 flex items-center justify-between border-t border-ink/25 pt-3 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/50">
                <span>Include a hash / include a rollback</span>
                <span>submit@modarc.example</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
