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
  const padded = maxVal * 1.16;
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
 * Generates a smooth monotone-like cubic Bezier SVG path through points
 * so the curve never artificially overshoots local peaks or valleys.
 */
function buildSmoothCurvePath(pts: Array<{ x: number; y: number }>): string {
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
    const dx = (p1.x - p0.x) / 3;
    const cp1x = p0.x + dx;
    const cp1y = p0.y + tangents[i] * dx;
    const cp2x = p1.x - dx;
    const cp2y = p1.y - tangents[i + 1] * dx;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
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
  const [seriesMode, setSeriesMode] = useState<"combined" | "net">("combined");

  const activeIndex = hoveredIdx !== null && hoveredIdx < data.length ? hoveredIdx : data.length - 1;
  const activePoint = data[activeIndex] ?? data[data.length - 1];
  const firstPoint = data[0];

  const isCompact = variant === "compact";

  // SVG logical coordinate system
  const svgW = isCompact ? 560 : 680;
  const svgH = isCompact ? 158 : 216;
  const padLeft = isCompact ? 42 : 48;
  const padRight = 18;
  const padTop = 30;
  const padBottom = 26;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const geometry = useMemo(() => {
    const maxSeriesVal = Math.max(
      1,
      ...data.map((d) => (seriesMode === "net" ? Math.max(d.net, 0) : Math.max(d.inflow, d.net, d.expenses)))
    );
    const yMax = niceCeiling(maxSeriesVal);
    const yTicks = [0, yMax * 0.5, yMax];

    const colSpan = plotW / Math.max(1, data.length);
    const xFor = (i: number) => padLeft + colSpan * (i + 0.5);
    const yFor = (val: number) => {
      const clamped = Math.max(0, Math.min(yMax, val));
      return padTop + plotH - (clamped / yMax) * plotH;
    };

    const netPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.net) }));
    const linePath = buildSmoothCurvePath(netPts);
    const baseY = padTop + plotH;
    const areaPath =
      netPts.length > 0
        ? `${linePath} L ${netPts[netPts.length - 1].x.toFixed(2)} ${baseY.toFixed(2)} L ${netPts[0].x.toFixed(2)} ${baseY.toFixed(2)} Z`
        : "";

    const barW = Math.min(isCompact ? 18 : 22, colSpan * 0.22);

    return { yMax, yTicks, colSpan, xFor, yFor, netPts, linePath, areaPath, baseY, barW };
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

  const activeNode = geometry.netPts[activeIndex];
  const gradNetStroke = `cf-net-stroke-${uid}`;
  const gradNetFill = `cf-net-fill-${uid}`;
  const gradInflowBar = `cf-inflow-bar-${uid}`;
  const gradInflowBarActive = `cf-inflow-bar-active-${uid}`;
  const gradExpenseBar = `cf-expense-bar-${uid}`;
  const filterGlow = `cf-glow-${uid}`;

  return (
    <div
      className={`relative rounded-2xl border border-white/[0.11] bg-gradient-to-b from-[#0E162B]/95 via-[#0A1022]/95 to-[#070B16]/95 overflow-hidden ${
        isCompact ? "p-3 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      {/* Subtle top luminous accent & ambient corner glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/55 to-transparent" />
      <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-emerald-400/[0.08] blur-2xl" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-indigo-500/[0.09] blur-2xl" />

      {/* Header Row */}
      <div className="relative flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              <TrendingUp size={11} className="text-emerald-400" />
              Net Cash Flow
            </span>
            <span className="text-[10px] text-slate-500">·</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-300">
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
              className={`font-extrabold tracking-tight text-white tabular-nums ${
                isCompact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
              }`}
            >
              +{usd(activePoint.net)}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-bold tabular-nums">
              <ArrowUpRight size={10} />
              {growthPct >= 0 ? `+${growthPct.toFixed(1)}%` : `${growthPct.toFixed(1)}%`} vs Jul
            </span>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-slate-300 text-[10px] font-semibold tabular-nums">
              {marginPct}% margin
            </span>
          </div>
        </div>

        {/* Right Side: Live Inflow / Expense Readout + Optional View Toggle */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2 sm:gap-3 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-gradient-to-t from-indigo-400 to-sky-400" />
              <span className="text-slate-400 hidden sm:inline">Inflow</span>
              <span className="font-mono font-bold text-sky-200 tabular-nums">{usd(activePoint.inflow)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-rose-400/85" />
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
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[10px] font-bold ${
                    onQuickCollectClick ? "hover:bg-amber-500/25 cursor-pointer" : ""
                  }`}
                >
                  <Sparkles size={10} /> +{usdAxis(pendingRentUpside)} pending rent
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-bold">
                  100% rent collected
                </span>
              )}
              <div className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setSeriesMode("combined")}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                    seriesMode === "combined" ? "bg-sky-500/25 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Inflow + NOI
                </button>
                <button
                  type="button"
                  onClick={() => setSeriesMode("net")}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                    seriesMode === "net" ? "bg-emerald-500/25 text-emerald-200" : "text-slate-400 hover:text-white"
                  }`}
                >
                  NOI Only
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[10px]">
              {pendingRentUpside > 0 ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-200 font-semibold tabular-nums">
                  +{usdAxis(pendingRentUpside)} rent due
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-semibold">
                  100% collected
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Layout: Full mode can pair the chart with a clean side NOI/Mix card on lg screens */}
      <div className={`relative mt-2.5 ${!isCompact && assetBreakdown ? "grid gap-4 lg:grid-cols-12 items-center" : ""}`}>
        <div className={!isCompact && assetBreakdown ? "lg:col-span-8" : ""}>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto block select-none overflow-visible"
            role="img"
            aria-label={`6-month cash flow graph showing ${activePoint.fullMonth} net cash flow of ${usd(activePoint.net)}`}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <defs>
              <linearGradient id={gradNetStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="50%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>

              <linearGradient id={gradNetFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#34D399" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.11" />
                <stop offset="100%" stopColor="#090D1A" stopOpacity="0" />
              </linearGradient>

              <linearGradient id={gradInflowBar} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.05" />
              </linearGradient>

              <linearGradient id={gradInflowBarActive} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.1" />
              </linearGradient>

              <linearGradient id={gradExpenseBar} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FB7185" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.09" />
              </linearGradient>

              <filter id={filterGlow} x="-20%" y="-30%" width="140%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal Dashed Gridlines + Y-Axis Labels */}
            {geometry.yTicks.map((tick, idx) => {
              const y = geometry.yFor(tick);
              return (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    x2={svgW - padRight}
                    y1={y}
                    y2={y}
                    stroke={idx === 0 ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.07)"}
                    strokeWidth="1"
                    strokeDasharray={idx === 0 ? undefined : "3 4"}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="rgba(148,163,184,0.75)"
                    fontSize={isCompact ? "9.5" : "10.5"}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {usdAxis(tick)}
                  </text>
                </g>
              );
            })}

            {/* Background Glass Columns: Gross Inflow & Operating Expenses */}
            {seriesMode === "combined" &&
              data.map((d, i) => {
                const cx = geometry.xFor(i);
                const isActive = i === activeIndex;
                const inflowY = geometry.yFor(d.inflow);
                const inflowH = Math.max(2, geometry.baseY - inflowY);
                const expY = geometry.yFor(d.expenses);
                const expH = Math.max(2, geometry.baseY - expY);
                const gap = 3;
                const bW = geometry.barW;
                return (
                  <g key={`bars-${d.month}`}>
                    <rect
                      x={cx - bW - gap / 2}
                      y={inflowY}
                      width={bW}
                      height={inflowH}
                      rx={4}
                      fill={isActive ? `url(#${gradInflowBarActive})` : `url(#${gradInflowBar})`}
                      stroke={isActive ? "rgba(56,189,248,0.55)" : "rgba(129,140,248,0.18)"}
                      strokeWidth="1"
                      className="transition-all duration-300"
                    />
                    <rect
                      x={cx + gap / 2}
                      y={expY}
                      width={bW * 0.78}
                      height={expH}
                      rx={3.5}
                      fill={`url(#${gradExpenseBar})`}
                      stroke={isActive ? "rgba(251,113,133,0.6)" : "rgba(251,113,133,0.22)"}
                      strokeWidth="1"
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}

            {/* Vertical Crosshair Guide for Active Month */}
            {activeNode && (
              <line
                x1={activeNode.x}
                x2={activeNode.x}
                y1={padTop}
                y2={geometry.baseY}
                stroke="rgba(56,189,248,0.45)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )}

            {/* Smooth Gradient Area Under Net Cash Flow Curve */}
            <path d={geometry.areaPath} fill={`url(#${gradNetFill})`} className="transition-all duration-300" />

            {/* Luminous Net Cash Flow Curve */}
            <path
              d={geometry.linePath}
              fill="none"
              stroke={`url(#${gradNetStroke})`}
              strokeWidth={isCompact ? "2.6" : "3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#${filterGlow})`}
              className="transition-all duration-300"
            />

            {/* Data Nodes + Month Labels + Interactive Hit Columns */}
            {data.map((d, i) => {
              const pt = geometry.netPts[i];
              const isActive = i === activeIndex;
              const colX = padLeft + geometry.colSpan * i;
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
                  {/* Full-column invisible touch/hover hit zone */}
                  <rect x={colX} y={padTop - 8} width={geometry.colSpan} height={plotH + 34} fill="transparent" />

                  {/* Active Halo Ring */}
                  {isActive && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isCompact ? 9 : 11}
                      fill={d.isLive ? "rgba(52,211,153,0.22)" : "rgba(56,189,248,0.22)"}
                    />
                  )}

                  {/* Data Point Circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? (isCompact ? 4.4 : 5) : 2.9}
                    fill={isActive ? (d.isLive ? "#34D399" : "#38BDF8") : "#0B1120"}
                    stroke={isActive ? "#FFFFFF" : d.isLive ? "#34D399" : "#38BDF8"}
                    strokeWidth={isActive ? 2 : 1.75}
                    className="transition-all duration-200"
                  />

                  {/* Active Floating Value Pill Above Node */}
                  {isActive && (() => {
                    const pillW = 58;
                    const pillH = 18;
                    const pillX = Math.min(svgW - padRight - pillW, Math.max(padLeft + 2, pt.x - pillW / 2));
                    const pillY = Math.max(2, pt.y - pillH - 10);
                    return (
                      <g>
                        <rect
                          x={pillX}
                          y={pillY}
                          width={pillW}
                          height={pillH}
                          rx={6}
                          fill="rgba(9,13,26,0.95)"
                          stroke={d.isLive ? "rgba(52,211,153,0.7)" : "rgba(56,189,248,0.65)"}
                          strokeWidth="1"
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={pillY + 12.2}
                          textAnchor="middle"
                          fill={d.isLive ? "#6EE7B7" : "#E0F2FE"}
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {usdAxis(d.net)}
                        </text>
                      </g>
                    );
                  })()}

                  {/* X-Axis Month Label */}
                  <text
                    x={pt.x}
                    y={svgH - 7}
                    textAnchor="middle"
                    fill={isActive ? "#FFFFFF" : d.isLive ? "#6EE7B7" : "rgba(148,163,184,0.78)"}
                    fontSize={isCompact ? "10" : "11"}
                    fontWeight={isActive || d.isLive ? "700" : "500"}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {d.isLive ? `${d.month} ●` : d.month}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Full Mode Right-Hand Executive Breakdown Card */}
        {!isCompact && assetBreakdown && (
          <div className="lg:col-span-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 space-y-3">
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
                    ? "from-indigo-400 to-sky-400"
                    : slice.tone === "amber"
                      ? "from-amber-400 to-orange-400"
                      : "from-emerald-400 to-teal-400";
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

      {/* Compact Legend Footer */}
      <div className="relative mt-1.5 pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-[2.5px] rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400" />
            Net Cash Flow
          </span>
          {seriesMode === "combined" && (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-[2px] bg-sky-400/50 border border-sky-400/60" />
                Inflow
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-[2px] bg-rose-400/55 border border-rose-400/60" />
                OpEx
              </span>
            </>
          )}
        </div>
        <span className="text-slate-500">
          {isCompact ? "Tap or hover months · live with rent & lot" : "Hover or tap any month · updates live as you log rent or assign stalls"}
        </span>
      </div>
    </div>
  );
}
