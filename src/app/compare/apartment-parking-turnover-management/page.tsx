import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, CheckCircle2, ChevronRight, ClipboardCheck, KeyRound, Play, Sparkles, Wrench } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plans";
import { ParkingTurnoverRoiCalculator } from "@/components/marketing/ComparisonCalculators";
import {
  CompareBottomCta,
  CompareFaqSection,
  CompareMatrixTable,
  type CompareRow,
} from "@/components/marketing/CompareShared";

const PAGE_URL = `${BRAND.url}/compare/apartment-parking-turnover-management`;

export const metadata: Metadata = {
  title: `Best Software for Apartment Parking & Turnover Management (2026 Guide) | ${BRAND.name}`,
  description:
    "Compare the best software for apartment parking lot grids, license plate tracking, cleaner turnover schedules, and make-ready checklists. Calculate your annual parking & vacancy ROI and take a live 35-unit test drive.",
  keywords: [
    "best software for apartment parking management",
    "apartment turnover management software",
    "visual parking lot grid software apartments",
    "cleaning schedule software property managers",
    "unit make ready checklist software",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: `Best Software for Apartment Parking & Turnover Management (2026)`,
    description:
      "Why 15–100 unit buildings lose thousands each year to unbilled parking stalls and slow turnovers — plus a 5-way software comparison and live 38-stall test drive.",
    url: PAGE_URL,
  },
};

const ROWS: CompareRow[] = [
  {
    feature: "Visual Stall-by-Stall Parking Lot Grid",
    sublabel: "Bird's-eye bay map for covered, surface, EV, ADA & visitor stalls",
    values: [
      { kind: "yes", note: "Interactive grid + instant bay click" },
      { kind: "no", note: "Text notes only" },
      { kind: "no", note: "Text fields only" },
      { kind: "partial", note: "Enterprise add-on / list" },
      { kind: "partial", note: "Breaks after 20 stalls" },
    ],
  },
  {
    feature: "Instant Plate / Permit / Violation Lookup",
    sublabel: "Search a license plate on mobile and log 24-hr tow warnings",
    values: [
      { kind: "yes", note: "1-second search + alert flags" },
      { kind: "partial", note: "Manual resident search" },
      { kind: "partial", note: "Manual resident search" },
      { kind: "partial", note: "List search" },
      { kind: "no", note: "Scroll Excel on phone" },
    ],
  },
  {
    feature: "Dedicated Cleaner & Turnover Schedule Board",
    sublabel: "Room-by-room cleaning checklists tied directly to unit readiness",
    values: [
      { kind: "yes", note: "Built-in + flips unit to Ready" },
      { kind: "no", note: "Generic task lists" },
      { kind: "partial", note: "Work orders only" },
      { kind: "yes", note: "Unit turn board (higher tier)" },
      { kind: "no", note: "Group texts & whiteboards" },
    ],
  },
  {
    feature: "Zero-App-Store Crew PIN Mobile Portal",
    sublabel: "Handymen & cleaners check off tasks with a 6-digit PIN",
    values: [
      { kind: "yes", note: "Maintenance + Cleaning PIN apps" },
      { kind: "no", note: "Full account login" },
      { kind: "no", note: "Full account login" },
      { kind: "partial", note: "Mobile app login" },
      { kind: "no", note: "SMS / paper sheets" },
    ],
  },
  {
    feature: "Typical Monthly Cost (35-Unit Building)",
    sublabel: "Published 2025–2026 baseline",
    values: [
      { kind: "text", text: "$79/mo flat ($790/yr)", highlight: true },
      { kind: "text", text: "$65–$202+/mo + fees" },
      { kind: "text", text: "~$199/mo min" },
      { kind: "text", text: "$298+/mo min" },
      { kind: "text", text: "Free (high vacancy loss)" },
    ],
  },
];

const FAQS = [
  {
    q: "Why don't most property management platforms include a visual parking lot grid?",
    a: "Legacy tools like Buildium and DoorLoop were designed primarily around accounting ledgers and rent collection, treating vehicles as simple text notes on a lease. As a result, 15–100 unit apartment owners end up keeping a separate spreadsheet or taped map on the office wall — leading to unbilled stalls, double-assigned covered spots, and guest-lot abuse.",
  },
  {
    q: "How much extra revenue can tracking apartment parking visually generate?",
    a: "In a typical 30–50 unit building, recovering just 6 to 10 unbilled covered, surface, or EV stalls at $45–$85/month adds $3,200 to $8,500+ in pure annual NOI — often 5× to 10× the entire annual cost of PropOpsIQ.",
  },
  {
    q: "How does PropOpsIQ speed up unit turnovers between maintenance and cleaners?",
    a: "Maintenance tickets and cleaner turnover checklists live in the same workspace. Handymen log drywall/electrical fixes via their 6-digit PIN mobile portal, cleaners see the exact move-in deadline and check off kitchen/bath/floor steps on their phone, and once the checklist hits 100%, the unit flips to Ready to Lease automatically.",
  },
  {
    q: "Can I test the visual parking lot grid and turnover board without signing up?",
    a: "Yes! Click 'Open Live Parking Lot Grid' or 'Open Cleaner Turnover Board' on this page to interact with a pre-populated 35-unit building and 38-stall parking lot immediately — zero email required.",
  },
];

export default function ParkingTurnoverGuidePage() {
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
            <span className="text-sky-300 font-semibold">Apartment Parking &amp; Turnover Software</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
              <Sparkles size={13} /> 2026 Buyer&apos;s Guide · 15–150 Unit Apartment Operations
            </span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
              Best Software for <span className="oiq-grad-text">Apartment Parking &amp; Turnover Management</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
              Most landlord software stops at rent collection — leaving apartment and commercial plaza parking stalls on messy spreadsheets and unit turnovers buried in group texts. Here is how top platforms compare in 2026, whether you manage apartments, commercial spaces, residential rentals, or a mix of all three.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/test-drive?tab=parking" className="oiq-btn text-sm sm:text-base">
                <Car size={16} /> Try Live 38-Stall Parking Grid
              </Link>
              <Link href="/test-drive?tab=cleaning" className="oiq-btn-ghost text-sm sm:text-base">
                <ClipboardCheck size={16} /> Try Cleaner Turnover Board
              </Link>
            </div>
          </div>
        </div>
      </section>

      <article className="px-5">
        <div className="mx-auto max-w-5xl space-y-16">
          {/* Interactive ROI Calculator */}
          <ParkingTurnoverRoiCalculator />

          {/* Why Parking & Turnovers Are the #1 Hidden Profit Leak */}
          <section className="grid gap-6 md:grid-cols-2">
            <div className="oiq-card p-6 sm:p-7">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-cyan-300">
                <Car size={20} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-white">
                Leak #1: Unbilled Stalls &amp; Parking Chaos
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                When a tenant moves out of Unit 104, their covered stall often stays orphaned on an outdated spreadsheet while new residents park in visitor bays or unregistered cars block EV chargers.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                {[
                  "See every Covered, Surface, EV, ADA & Visitor stall on one visual map",
                  "Search any license plate in 1 second from your phone",
                  "Assign open stalls to unassigned units and track monthly parking revenue automatically",
                  "Log 24-hour permit / tow warnings directly on the stall",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="oiq-card p-6 sm:p-7">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center text-purple-300">
                <ClipboardCheck size={20} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-white">
                Leak #2: 4–7 Lost Days on Every Unit Turnover
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Every extra day a $1,500/mo apartment sits waiting for drywall paint, a deep clean, or a final manager walkthrough costs $50 in unrecoverable vacancy loss.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                {[
                  "Handymen finish punch-list repairs via the 6-digit PIN Maintenance portal",
                  "Cleaners follow a step-by-step make-ready checklist on their phone — no login friction",
                  "Track progress bars in real time (Kitchen, Bath, Floors, Windows, Walkthrough)",
                  "Completed turnovers flip units straight from In Turnover → Ready to Lease",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-purple-400 flex-shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 5-Way Comparison Matrix */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                2026 Comparison: Best Platforms for Parking &amp; Turnovers
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Evaluating PropOpsIQ against Buildium, DoorLoop, AppFolio, and manual Spreadsheets + Group Texts.
              </p>
            </div>
            <CompareMatrixTable
              columns={[
                { name: "PropOpsIQ", sub: "$79/mo flat", primary: true },
                { name: "Buildium", sub: "$65–$202+/mo" },
                { name: "DoorLoop", sub: "~$199+/mo" },
                { name: "AppFolio", sub: "$298+/mo min" },
                { name: "Spreadsheets", sub: "Manual" },
              ]}
              rows={ROWS}
            />
          </section>

          {/* Quick Buyer Checklist */}
          <section className="oiq-card p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              What to Look For When Choosing Parking &amp; Turnover Software
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: KeyRound,
                  title: "Zero-Friction Crew Adoption",
                  body: "If your cleaner or handyman has to download an app and reset a password, they'll go back to texting you. Look for browser PIN portals.",
                },
                {
                  icon: Wrench,
                  title: "Connected Maintenance + Cleaning",
                  body: "Turnovers stall when cleaners show up before the painter finishes. Keep tickets and turnover checklists on the exact same unit card.",
                },
                {
                  icon: Play,
                  title: "Test It Before You Buy",
                  body: "Never sign an annual contract or pay a $500 onboarding fee without clicking through a real building first. Take our 35-unit test drive anytime.",
                },
              ].map((b) => (
                <div key={b.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <b.icon size={18} className="text-sky-400" />
                  <h3 className="mt-2.5 text-sm font-bold text-white">{b.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{b.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/test-drive?tab=parking" className="oiq-btn text-xs sm:text-sm">
                <Car size={14} /> Explore 38-Stall Lot in Live Demo
              </Link>
              <Link href="/signup" className="oiq-btn-ghost text-xs sm:text-sm">
                Start {TRIAL_DAYS}-day free trial <ArrowRight size={14} />
              </Link>
            </div>
          </section>

          <CompareFaqSection faqs={FAQS} />

          <CompareBottomCta currentSlug="apartment-parking-turnover-management" sandboxTab="parking" />
        </div>
      </article>
    </div>
  );
}
