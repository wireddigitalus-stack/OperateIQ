import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, Play, Scale } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plans";

export const metadata: Metadata = {
  title: `Compare Property Management Software | ${BRAND.name}`,
  description:
    "Side-by-side pricing and feature comparisons of PropOpsIQ vs. Buildium, PropOpsIQ vs. DoorLoop, and the best software for apartment parking and unit turnover management.",
  alternates: { canonical: `${BRAND.url}/compare` },
};

const GUIDES = [
  {
    href: "/compare/propopsiq-vs-buildium",
    badge: "Head-to-Head · Pricing & Fees",
    title: "PropOpsIQ vs. Buildium",
    subtitle: "Flat $29–$149/mo pricing vs. unit-scaled plans, EFT fees & mandatory onboarding",
    highlights: [
      "Interactive 5–150 unit annual cost calculator",
      "Transparent breakdown of EFT, eSignature & onboarding add-on costs",
      "Side-by-side comparison of crew apps, parking grids, and Schedule E exports",
    ],
  },
  {
    href: "/compare/propopsiq-vs-doorloop",
    badge: "Head-to-Head · Small & Mid-Size Portfolios",
    title: "PropOpsIQ vs. DoorLoop",
    subtitle: "Why 10–100 unit landlords pick flat pricing & an instant no-signup test drive over $199+/mo minimums",
    highlights: [
      "Compare PropOpsIQ flat tiers against DoorLoop One / Connect per-door floors",
      "No-signup 35-unit interactive test drive vs. gated sales calls",
      "Built-in cleaning schedules, HVAC filters & off-platform rent roll tracking",
    ],
  },
  {
    href: "/compare/apartment-parking-turnover-management",
    badge: "2026 Buyer's Guide",
    title: "Best Software for Apartment Parking & Turnover Management",
    subtitle: "How visual parking lot grids, license plate lookup & cleaner checklists recover $5k–$15k/yr in hidden NOI",
    highlights: [
      "Interactive Parking & Turnover ROI calculator",
      "5-way comparison: PropOpsIQ vs. Buildium, DoorLoop, AppFolio & Spreadsheets",
      "Direct access to live 38-stall visual parking grid & turnover board",
    ],
  },
];

export default function CompareHubPage() {
  return (
    <div className="oiq-page min-h-screen">
      <section className="oiq-glow pt-32 pb-16 px-5">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-300">
            <Scale size={13} /> Transparent Software Comparisons
          </span>
          <h1 className="mt-5 text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
            Compare <span className="oiq-grad-text">{BRAND.name}</span> Side-by-Side
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Honest pricing breakdowns, interactive calculators, and operational comparisons built for independent landlords and small-to-midsize apartment operators.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/test-drive" className="oiq-btn text-sm sm:text-base">
              <Play size={15} /> Test Drive 35-Unit Demo (No Signup)
            </Link>
            <Link href="/pricing" className="oiq-btn-ghost text-sm sm:text-base">
              See {BRAND.name} Pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-5xl space-y-6">
          {GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="block oiq-card p-6 sm:p-8 hover:border-sky-400/50 transition-all group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    {g.href.includes("parking") ? <Car size={13} /> : <Scale size={13} />} {g.badge}
                  </span>
                  <h2 className="text-2xl font-bold text-white group-hover:text-sky-300 transition-colors">
                    {g.title}
                  </h2>
                  <p className="text-sm text-slate-300">{g.subtitle}</p>
                  <ul className="pt-1 space-y-1.5 text-xs text-slate-400">
                    {g.highlights.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </div>
                <span className="oiq-btn-ghost text-xs sm:text-sm whitespace-nowrap self-start md:self-center group-hover:border-sky-400/50 group-hover:text-white">
                  Read guide <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}

          <div className="oiq-card p-8 text-center mt-10">
            <h2 className="text-xl font-bold text-white">Want to test it before comparing spreadsheets?</h2>
            <p className="text-sm text-slate-400 mt-2">
              Jump straight into a live 35-unit apartment dashboard or start your {TRIAL_DAYS}-day free trial.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/test-drive" className="oiq-btn text-sm">
                <Play size={14} /> Open 35-Unit Test Drive
              </Link>
              <Link href="/signup" className="oiq-btn-ghost text-sm">
                Start Free Trial <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
