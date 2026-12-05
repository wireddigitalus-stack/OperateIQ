import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, ChevronRight, ClipboardCheck, DollarSign, Play, ShieldCheck } from "lucide-react";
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

const PAGE_URL = `${BRAND.url}/compare/propopsiq-vs-doorloop`;

export const metadata: Metadata = {
  title: `PropOpsIQ vs. DoorLoop (2026 Pricing & Features Comparison) | ${BRAND.name}`,
  description:
    "Compare PropOpsIQ ($29–$149/mo flat) vs. DoorLoop ($199–$399+/mo minimums). Explore why small-to-midsize landlords choose flat per-property pricing, an instant 35-unit no-signup test drive, visual parking grids, and PIN crew portals.",
  keywords: [
    "PropOpsIQ vs DoorLoop",
    "DoorLoop alternative",
    "DoorLoop pricing comparison 2026",
    "DoorLoop One pricing alternative",
    "affordable property management software 2026",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `PropOpsIQ vs. DoorLoop — 2026 Pricing & Live Demo Comparison`,
    description:
      "Compare PropOpsIQ's $29–$149/mo flat pricing and instant 35-unit interactive test drive against DoorLoop One/Connect minimums.",
    url: PAGE_URL,
  },
};

const ROWS: CompareRow[] = [
  {
    feature: "Entry Pricing",
    sublabel: "Published monthly cost for small & mid-size landlords",
    values: [
      { kind: "text", text: "$29/mo Starter · $79/mo Growth · $149/mo Pro", highlight: true },
      { kind: "text", text: "DoorLoop One ~$199/mo min ($2.50–$3/unit); Connect ~$299/mo+" },
    ],
  },
  {
    feature: "Pricing Structure",
    sublabel: "Predictability as you add buildings & doors",
    values: [
      { kind: "yes", note: "Flat per-property tier · unlimited units per building" },
      { kind: "no", note: "Per-unit pricing with ~$199–$399/mo floors" },
    ],
  },
  {
    feature: "Try Before Talking to Sales",
    sublabel: "Click through a live dashboard without giving an email",
    values: [
      { kind: "yes", note: "Instant 35-unit interactive test drive + 14-day self-serve trial" },
      { kind: "no", note: "Demo booking / sales call required for most plans" },
    ],
  },
  {
    feature: "Visual Parking Lot Grid & Violation Tracking",
    sublabel: "Interactive stall map, license plates, EV/ADA/visitor permits",
    values: [
      { kind: "yes", note: "Built-in visual grid + parking revenue roll" },
      { kind: "no", note: "No visual bay map out of the box" },
    ],
  },
  {
    feature: "Cleaner & Unit Turnover Management",
    sublabel: "Dedicated turnover checklists & cleaner mobile PIN app",
    values: [
      { kind: "yes", note: "Included in Growth ($79/mo) with live checklists" },
      { kind: "partial", note: "Generic maintenance tasks only" },
    ],
  },
  {
    feature: "Zero-Login Field Staff Portals (6-Digit PIN)",
    sublabel: "Fast mobile work orders for local handymen & cleaning crews",
    values: [
      { kind: "yes", note: "Maintenance & Cleaning PIN web apps" },
      { kind: "partial", note: "Standard vendor/user app credentials" },
    ],
  },
  {
    feature: "Off-Platform Rent Tracking (Check, Cash, Zelle, Venmo)",
    sublabel: "Zero payment processing fees for local & rural portfolios",
    values: [
      { kind: "yes", note: "Built-in receipts, late fees & $0 fees" },
      { kind: "partial", note: "Optimized around online portal payments" },
    ],
  },
  {
    feature: "AI Lease OCR & Messy Spreadsheet Importer",
    sublabel: "Upload scanned PDF/DOCX leases or Excel rent rolls",
    values: [
      { kind: "yes", note: "Included on all plans (with SSN redaction)" },
      { kind: "partial", note: "Data import assisted via onboarding" },
    ],
  },
  {
    feature: "IRS Schedule E & QuickBooks Integration",
    sublabel: "Tax prep and accounting exports",
    values: [
      { kind: "yes", note: "Schedule E Lines 5–19 + CPA Excel + QB Desktop IIF" },
      { kind: "yes", note: "Built-in accounting + live QuickBooks Online sync" },
    ],
  },
  {
    feature: "Turnkey Public Property Website & Custom Domain",
    sublabel: "Publish listings, blog & custom domain directly from dashboard",
    values: [
      { kind: "yes", note: "Included on Pro ($149/mo); basic site on Starter/Growth" },
      { kind: "yes", note: "Custom listing website available" },
    ],
  },
];

const FAQS = [
  {
    q: "Why did DoorLoop pricing jump for small landlords?",
    a: "DoorLoop retired its older Starter/Pro/Premium tiers for new sign-ups and moved to DoorLoop One, Connect, and Multiply with per-unit pricing and monthly minimums starting around $199/mo to $399/mo. For a landlord with 15 to 50 units, PropOpsIQ Starter ($29/mo) or Growth ($79/mo) saves $1,400 to $2,400+ every year.",
  },
  {
    q: "Can I try PropOpsIQ without booking a sales demo like DoorLoop?",
    a: "Yes. You can test-drive our pre-populated 35-unit Maple Ridge Apartments demo right now with zero email or signup — and when you're ready, start a 14-day self-serve free trial with no credit card.",
  },
  {
    q: "Does PropOpsIQ handle both residential apartments and mixed-use/rural rentals?",
    a: "Yes. PropOpsIQ is built specifically for small-to-midsize landlords managing 5–150 doors across apartments, duplexes, single-family homes, rural rentals, and small mixed-use buildings.",
  },
  {
    q: "When should I pick DoorLoop instead of PropOpsIQ?",
    a: "If you specifically need live two-way QuickBooks Online syncing, a 24/7 AI phone receptionist (DoorLoop Connect), or native online ACH/credit card payment processing and are comfortable with $199–$299+/mo minimums, DoorLoop is a strong enterprise-style option.",
  },
];

export default function PropOpsVsDoorLoopPage() {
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
            <span className="text-sky-300 font-semibold">PropOpsIQ vs. DoorLoop</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-300">
              2026 Pricing &amp; Operations Comparison
            </span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
              PropOpsIQ vs. DoorLoop: <span className="oiq-grad-text">Skip the $199+/mo Floor &amp; Sales Gate</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              With DoorLoop moving new customers onto per-unit minimums starting near $199–$299/mo, small and mid-size owners running apartments, residential homes, commercial suites — or a mix of all three — want a flatter, simpler platform.{" "}
              <b className="text-white">PropOpsIQ</b> starts at $29/mo, lets you explore a live 35-unit portfolio with zero signup, and includes visual parking lot grids and cleaner turnover boards out of the box.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/test-drive" className="oiq-btn text-sm sm:text-base">
                <Play size={15} /> Test Drive 35-Unit Demo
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
          <CompetitorCostCalculator competitor="doorloop" />

          {/* 3 Key Differentiators */}
          <section>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
              Where PropOpsIQ Outperforms DoorLoop for 10–100 Unit Owners
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: DollarSign,
                  title: "Keep $1,500–$2,400+/yr in Your Pocket",
                  body: "A 35-unit apartment owner pays $79/mo ($790/yr annual) on PropOpsIQ Growth vs. ~$199/mo ($2,388/yr) minimum on DoorLoop One — without sacrificing maintenance, cleaning, inspections, or AI tools.",
                },
                {
                  icon: Car,
                  title: "Visual Parking Lot Grid Built In",
                  body: "DoorLoop tracks vehicles as text fields. PropOpsIQ maps every covered, surface, EV, ADA, and visitor bay visually so you spot unbilled stalls, search plates in seconds, and log tow warnings with one click.",
                },
                {
                  icon: ClipboardCheck,
                  title: "Turnovers + PIN Crew Portals",
                  body: "Coordinate handymen and cleaning crews on shared unit turnovers with 6-digit PIN phone portals — no app store downloads, no extra per-seat surprises on Growth & Pro.",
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

          {/* Matrix */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Side-by-Side Comparison: PropOpsIQ vs. DoorLoop
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Updated for DoorLoop&apos;s current One / Connect / Multiply pricing tiers.
              </p>
            </div>
            <CompareMatrixTable
              columns={[
                { name: "PropOpsIQ", sub: "$29 / $79 / $149 flat", primary: true },
                { name: "DoorLoop", sub: "~$199 – $399+/mo min" },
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
              PropOpsIQ vs. DoorLoop: How to Decide
            </h2>
            <CompareDecisionSplit
              leftTitle="Choose PropOpsIQ if you..."
              leftPoints={[
                "Want transparent $29–$149/mo flat per-property pricing with zero per-door minimums.",
                "Prefer taking a live 35-unit demo for a test drive yourself in 2 minutes rather than sitting through a sales call.",
                "Manage apartments with paid parking stalls, frequent turnovers, and hands-on maintenance & cleaning crews.",
                "Collect rent via Check, Cash, Zelle, Venmo, or bank transfer and want crisp Schedule E CPA exports.",
              ]}
              rightTitle="Choose DoorLoop if you..."
              rightPoints={[
                "Need live two-way QuickBooks Online syncing and built-in online ACH/credit card collection.",
                "Want a 24/7 AI voice/SMS receptionist handling inbound prospect phone calls (DoorLoop Connect).",
                "Manage 100+ doors where a $199–$299+/mo software floor is already budgeted.",
              ]}
            />
          </section>

          <CompareFaqSection faqs={FAQS} />

          <CompareBottomCta currentSlug="propopsiq-vs-doorloop" sandboxTab="overview" />
        </div>
      </article>
    </div>
  );
}
