import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, DollarSign, KeyRound, Play, ShieldCheck, Wrench } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plans";
import { CompetitorCostCalculator } from "@/components/marketing/ComparisonCalculators";
import {
  CompareBottomCta,
  CompareDecisionSplit,
  CompareFaqSection,
  CompareMatrixTable,
  type CompareRow,
} from "@/components/marketing/CompareShared";

const PAGE_URL = `${BRAND.url}/compare/propopsiq-vs-buildium`;

export const metadata: Metadata = {
  title: `PropOpsIQ vs. Buildium (2026 Pricing, Fees & Features Comparison) | ${BRAND.name}`,
  description:
    "Compare PropOpsIQ vs. Buildium for 5–150 unit landlords. See flat $29–$149/mo pricing vs. Buildium's unit-scaled plans ($65–$420+/mo), EFT fees, mandatory onboarding, crew PIN apps, and visual parking lot management.",
  keywords: [
    "PropOpsIQ vs Buildium",
    "Buildium alternative",
    "Buildium pricing comparison",
    "Buildium fees small landlord",
    "property management software without per unit fees",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `PropOpsIQ vs. Buildium — 2026 Pricing & Operations Comparison`,
    description:
      "Calculate your real annual bill with PropOpsIQ flat per-property pricing vs. Buildium's unit-scaled plans, EFT charges, and onboarding packages.",
    url: PAGE_URL,
  },
};

const ROWS: CompareRow[] = [
  {
    feature: "Starting Price",
    sublabel: "Published monthly pricing before add-ons",
    values: [
      { kind: "text", text: "$29/mo Starter · $79/mo Growth · $149/mo Pro", highlight: true },
      { kind: "text", text: "From $65/mo Essential · $202/mo Growth · $420/mo Premium" },
    ],
  },
  {
    feature: "Per-Door / Per-Unit Pricing Tax",
    sublabel: "Does your bill jump every time you add units?",
    values: [
      { kind: "yes", note: "Zero per-unit fees (priced by property count)" },
      { kind: "no", note: "Scales upward as unit count increases" },
    ],
  },
  {
    feature: "Mandatory Onboarding Package",
    sublabel: "Required paid setup fee for new accounts",
    values: [
      { kind: "yes", note: "$0 — self-serve Excel & AI PDF lease import" },
      { kind: "no", note: "Required on Growth & Premium plans" },
    ],
  },
  {
    feature: "Off-Platform Rent Tracking (Check, Cash, Zelle, Venmo)",
    sublabel: "Zero transaction markups on how rural & local tenants actually pay",
    values: [
      { kind: "yes", note: "$0 transaction fees · receipts & late fees built in" },
      { kind: "partial", note: "Pushes online EFT ($2.35 Essential / $1.35 Growth)" },
    ],
  },
  {
    feature: "Visual Parking Lot Grid & License Plate Lookup",
    sublabel: "Stall-by-stall bay map, EV/ADA/Visitor passes & tow warnings",
    values: [
      { kind: "yes", note: "Built-in visual lot grid + parking revenue" },
      { kind: "no", note: "Not included natively (requires custom fields/notes)" },
    ],
  },
  {
    feature: "Cleaner Schedules & Unit Turnover Checklists",
    sublabel: "Dedicated make-ready & common-area cleaning board",
    values: [
      { kind: "yes", note: "Included in Growth ($79/mo) + PIN cleaner app" },
      { kind: "no", note: "General tasks only — no dedicated cleaner portal" },
    ],
  },
  {
    feature: "Field Crew Mobile App (Zero App Store, 6-Digit PIN)",
    sublabel: "Let handymen & cleaners log photos without creating emails/passwords",
    values: [
      { kind: "yes", note: "Browser PIN portal for Maintenance & Cleaning" },
      { kind: "partial", note: "Requires standard user/vendor logins" },
    ],
  },
  {
    feature: "AI Lease PDF / DOCX Extraction & Spreadsheet Import",
    sublabel: "Migrate from messy Excel sheets and paper leases in minutes",
    values: [
      { kind: "yes", note: "Built-in OpsIQ OCR + smart Excel mapper" },
      { kind: "partial", note: "CSV import; paid onboarding for migration" },
    ],
  },
  {
    feature: "IRS Schedule E Tax Export & Receipt Vault",
    sublabel: "Line 5–19 categorization + CPA Excel & QuickBooks Desktop IIF",
    values: [
      { kind: "yes", note: "Included with multi-tab CPA workbook" },
      { kind: "yes", note: "Full double-entry & trust accounting" },
    ],
  },
  {
    feature: "Built-In Online ACH / Credit Card Processing & HOA Trust Accounting",
    sublabel: "Escrow/trust bank reconciliation and automated ACH collection",
    values: [
      { kind: "no", note: "Off-platform rent tracking (no ACH fees)" },
      { kind: "yes", note: "Full ACH/card processing + HOA accounting" },
    ],
  },
  {
    feature: "No-Signup Interactive Test Drive",
    sublabel: "Test a full 35-unit building before entering an email",
    values: [
      { kind: "yes", note: "Instant 35-unit live demo right in browser" },
      { kind: "no", note: "Requires email signup for 14-day trial" },
    ],
  },
];

const FAQS = [
  {
    q: "How much cheaper is PropOpsIQ than Buildium for a 35-unit apartment building?",
    a: "For a 35-unit building (1 property), PropOpsIQ Starter is $29/mo ($290/yr) or Growth with cleaning crews, inspections, and Schedule E reporting is $79/mo ($790/yr) with zero per-unit or EFT transaction fees. Buildium's Essential tier starts at $65/mo and scales up with unit count plus $2.35 incoming EFT fees and $5 eSignature fees — and crossing into Buildium Growth starts at $202/mo plus a mandatory onboarding package.",
  },
  {
    q: "Does PropOpsIQ charge per-door or per-transaction fees like Buildium?",
    a: "No. PropOpsIQ prices flat by property count (up to 5 properties on Starter, up to 25 on Growth, unlimited on Pro) with unlimited units per property and $0 transaction fees on Check, Cash, Zelle, Venmo, or direct bank transfers.",
  },
  {
    q: "Can I migrate my properties and leases from Buildium to PropOpsIQ?",
    a: "Yes. Export your rent roll or tenant list from Buildium as Excel/CSV and drop it into PropOpsIQ's smart importer, or upload existing PDF/DOCX leases for automatic OpsIQ extraction. Most 10–75 unit owners finish migrating in under an afternoon.",
  },
  {
    q: "When is Buildium actually a better fit than PropOpsIQ?",
    a: "If you are a third-party management company running 200+ doors or HOAs that require statutory multi-owner trust/escrow accounting, automated owner disbursement draws, and built-in ACH payment processing, Buildium is purpose-built for that workflow. PropOpsIQ is built for direct owners and lean 5–150 unit operators who want simple flat pricing, crew PIN portals, visual parking grids, and zero transaction fees.",
  },
];

export default function PropOpsVsBuildiumPage() {
  return (
    <div className="oiq-page min-h-screen">
      {/* Breadcrumb + Hero */}
      <section className="oiq-glow pt-28 pb-14 px-5">
        <div className="mx-auto max-w-5xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400 mb-6">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight size={13} />
            <Link href="/compare" className="hover:text-white">Compare</Link>
            <ChevronRight size={13} />
            <span className="text-sky-300 font-semibold">PropOpsIQ vs. Buildium</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-300">
              2026 Pricing &amp; Feature Comparison
            </span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
              PropOpsIQ vs. Buildium: <span className="oiq-grad-text">Flat Pricing Without the Per-Door Tax</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              Buildium is a heavyweight accounting platform built for large third-party PMCs — with pricing that climbs per unit plus EFT, eSignature, and mandatory onboarding fees.{" "}
              <b className="text-white">PropOpsIQ</b> gives owners running apartments, residential rentals, commercial suites — or a mix of all three — flat per-property pricing ($29–$149/mo), visual parking lot grids, and zero-login mobile apps for maintenance &amp; cleaning crews.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/test-drive" className="oiq-btn text-sm sm:text-base">
                <Play size={15} /> Test Drive 35-Unit Demo (No Signup)
              </Link>
              <Link href="/signup" className="oiq-btn-ghost text-sm sm:text-base">
                Start {TRIAL_DAYS}-day free trial <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <article className="px-5">
        <div className="mx-auto max-w-5xl space-y-16">
          {/* Interactive Cost Calculator */}
          <CompetitorCostCalculator competitor="buildium" />

          {/* 3 Core Differences */}
          <section>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
              3 Reasons Small &amp; Mid-Size Owners Switch from Buildium
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: DollarSign,
                  title: "Stop Paying Per-Door & EFT Tolls",
                  body: "Adding a 24-unit apartment building shouldn't bump you into a $202/mo tier plus a mandatory onboarding package. PropOpsIQ Starter ($29/mo) covers up to 5 properties with unlimited units — and $0 cut on checks, cash, Zelle, or Venmo.",
                },
                {
                  icon: KeyRound,
                  title: "Field Crews Actually Use It",
                  body: "Handymen and cleaners hate enterprise passwords. PropOpsIQ gives every tech and cleaner a browser-based 6-digit PIN portal with voice notes, photo capture, and live turnover checklists — zero app store required.",
                },
                {
                  icon: Wrench,
                  title: "Built for Real Building Operations",
                  body: "Manage visual stall-by-stall parking lot grids, HVAC filter cycles, building inspections, and unit turnover readiness in one place instead of stitching Buildium together with separate spreadsheets.",
                },
              ].map((card) => (
                <div key={card.title} className="oiq-card p-6">
                  <div className="w-10 h-10 rounded-xl oiq-grad-bg flex items-center justify-center">
                    <card.icon size={19} className="text-white" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">{card.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Side-by-side Feature Matrix */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Feature &amp; Pricing Breakdown: PropOpsIQ vs. Buildium
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Verified against publicly published 2025–2026 Buildium tiers and live PropOpsIQ plans.
              </p>
            </div>
            <CompareMatrixTable
              columns={[
                { name: "PropOpsIQ", sub: "$29 / $79 / $149 flat", primary: true },
                { name: "Buildium", sub: "$65 – $420+/mo + fees" },
              ]}
              rows={ROWS}
            />
          </section>

          {/* Honest Decision Split */}
          <section>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
              <ShieldCheck size={14} /> Honest Recommendation
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
              Which Platform Fits Your Portfolio Better?
            </h2>
            <CompareDecisionSplit
              leftTitle="Choose PropOpsIQ if you..."
              leftPoints={[
                "Own or manage 5 to 150 residential, mixed-use, or rural rental units and want flat, predictable monthly pricing.",
                "Take rent via Check, Cash, Zelle, Venmo, or direct bank transfer and refuse to pay $1.35–$2.35 per payment or 2.99% card fees.",
                "Need visual apartment parking lot grids, cleaner turnover checklists, and dead-simple 6-digit PIN mobile portals for field crews.",
                "Want to test-drive a real 35-unit building immediately before entering an email or booking an onboarding call.",
              ]}
              rightTitle="Choose Buildium if you..."
              rightPoints={[
                "Run a 200+ door third-party management firm or HOA requiring full double-entry escrow/trust accounting and owner draws.",
                "Require built-in online ACH/credit card payment processing and automated tenant screening inside one vendor.",
                "Have budget for unit-scaled monthly tiers ($202–$420+/mo) and mandatory Growth/Premium onboarding packages.",
              ]}
            />
          </section>

          <CompareFaqSection faqs={FAQS} />

          <CompareBottomCta currentSlug="propopsiq-vs-buildium" sandboxTab="overview" />
        </div>
      </article>
    </div>
  );
}
