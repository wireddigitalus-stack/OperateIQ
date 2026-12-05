"use client";

import React, { useId, useMemo, useState } from "react";
import { ArrowUpRight, Sparkles, TrendingUp } from "lucide-react";
import type { CashFlowPoint } from "@/lib/sandbox-data";

export interface AssetMixSlice {
  label: string;
  amount: number;
  tone: "sky" | "amber" | "emerald";
}

interface CashFlowChartProps {
  data: CashFlowPoint[];
  variant?: "compact" | "full";
  pendingRentUpside?: number;
  parkingMonthly?: number;
  assetBreakdown?: AssetMixSlice[];
  onQuickCollectClick?: () => void;
}

function usd(v: number) {
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

function usdAxis(v: number) {
  if (v === 0) return "$0";
  if (v >= 1000) {
    const k = v / 1000;
    return Number.isInteger(k) ? `$${k}k` : `$${k.toFixed(1)}k`;
  }
  return `$${Math.round(v)}`;
}

function niceCeiling(maxVal: number): number {
  if (maxVal <= 0) return 10000;
  const padded = maxVal * 1.14;
  const magnitude = Math.pow(10, Math.floor(Math.log10(padded)));
  const normalized = padded / magnitude;
  const step =
    normalized <= 1.2
      ? 1.2
      : normalized <= 1.5
        ? 1.5
        : normalized <= 2
          ? 2
          : normalized <= 2.5
            ? 2.5
            : normalized <= 3
              ? 3
              : normalized <= 4
                ? 4
                : normalized <= 5
                  ? 5
                  : normalized <= 6
                    ? 6
                    : normalized <= 8
                      ? 8
                      : 10;
  return Math.ceil(step * magnitude);
}

/**
 * Generates a flowing, arched monotone cubic Bezier spline through data points
 * for an organic luxury ribbon silhouette without artificial overshoot.
 */
function buildFlowArcPath(pts: Array<{ x: number; y: number }>, tension = 0.42): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;

  const n = pts.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x || 1;
    slopes.push((pts[i + 1].y - pts[i].y) / dx);
  }

  const tangents: number[] = [slopes[0]];
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents.push(0);
    } else {
      tangents.push((slopes[i - 1] + slopes[i]) / 2);
    }
  }
  tangents.push(slopes[n - 2]);

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const dx = (p1.x - p0.x) * tension;
    const cp1x = p0.x + dx;
    const cp1y = p0.y + tangents[i] * dx;
    const cp2x = p1.x - dx;
    const cp2y = p1.y - tangents[i + 1] * dx;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

function buildClosedArea(
  curvePath: string,
  pts: Array<{ x: number; y: number }>,
  baseY: number
): string {
  if (!curvePath || pts.length === 0) return "";
  const first = pts[0];
  const last = pts[pts.length - 1];
  return `${curvePath} L ${last.x.toFixed(2)} ${baseY.toFixed(2)} L ${first.x.toFixed(2)} ${baseY.toFixed(2)} Z`;
}

export default function CashFlowChart({
  data,
  variant = "compact",
  pendingRentUpside = 0,
  parkingMonthly = 0,
  assetBreakdown,
  onQuickCollectClick,
}: CashFlowChartProps) {
  const uid = useId().replace(/:/g, "");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [seriesMode, setSeriesMode] = useState<"all" | "net">("all");

  const activeIndex = hoveredIdx !== null && hoveredIdx < data.length ? hoveredIdx : data.length - 1;
  const activePoint = data[activeIndex] ?? data[data.length - 1];
  const firstPoint = data[0];

  const isCompact = variant === "compact";

  // SVG logical canvas — generous aspect ratio for sweeping sculptural arcs
  const svgW = isCompact ? 580 : 700;
  const svgH = isCompact ? 164 : 220;
  const padLeft = isCompact ? 46 : 52;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 28;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const geometry = useMemo(() => {
    const maxSeriesVal = Math.max(
      1,
      ...data.map((d) =>
        seriesMode === "net" ? Math.max(d.net, 0) : Math.max(d.inflow, d.net, d.expenses)
      )
    );
    const yMax = niceCeiling(maxSeriesVal);
    const yTicks = [0, yMax * 0.5, yMax];

    const count = data.length;
    const insetX = isCompact ? 10 : 14;
    const usableW = Math.max(1, plotW - insetX * 2);
    const xFor = (i: number) =>
      count <= 1 ? padLeft + plotW / 2 : padLeft + insetX + (usableW * i) / (count - 1);
    const yFor = (val: number) => {
      const clamped = Math.max(0, Math.min(yMax, val));
      return padTop + plotH - (clamped / yMax) * plotH;
    };

    const baseY = padTop + plotH;

    const inflowPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.inflow) }));
    const netPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.net) }));
    const expensePts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.expenses) }));

    const inflowPath = buildFlowArcPath(inflowPts, 0.42);
    const netPath = buildFlowArcPath(netPts, 0.44);
    const expensePath = buildFlowArcPath(expensePts, 0.42);

    const inflowArea = buildClosedArea(inflowPath, inflowPts, baseY);
    const netArea = buildClosedArea(netPath, netPts, baseY);
    const expenseArea = buildClosedArea(expensePath, expensePts, baseY);

    return {
      yMax,
      yTicks,
      yFor,
      baseY,
      inflowPts,
      netPts,
      expensePts,
      inflowPath,
      netPath,
      expensePath,
      inflowArea,
      netArea,
      expenseArea,
      hitWidth: count > 1 ? usableW / (count - 1) : plotW,
    };
  }, [data, seriesMode, plotW, plotH, padLeft, padTop, isCompact]);

  const growthPct = useMemo(() => {
    if (!firstPoint || firstPoint.net <= 0 || !activePoint) return 0;
    return ((activePoint.net - firstPoint.net) / firstPoint.net) * 100;
  }, [firstPoint, activePoint]);

  const marginPct = useMemo(() => {
    if (!activePoint || activePoint.inflow <= 0) return 0;
    return Math.round((activePoint.net / activePoint.inflow) * 100);
  }, [activePoint]);

  const sixMonthNetTotal = useMemo(
    () => data.reduce((sum, d) => sum + d.net, 0),
    [data]
  );

  const avgMargin = useMemo(() => {
    const totalIn = data.reduce((s, d) => s + d.inflow, 0);
    return totalIn > 0 ? Math.round((sixMonthNetTotal / totalIn) * 100) : 0;
  }, [data, sixMonthNetTotal]);

  const totalBreakdown = useMemo(
    () => (assetBreakdown ? assetBreakdown.reduce((s, a) => s + a.amount, 0) : 0),
    [assetBreakdown]
  );

  if (!activePoint) return null;

  const activeNetPt = geometry.netPts[activeIndex];
  const activeInflowPt = geometry.inflowPts[activeIndex];
  const activeExpensePt = geometry.expensePts[activeIndex];

  // Unique SVG gradient & filter IDs
  const gradNetStroke = `cf-net-stroke-${uid}`;
  const gradNetFill = `cf-net-fill-${uid}`;
  const gradInflowStroke = `cf-inflow-stroke-${uid}`;
  const gradInflowFill = `cf-inflow-fill-${uid}`;
  const gradExpenseStroke = `cf-expense-stroke-${uid}`;
  const gradExpenseFill = `cf-expense-fill-${uid}`;
  const gradBeam = `cf-beam-${uid}`;
  const filterSoftBloom = `cf-bloom-${uid}`;
  const filterCrispGlow = `cf-crisp-${uid}`;

  // Smart pill placement: sits cleanly to the left on later months, right on earlier months
  const pillW = 64;
  const pillH = 20;
  const placeLeft = activeIndex >= Math.ceil(data.length / 2);
  const pillX = activeNetPt
    ? placeLeft
      ? Math.max(padLeft + 4, activeNetPt.x - pillW - 12)
      : Math.min(svgW - padRight - pillW - 4, activeNetPt.x + 12)
    : padLeft;
  const pillY = activeNetPt
    ? Math.max(padTop - 8, Math.min(geometry.baseY - pillH - 6, activeNetPt.y - pillH / 2))
    : padTop;

  return (
    <div
      className={`relative rounded-2xl border border-white/[0.12] bg-[radial-gradient(120%_90%_at_85%_0%,rgba(16,185,129,0.09),transparent_55%),radial-gradient(100%_90%_at_10%_100%,rgba(99,102,241,0.11),transparent_55%),linear-gradient(180deg,rgba(12,18,36,0.97)_0%,rgba(7,11,22,0.98)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)] overflow-hidden ${
        isCompact ? "p-3.5 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      {/* Ultra-fine specular hairline across top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />

      {/* Header Row */}
      <div className="relative flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-300/90">
              <TrendingUp size={11} className="text-emerald-400" />
              Cash Flow
            </span>
            <span className="text-[10px] text-slate-600">/</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
              {activePoint.isLive && (
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
              )}
              {activePoint.fullMonth}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span
              className={`font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-emerald-200 tabular-nums ${
                isCompact ? "text-xl sm:text-2xl" : "text-2xl sm:text-[28px]"
              }`}
            >
              +{usd(activePoint.net)}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-400/12 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold tabular-nums shadow-[0_0_12px_rgba(52,211,153,0.16)]">
              <ArrowUpRight size={10} />
              {growthPct >= 0 ? `+${growthPct.toFixed(1)}%` : `${growthPct.toFixed(1)}%`}
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.045] border border-white/[0.09] text-slate-300 text-[10px] font-semibold tabular-nums">
              {marginPct}% net margin
            </span>
          </div>
        </div>

        {/* Right Side: Precision Flow Metrics + Optional Mode Switch */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2.5 sm:gap-3.5 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-[2.5px] rounded-full bg-gradient-to-r from-indigo-400 to-sky-300 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
              <span className="text-slate-400 hidden sm:inline">Inflow</span>
              <span className="font-mono font-bold text-sky-200 tabular-nums">{usd(activePoint.inflow)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-[2.5px] rounded-full bg-gradient-to-r from-rose-400 to-pink-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]" />
              <span className="text-slate-400 hidden sm:inline">OpEx</span>
              <span className="font-mono font-bold text-rose-300 tabular-nums">-{usd(activePoint.expenses)}</span>
            </div>
          </div>

          {!isCompact ? (
            <div className="flex items-center gap-1.5">
              {pendingRentUpside > 0 ? (
                <button
                  type="button"
                  onClick={onQuickCollectClick}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/12 border border-amber-400/35 text-amber-200 text-[10px] font-bold transition-colors ${
                    onQuickCollectClick ? "hover:bg-amber-500/22 cursor-pointer" : ""
                  }`}
                >
                  <Sparkles size={10} /> +{usdAxis(pendingRentUpside)} pending rent
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-emerald-300 text-[10px] font-bold">
                  100% rent collected
                </span>
              )}
              <div className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.03] p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setSeriesMode("all")}
                  className={`px-2.5 py-0.5 rounded-full font-semibold transition-all cursor-pointer ${
                    seriesMode === "all"
                      ? "bg-gradient-to-r from-indigo-500/35 to-cyan-500/30 text-white shadow-[0_0_10px_rgba(56,189,248,0.2)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  All Flows
                </button>
                <button
                  type="button"
                  onClick={() => setSeriesMode("net")}
                  className={`px-2.5 py-0.5 rounded-full font-semibold transition-all cursor-pointer ${
                    seriesMode === "net"
                      ? "bg-emerald-500/25 text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.2)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Net Arc
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[10px]">
              {pendingRentUpside > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/12 border border-amber-400/30 text-amber-200 font-semibold tabular-nums">
                  +{usdAxis(pendingRentUpside)} rent due
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 font-semibold">
                  100% collected
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Chart Body (+ Executive Breakdown Card in Full Mode) */}
      <div className={`relative mt-2 ${!isCompact && assetBreakdown ? "grid gap-4 lg:grid-cols-12 items-center" : ""}`}>
        <div className={!isCompact && assetBreakdown ? "lg:col-span-8" : ""}>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto block select-none overflow-visible"
            role="img"
            aria-label={`6-month cash flow arc graph showing ${activePoint.fullMonth} net cash flow of ${usd(activePoint.net)}`}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <defs>
              {/* Primary Hero Net Cash Flow Gradient: Orchid Violet -> Electric Sky -> Cyan -> Radiant Emerald */}
              <linearGradient id={gradNetStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="32%" stopColor="#60A5FA" />
                <stop offset="68%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>

              <linearGradient id={gradNetFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.26" />
                <stop offset="45%" stopColor="#34D399" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#070B16" stopOpacity="0" />
              </linearGradient>

              {/* Upper Gross Inflow Arc Gradient: Royal Indigo -> Ice Blue */}
              <linearGradient id={gradInflowStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#7DD3FC" stopOpacity="1" />
              </linearGradient>

              <linearGradient id={gradInflowFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.11" />
                <stop offset="70%" stopColor="#6366F1" stopOpacity="0.02" />
                <stop offset="100%" stopColor="#070B16" stopOpacity="0" />
              </linearGradient>

              {/* Lower Operating Expense Arc Gradient: Coral Rose -> Magenta Pink */}
              <linearGradient id={gradExpenseStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F472B6" stopOpacity="0.78" />
                <stop offset="55%" stopColor="#FB7185" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0.95" />
              </linearGradient>

              <linearGradient id={gradExpenseFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FB7185" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#070B16" stopOpacity="0" />
              </linearGradient>

              {/* Vertical Soft Light Beam for Active Month */}
              <linearGradient id={gradBeam} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="85%" stopColor="#34D399" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
              </linearGradient>

              {/* Ambient Ribbon Bloom Filter */}
              <filter id={filterSoftBloom} x="-15%" y="-35%" width="130%" height="170%">
                <feGaussianBlur stdDeviation="5.5" />
              </filter>

              {/* Precision Crisp Line Glow */}
              <filter id={filterCrispGlow} x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Whisper-Quiet Horizontal Hairline Guides + Monospace Y-Axis */}
            {geometry.yTicks.map((tick, idx) => {
              const y = geometry.yFor(tick);
              return (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    x2={svgW - padRight}
                    y1={y}
                    y2={y}
                    stroke={idx === 0 ? "rgba(255,255,255,0.11)" : "rgba(255,255,255,0.055)"}
                    strokeWidth="1"
                    strokeDasharray={idx === 0 ? undefined : "2 5"}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="rgba(148,163,184,0.68)"
                    fontSize={isCompact ? "9.5" : "10.5"}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {usdAxis(tick)}
                  </text>
                </g>
              );
            })}

            {/* LAYER 1: Upper Gross Inflow Companion Flow Arc */}
            {seriesMode === "all" && (
              <g>
                <path d={geometry.inflowArea} fill={`url(#${gradInflowFill})`} className="transition-all duration-300" />
                <path
                  d={geometry.inflowPath}
                  fill="none"
                  stroke={`url(#${gradInflowStroke})`}
                  strokeWidth={isCompact ? "1.75" : "2"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-300"
                />
              </g>
            )}

            {/* LAYER 2: Lower Operating Expense Companion Flow Arc */}
            {seriesMode === "all" && (
              <g>
                <path d={geometry.expenseArea} fill={`url(#${gradExpenseFill})`} className="transition-all duration-300" />
                <path
                  d={geometry.expensePath}
                  fill="none"
                  stroke={`url(#${gradExpenseStroke})`}
                  strokeWidth={isCompact ? "1.65" : "1.85"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all duration-300"
                />
              </g>
            )}

            {/* LAYER 3: Hero Net Cash Flow Silk Area + Ambient Bloom + Crisp Gradient Arc */}
            <path d={geometry.netArea} fill={`url(#${gradNetFill})`} className="transition-all duration-300" />
            <path
              d={geometry.netPath}
              fill="none"
              stroke={`url(#${gradNetStroke})`}
              strokeWidth={isCompact ? "6" : "7.5"}
              strokeLinecap="round"
              opacity="0.34"
              filter={`url(#${filterSoftBloom})`}
              className="transition-all duration-300"
            />
            <path
              d={geometry.netPath}
              fill="none"
              stroke={`url(#${gradNetStroke})`}
              strokeWidth={isCompact ? "2.75" : "3.2"}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#${filterCrispGlow})`}
              className="transition-all duration-300"
            />

            {/* Active Column Luminous Vertical Beam */}
            {activeNetPt && (
              <rect
                x={activeNetPt.x - 0.75}
                y={padTop - 6}
                width={1.5}
                height={plotH + 6}
                fill={`url(#${gradBeam})`}
              />
            )}

            {/* Companion Arc Data Points (Inflow & OpEx) */}
            {seriesMode === "all" &&
              data.map((d, i) => {
                const isActive = i === activeIndex;
                const inPt = geometry.inflowPts[i];
                const exPt = geometry.expensePts[i];
                return (
                  <g key={`companion-pts-${d.month}`} className="pointer-events-none">
                    {/* Inflow Node */}
                    {isActive && (
                      <circle cx={inPt.x} cy={inPt.y} r={7.5} fill="rgba(96,165,250,0.22)" />
                    )}
                    <circle
                      cx={inPt.x}
                      cy={inPt.y}
                      r={isActive ? 3.8 : 2.3}
                      fill={isActive ? "#7DD3FC" : "#0B1224"}
                      stroke={isActive ? "#FFFFFF" : "#60A5FA"}
                      strokeWidth={isActive ? 1.6 : 1.4}
                    />
                    {/* Expense Node */}
                    {isActive && (
                      <circle cx={exPt.x} cy={exPt.y} r={7} fill="rgba(251,113,133,0.22)" />
                    )}
                    <circle
                      cx={exPt.x}
                      cy={exPt.y}
                      r={isActive ? 3.6 : 2.2}
                      fill={isActive ? "#FDA4AF" : "#0B1224"}
                      stroke={isActive ? "#FFFFFF" : "#FB7185"}
                      strokeWidth={isActive ? 1.6 : 1.4}
                    />
                  </g>
                );
              })}

            {/* Primary Net Cash Flow Jewel Nodes + Interactive Month Hit Zones */}
            {data.map((d, i) => {
              const pt = geometry.netPts[i];
              const isActive = i === activeIndex;
              const hitX = pt.x - geometry.hitWidth / 2;
              return (
                <g
                  key={d.month}
                  className="cursor-pointer outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${d.fullMonth}: Net cash flow ${usd(d.net)}, inflow ${usd(d.inflow)}, expenses ${usd(d.expenses)}`}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onFocus={() => setHoveredIdx(i)}
                  onClick={() => setHoveredIdx(i)}
                >
                  {/* Generous Full-Height Hit Zone */}
                  <rect
                    x={hitX}
                    y={padTop - 10}
                    width={geometry.hitWidth}
                    height={plotH + 38}
                    fill="transparent"
                  />

                  {/* Concentric Luminous Halo Rings on Active Point */}
                  {isActive && (
                    <>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCompact ? 13 : 15}
                        fill={d.isLive ? "rgba(52,211,153,0.12)" : "rgba(56,189,248,0.12)"}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCompact ? 8 : 9.5}
                        fill={d.isLive ? "rgba(52,211,153,0.24)" : "rgba(56,189,248,0.24)"}
                      />
                    </>
                  )}

                  {/* Precision Jewel Data Point */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? (isCompact ? 4.6 : 5.4) : 3.2}
                    fill={isActive ? (d.isLive ? "#34D399" : "#22D3EE") : "#0A1022"}
                    stroke={isActive ? "#FFFFFF" : d.isLive ? "#34D399" : "#38BDF8"}
                    strokeWidth={isActive ? 2.2 : 1.9}
                    className="transition-all duration-200"
                  />

                  {/* X-Axis Month Label */}
                  <text
                    x={pt.x}
                    y={svgH - 7}
                    textAnchor="middle"
                    fill={isActive ? "#FFFFFF" : d.isLive ? "#6EE7B7" : "rgba(148,163,184,0.72)"}
                    fontSize={isCompact ? "10" : "11"}
                    fontWeight={isActive || d.isLive ? "700" : "500"}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {d.isLive ? `${d.month} ●` : d.month}
                  </text>
                </g>
              );
            })}

            {/* Floating Frosted-Glass Value Callout Next to Active Net Jewel */}
            {activeNetPt && activeInflowPt && activeExpensePt && (
              <g className="pointer-events-none">
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height={pillH}
                  rx={8}
                  fill="rgba(8,13,28,0.92)"
                  stroke={activePoint.isLive ? "rgba(52,211,153,0.65)" : "rgba(56,189,248,0.6)"}
                  strokeWidth="1"
                />
                <text
                  x={pillX + pillW / 2}
                  y={pillY + 13.4}
                  textAnchor="middle"
                  fill={activePoint.isLive ? "#A7F3D0" : "#E0F2FE"}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  +{usdAxis(activePoint.net)}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Full Mode Right-Hand Executive Breakdown Card */}
        {!isCompact && assetBreakdown && (
          <div className="lg:col-span-4 rounded-xl border border-white/[0.09] bg-white/[0.025] backdrop-blur-md p-3.5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">6-Month Net NOI</p>
                <p className="text-lg font-extrabold text-white tabular-nums mt-0.5">{usd(sixMonthNetTotal)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Margin</p>
                <p className="text-base font-extrabold text-emerald-400 tabular-nums mt-0.5">{avgMargin}%</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Live Dec Inflow by Asset Mix
              </p>
              {assetBreakdown.map((slice) => {
                const pct = totalBreakdown > 0 ? Math.round((slice.amount / totalBreakdown) * 100) : 0;
                const barTone =
                  slice.tone === "sky"
                    ? "from-indigo-400 via-sky-400 to-cyan-300"
                    : slice.tone === "amber"
                      ? "from-amber-400 to-orange-300"
                      : "from-emerald-400 to-teal-300";
                const textTone =
                  slice.tone === "sky"
                    ? "text-sky-300"
                    : slice.tone === "amber"
                      ? "text-amber-300"
                      : "text-emerald-300";
                return (
                  <div key={slice.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-300 font-medium">{slice.label}</span>
                      <span className={`font-mono font-bold tabular-nums ${textTone}`}>
                        {usd(slice.amount)} <span className="text-slate-500 font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barTone} transition-all duration-300`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {parkingMonthly > 0 && (
              <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Included Parking Permits</span>
                <span className="font-mono font-bold text-cyan-300">+{usd(parkingMonthly)}/mo</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sleek Flow-Line Legend Footer */}
      <div className="relative mt-1.5 pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
            <span className="w-4 h-[2.5px] rounded-full bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]" />
            Net Cash Flow
          </span>
          {seriesMode === "all" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-[2px] rounded-full bg-gradient-to-r from-indigo-400 to-sky-300" />
                Gross Inflow
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-[2px] rounded-full bg-gradient-to-r from-pink-400 to-rose-300" />
                OpEx
              </span>
            </>
          )}
        </div>
        <span className="text-slate-500">
          {isCompact ? "Tap or hover any node · live with rent & lot" : "Hover or tap any data point · updates live as you log rent or assign stalls"}
        </span>
      </div>
    </div>
  );
}
