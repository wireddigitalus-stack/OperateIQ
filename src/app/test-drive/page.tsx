import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plans";
import { parseSandboxTab } from "@/lib/sandbox-data";
import InteractiveSandbox from "@/components/marketing/InteractiveSandbox";

export const metadata: Metadata = {
  title: `35-Unit Property Management Test Drive — Live Demo (No Signup) | ${BRAND.name}`,
  description:
    "Test-drive a pre-populated 35-unit apartment building dashboard with live maintenance tickets, cleaner turnover checklists, a 38-stall visual parking lot grid, and off-platform rent roll — zero email or signup required.",
  alternates: { canonical: `${BRAND.url}/test-drive` },
  openGraph: {
    title: `35-Unit Building Test Drive — Live Demo | ${BRAND.name}`,
    description:
      "Click through maintenance tickets, cleaner turnover schedules, and a visual apartment parking lot grid right in your browser before signing up.",
    url: `${BRAND.url}/test-drive`,
  },
};

export default async function TestDrivePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab = parseSandboxTab(params?.tab);

  return (
    <div className="oiq-page min-h-screen">
      <section className="oiq-glow pt-28 pb-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-300">
              <Sparkles size={13} /> Interactive Test Drive · Zero Signup or Email Required
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Test-Drive a <span className="oiq-grad-text">35-Unit Mixed Portfolio</span> Right Now
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300">
              Filter by Apartments (24), Commercial Suites (6), or Residential Homes (5) — or view all 35 together. Dispatch maintenance tickets, complete cleaner turnovers, assign stalls on the 38-bay visual parking lot grid, and log rent live.
            </p>
          </div>

          <InteractiveSandbox initialTab={initialTab} />

          {/* Below-demo highlights & CTA */}
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Zero Email Gate",
                body: "Unlike legacy property software that forces a 30-minute sales call before you see the dashboard, test every day-to-day workflow here first.",
              },
              {
                title: "Flat Pricing ($29–$149/mo)",
                body: "Import your 5-unit, 35-unit, or 120-unit building with zero per-door surcharges, zero mandatory onboarding packages, and zero EFT markups.",
              },
              {
                title: "Import in 5 Minutes",
                body: "Upload your existing Excel/CSV rent roll or paper PDF leases — OpsIQ extracts tenants, units, and lease dates automatically.",
              },
            ].map((card) => (
              <div key={card.title} className="oiq-card p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <CheckCircle2 size={16} className="text-cyan-400" />
                  <span>{card.title}</span>
                </div>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 oiq-card p-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <h2 className="text-xl font-bold text-white">Ready to run your own portfolio like this?</h2>
              <p className="text-sm text-slate-400 mt-1">
                Start a {TRIAL_DAYS}-day free trial with no credit card required — or compare us against Buildium &amp; DoorLoop.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 flex-shrink-0">
              <Link href="/compare" className="oiq-btn-ghost text-sm">
                Compare Pricing
              </Link>
              <Link href="/signup" className="oiq-btn text-sm">
                Start {TRIAL_DAYS}-day free trial <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
