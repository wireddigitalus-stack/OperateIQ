"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Car,
  Check,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  ExternalLink,
  Home,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Store,
  Wrench,
  Zap,
} from "lucide-react";
import {
  buildCashFlowSeries,
  INITIAL_CLEANING_TASKS,
  INITIAL_PARKING_STALLS,
  INITIAL_TICKETS,
  INITIAL_UNITS,
  SANDBOX_PROPERTIES,
  type PortfolioFilter,
  type SandboxCleaningTask,
  type SandboxParkingStall,
  type SandboxTicket,
  type SandboxUnit,
} from "@/lib/sandbox-data";
import CashFlowChart from "@/components/marketing/CashFlowChart";

type CompactTab = "portfolio" | "ops" | "parking";

function usd(v: number) {
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

function usdCompact(v: number) {
  if (v >= 10000) return `$${(v / 1000).toFixed(1)}k`;
  return usd(v);
}

// 12 representative stalls for the compact homepage visual mini-map
const MINI_STALL_IDS = [
  "A-01", "A-07", "A-09", "A-11",
  "B-01", "B-05", "C-01", "C-06",
  "EV-01", "EV-04", "V-01", "V-03",
];

export default function HeroPreviewCard() {
  const [assetFilter, setAssetFilter] = useState<PortfolioFilter>("all");
  const [tab, setTab] = useState<CompactTab>("portfolio");
  const [units, setUnits] = useState<SandboxUnit[]>(INITIAL_UNITS);
  const [tickets, setTickets] = useState<SandboxTicket[]>(INITIAL_TICKETS);
  const [cleaning, setCleaning] = useState<SandboxCleaningTask[]>(INITIAL_CLEANING_TASKS);
  const [stalls, setStalls] = useState<SandboxParkingStall[]>(INITIAL_PARKING_STALLS);
  const [selectedStallId, setSelectedStallId] = useState<string>("A-09");
  const [toast, setToast] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setDirty(true);
  };

  const resetAll = () => {
    setUnits(INITIAL_UNITS);
    setTickets(INITIAL_TICKETS);
    setCleaning(INITIAL_CLEANING_TASKS);
    setStalls(INITIAL_PARKING_STALLS);
    setSelectedStallId("A-09");
    setToast(null);
    setDirty(false);
  };

  const scopedUnits = useMemo(
    () => (assetFilter === "all" ? units : units.filter((u) => u.assetType === assetFilter)),
    [units, assetFilter]
  );

  const scopedTickets = useMemo(
    () => (assetFilter === "all" ? tickets : tickets.filter((t) => t.assetType === assetFilter)),
    [tickets, assetFilter]
  );

  const scopedCleaning = useMemo(
    () => (assetFilter === "all" ? cleaning : cleaning.filter((c) => c.assetType === assetFilter)),
    [cleaning, assetFilter]
  );

  const scopedStalls = useMemo(
    () => (assetFilter === "all" ? stalls : stalls.filter((s) => s.assetType === assetFilter)),
    [stalls, assetFilter]
  );

  const miniStalls = useMemo(() => {
    if (assetFilter === "all") {
      return MINI_STALL_IDS.map((id) => stalls.find((s) => s.id === id)).filter(
        (s): s is SandboxParkingStall => Boolean(s)
      );
    }
    const matched = scopedStalls.slice(0, 12);
    return matched.length > 0 ? matched : stalls.slice(0, 6);
  }, [stalls, scopedStalls, assetFilter]);

  const activeStall = useMemo(
    () => miniStalls.find((s) => s.id === selectedStallId) || miniStalls[0] || stalls[0],
    [miniStalls, selectedStallId, stalls]
  );

  const kpis = useMemo(() => {
    const occupied = scopedUnits.filter((u) => u.status === "occupied");
    const scheduled = occupied.reduce((sum, u) => sum + u.monthlyRent, 0);
    const collected = occupied
      .filter((u) => u.rentStatus === "paid")
      .reduce((sum, u) => sum + u.monthlyRent, 0);
    const openTickets = scopedTickets.filter((t) => t.status !== "completed").length;
    const parkingRev = scopedStalls
      .filter((s) => s.status === "assigned")
      .reduce((sum, s) => sum + s.monthlyFee, 0);
    const occPct = scopedUnits.length > 0 ? ((occupied.length / scopedUnits.length) * 100).toFixed(0) : "100";
    const colPct = scheduled > 0 ? Math.round((collected / scheduled) * 100) : 100;
    return {
      collected,
      pendingRent: Math.max(0, scheduled - collected),
      colPct,
      occupiedCount: occupied.length,
      totalUnits: scopedUnits.length,
      occPct,
      openTickets,
      parkingRev,
    };
  }, [scopedUnits, scopedTickets, scopedStalls]);

  const cashFlowSeries = useMemo(
    () => buildCashFlowSeries(assetFilter, kpis.collected, kpis.parkingRev),
    [assetFilter, kpis.collected, kpis.parkingRev]
  );

  const logRentPaid = (unitId: string) => {
    const target = units.find((u) => u.unit === unitId);
    if (!target) return;
    setUnits((prev) =>
      prev.map((u) =>
        u.unit === unitId ? { ...u, rentStatus: "paid", paymentMethod: "Zelle" } : u
      )
    );
    notify(`Logged ${usd(target.monthlyRent)} (Zelle) for ${target.unit} — live KPI updated.`);
  };

  const completeTicket = (id: string) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: "completed" } : t)));
    notify(`Ticket ${id} marked completed & synced to Crew PIN app.`);
  };

  const completeCleaning = (id: string) => {
    const task = cleaning.find((c) => c.id === id);
    setCleaning((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: "done", checklist: c.checklist.map((i) => ({ ...i, done: true })) }
          : c
      )
    );
    if (task?.unit) {
      setUnits((prev) =>
        prev.map((u) => (u.unit === task.unit ? { ...u, status: "ready" } : u))
      );
      notify(`Unit #${task.unit} checklist 100% done — flipped to Ready to Lease!`);
    } else {
      notify(`Shift marked Inspected & Done.`);
    }
  };

  const quickToggleStall = (s: SandboxParkingStall) => {
    if (s.status === "violation") {
      setStalls((prev) =>
        prev.map((x) =>
          x.id === s.id
            ? { ...x, status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, note: "Cleared" }
            : x
        )
      );
      notify(`Resolved tow warning on Stall ${s.id} — bay reopened.`);
      return;
    }
    if (s.status === "open") {
      const fee = s.monthlyFee || 65;
      setStalls((prev) =>
        prev.map((x) =>
          x.id === s.id
            ? {
                ...x,
                status: "assigned",
                unit: s.zone === "commercial" ? "Ste C" : "204",
                holderName: s.zone === "commercial" ? "Summit Tax & CPA" : "Marcus Reed",
                vehicle: "2023 Honda Accord",
                plate: "MRD-2048",
                permitNo: `P-${s.id}`,
                monthlyFee: fee,
              }
            : x
        )
      );
      notify(`Assigned Stall ${s.id} (+${usd(fee)}/mo parking revenue).`);
      return;
    }
    setStalls((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, status: "violation", note: "24-hr tow alert logged" } : x))
    );
    notify(`Logged 24-hr permit alert on Stall ${s.id}.`);
  };

  const visibleProperties = useMemo(
    () =>
      assetFilter === "all"
        ? SANDBOX_PROPERTIES
        : SANDBOX_PROPERTIES.filter((p) => p.assetType === assetFilter),
    [assetFilter]
  );

  const highlightDueUnits = useMemo(
    () => scopedUnits.filter((u) => u.rentStatus === "due" || u.rentStatus === "late").slice(0, 2),
    [scopedUnits]
  );

  const highlightTickets = useMemo(
    () => scopedTickets.filter((t) => t.status !== "completed").slice(0, 2),
    [scopedTickets]
  );

  const highlightTurn = useMemo(
    () => scopedCleaning.find((c) => c.status !== "done") || scopedCleaning[0] || null,
    [scopedCleaning]
  );

  const fullDriveTab = tab === "parking" ? "parking" : tab === "ops" ? "maintenance" : "overview";

  return (
    <div id="test-drive" className="relative mx-auto max-w-5xl mt-10 group">
      {/* Ambient aura */}
      <div className="absolute -inset-3 sm:-inset-6 bg-gradient-to-r from-blue-600/25 via-indigo-600/20 to-cyan-400/25 rounded-[2.6rem] blur-[64px] opacity-75 pointer-events-none" />

      <div className="relative rounded-3xl border border-white/20 bg-[rgba(9,13,26,0.94)] backdrop-blur-3xl shadow-[0_28px_90px_rgba(0,0,0,0.82),0_0_50px_rgba(56,189,248,0.14)] overflow-hidden text-left">
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        {/* 1. Compact Header Bar */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-white/[0.08] bg-white/[0.02]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 pr-2.5 border-r border-white/10">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-white truncate">
              Interactive Portfolio Preview
            </span>
            <span className="hidden md:inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300">
              35 Units · No Signup
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {dirty && (
              <button
                type="button"
                onClick={resetAll}
                className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                title="Reset preview"
              >
                <RotateCcw size={13} />
              </button>
            )}
            <Link
              href={`/test-drive?tab=${fullDriveTab}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-[11px] font-bold shadow-md hover:opacity-95"
            >
              <span>Full Test Drive</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </div>

        {/* 2. Mix-and-Match Portfolio Filter Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-white/[0.07] bg-white/[0.015] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "all", label: "All (35)", icon: Sparkles },
                { id: "apartments", label: "Apartments (24)", icon: Building2 },
                { id: "commercial", label: "Commercial (6)", icon: Store },
                { id: "residential", label: "Residential (5)", icon: Home },
              ] as const
            ).map((pill) => {
              const Icon = pill.icon;
              const active = assetFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setAssetFilter(pill.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? "bg-sky-500/20 border-sky-400/50 text-white"
                      : "bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon size={12} className={active ? "text-cyan-300" : "text-slate-500"} />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden lg:inline text-[11px] text-slate-500 whitespace-nowrap">
            Filter by your asset mix
          </span>
        </div>

        {/* 3. Ultra-Compact 3-KPI Strip (single row on mobile!) */}
        <div className="grid grid-cols-3 gap-px bg-white/[0.06] border-b border-white/[0.08]">
          <div className="bg-[#090D1A]/95 px-3 py-2.5 sm:px-5 sm:py-3.5">
            <div className="text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between">
              <span>Collected</span>
              <DollarSign size={12} className="text-emerald-400 hidden sm:inline" />
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-base sm:text-xl font-extrabold text-white tabular-nums">
                {usdCompact(kpis.collected)}
              </span>
              <span className="text-[10px] font-bold text-emerald-400">{kpis.colPct}%</span>
            </div>
          </div>

          <div className="bg-[#090D1A]/95 px-3 py-2.5 sm:px-5 sm:py-3.5">
            <div className="text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between">
              <span>Occupancy</span>
              <Building2 size={12} className="text-sky-400 hidden sm:inline" />
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-base sm:text-xl font-extrabold text-white tabular-nums">{kpis.occPct}%</span>
              <span className="text-[10px] font-mono text-sky-300">
                {kpis.occupiedCount}/{kpis.totalUnits}
              </span>
            </div>
          </div>

          <div className="bg-[#090D1A]/95 px-3 py-2.5 sm:px-5 sm:py-3.5">
            <div className="text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between">
              <span>Ops &amp; Lot</span>
              <Car size={12} className="text-cyan-400 hidden sm:inline" />
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-base sm:text-xl font-extrabold text-white tabular-nums">
                {kpis.openTickets} <span className="text-[11px] font-semibold text-slate-400">tkts</span>
              </span>
              {kpis.parkingRev > 0 && (
                <span className="hidden sm:inline text-[10px] font-mono text-cyan-300">
                  +{usd(kpis.parkingRev)}/mo
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 4. Compact 3-Tab Switcher */}
        <div className="px-4 sm:px-6 pt-3 pb-2 flex items-center gap-1.5">
          {(
            [
              { id: "portfolio", label: "Portfolio", icon: Building2 },
              { id: "ops", label: "Tickets & Turns", icon: Wrench },
              { id: "parking", label: "Parking Grid", icon: Car },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/25 to-cyan-500/20 border-sky-400/45 text-white"
                    : "bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white"
                }`}
              >
                <Icon size={13} className={active ? "text-cyan-300" : "text-slate-500"} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Feedback Strip */}
        {toast && (
          <div className="mx-4 sm:mx-6 mt-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between gap-2 text-[11px] text-emerald-200">
            <span className="truncate">{toast}</span>
            <button type="button" onClick={() => setToast(null)} className="text-slate-400 hover:text-white flex-shrink-0">
              ×
            </button>
          </div>
        )}

        {/* 5. Compact Tab Body (Strictly capped height for fast mobile scrolling) */}
        <div className="p-4 sm:p-6 pt-3 space-y-3">
          {/* TAB 1: PORTFOLIO */}
          {tab === "portfolio" && (
            <>
              {/* Modern Live 6-Month Cash Flow Graph */}
              <CashFlowChart
                data={cashFlowSeries}
                variant="compact"
                pendingRentUpside={kpis.pendingRent}
              />

              {/* Compact Mixed-Asset Property Roll-Up */}
              <div className={`grid gap-2 ${visibleProperties.length === 1 ? "grid-cols-1" : "sm:grid-cols-3"}`}>
                {visibleProperties.map((prop) => {
                  const pUnits = units.filter((u) => u.propertyName === prop.name);
                  const occ = pUnits.filter((u) => u.status === "occupied").length;
                  const pDue = pUnits.filter((u) => u.rentStatus === "due" || u.rentStatus === "late").length;
                  const pRev = pUnits
                    .filter((u) => u.status === "occupied")
                    .reduce((s, u) => s + u.monthlyRent, 0);
                  const badgeTone =
                    prop.assetType === "apartments"
                      ? "bg-sky-500/15 text-sky-300 border-sky-400/30"
                      : prop.assetType === "commercial"
                        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                        : "bg-emerald-500/15 text-emerald-300 border-emerald-400/30";
                  return (
                    <div
                      key={prop.id}
                      className="rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2.5 flex sm:flex-col items-center sm:items-stretch justify-between gap-2"
                    >
                      <div className="flex items-center sm:items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 flex sm:block items-center gap-2">
                          <span className={`inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border flex-shrink-0 ${badgeTone}`}>
                            {prop.assetType}
                          </span>
                          <h3 className="sm:mt-1 text-xs sm:text-sm font-bold text-white truncate">{prop.shortName}</h3>
                        </div>
                        <span className="hidden sm:inline text-xs font-mono font-bold text-white flex-shrink-0">
                          {occ}/{pUnits.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] sm:pt-2 sm:border-t sm:border-white/[0.06] flex-shrink-0">
                        <span className="text-slate-400 font-mono">{usd(pRev)}/mo</span>
                        <span className={pDue > 0 ? "text-amber-300 font-semibold" : "text-emerald-400 font-semibold"}>
                          {pDue > 0 ? `${pDue} due` : "Paid ✓"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick 1-click Rent Action Strip (1 row on mobile, up to 2 on desktop) */}
              {highlightDueUnits.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Click to log rent &amp; watch Dec cash flow jump live
                  </p>
                  {highlightDueUnits.map((u, idx) => (
                    <div
                      key={u.unit}
                      className={`rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2 items-center justify-between gap-2 ${
                        idx > 0 ? "hidden sm:flex" : "flex"
                      }`}
                    >
                      <div className="min-w-0 text-xs">
                        <span className="font-mono font-bold text-sky-300 mr-1.5">{u.unit}</span>
                        <span className="text-white font-semibold truncate">{u.tenant}</span>
                        <span className="hidden sm:inline text-slate-400 ml-1.5">· {u.propertyName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => logRentPaid(u.unit)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] whitespace-nowrap cursor-pointer"
                      >
                        Log {usd(u.monthlyRent)} Paid
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 flex items-center gap-2 text-xs text-emerald-200 font-semibold">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>100% collected — Dec cash flow updated to full portfolio potential!</span>
                </div>
              )}
            </>
          )}

          {/* TAB 2: TICKETS & TURNOVERS (Capped to 3 compact rows) */}
          {tab === "ops" && (
            <div className="space-y-2">
              {highlightTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="font-mono font-bold text-white px-1.5 py-0.5 rounded bg-white/10">{t.unit}</span>
                      <span className="uppercase font-bold text-amber-300">{t.priority}</span>
                      <span className="text-slate-400 truncate hidden sm:inline">· {t.assignedTo}</span>
                    </div>
                    <p className="text-xs font-bold text-white truncate mt-1">{t.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => completeTicket(t.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1 flex-shrink-0 cursor-pointer"
                  >
                    <Check size={12} /> Complete
                  </button>
                </div>
              ))}

              {highlightTurn && (
                <div className="rounded-xl border border-purple-400/30 bg-purple-500/[0.07] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="inline-flex items-center gap-1 font-bold uppercase text-purple-300">
                        <ClipboardCheck size={11} /> Cleaner Turnover
                      </span>
                      <span className="text-slate-400">· {highlightTurn.cleaner}</span>
                    </div>
                    <p className="text-xs font-bold text-white truncate mt-0.5">{highlightTurn.target}</p>
                  </div>
                  {highlightTurn.status !== "done" ? (
                    <button
                      type="button"
                      onClick={() => completeCleaning(highlightTurn.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/45 text-purple-100 text-[11px] font-bold flex-shrink-0 cursor-pointer"
                    >
                      Mark Ready
                    </button>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-400 flex-shrink-0">Ready ✓</span>
                  )}
                </div>
              )}

              {highlightTickets.length === 0 && (
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 font-semibold">
                  All priority tickets cleared in this view!
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COMPACT 12-STALL VISUAL PARKING MINI-MAP */}
          {tab === "parking" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {miniStalls.map((s) => {
                  const selected = activeStall?.id === s.id;
                  const tone =
                    s.status === "violation"
                      ? "bg-rose-500/20 border-rose-400/55 text-rose-200"
                      : s.status === "open"
                        ? "bg-emerald-500/[0.08] border-emerald-400/35 border-dashed text-emerald-300"
                        : s.status === "visitor"
                          ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                          : s.zone === "ev"
                            ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200"
                            : "bg-sky-500/15 border-sky-400/35 text-sky-200";
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedStallId(s.id)}
                      className={`rounded-xl border p-2 text-left transition-all cursor-pointer ${tone} ${
                        selected ? "ring-2 ring-white" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                        <span>{s.id}</span>
                        {s.status === "violation" ? (
                          <AlertTriangle size={11} className="text-rose-400" />
                        ) : s.zone === "ev" ? (
                          <Zap size={11} className="text-cyan-300" />
                        ) : (
                          <Car size={11} className="opacity-70" />
                        )}
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-white truncate">
                        {s.status === "violation" ? "ALERT" : s.status === "open" ? "OPEN" : s.unit || "Guest"}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeStall && (
                <div className="rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs min-w-0">
                    <span className="font-mono font-bold text-cyan-300 mr-2">Stall {activeStall.id}</span>
                    <span className="text-white font-semibold">
                      {activeStall.status === "open"
                        ? `Open (${usd(activeStall.monthlyFee)}/mo)`
                        : `${activeStall.holderName || "Assigned"}${activeStall.plate ? ` · ${activeStall.plate}` : ""}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickToggleStall(activeStall)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                      activeStall.status === "violation"
                        ? "bg-emerald-500 text-slate-950"
                        : activeStall.status === "open"
                          ? "bg-cyan-400 text-slate-950"
                          : "bg-rose-500/20 border border-rose-400/40 text-rose-200"
                    }`}
                  >
                    {activeStall.status === "violation" ? (
                      <>
                        <Check size={12} /> Clear Tow Alert
                      </>
                    ) : activeStall.status === "open" ? (
                      <>Assign (+{usd(activeStall.monthlyFee || 65)}/mo)</>
                    ) : (
                      <>
                        <ShieldAlert size={12} /> Flag Warning
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 6. Clean Bottom Bar to Full 35-Unit Test Drive */}
        <div className="px-4 sm:px-6 py-3 border-t border-white/[0.08] bg-gradient-to-r from-indigo-500/[0.08] via-sky-500/[0.06] to-cyan-500/[0.08] flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-300">
            Works for <b className="text-white">apartments, commercial, residential</b> — or any mix.
          </span>
          <Link
            href={`/test-drive?tab=${fullDriveTab}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white whitespace-nowrap"
          >
            Open full 35-unit &amp; 38-stall Test Drive <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
