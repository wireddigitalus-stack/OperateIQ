import React from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Minus, Play, X } from "lucide-react";
import { TRIAL_DAYS } from "@/lib/plans";

export type CellValue =
  | { kind: "yes"; note?: string }
  | { kind: "no"; note?: string }
  | { kind: "partial"; note: string }
  | { kind: "text"; text: string; highlight?: boolean };

export interface CompareRow {
  feature: string;
  sublabel?: string;
  values: CellValue[];
}

export function CompareMatrixTable({
  columns,
  rows,
}: {
  columns: Array<{ name: string; sub?: string; primary?: boolean }>;
  rows: CompareRow[];
}) {
  return (
    <div className="oiq-card overflow-x-auto border-white/12">
      <table className="w-full min-w-[640px] text-sm border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.02]">
            <th className="text-left p-4 text-xs uppercase tracking-wider text-slate-400 font-semibold w-[32%]">
              Capability / Pricing Factor
            </th>
            {columns.map((col) => (
              <th
                key={col.name}
                className={`p-4 text-center align-bottom ${
                  col.primary ? "bg-sky-500/[0.08] border-x border-sky-400/20" : ""
                }`}
              >
                <div className={`text-sm font-bold ${col.primary ? "text-cyan-300" : "text-white"}`}>
                  {col.name}
                </div>
                {col.sub && <div className="text-[11px] font-normal text-slate-400 mt-0.5">{col.sub}</div>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature} className="border-b border-white/[0.06] last:border-0 hover:bg-white/[0.015]">
              <td className="p-4 align-top">
                <div className="font-semibold text-white text-xs sm:text-sm">{row.feature}</div>
                {row.sublabel && <div className="text-[11px] text-slate-400 mt-0.5">{row.sublabel}</div>}
              </td>
              {row.values.map((val, idx) => {
                const isPrimary = columns[idx]?.primary;
                return (
                  <td
                    key={idx}
                    className={`p-4 text-center align-middle text-xs ${
                      isPrimary ? "bg-sky-500/[0.05] border-x border-sky-400/15" : ""
                    }`}
                  >
                    {val.kind === "yes" && (
                      <div className="inline-flex flex-col items-center gap-1">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                          <Check size={14} />
                        </span>
                        {val.note && <span className="text-[11px] text-slate-300">{val.note}</span>}
                      </div>
                    )}
                    {val.kind === "no" && (
                      <div className="inline-flex flex-col items-center gap-1">
                        <span className="w-6 h-6 rounded-full bg-rose-500/10 border border-rose-400/30 flex items-center justify-center text-rose-400">
                          <X size={13} />
                        </span>
                        {val.note && <span className="text-[11px] text-slate-500">{val.note}</span>}
                      </div>
                    )}
                    {val.kind === "partial" && (
                      <div className="inline-flex flex-col items-center gap-1">
                        <span className="w-6 h-6 rounded-full bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-amber-300">
                          <Minus size={13} />
                        </span>
                        <span className="text-[11px] text-amber-200/90">{val.note}</span>
                      </div>
                    )}
                    {val.kind === "text" && (
                      <span className={val.highlight ? "font-bold text-white" : "text-slate-300"}>{val.text}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CompareDecisionSplit({
  leftTitle,
  leftPoints,
  rightTitle,
  rightPoints,
}: {
  leftTitle: string;
  leftPoints: string[];
  rightTitle: string;
  rightPoints: string[];
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="oiq-card p-6 border-cyan-400/35 bg-gradient-to-b from-cyan-500/[0.08] to-transparent">
        <h3 className="text-lg font-bold text-white">{leftTitle}</h3>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
          {leftPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-cyan-400 flex-shrink-0 mt-0.5" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="oiq-card p-6 border-white/12">
        <h3 className="text-lg font-bold text-white">{rightTitle}</h3>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
          {rightPoints.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5">
              <Check size={16} className="text-slate-400 flex-shrink-0 mt-0.5" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CompareFaqSection({
  faqs,
}: {
  faqs: Array<{ q: string; a: string }>;
}) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <section className="py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-8">
        Frequently Asked Questions
      </h2>
      <div className="space-y-3 max-w-3xl mx-auto">
        {faqs.map((f) => (
          <details key={f.q} className="oiq-card p-5 group">
            <summary className="cursor-pointer font-semibold text-white list-none flex justify-between gap-4">
              <span>{f.q}</span>
              <span className="text-slate-500 group-open:rotate-45 transition-transform flex-shrink-0">+</span>
            </summary>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CompareBottomCta({
  currentSlug,
  sandboxTab = "overview",
}: {
  currentSlug: string;
  sandboxTab?: "overview" | "parking" | "cleaning" | "maintenance";
}) {
  const others = [
    { slug: "propopsiq-vs-buildium", title: "PropOpsIQ vs. Buildium", sub: "Flat pricing vs. unit-scaled fees" },
    { slug: "propopsiq-vs-doorloop", title: "PropOpsIQ vs. DoorLoop", sub: "$29–$149/mo vs. $199+/mo floors" },
    {
      slug: "apartment-parking-turnover-management",
      title: "Best Apartment Parking & Turnover Software",
      sub: "Visual parking grids + cleaner checklists",
    },
  ].filter((x) => x.slug !== currentSlug);

  return (
    <div className="space-y-10 pb-24">
      <div className="oiq-card oiq-glow p-8 sm:p-12 text-center border-sky-400/25">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
          See PropOpsIQ in Action — Before Giving Your Email
        </h2>
        <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
          Click around our pre-populated 35-unit apartment building (maintenance tickets, cleaner schedules, and 38-stall visual parking lot grid) right now, or launch your own {TRIAL_DAYS}-day free trial.
        </p>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/sandbox?tab=${sandboxTab}`} className="oiq-btn text-sm sm:text-base">
            <Play size={16} /> Launch 35-Unit Interactive Sandbox
          </Link>
          <Link href="/signup" className="oiq-btn-ghost text-sm sm:text-base">
            Start {TRIAL_DAYS}-day free trial <ArrowRight size={16} />
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-400">No credit card required · Flat per-property pricing · Cancel anytime</p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">More Comparisons &amp; Buyer Guides</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/compare/${o.slug}`}
              className="oiq-card p-5 hover:border-sky-400/45 transition-colors flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-white">{o.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{o.sub}</p>
              </div>
              <ArrowRight size={16} className="text-sky-400 flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
