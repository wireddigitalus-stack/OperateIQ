"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Car, ClipboardCheck, Play, Sparkles } from "lucide-react";
import { TRIAL_DAYS } from "@/lib/plans";

function usd(v: number) {
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

export function CompetitorCostCalculator({
  competitor,
}: {
  competitor: "buildium" | "doorloop";
}) {
  const [units, setUnits] = useState(35);
  const [properties, setProperties] = useState(3);
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");
  const [includeCrews, setIncludeCrews] = useState(true);

  const calc = useMemo(() => {
    // PropOpsIQ flat per-property tier (no per-unit fees, no EFT cut)
    let tierName = "Starter";
    let monthlyPrice = 29;
    let annualPrice = 290;

    if (properties > 25) {
      tierName = "Pro";
      monthlyPrice = 149;
      annualPrice = 1490;
    } else if (properties > 5 || includeCrews) {
      tierName = "Growth";
      monthlyPrice = 79;
      annualPrice = 790;
    }

    const propOpsAnnual = billing === "annual" ? annualPrice : monthlyPrice * 12;
    const propOpsMonthlyEq = propOpsAnnual / 12;

    if (competitor === "buildium") {
      // Published 2025/2026 Buildium ranges:
      // Essential starts at $65/mo (typically <= 40 units) + $2.35 incoming EFT + $5 eSign;
      // Growth starts at $202/mo (40+ units or live phone/automation) + $1.35 incoming EFT + $1 eSign.
      const useGrowth = units > 40;
      const baseMonthly = useGrowth
        ? 202 + Math.max(0, units - 75) * 1.4
        : 65 + Math.max(0, units - 20) * 1.25;
      const eftPerTx = useGrowth ? 1.35 : 2.35;
      const estEftAnnual = Math.round(units * 0.75 * eftPerTx * 12); // assume 75% pay via EFT
      const estSignAnnual = Math.round(units * 0.35 * (useGrowth ? 1 : 5)); // ~35% annual lease turnovers
      const compAnnual = Math.round(baseMonthly * 12 + estEftAnnual + estSignAnnual);

      return {
        tierName,
        propOpsAnnual,
        propOpsMonthlyEq,
        compPlanLabel: useGrowth ? "Buildium Growth (est.)" : "Buildium Essential (est.)",
        compAnnual,
        compMonthlyEq: compAnnual / 12,
        savingsAnnual: Math.max(0, compAnnual - propOpsAnnual),
        breakdown: [
          `Base subscription (~${usd(baseMonthly)}/mo × 12): ${usd(baseMonthly * 12)}`,
          `Est. incoming EFT fees (${usd(eftPerTx)}/tx on ~75% of doors): ${usd(estEftAnnual)}`,
          `Est. lease eSignatures (~35% annual lease turns): ${usd(estSignAnnual)}`,
        ],
      };
    }

    // DoorLoop published 2025/2026 structure:
    // DoorLoop One starts ~$2.50-$3.00/unit with ~$199/mo floor; Connect ~$299/mo floor.
    const baseMonthly = Math.max(199, Math.round(units * 2.75));
    const compAnnual = baseMonthly * 12;

    return {
      tierName,
      propOpsAnnual,
      propOpsMonthlyEq,
      compPlanLabel: "DoorLoop One (est. $2.75/unit, $199/mo min)",
      compAnnual,
      compMonthlyEq: compAnnual / 12,
      savingsAnnual: Math.max(0, compAnnual - propOpsAnnual),
      breakdown: [
        `DoorLoop One monthly floor / per-unit rate (${usd(baseMonthly)}/mo × 12): ${usd(compAnnual)}`,
        `Upgrading to DoorLoop Connect (AI receptionist) starts near $299/mo ($3,588/yr)`,
      ],
    };
  }, [units, properties, billing, includeCrews, competitor]);

  const compName = competitor === "buildium" ? "Buildium" : "DoorLoop";

  return (
    <div className="oiq-card p-6 sm:p-8 border-sky-400/25 shadow-[0_20px_70px_rgba(0,0,0,0.5)]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/[0.08]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            <Calculator size={13} /> Interactive Cost Calculator
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white">
            Compare Your Real Annual Bill: PropOpsIQ vs. {compName}
          </h2>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setBilling("annual")}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              billing === "annual" ? "bg-sky-500/25 text-white border border-sky-400/40" : "text-slate-400 hover:text-white"
            }`}
          >
            Annual (2 mos free)
          </button>
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              billing === "monthly" ? "bg-sky-500/25 text-white border border-sky-400/40" : "text-slate-400 hover:text-white"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="calc-units" className="font-semibold text-slate-300">
                Total Units / Doors
              </label>
              <span className="font-mono font-bold text-sky-300 text-sm">{units} units</span>
            </div>
            <input
              id="calc-units"
              type="range"
              min={5}
              max={150}
              step={5}
              value={units}
              onChange={(e) => setUnits(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>5</span>
              <span>35 (Demo)</span>
              <span>75</span>
              <span>150</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <label htmlFor="calc-props" className="font-semibold text-slate-300">
                Number of Properties / Buildings
              </label>
              <span className="font-mono font-bold text-sky-300 text-sm">
                {properties} {properties === 1 ? "property" : "properties"}
              </span>
            </div>
            <input
              id="calc-props"
              type="range"
              min={1}
              max={30}
              step={1}
              value={properties}
              onChange={(e) => setProperties(Number(e.target.value))}
              className="w-full accent-indigo-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>1</span>
              <span>5 (Starter cap)</span>
              <span>25 (Growth)</span>
              <span>30+</span>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCrews}
              onChange={(e) => setIncludeCrews(e.target.checked)}
              className="mt-0.5 accent-cyan-400"
            />
            <span className="text-xs text-slate-300">
              <b className="text-white">Include Cleaning Crew Schedules, Inspections &amp; Schedule E Reports</b> (Growth tier)
            </span>
          </label>
        </div>

        {/* Live Output Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* PropOpsIQ */}
            <div className="rounded-2xl border border-cyan-400/45 bg-gradient-to-b from-cyan-500/15 to-indigo-500/[0.06] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">PropOpsIQ {calc.tierName}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                  $0 per-door fee
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white tabular-nums">{usd(calc.propOpsAnnual)}</span>
                <span className="text-xs text-slate-400">/year</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {usd(calc.propOpsMonthlyEq)}/mo effective · Unlimited units per property · Zero EFT markup
              </p>
            </div>

            {/* Competitor */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{compName}</span>
                <span className="text-[10px] font-mono text-slate-400">Est. total</span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-200 tabular-nums">{usd(calc.compAnnual)}</span>
                <span className="text-xs text-slate-500">/year</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {calc.compPlanLabel} · ~{usd(calc.compMonthlyEq)}/mo
              </p>
            </div>
          </div>

          {/* Savings Banner */}
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <Sparkles size={14} /> Estimated Annual Savings with PropOpsIQ
              </div>
              <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">
                {calc.savingsAnnual > 0 ? `Save ~${usd(calc.savingsAnnual)}/year` : "Flat predictable pricing"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/test-drive" className="oiq-btn-ghost !py-2 !px-3.5 text-xs">
                <Play size={13} /> 35-Unit Test Drive
              </Link>
              <Link href="/signup" className="oiq-btn !py-2 !px-3.5 text-xs">
                Start {TRIAL_DAYS}-day free trial <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <ul className="text-[11px] text-slate-400 space-y-1 pl-1">
            {calc.breakdown.map((line) => (
              <li key={line}>• {line}</li>
            ))}
            <li className="text-slate-500 pt-1">
              * Competitor estimates reflect publicly listed 2025–2026 pricing floors and standard add-on fees; actual quotes vary by portfolio.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ParkingTurnoverRoiCalculator() {
  const [unbilledStalls, setUnbilledStalls] = useState(8);
  const [stallRate, setStallRate] = useState(55);
  const [annualTurns, setAnnualTurns] = useState(12);
  const [daysSaved, setDaysSaved] = useState(4);
  const [avgRent, setAvgRent] = useState(1350);

  const roi = useMemo(() => {
    const parkingLift = unbilledStalls * stallRate * 12;
    const vacancySaved = Math.round(annualTurns * daysSaved * (avgRent / 30));
    const totalLift = parkingLift + vacancySaved;
    const annualSoftwareCost = 790; // Growth annual
    const multiple = (totalLift / annualSoftwareCost).toFixed(1);
    return { parkingLift, vacancySaved, totalLift, annualSoftwareCost, multiple };
  }, [unbilledStalls, stallRate, annualTurns, daysSaved, avgRent]);

  return (
    <div className="oiq-card p-6 sm:p-8 border-cyan-400/25 shadow-[0_20px_70px_rgba(0,0,0,0.5)]">
      <div className="pb-5 border-b border-white/[0.08]">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
          <Calculator size={13} /> Parking &amp; Turnover ROI Calculator
        </span>
        <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white">
          How Much NOI Are Unbilled Parking Stalls &amp; Slow Turnovers Costing You?
        </h2>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="roi-stalls" className="text-slate-300 font-semibold">Unbilled / Recoverable Parking Stalls</label>
              <span className="font-mono font-bold text-cyan-300">{unbilledStalls} stalls</span>
            </div>
            <input id="roi-stalls" type="range" min={1} max={40} value={unbilledStalls} onChange={(e) => setUnbilledStalls(Number(e.target.value))} className="w-full accent-cyan-400 cursor-pointer" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="roi-rate" className="text-slate-300 font-semibold">Monthly Stall Fee (Covered / EV / Reserved)</label>
              <span className="font-mono font-bold text-cyan-300">{usd(stallRate)}/mo</span>
            </div>
            <input id="roi-rate" type="range" min={25} max={125} step={5} value={stallRate} onChange={(e) => setStallRate(Number(e.target.value))} className="w-full accent-cyan-400 cursor-pointer" />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="roi-turns" className="text-slate-300 font-semibold">Unit Turnovers Per Year</label>
              <span className="font-mono font-bold text-purple-300">{annualTurns} turns/yr</span>
            </div>
            <input id="roi-turns" type="range" min={2} max={60} value={annualTurns} onChange={(e) => setAnnualTurns(Number(e.target.value))} className="w-full accent-purple-400 cursor-pointer" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="roi-days" className="text-slate-300 font-semibold">Days Saved / Turn</label>
                <span className="font-mono font-bold text-purple-300">{daysSaved}d</span>
              </div>
              <input id="roi-days" type="range" min={1} max={10} value={daysSaved} onChange={(e) => setDaysSaved(Number(e.target.value))} className="w-full accent-purple-400 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="roi-rent" className="text-slate-300 font-semibold">Avg Unit Rent</label>
                <span className="font-mono font-bold text-emerald-300">{usd(avgRent)}</span>
              </div>
              <input id="roi-rent" type="range" min={750} max={2800} step={50} value={avgRent} onChange={(e) => setAvgRent(Number(e.target.value))} className="w-full accent-emerald-400 cursor-pointer" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-cyan-400/35 bg-cyan-500/10 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                <Car size={14} /> New Parking Income
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white tabular-nums">+{usd(roi.parkingLift)}/yr</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{unbilledStalls} stalls × {usd(stallRate)}/mo</p>
            </div>
            <div className="rounded-2xl border border-purple-400/35 bg-purple-500/10 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
                <ClipboardCheck size={14} /> Vacancy Loss Saved
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white tabular-nums">+{usd(roi.vacancySaved)}/yr</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{annualTurns * daysSaved} fewer vacant days/yr</p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Combined Annual NOI Lift</p>
                <p className="text-3xl font-extrabold text-white mt-1 tabular-nums">+{usd(roi.totalLift)}/yr</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-sm font-extrabold font-mono">
                  {roi.multiple}× ROI
                </span>
                <p className="text-[10px] text-slate-400 mt-1">vs. PropOpsIQ Growth ($790/yr)</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-2">
              <Link href="/test-drive?tab=parking" className="oiq-btn !py-2 !px-3.5 text-xs">
                <Car size={13} /> Open Live Parking Lot Grid
              </Link>
              <Link href="/test-drive?tab=cleaning" className="oiq-btn-ghost !py-2 !px-3.5 text-xs">
                <ClipboardCheck size={13} /> Open Cleaner Turnover Board
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
