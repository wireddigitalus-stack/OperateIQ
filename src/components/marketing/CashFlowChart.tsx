"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
 * Generates a flowing monotone cubic Bezier spline through monthly points
 * for an organic ribbon silhouette with zero artificial overshoot.
 */
function buildFlowArcPath(pts: Array<{ x: number; y: number }>, tension = 0.44): string {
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
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const [seriesMode, setSeriesMode] = useState<"all" | "net">("all");
  const [liveSurge, setLiveSurge] = useState<{ amount: number; key: number } | null>(null);

  const firstPoint = data[0];
  const lastPoint = data[data.length - 1];

  // Detect live rent/parking collection surges in Dec (ignoring asset-filter switches)
  const prevStateRef = useRef<{ firstNet: number; lastNet: number }>({
    firstNet: firstPoint?.net ?? 0,
    lastNet: lastPoint?.net ?? 0,
  });

  useEffect(() => {
    const curFirst = firstPoint?.net ?? 0;
    const curLast = lastPoint?.net ?? 0;
    const prev = prevStateRef.current;

    if (curFirst === prev.firstNet && curLast > prev.lastNet) {
      const diff = Math.round(curLast - prev.lastNet);
      setLiveSurge({ amount: diff, key: Date.now() });
      const timer = setTimeout(() => setLiveSurge(null), 2400);
      prevStateRef.current = { firstNet: curFirst, lastNet: curLast };
      return () => clearTimeout(timer);
    }

    prevStateRef.current = { firstNet: curFirst, lastNet: curLast };
  }, [firstPoint?.net, lastPoint?.net]);

  const activeIndex = scrubIdx !== null && scrubIdx < data.length ? scrubIdx : data.length - 1;
  const activePoint = data[activeIndex] ?? lastPoint;
  const isScrubbing = scrubIdx !== null && scrubIdx < data.length - 1;
  const isCompact = variant === "compact";

  // SVG logical canvas — generous aspect ratio for sweeping sculptural arcs
  const svgW = isCompact ? 600 : 720;
  const svgH = isCompact ? 174 : 232;
  const padLeft = isCompact ? 46 : 52;
  const padRight = 22;
  const padTop = 24;
  const padBottom = 30;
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

    const inflowPath = buildFlowArcPath(inflowPts, 0.44);
    const netPath = buildFlowArcPath(netPts, 0.46);
    const expensePath = buildFlowArcPath(expensePts, 0.44);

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
    };
  }, [data, seriesMode, plotW, plotH, padLeft, padTop, isCompact]);

  // Smooth continuous pointer scrub across entire SVG canvas
  const handlePointerScrub = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * svgW;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < geometry.netPts.length; i++) {
      const dist = Math.abs(geometry.netPts[i].x - relX);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    setScrubIdx(closest);
  };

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
  const splitX = activeNetPt ? activeNetPt.x : svgW;

  // Unique SVG resource IDs (safe for multiple instances on one page)
  const netPathRefId = `cf-path-${uid}`;
  const clipActiveLeft = `cf-clip-left-${uid}`;
  const clipGhostRight = `cf-clip-right-${uid}`;
  const clipNetArea = `cf-clip-net-area-${uid}`;
  const patDotMatrix = `cf-dots-${uid}`;
  const maskDotFade = `cf-dot-mask-${uid}`;
  const gradDotMask = `cf-dot-mask-grad-${uid}`;
  const gradNetStroke = `cf-net-stroke-${uid}`;
  const gradNetFill = `cf-net-fill-${uid}`;
  const gradInflowStroke = `cf-inflow-stroke-${uid}`;
  const gradInflowFill = `cf-inflow-fill-${uid}`;
  const gradExpenseStroke = `cf-expense-stroke-${uid}`;
  const gradExpenseFill = `cf-expense-fill-${uid}`;
  const gradBeam = `cf-beam-${uid}`;
  const gradCometHalo = `cf-comet-halo-${uid}`;
  const filterSoftBloom = `cf-bloom-${uid}`;
  const filterCrispGlow = `cf-crisp-${uid}`;

  // Smart HUD positioning beside active vertical light beam (never clips edges or collides with arcs)
  const hudW = isCompact ? 76 : 150;
  const hudH = isCompact ? 22 : 58;
  const placeLeft = activeIndex >= Math.ceil(data.length / 2);
  const hudX = activeNetPt
    ? placeLeft
      ? Math.max(padLeft + 6, activeNetPt.x - hudW - 14)
      : Math.min(svgW - padRight - hudW - 6, activeNetPt.x + 14)
    : padLeft + 6;
  const hudY = activeNetPt
    ? Math.max(padTop - 8, Math.min(geometry.baseY - hudH - 8, activeNetPt.y - hudH / 2))
    : padTop;

  return (
    <div
      className={`relative rounded-2xl border border-white/[0.11] bg-[radial-gradient(125%_95%_at_86%_-5%,rgba(16,185,129,0.12),transparent_52%),radial-gradient(100%_95%_at_6%_108%,rgba(139,92,246,0.14),transparent_55%),linear-gradient(180deg,rgba(11,16,32,0.98)_0%,rgba(6,9,19,0.99)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_18px_50px_rgba(0,0,0,0.45)] overflow-hidden ${
        isCompact ? "p-3.5 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      {/* Top specular light filament */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />

      {/* Header Verdict Row (Stripe / Mercury / Linear hierarchy) */}
      <div className="relative flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300/90">
              <TrendingUp size={11} className="text-emerald-400" />
              Cash Flow Telemetry
            </span>
            <span className="text-[10px] text-slate-600">·</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
              {activePoint.isLive && (
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                </span>
              )}
              {activePoint.fullMonth}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span
              className={`font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-50 to-emerald-200 tabular-nums ${
                isCompact ? "text-xl sm:text-2xl" : "text-2xl sm:text-[30px]"
              }`}
            >
              +{usd(activePoint.net)}
            </span>

            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-400/12 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold tabular-nums shadow-[0_0_14px_rgba(52,211,153,0.18)]">
              <ArrowUpRight size={10} />
              {growthPct >= 0 ? `+${growthPct.toFixed(1)}%` : `${growthPct.toFixed(1)}%`}
            </span>

            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.045] border border-white/[0.09] text-slate-300 text-[10px] font-semibold tabular-nums">
              {marginPct}% net margin
            </span>

            {/* Animated Live Cash Surge Toast when user clicks "Log Paid" or assigns a stall */}
            <AnimatePresence>
              {liveSurge && (
                <motion.span
                  key={liveSurge.key}
                  initial={{ opacity: 0, y: 8, scale: 0.88 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/60 text-emerald-200 text-[10px] font-mono font-bold shadow-[0_0_16px_rgba(52,211,153,0.4)]"
                >
                  +{usd(liveSurge.amount)} live!
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Side: Precision Monospace Inflow/OpEx Readout + Mode Switch */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2.5 sm:gap-3.5 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-[2.5px] rounded-full bg-gradient-to-r from-indigo-400 to-sky-300 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
              <span className="text-slate-400 hidden sm:inline">Inflow</span>
              <span className="font-mono font-bold text-sky-200 tabular-nums">{usd(activePoint.inflow)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-[2.5px] rounded-full bg-gradient-to-r from-fuchsia-400 to-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]" />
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
                      ? "bg-gradient-to-r from-indigo-500/35 to-cyan-500/30 text-white shadow-[0_0_12px_rgba(56,189,248,0.22)]"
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
                      ? "bg-emerald-500/25 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.22)]"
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

      {/* Interactive Telemetry Arc Canvas (+ Executive Asset Mix Card in Full Mode) */}
      <div className={`relative mt-2 ${!isCompact && assetBreakdown ? "grid gap-4 lg:grid-cols-12 items-center" : ""}`}>
        <div className={!isCompact && assetBreakdown ? "lg:col-span-8" : ""}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto block select-none overflow-visible cursor-crosshair touch-pan-y"
            role="img"
            aria-label={`6-month cash flow telemetry arc graph showing ${activePoint.fullMonth} net cash flow of ${usd(activePoint.net)}`}
            onMouseMove={(e) => handlePointerScrub(e.clientX)}
            onMouseLeave={() => setScrubIdx(null)}
            onClick={(e) => handlePointerScrub(e.clientX)}
          >
            <defs>
              {/* Reusable hero path definition for native SVG <mpath> traveling comet */}
              <path id={netPathRefId} d={geometry.netPath} />

              {/* Precision Micro-Dot Matrix Pattern (masked strictly inside the Net Cash Flow area!) */}
              <pattern id={patDotMatrix} x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.95" fill="#38BDF8" fillOpacity="0.48" />
              </pattern>

              {/* Vertical fade mask so the dot matrix dissolves gracefully into dark obsidian */}
              <linearGradient id={gradDotMask} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              <mask id={maskDotFade}>
                <rect x={padLeft} y={padTop} width={plotW} height={plotH} fill={`url(#${gradDotMask})`} />
              </mask>

              {/* Clip path for the Net Cash Flow area fill */}
              <clipPath id={clipNetArea}>
                <path d={geometry.netArea} />
              </clipPath>

              {/* Split-Horizon Clip Paths: full brilliance left of scrubber, ethereal ghost right of scrubber */}
              <clipPath id={clipActiveLeft}>
                <rect x={0} y={0} width={isScrubbing ? splitX : svgW} height={svgH} />
              </clipPath>

              <clipPath id={clipGhostRight}>
                <rect
                  x={isScrubbing ? splitX : svgW}
                  y={0}
                  width={isScrubbing ? Math.max(0, svgW - splitX) : 0}
                  height={svgH}
                />
              </clipPath>

              {/* Iridescent Hero Fiber-Optic Gradient: Orchid Violet -> Sapphire -> Luminous Cyan -> Radiant Emerald */}
              <linearGradient id={gradNetStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="30%" stopColor="#60A5FA" />
                <stop offset="66%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>

              <linearGradient id={gradNetFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
                <stop offset="48%" stopColor="#34D399" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#060913" stopOpacity="0" />
              </linearGradient>

              {/* Upper Gross Inflow Silk Gradient */}
              <linearGradient id={gradInflowStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.72" />
                <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.96" />
              </linearGradient>

              <linearGradient id={gradInflowFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.09" />
                <stop offset="65%" stopColor="#6366F1" stopOpacity="0.015" />
                <stop offset="100%" stopColor="#060913" stopOpacity="0" />
              </linearGradient>

              {/* Lower Operating Expense Coral-Magenta Gradient */}
              <linearGradient id={gradExpenseStroke} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E879F9" stopOpacity="0.65" />
                <stop offset="55%" stopColor="#FB7185" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0.92" />
              </linearGradient>

              <linearGradient id={gradExpenseFill} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FB7185" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#060913" stopOpacity="0" />
              </linearGradient>

              {/* Luminous Vertical Spotlight Beam */}
              <linearGradient id={gradBeam} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                <stop offset="22%" stopColor="#38BDF8" stopOpacity="0.55" />
                <stop offset="78%" stopColor="#34D399" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
              </linearGradient>

              {/* Soft Radial Glow for Traveling Energy Comet */}
              <radialGradient id={gradCometHalo}>
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#67E8F9" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
              </radialGradient>

              {/* Multi-Layer Optical Filters */}
              <filter id={filterSoftBloom} x="-15%" y="-40%" width="130%" height="180%">
                <feGaussianBlur stdDeviation="6.5" />
              </filter>

              <filter id={filterCrispGlow} x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="2.1" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Whisper-Fine Horizontal Baseline & Mid/Top Reference Guides */}
            {geometry.yTicks.map((tick, idx) => {
              const y = geometry.yFor(tick);
              return (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    x2={svgW - padRight}
                    y1={y}
                    y2={y}
                    stroke={idx === 0 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)"}
                    strokeWidth="1"
                    strokeDasharray={idx === 0 ? undefined : "2 6"}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="rgba(148,163,184,0.62)"
                    fontSize={isCompact ? "9.5" : "10.5"}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {usdAxis(tick)}
                  </text>
                </g>
              );
            })}

            {/* === RIGHT-OF-SCRUBBER ETHEREAL GHOST HORIZON (when scrubbing earlier months) === */}
            {isScrubbing && (
              <g clipPath={`url(#${clipGhostRight})`} opacity="0.28">
                {seriesMode === "all" && (
                  <>
                    <path
                      d={geometry.inflowPath}
                      fill="none"
                      stroke={`url(#${gradInflowStroke})`}
                      strokeWidth="1.5"
                      strokeDasharray="3 4"
                      strokeLinecap="round"
                    />
                    <path
                      d={geometry.expensePath}
                      fill="none"
                      stroke={`url(#${gradExpenseStroke})`}
                      strokeWidth="1.4"
                      strokeDasharray="3 4"
                      strokeLinecap="round"
                    />
                  </>
                )}
                <path d={geometry.netArea} fill={`url(#${gradNetFill})`} opacity="0.45" />
                <path
                  d={geometry.netPath}
                  fill="none"
                  stroke={`url(#${gradNetStroke})`}
                  strokeWidth={isCompact ? "2.4" : "2.8"}
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* === ACTIVE FULL-RADIANCE LEFT HORIZON (100% width by default, splits live on scrub) === */}
            <g clipPath={`url(#${clipActiveLeft})`}>
              {/* Companion Arc 1: Upper Gross Inflow */}
              {seriesMode === "all" && (
                <g>
                  <path d={geometry.inflowArea} fill={`url(#${gradInflowFill})`} />
                  <motion.path
                    d={geometry.inflowPath}
                    fill="none"
                    stroke={`url(#${gradInflowStroke})`}
                    strokeWidth={isCompact ? "1.65" : "1.9"}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  />
                </g>
              )}

              {/* Companion Arc 2: Lower Operating Expenses */}
              {seriesMode === "all" && (
                <g>
                  <path d={geometry.expenseArea} fill={`url(#${gradExpenseFill})`} />
                  <motion.path
                    d={geometry.expensePath}
                    fill="none"
                    stroke={`url(#${gradExpenseStroke})`}
                    strokeWidth={isCompact ? "1.55" : "1.8"}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.05, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  />
                </g>
              )}

              {/* Masked Telemetry Dot-Matrix Shimmer Strictly Inside Net Cash Flow Area */}
              <g clipPath={`url(#${clipNetArea})`}>
                <rect
                  x={padLeft}
                  y={padTop}
                  width={plotW}
                  height={plotH}
                  fill={`url(#${patDotMatrix})`}
                  mask={`url(#${maskDotFade})`}
                />
              </g>

              {/* Soft Vertical Area Veil Under Hero Net Cash Flow Curve */}
              <path d={geometry.netArea} fill={`url(#${gradNetFill})`} />

              {/* Hero Fiber-Optic Net Cash Flow Arc: Ambient Bloom + Crisp Gradient + Specular Filament */}
              <path
                d={geometry.netPath}
                fill="none"
                stroke={`url(#${gradNetStroke})`}
                strokeWidth={isCompact ? "7.5" : "9"}
                strokeLinecap="round"
                opacity="0.32"
                filter={`url(#${filterSoftBloom})`}
              />
              <motion.path
                d={geometry.netPath}
                fill="none"
                stroke={`url(#${gradNetStroke})`}
                strokeWidth={isCompact ? "2.8" : "3.25"}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#${filterCrispGlow})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Razor-fine white inner glass highlight along the arc spine */}
              <motion.path
                d={geometry.netPath}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.75"
                strokeLinecap="round"
                opacity="0.45"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Traveling Light Comet Gliding Smoothly Along the Live Net Cash Flow Arc */}
              <g className="pointer-events-none">
                <circle r={isCompact ? 9 : 11} fill={`url(#${gradCometHalo})`} opacity="0.75">
                  <animateMotion
                    dur="4.6s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keyTimes="0;1"
                    keySplines="0.42 0 0.58 1"
                  >
                    <mpath href={`#${netPathRefId}`} />
                  </animateMotion>
                </circle>
                <circle r={isCompact ? 2.4 : 2.8} fill="#FFFFFF">
                  <animateMotion
                    dur="4.6s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keyTimes="0;1"
                    keySplines="0.42 0 0.58 1"
                  >
                    <mpath href={`#${netPathRefId}`} />
                  </animateMotion>
                </circle>
              </g>
            </g>

            {/* Spring-Animated Luminous Vertical Spotlight Beam */}
            {activeNetPt && (
              <motion.g
                initial={false}
                animate={{ x: activeNetPt.x }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              >
                <rect x={-0.875} y={padTop - 8} width={1.75} height={plotH + 10} fill={`url(#${gradBeam})`} />
              </motion.g>
            )}

            {/* Companion Arc Jewel Nodes (Inflow & OpEx) */}
            {seriesMode === "all" &&
              data.map((d, i) => {
                const isActive = i === activeIndex;
                const isFuture = isScrubbing && i > activeIndex;
                const inPt = geometry.inflowPts[i];
                const exPt = geometry.expensePts[i];
                return (
                  <g
                    key={`companion-pts-${d.month}`}
                    className="pointer-events-none"
                    opacity={isFuture ? 0.35 : 1}
                  >
                    {isActive && <circle cx={inPt.x} cy={inPt.y} r={7.5} fill="rgba(96,165,250,0.22)" />}
                    <circle
                      cx={inPt.x}
                      cy={inPt.y}
                      r={isActive ? 3.8 : 2.1}
                      fill={isActive ? "#7DD3FC" : "#080D1C"}
                      stroke={isActive ? "#FFFFFF" : "#60A5FA"}
                      strokeWidth={isActive ? 1.7 : 1.3}
                    />

                    {isActive && <circle cx={exPt.x} cy={exPt.y} r={7} fill="rgba(251,113,133,0.22)" />}
                    <circle
                      cx={exPt.x}
                      cy={exPt.y}
                      r={isActive ? 3.6 : 2.1}
                      fill={isActive ? "#FDA4AF" : "#080D1C"}
                      stroke={isActive ? "#FFFFFF" : "#FB7185"}
                      strokeWidth={isActive ? 1.7 : 1.3}
                    />
                  </g>
                );
              })}

            {/* Hero Net Cash Flow Jewel Nodes + Accessible Month Controls */}
            {data.map((d, i) => {
              const pt = geometry.netPts[i];
              const isActive = i === activeIndex;
              const isFuture = isScrubbing && i > activeIndex;
              return (
                <g
                  key={d.month}
                  className="cursor-pointer outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${d.fullMonth}: Net cash flow ${usd(d.net)}, inflow ${usd(d.inflow)}, expenses ${usd(d.expenses)}`}
                  onFocus={() => setScrubIdx(i)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setScrubIdx(i);
                  }}
                >
                  {/* Concentric Breathing Aura on Active Node */}
                  {isActive && (
                    <>
                      <motion.circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCompact ? 14 : 17}
                        fill={d.isLive ? "rgba(52,211,153,0.14)" : "rgba(56,189,248,0.14)"}
                        animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                        style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isCompact ? 8.5 : 10}
                        fill={d.isLive ? "rgba(52,211,153,0.28)" : "rgba(56,189,248,0.26)"}
                      />
                    </>
                  )}

                  {/* Precision Center Jewel */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? (isCompact ? 4.8 : 5.6) : 3}
                    fill={isActive ? (d.isLive ? "#34D399" : "#22D3EE") : "#080D1C"}
                    stroke={isActive ? "#FFFFFF" : d.isLive ? "#34D399" : "#38BDF8"}
                    strokeWidth={isActive ? 2.2 : 1.75}
                    opacity={isFuture ? 0.4 : 1}
                    className="transition-all duration-200"
                  />

                  {/* X-Axis Month Label */}
                  <text
                    x={pt.x}
                    y={svgH - 8}
                    textAnchor="middle"
                    fill={isActive ? "#FFFFFF" : d.isLive ? "#6EE7B7" : "rgba(148,163,184,0.68)"}
                    fontSize={isCompact ? "10" : "11"}
                    fontWeight={isActive || d.isLive ? "700" : "500"}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {d.isLive ? `${d.month} ●` : d.month}
                  </text>
                </g>
              );
            })}

            {/* Spring-Animated Frosted-Glass Floating Telemetry HUD */}
            {activeNetPt && activeInflowPt && activeExpensePt && (
              <motion.g
                className="pointer-events-none"
                initial={false}
                animate={{ x: hudX, y: hudY }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              >
                {isCompact ? (
                  <>
                    <rect
                      x={0}
                      y={0}
                      width={hudW}
                      height={hudH}
                      rx={9}
                      fill="rgba(7,12,26,0.92)"
                      stroke={activePoint.isLive ? "rgba(52,211,153,0.65)" : "rgba(56,189,248,0.6)"}
                      strokeWidth="1"
                    />
                    <text
                      x={hudW / 2}
                      y={14.5}
                      textAnchor="middle"
                      fill={activePoint.isLive ? "#A7F3D0" : "#E0F2FE"}
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      +{usdAxis(activePoint.net)}
                    </text>
                  </>
                ) : (
                  <>
                    <rect
                      x={0}
                      y={0}
                      width={hudW}
                      height={hudH}
                      rx={11}
                      fill="rgba(7,12,26,0.94)"
                      stroke={activePoint.isLive ? "rgba(52,211,153,0.55)" : "rgba(56,189,248,0.5)"}
                      strokeWidth="1"
                    />
                    {/* Top specular shimmer line inside HUD */}
                    <line
                      x1={10}
                      x2={hudW - 10}
                      y1={1}
                      y2={1}
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="1"
                    />
                    <text
                      x={10}
                      y={15}
                      fill="#94A3B8"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="ui-sans-serif, system-ui, sans-serif"
                    >
                      {activePoint.isLive ? "DEC · LIVE" : activePoint.fullMonth.toUpperCase()}
                    </text>
                    <text
                      x={hudW - 10}
                      y={15}
                      textAnchor="end"
                      fill="#34D399"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {marginPct}% NOI
                    </text>
                    <text
                      x={10}
                      y={34}
                      fill="#FFFFFF"
                      fontSize="13.5"
                      fontWeight="800"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      +{usd(activePoint.net)}
                    </text>
                    <text
                      x={10}
                      y={49}
                      fill="#7DD3FC"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      In {usdAxis(activePoint.inflow)}
                    </text>
                    <text
                      x={hudW - 10}
                      y={49}
                      textAnchor="end"
                      fill="#FDA4AF"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      Ex -{usdAxis(activePoint.expenses)}
                    </text>
                  </>
                )}
              </motion.g>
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

      {/* Ultra-Clean Flow-Line Legend Footer */}
      <div className="relative mt-1.5 pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
            <span className="w-4 h-[2.5px] rounded-full bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
            Net Cash Flow
          </span>
          {seriesMode === "all" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-[2px] rounded-full bg-gradient-to-r from-indigo-400 to-sky-300" />
                Gross Inflow
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-[2px] rounded-full bg-gradient-to-r from-fuchsia-400 to-rose-300" />
                OpEx
              </span>
            </>
          )}
        </div>
        <span className="text-slate-500">
          {isCompact ? "Scrub or tap timeline · live with rent & lot" : "Scrub across months · updates live as you log rent or assign stalls"}
        </span>
      </div>
    </div>
  );
}
