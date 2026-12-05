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
  Clock,
  DollarSign,
  ExternalLink,
  Home,
  KeyRound,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Store,
  UserCheck,
  Wrench,
  Zap,
} from "lucide-react";
import {
  buildCashFlowSeries,
  INITIAL_CLEANING_TASKS,
  INITIAL_PARKING_STALLS,
  INITIAL_TICKETS,
  INITIAL_UNITS,
  SANDBOX_BUILDING,
  type CleaningStatus,
  type PaymentMethod,
  type PortfolioFilter,
  type SandboxCleaningTask,
  type SandboxParkingStall,
  type SandboxTab,
  type SandboxTicket,
  type SandboxUnit,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/sandbox-data";
import { TRIAL_DAYS } from "@/lib/plans";
import CashFlowChart, { type AssetMixSlice } from "@/components/marketing/CashFlowChart";

interface InteractiveSandboxProps {
  initialTab?: SandboxTab;
  embedded?: boolean;
}

function usd(v: number) {
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

export default function InteractiveSandbox({
  initialTab = "overview",
  embedded = false,
}: InteractiveSandboxProps) {
  const [activeTab, setActiveTab] = useState<SandboxTab>(initialTab);
  const [assetFilter, setAssetFilter] = useState<PortfolioFilter>("all");
  const [units, setUnits] = useState<SandboxUnit[]>(INITIAL_UNITS);
  const [tickets, setTickets] = useState<SandboxTicket[]>(INITIAL_TICKETS);
  const [cleaningTasks, setCleaningTasks] = useState<SandboxCleaningTask[]>(INITIAL_CLEANING_TASKS);
  const [stalls, setStalls] = useState<SandboxParkingStall[]>(INITIAL_PARKING_STALLS);

  // Interactive selections & filters
  const [selectedUnitId, setSelectedUnitId] = useState<string>("204");
  const [unitFilter, setUnitFilter] = useState<"all" | "paid" | "unpaid" | "turnover" | "ticket">("all");
  const [ticketFilter, setTicketFilter] = useState<"all" | TicketStatus>("all");
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [newTicketUnit, setNewTicketUnit] = useState("204");
  const [newTicketTitle, setNewTicketTitle] = useState("");
  const [newTicketCategory, setNewTicketCategory] = useState<SandboxTicket["category"]>("Plumbing");
  const [newTicketPriority, setNewTicketPriority] = useState<TicketPriority>("high");
  const [newTicketAssignee, setNewTicketAssignee] = useState<string>(SANDBOX_BUILDING.crewMembers[0]);

  const [cleanerFilter, setCleanerFilter] = useState<string>("all");
  const [cleaningTypeFilter, setCleaningTypeFilter] = useState<"all" | "turnover" | "common">("all");

  const [selectedStallId, setSelectedStallId] = useState<string>("A-09");
  const [parkingSearch, setParkingSearch] = useState("");
  const [assignUnitChoice, setAssignUnitChoice] = useState("204");
  const [assignVehicle, setAssignVehicle] = useState("2023 Honda Accord");
  const [assignPlate, setAssignPlate] = useState("MRD-2048");

  const [rentFilter, setRentFilter] = useState<"all" | "unpaid" | "paid">("all");
  const [toast, setToast] = useState<string | null>(null);
  const [interactions, setInteractions] = useState(0);

  const notify = (msg: string) => {
    setToast(msg);
    setInteractions((n) => n + 1);
  };

  const resetSandbox = () => {
    setUnits(INITIAL_UNITS);
    setTickets(INITIAL_TICKETS);
    setCleaningTasks(INITIAL_CLEANING_TASKS);
    setStalls(INITIAL_PARKING_STALLS);
    setSelectedUnitId("204");
    setSelectedStallId("A-09");
    setUnitFilter("all");
    setTicketFilter("all");
    setCleanerFilter("all");
    setCleaningTypeFilter("all");
    setParkingSearch("");
    setRentFilter("all");
    setShowNewTicketForm(false);
    setAssetFilter("all");
    setInteractions(0);
    setToast("Demo reset to default 35-unit mixed portfolio (Apartments + Commercial + Residential).");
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
    () => (assetFilter === "all" ? cleaningTasks : cleaningTasks.filter((c) => c.assetType === assetFilter)),
    [cleaningTasks, assetFilter]
  );
  const scopedStalls = useMemo(
    () => (assetFilter === "all" ? stalls : stalls.filter((s) => s.assetType === assetFilter)),
    [stalls, assetFilter]
  );

  // Live computed metrics (reactive to asset filter)
  const metrics = useMemo(() => {
    const occupiedUnits = scopedUnits.filter((u) => u.status === "occupied");
    const scheduledRent = occupiedUnits.reduce((sum, u) => sum + u.monthlyRent, 0);
    const collectedRent = occupiedUnits
      .filter((u) => u.rentStatus === "paid")
      .reduce((sum, u) => sum + u.monthlyRent, 0);
    const unpaidCount = occupiedUnits.filter((u) => u.rentStatus === "due" || u.rentStatus === "late").length;
    const openTickets = scopedTickets.filter((t) => t.status !== "completed");
    const urgentTickets = openTickets.filter((t) => t.priority === "urgent" || t.priority === "high").length;
    const activeTurnovers = scopedUnits.filter((u) => u.status === "turnover").length;
    const assignedResidentStalls = scopedStalls.filter((s) => s.status === "assigned").length;
    const openStalls = scopedStalls.filter((s) => s.status === "open").length;
    const violationStalls = scopedStalls.filter((s) => s.status === "violation").length;
    const monthlyParkingRev = scopedStalls
      .filter((s) => s.status === "assigned")
      .reduce((sum, s) => sum + s.monthlyFee, 0);
    const occupancyPct = scopedUnits.length > 0 ? ((occupiedUnits.length / scopedUnits.length) * 100).toFixed(1) : "0.0";
    const collectionPct = scheduledRent > 0 ? ((collectedRent / scheduledRent) * 100).toFixed(1) : "100.0";
    return {
      totalUnits: scopedUnits.length,
      totalStalls: scopedStalls.length,
      occupiedCount: occupiedUnits.length,
      occupancyPct,
      scheduledRent,
      collectedRent,
      pendingRent: Math.max(0, scheduledRent - collectedRent),
      collectionPct,
      unpaidCount,
      openTicketCount: openTickets.length,
      urgentTickets,
      activeTurnovers,
      assignedResidentStalls,
      openStalls,
      violationStalls,
      monthlyParkingRev,
    };
  }, [scopedUnits, scopedTickets, scopedStalls]);

  const cashFlowSeries = useMemo(
    () => buildCashFlowSeries(assetFilter, metrics.collectedRent, metrics.monthlyParkingRev),
    [assetFilter, metrics.collectedRent, metrics.monthlyParkingRev]
  );

  const assetBreakdown = useMemo<AssetMixSlice[]>(() => {
    const sumFor = (kind: "apartments" | "commercial" | "residential") => {
      const rent = units
        .filter((u) => u.assetType === kind && u.status === "occupied" && u.rentStatus === "paid")
        .reduce((s, u) => s + u.monthlyRent, 0);
      const park = stalls
        .filter((st) => st.assetType === kind && st.status === "assigned")
        .reduce((s, st) => s + st.monthlyFee, 0);
      return rent + park;
    };

    if (assetFilter === "all") {
      return [
        { label: "Apartments (24)", amount: sumFor("apartments"), tone: "sky" },
        { label: "Commercial (6)", amount: sumFor("commercial"), tone: "amber" },
        { label: "Residential (5)", amount: sumFor("residential"), tone: "emerald" },
      ];
    }

    const slices: AssetMixSlice[] = [
      { label: "Collected Rent", amount: metrics.collectedRent, tone: "emerald" },
    ];
    if (metrics.monthlyParkingRev > 0) {
      slices.push({ label: "Parking Permits", amount: metrics.monthlyParkingRev, tone: "sky" });
    }
    if (metrics.pendingRent > 0) {
      slices.push({ label: "Pending Rent Due", amount: metrics.pendingRent, tone: "amber" });
    }
    return slices;
  }, [assetFilter, units, stalls, metrics.collectedRent, metrics.monthlyParkingRev, metrics.pendingRent]);

  const openTicketsByUnit = useMemo(() => {
    const map = new Map<string, SandboxTicket[]>();
    for (const t of tickets) {
      if (t.status === "completed") continue;
      const list = map.get(t.unit) || [];
      list.push(t);
      map.set(t.unit, list);
    }
    return map;
  }, [tickets]);

  const selectedUnit = useMemo(
    () => units.find((u) => u.unit === selectedUnitId) || units[0],
    [units, selectedUnitId]
  );

  const selectedStall = useMemo(
    () => stalls.find((s) => s.id === selectedStallId) || stalls[0],
    [stalls, selectedStallId]
  );

  const unassignedResidentUnits = useMemo(
    () => units.filter((u) => u.status === "occupied" && !u.parkingStall),
    [units]
  );

  // Actions
  const markUnitRentPaid = (unitNum: string, method: PaymentMethod = "Zelle") => {
    setUnits((prev) =>
      prev.map((u) =>
        u.unit === unitNum ? { ...u, rentStatus: "paid", paymentMethod: method } : u
      )
    );
    const found = units.find((u) => u.unit === unitNum);
    notify(`Logged ${usd(found?.monthlyRent || 0)} (${method}) for Unit ${unitNum} — KPI updated live.`);
  };

  const advanceTicketStatus = (ticketId: string, next: TicketStatus) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: next } : t)));
    const label = next === "in_progress" ? "In Progress" : next === "completed" ? "Completed" : "Reopened";
    notify(`Ticket ${ticketId} marked ${label}.`);
  };

  const reassignTicket = (ticketId: string, crew: string) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, assignedTo: crew } : t)));
    notify(`Assigned ${ticketId} to ${crew} (synced to Crew PIN app).`);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTicketTitle.trim();
    if (!cleanTitle) return;
    const nextNum = 413 + tickets.length - INITIAL_TICKETS.length;
    const matchedUnit = units.find((u) => u.unit === newTicketUnit);
    const created: SandboxTicket = {
      id: `TKT-${nextNum}`,
      unit: newTicketUnit,
      propertyName: matchedUnit?.propertyName || "Maple Ridge Apartments",
      assetType: matchedUnit?.assetType || "apartments",
      title: cleanTitle,
      category: newTicketCategory,
      priority: newTicketPriority,
      status: "open",
      assignedTo: newTicketAssignee,
      reportedAgo: "Just now",
      estCost: newTicketPriority === "urgent" ? 185 : 95,
      notes: "Created live in interactive demo.",
    };
    setTickets((prev) => [created, ...prev]);
    setNewTicketTitle("");
    setShowNewTicketForm(false);
    notify(`Created ${created.id} for Unit ${created.unit} — dispatched to ${created.assignedTo}.`);
  };

  const toggleChecklistItem = (taskId: string, itemId: string) => {
    setCleaningTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const checklist = task.checklist.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item
        );
        const doneCount = checklist.filter((c) => c.done).length;
        const status: CleaningStatus =
          doneCount === checklist.length ? "done" : doneCount > 0 ? "in_progress" : "scheduled";
        if (doneCount === checklist.length && task.unit) {
          setUnits((uPrev) =>
            uPrev.map((u) => (u.unit === task.unit && u.status === "turnover" ? { ...u, status: "ready" } : u))
          );
          notify(`Unit ${task.unit} checklist 100% complete — unit flipped to Ready to Lease!`);
        } else {
          notify(`Updated checklist on ${task.target} (${doneCount}/${checklist.length} done).`);
        }
        return { ...task, checklist, status };
      })
    );
  };

  const markTurnoverReady = (taskId: string) => {
    const task = cleaningTasks.find((t) => t.id === taskId);
    if (!task) return;
    setCleaningTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: "done", checklist: t.checklist.map((c) => ({ ...c, done: true })) }
          : t
      )
    );
    if (task.unit) {
      setUnits((prev) =>
        prev.map((u) => (u.unit === task.unit ? { ...u, status: "ready" } : u))
      );
      notify(`Unit ${task.unit} marked Ready to Lease — visible immediately in 35-Unit Grid.`);
    } else {
      notify(`${task.target} marked Inspected & Done.`);
    }
  };

  const reassignCleaner = (taskId: string, cleaner: string) => {
    setCleaningTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, cleaner } : t)));
    notify(`Reassigned shift to ${cleaner}.`);
  };

  const assignStallToUnit = (stallId: string) => {
    const targetUnit = units.find((u) => u.unit === assignUnitChoice);
    if (!targetUnit) return;
    const stall = stalls.find((s) => s.id === stallId);
    const fee =
      stall?.zone === "ev"
        ? 85
        : stall?.zone === "commercial"
          ? 75
          : stall?.zone === "covered"
            ? 65
            : stall?.zone === "surface"
              ? 45
              : 0;

    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId
          ? {
              ...s,
              status: "assigned",
              unit: targetUnit.unit,
              holderName: targetUnit.tenant || `Unit ${targetUnit.unit}`,
              vehicle: assignVehicle.trim() || "Resident Vehicle",
              plate: assignPlate.trim().toUpperCase() || `MR-${targetUnit.unit}`,
              permitNo: `MR-${targetUnit.unit}`,
              monthlyFee: fee,
              note: "Assigned live in demo",
            }
          : s
      )
    );
    setUnits((prev) =>
      prev.map((u) => (u.unit === targetUnit.unit ? { ...u, parkingStall: stallId } : u))
    );
    notify(`Assigned Stall ${stallId} to Unit ${targetUnit.unit} (+${usd(fee)}/mo parking revenue).`);
  };

  const releaseStall = (stallId: string) => {
    const stall = stalls.find((s) => s.id === stallId);
    const prevUnit = stall?.unit;
    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId
          ? {
              ...s,
              status: "open",
              unit: null,
              holderName: null,
              vehicle: null,
              plate: null,
              permitNo: null,
              note: "Available to assign",
            }
          : s
      )
    );
    if (prevUnit) {
      setUnits((prev) =>
        prev.map((u) => (u.unit === prevUnit && u.parkingStall === stallId ? { ...u, parkingStall: null } : u))
      );
    }
    notify(`Stall ${stallId} cleared and returned to Open inventory.`);
  };

  const toggleStallViolation = (stallId: string) => {
    const stall = stalls.find((s) => s.id === stallId);
    if (!stall) return;
    if (stall.status === "violation") {
      releaseStall(stallId);
      notify(`Resolved parking violation on Stall ${stallId} — stall now Open.`);
      return;
    }
    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId
          ? {
              ...s,
              status: "violation",
              note: "24-hr tow warning logged just now",
            }
          : s
      )
    );
    notify(`Flagged Stall ${stallId} with a 24-hr tow/permit warning.`);
  };

  // Filtered lists
  const filteredUnits = useMemo(() => {
    return scopedUnits.filter((u) => {
      if (unitFilter === "paid") return u.rentStatus === "paid";
      if (unitFilter === "unpaid") return u.rentStatus === "due" || u.rentStatus === "late";
      if (unitFilter === "turnover") return u.status === "turnover" || u.status === "ready";
      if (unitFilter === "ticket") return (openTicketsByUnit.get(u.unit)?.length || 0) > 0;
      return true;
    });
  }, [scopedUnits, unitFilter, openTicketsByUnit]);

  const filteredTickets = useMemo(() => {
    if (ticketFilter === "all") return scopedTickets;
    return scopedTickets.filter((t) => t.status === ticketFilter);
  }, [scopedTickets, ticketFilter]);

  const filteredCleaning = useMemo(() => {
    return scopedCleaning.filter((t) => {
      if (cleanerFilter !== "all" && t.cleaner !== cleanerFilter) return false;
      if (cleaningTypeFilter !== "all" && t.type !== cleaningTypeFilter) return false;
      return true;
    });
  }, [scopedCleaning, cleanerFilter, cleaningTypeFilter]);

  const matchesParkingSearch = (s: SandboxParkingStall) => {
    const q = parkingSearch.trim().toLowerCase();
    if (!q) return true;
    return [s.id, s.unit, s.holderName, s.plate, s.vehicle, s.permitNo, s.status, s.zone]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(q));
  };

  const filteredRentUnits = useMemo(() => {
    return scopedUnits.filter((u) => {
      if (u.status !== "occupied") return false;
      if (rentFilter === "unpaid") return u.rentStatus === "due" || u.rentStatus === "late";
      if (rentFilter === "paid") return u.rentStatus === "paid";
      return true;
    });
  }, [scopedUnits, rentFilter]);

  const TABS: Array<{ id: SandboxTab; label: string; shortLabel: string; icon: React.ComponentType<{ size?: number; className?: string }>; badge?: string }> = [
    { id: "overview", label: "Portfolio Units", shortLabel: "Units", icon: Building2, badge: `${metrics.occupiedCount}/${metrics.totalUnits}` },
    { id: "maintenance", label: "Maintenance Tickets", shortLabel: "Tickets", icon: Wrench, badge: `${metrics.openTicketCount}` },
    { id: "cleaning", label: "Cleaner & Turnovers", shortLabel: "Cleaners", icon: ClipboardCheck, badge: `${metrics.activeTurnovers} turn` },
    { id: "parking", label: "Parking Lot Grid", shortLabel: "Parking", icon: Car, badge: `${metrics.assignedResidentStalls}/${metrics.totalStalls}` },
    { id: "rent", label: "Rent Roll", shortLabel: "Rent", icon: DollarSign, badge: metrics.unpaidCount > 0 ? `${metrics.unpaidCount} due` : "100%" },
  ];

  const renderStallCell = (s: SandboxParkingStall) => {
    const isSelected = selectedStallId === s.id;
    const matched = matchesParkingSearch(s);
    const statusStyles: Record<SandboxParkingStall["status"], string> = {
      assigned:
        s.zone === "ev"
          ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:border-cyan-300"
          : s.zone === "commercial"
            ? "bg-indigo-500/20 border-indigo-400/45 text-indigo-200 hover:border-indigo-300"
            : "bg-sky-500/15 border-sky-400/35 text-sky-200 hover:border-sky-300",
      open: "bg-emerald-500/[0.08] border-emerald-400/35 border-dashed text-emerald-300 hover:bg-emerald-500/15",
      visitor: "bg-amber-500/15 border-amber-400/40 text-amber-200 hover:border-amber-300",
      violation: "bg-rose-500/20 border-rose-400/60 text-rose-200 hover:border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.22)]",
    };

    return (
      <button
        key={s.id}
        type="button"
        onClick={() => setSelectedStallId(s.id)}
        className={`relative rounded-xl border p-2 text-left transition-all cursor-pointer ${statusStyles[s.status]} ${
          isSelected ? "ring-2 ring-white shadow-[0_0_18px_rgba(56,189,248,0.45)] scale-[1.02] z-10" : ""
        } ${matched ? "opacity-100" : "opacity-20"}`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-mono font-bold tracking-tight">{s.id}</span>
          {s.status === "violation" ? (
            <AlertTriangle size={11} className="text-rose-400 flex-shrink-0" />
          ) : s.zone === "ev" ? (
            <Zap size={11} className="text-cyan-300 flex-shrink-0" />
          ) : s.status === "open" ? (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          ) : (
            <Car size={11} className="opacity-75 flex-shrink-0" />
          )}
        </div>
        <div className="mt-1.5 text-[11px] font-bold text-white truncate">
          {s.status === "assigned"
            ? `Unit ${s.unit}`
            : s.status === "visitor"
              ? `Guest #${s.unit}`
              : s.status === "violation"
                ? "VIOLATION"
                : "OPEN"}
        </div>
        <div className="text-[9px] font-mono opacity-80 truncate">
          {s.plate ? s.plate : s.monthlyFee > 0 ? `$${s.monthlyFee}/mo` : "Visitor"}
        </div>
      </button>
    );
  };

  return (
    <div id="test-drive" className={`relative mx-auto ${embedded ? "max-w-6xl mt-12" : "max-w-7xl"} group`}>
      {/* Ambient aura */}
      <div className="absolute -inset-4 sm:-inset-8 bg-gradient-to-r from-blue-600/25 via-indigo-600/20 to-cyan-400/25 rounded-[3.2rem] blur-[80px] opacity-75 pointer-events-none" />

      {/* Main Browser Chrome Window */}
      <div className="relative rounded-3xl sm:rounded-[2.2rem] border border-white/20 bg-[rgba(9,13,26,0.94)] backdrop-blur-3xl shadow-[0_32px_100px_rgba(0,0,0,0.82),0_0_60px_rgba(56,189,248,0.14)] overflow-hidden text-left">
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        {/* 1. Top Window Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-white/[0.02]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 pr-2.5 border-r border-white/10">
              <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]/60" />
              <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/60" />
              <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]/60" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] flex-shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                  {SANDBOX_BUILDING.name}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300">
                  Live Test Drive · 35 Units
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-400 mt-0.5">
                {SANDBOX_BUILDING.address} · Click any unit, ticket, cleaner checklist, or parking stall — no email required
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {interactions > 0 && (
              <button
                type="button"
                onClick={resetSandbox}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Reset all demo edits"
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
            {embedded && (
              <Link
                href={`/test-drive?tab=${activeTab}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[11px] font-semibold text-sky-300 hover:text-white transition-colors"
              >
                <ExternalLink size={12} />
                <span className="hidden sm:inline">Full Screen</span>
              </Link>
            )}
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-[11px] font-bold shadow-[0_4px_16px_rgba(34,211,238,0.3)] hover:opacity-95 transition-opacity"
            >
              <span>Use My Building</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* 1b. Portfolio Asset-Mix Filter Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-white/[0.08] bg-white/[0.015] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: "all", label: "All Portfolio (35)", icon: Sparkles },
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? "bg-sky-500/20 border-sky-400/50 text-white"
                      : "bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon size={13} className={active ? "text-cyan-300" : "text-slate-500"} />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden lg:inline text-[11px] text-slate-500">
            Run one asset type or mix all three in one dashboard
          </span>
        </div>

        {/* 2. Live Reactive KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-white/[0.06] border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveTab("rent")}
            className="bg-[#090D1A]/95 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Rent Collected</span>
              <DollarSign size={14} className="text-emerald-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-white tabular-nums">{usd(metrics.collectedRent)}</span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                {metrics.collectionPct}%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {metrics.unpaidCount > 0 ? `${metrics.unpaidCount} units still due · click to log` : "All occupied units paid"}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className="bg-[#090D1A]/95 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Occupancy</span>
              <Building2 size={14} className="text-sky-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-white tabular-nums">{metrics.occupancyPct}%</span>
              <span className="text-[10px] font-bold text-sky-300 bg-sky-400/10 px-1.5 py-0.5 rounded">
                {metrics.occupiedCount}/{metrics.totalUnits}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {metrics.activeTurnovers} in turnover · {Math.max(0, metrics.totalUnits - metrics.occupiedCount - metrics.activeTurnovers)} ready
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("maintenance")}
            className="bg-[#090D1A]/95 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Open Tickets</span>
              <Wrench size={14} className="text-amber-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-white tabular-nums">{metrics.openTicketCount}</span>
              {metrics.urgentTickets > 0 && (
                <span className="text-[10px] font-bold text-rose-300 bg-rose-500/15 px-1.5 py-0.5 rounded">
                  {metrics.urgentTickets} priority
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Synced to 3 PIN crew phones</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("cleaning")}
            className="bg-[#090D1A]/95 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Cleaner Shifts</span>
              <ClipboardCheck size={14} className="text-purple-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-white tabular-nums">
                {cleaningTasks.filter((t) => t.status === "done").length}/{cleaningTasks.length}
              </span>
              <span className="text-[10px] font-bold text-purple-300 bg-purple-500/15 px-1.5 py-0.5 rounded">
                {metrics.activeTurnovers} turns left
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Live make-ready checklists</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("parking")}
            className="col-span-2 lg:col-span-1 bg-[#090D1A]/95 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Parking Revenue</span>
              <Car size={14} className="text-cyan-400" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-bold text-white tabular-nums">{usd(metrics.monthlyParkingRev)}/mo</span>
              {metrics.violationStalls > 0 && (
                <span className="text-[10px] font-bold text-rose-300 bg-rose-500/15 px-1.5 py-0.5 rounded">
                  {metrics.violationStalls} alerts
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {metrics.assignedResidentStalls} assigned · {metrics.openStalls} open stalls
            </p>
          </button>
        </div>

        {/* 3. Interactive Module Switcher Tabs */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/[0.08] bg-white/[0.015] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/25 to-cyan-500/20 border-sky-400/45 text-white shadow-[0_0_16px_rgba(56,189,248,0.2)]"
                    : "bg-white/[0.03] border-white/[0.07] text-slate-300 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <Icon size={14} className={active ? "text-sky-300" : "text-slate-400"} />
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.shortLabel}</span>
                {t.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                      active ? "bg-sky-400/20 text-sky-200" : "bg-white/[0.06] text-slate-400"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Action Feedback Toast */}
        {toast && (
          <div className="px-4 sm:px-6 py-2.5 bg-gradient-to-r from-emerald-500/15 via-sky-500/10 to-transparent border-b border-emerald-400/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-200 font-medium">
              <Sparkles size={13} className="text-emerald-400 flex-shrink-0" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 4. Active Tab Workspace */}
        <div className="p-4 sm:p-6">
          {/* ── TAB 1: 35-UNIT BUILDING OVERVIEW ── */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Modern Live 6-Month Cash Flow & Asset-Mix NOI Panel */}
              <CashFlowChart
                data={cashFlowSeries}
                variant="full"
                pendingRentUpside={metrics.pendingRent}
                parkingMonthly={metrics.monthlyParkingRev}
                assetBreakdown={assetBreakdown}
                onQuickCollectClick={() => setActiveTab("rent")}
              />

              <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">Portfolio Unit Matrix · Click Any Unit</h3>
                    <p className="text-[11px] text-slate-400">
                      Live rent status, active turnovers, parking stall badges &amp; open ticket dots
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["all", `All (${metrics.totalUnits})`],
                        ["unpaid", `Rent Due (${metrics.unpaidCount})`],
                        ["turnover", "Turnovers"],
                        ["ticket", "Has Ticket"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setUnitFilter(key)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          unitFilter === key
                            ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                            : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grouped by Property & Floor / Asset Type */}
                {[
                  "Maple Ridge · Floor 2",
                  "Maple Ridge · Floor 1",
                  "Main St. Plaza · Commercial Suites",
                  "Oak Hollow · Homes & Duplexes",
                ].map((group) => {
                  const groupUnits = filteredUnits.filter((u) => u.groupLabel === group);
                  if (groupUnits.length === 0) return null;
                  return (
                    <div key={group} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {group}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {groupUnits.length} {groupUnits.length === 1 ? "unit" : "units"}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                        {groupUnits.map((u) => {
                          const hasTicket = (openTicketsByUnit.get(u.unit)?.length || 0) > 0;
                          const isSelected = selectedUnitId === u.unit;
                          const tone =
                            u.status === "turnover"
                              ? "bg-purple-500/15 border-purple-400/40 text-purple-200"
                              : u.status === "ready"
                                ? "bg-cyan-500/15 border-cyan-400/45 text-cyan-200"
                                : u.rentStatus === "late"
                                  ? "bg-rose-500/15 border-rose-400/45 text-rose-200"
                                  : u.rentStatus === "due"
                                    ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                                    : "bg-emerald-500/[0.09] border-emerald-400/30 text-emerald-200";
                          return (
                            <button
                              key={u.unit}
                              type="button"
                              onClick={() => setSelectedUnitId(u.unit)}
                              className={`relative rounded-xl border p-2 text-left transition-all cursor-pointer hover:brightness-110 ${tone} ${
                                isSelected ? "ring-2 ring-white shadow-[0_0_16px_rgba(56,189,248,0.4)]" : ""
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-white font-mono">#{u.unit}</span>
                                {hasTicket && (
                                  <span
                                    title="Open maintenance ticket"
                                    className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                                  />
                                )}
                              </div>
                              <p className="text-[10px] truncate mt-1 text-slate-200/90">
                                {u.tenant ? u.tenant.split(" ")[0] : u.status === "ready" ? "Ready" : "Turnover"}
                              </p>
                              <div className="mt-1 flex items-center justify-between text-[9px] font-mono opacity-85">
                                <span>{usd(u.monthlyRent)}</span>
                                {u.parkingStall && <span className="text-sky-300">{u.parkingStall}</span>}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-400" /> Paid</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500/40 border border-amber-400" /> Rent Due</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500/40 border border-rose-400" /> Late</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-purple-500/40 border border-purple-400" /> In Turnover</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-cyan-500/40 border border-cyan-400" /> Ready to Lease</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Open Ticket</span>
                </div>
              </div>

              {/* Unit Inspector Panel */}
              <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-white/[0.03] p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Unit Inspector</span>
                      <h4 className="text-lg font-bold text-white">
                        Unit #{selectedUnit.unit} · {selectedUnit.layout}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {selectedUnit.propertyName} · {selectedUnit.sqft} sq ft · {usd(selectedUnit.monthlyRent)}/mo
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                        selectedUnit.status === "turnover"
                          ? "bg-purple-500/15 border-purple-400/40 text-purple-300"
                          : selectedUnit.status === "ready"
                            ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                            : selectedUnit.rentStatus === "paid"
                              ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                              : "bg-amber-500/15 border-amber-400/40 text-amber-300"
                      }`}
                    >
                      {selectedUnit.status === "occupied" ? selectedUnit.rentStatus : selectedUnit.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Resident</span>
                      <span className="font-semibold text-white">{selectedUnit.tenant || "Vacant (Make-Ready)"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Lease Ends</span>
                      <span className="text-slate-200 font-mono">{selectedUnit.leaseEnd || "Pending move-in"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Payment Method</span>
                      <span className="text-slate-200">{selectedUnit.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Parking Stall</span>
                      {selectedUnit.parkingStall ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStallId(selectedUnit.parkingStall!);
                            setActiveTab("parking");
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono font-bold hover:bg-sky-500/25 cursor-pointer"
                        >
                          <Car size={11} /> {selectedUnit.parkingStall}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAssignUnitChoice(selectedUnit.unit);
                            setSelectedStallId("A-07");
                            setActiveTab("parking");
                          }}
                          className="text-sky-400 hover:underline font-semibold cursor-pointer"
                        >
                          + Assign stall
                        </button>
                      )}
                    </div>

                    {/* Open tickets on this unit */}
                    <div className="pt-2 border-t border-white/[0.08]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Active Tickets ({openTicketsByUnit.get(selectedUnit.unit)?.length || 0})
                      </span>
                      {(openTicketsByUnit.get(selectedUnit.unit) || []).length > 0 ? (
                        <div className="mt-2 space-y-1.5">
                          {(openTicketsByUnit.get(selectedUnit.unit) || []).map((t) => (
                            <div
                              key={t.id}
                              onClick={() => setActiveTab("maintenance")}
                              className="p-2 rounded-xl bg-amber-500/10 border border-amber-400/30 cursor-pointer hover:bg-amber-500/15"
                            >
                              <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                                <span>{t.id} · {t.priority.toUpperCase()}</span>
                                <span>{t.assignedTo.split(" ")[0]}</span>
                              </div>
                              <p className="text-xs text-white font-semibold mt-0.5">{t.title}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500 mt-1">No open maintenance requests.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Interactive Actions */}
                <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                  {(selectedUnit.rentStatus === "due" || selectedUnit.rentStatus === "late") && (
                    <button
                      type="button"
                      onClick={() => markUnitRentPaid(selectedUnit.unit, "Zelle")}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 size={14} /> Log {usd(selectedUnit.monthlyRent)} Paid (Zelle)
                    </button>
                  )}
                  {selectedUnit.status === "turnover" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("cleaning")}
                      className="w-full py-2.5 px-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ClipboardCheck size={14} /> Open Unit #{selectedUnit.unit} Turnover Checklist
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setNewTicketUnit(selectedUnit.unit);
                      setShowNewTicketForm(true);
                      setActiveTab("maintenance");
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wrench size={13} className="text-sky-400" /> + Log Maintenance Ticket
                  </button>
                </div>
              </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: LIVE MAINTENANCE TICKETS ── */}
          {activeTab === "maintenance" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      ["all", `All (${tickets.length})`],
                      ["open", `Open (${tickets.filter((t) => t.status === "open").length})`],
                      ["in_progress", `In Progress (${tickets.filter((t) => t.status === "in_progress").length})`],
                      ["completed", `Completed (${tickets.filter((t) => t.status === "completed").length})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTicketFilter(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        ticketFilter === key
                          ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-[11px] font-semibold text-indigo-200">
                    <KeyRound size={12} /> Crew Mobile PIN App: 6-digit login, zero app store
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNewTicketForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-95 cursor-pointer"
                  >
                    <Plus size={14} /> {showNewTicketForm ? "Close Form" : "New Ticket"}
                  </button>
                </div>
              </div>

              {/* Inline Create Ticket Form */}
              {showNewTicketForm && (
                <form
                  onSubmit={handleCreateTicket}
                  className="rounded-2xl border border-sky-400/35 bg-sky-500/[0.07] p-4 grid gap-3 sm:grid-cols-12 items-end"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Unit</label>
                    <select
                      value={newTicketUnit}
                      onChange={(e) => setNewTicketUnit(e.target.value)}
                      className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2.5 py-2 text-xs text-white"
                    >
                      <option value="Common">Common Area</option>
                      {units.map((u) => (
                        <option key={u.unit} value={u.unit}>
                          Unit #{u.unit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Issue Summary</label>
                    <input
                      type="text"
                      required
                      value={newTicketTitle}
                      onChange={(e) => setNewTicketTitle(e.target.value)}
                      placeholder="e.g. Garbage disposal jammed..."
                      className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Category</label>
                    <select
                      value={newTicketCategory}
                      onChange={(e) => setNewTicketCategory(e.target.value as SandboxTicket["category"])}
                      className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2.5 py-2 text-xs text-white"
                    >
                      {["Plumbing", "HVAC", "Electrical", "Turnover", "Appliance", "Preventive"].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Priority</label>
                    <select
                      value={newTicketPriority}
                      onChange={(e) => setNewTicketPriority(e.target.value as TicketPriority)}
                      className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2 py-2 text-xs text-white"
                    >
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Med</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Assign Crew</label>
                    <select
                      value={newTicketAssignee}
                      onChange={(e) => setNewTicketAssignee(e.target.value)}
                      className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2 py-2 text-xs text-white"
                    >
                      {SANDBOX_BUILDING.crewMembers.map((crew) => (
                        <option key={crew} value={crew}>{crew}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      Dispatch
                    </button>
                  </div>
                </form>
              )}

              {/* Ticket Cards */}
              <div className="grid gap-3 md:grid-cols-2">
                {filteredTickets.map((t) => {
                  const pTone =
                    t.priority === "urgent"
                      ? "bg-rose-500/15 border-rose-400/40 text-rose-300"
                      : t.priority === "high"
                        ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                        : t.priority === "medium"
                          ? "bg-sky-500/15 border-sky-400/40 text-sky-300"
                          : "bg-slate-500/15 border-slate-400/30 text-slate-300";

                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl border p-4 transition-all ${
                        t.status === "completed"
                          ? "bg-white/[0.015] border-white/[0.06] opacity-75"
                          : "bg-white/[0.03] border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-mono font-bold text-white px-2 py-0.5 rounded bg-white/[0.07]">
                            {t.unit === "Common" ? "Common" : `Unit #${t.unit}`}
                          </span>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${pTone}`}>
                            {t.priority}
                          </span>
                          <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-white/[0.04]">
                            {t.category}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                          <Clock size={10} /> {t.reportedAgo}
                        </span>
                      </div>

                      <h4 className="mt-2.5 text-sm font-bold text-white">{t.title}</h4>
                      <p className="mt-1 text-xs text-slate-400">{t.notes}</p>

                      <div className="mt-3 pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Assign crew for ${t.id}`}
                            value={t.assignedTo}
                            onChange={(e) => reassignTicket(t.id, e.target.value)}
                            className="rounded-lg bg-[#090D1A] border border-white/12 px-2 py-1 text-[11px] text-slate-200 cursor-pointer"
                          >
                            {SANDBOX_BUILDING.crewMembers.map((crew) => (
                              <option key={crew} value={crew}>{crew}</option>
                            ))}
                          </select>
                          <span className="text-[11px] font-mono text-slate-400">Est. {usd(t.estCost)}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {t.status === "open" && (
                            <button
                              type="button"
                              onClick={() => advanceTicketStatus(t.id, "in_progress")}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
                            >
                              Start Work
                            </button>
                          )}
                          {t.status !== "completed" ? (
                            <button
                              type="button"
                              onClick={() => advanceTicketStatus(t.id, "completed")}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Check size={12} /> Complete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => advanceTicketStatus(t.id, "open")}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-slate-300 text-[11px] font-semibold cursor-pointer"
                            >
                              Reopen
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── TAB 3: CLEANER & TURNOVER SCHEDULES ── */}
          {activeTab === "cleaning" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["all", "All Shifts"],
                      ["turnover", "Unit Turnovers"],
                      ["common", "Common Areas"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCleaningTypeFilter(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        cleaningTypeFilter === key
                          ? "bg-purple-500/20 border-purple-400/50 text-purple-200"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1">Cleaner:</span>
                  {["all", ...SANDBOX_BUILDING.cleaners].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCleanerFilter(c)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        cleanerFilter === c
                          ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {c === "all" ? "All Crew" : c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {filteredCleaning.map((task) => {
                  const doneCount = task.checklist.filter((c) => c.done).length;
                  const pct = Math.round((doneCount / task.checklist.length) * 100);
                  const statusColor =
                    task.status === "done"
                      ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                      : task.status === "in_progress"
                        ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                        : "bg-slate-500/15 border-slate-400/30 text-slate-300";

                  return (
                    <div
                      key={task.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                                  task.type === "turnover"
                                    ? "bg-purple-500/15 border-purple-400/40 text-purple-300"
                                    : "bg-sky-500/15 border-sky-400/35 text-sky-300"
                                }`}
                              >
                                {task.type === "turnover" ? "Make-Ready Turnover" : "Common Area"}
                              </span>
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${statusColor}`}>
                                {task.status === "done" ? "Inspected & Done" : task.status.replace("_", " ")}
                              </span>
                            </div>
                            <h4 className="mt-2 text-sm font-bold text-white">{task.target}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {task.day} · {task.timeWindow}
                              {task.moveInDate ? ` · Move-in ${task.moveInDate}` : ""}
                            </p>
                          </div>
                          <span className="text-xs font-mono font-bold text-white">{pct}%</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct === 100
                                ? "bg-emerald-400"
                                : "bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-400"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        {/* Interactive Checklist */}
                        <div className="mt-3 space-y-1.5">
                          {task.checklist.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => toggleChecklistItem(task.id, item.id)}
                              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] text-left transition-colors cursor-pointer"
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border flex-shrink-0 transition-colors ${
                                  item.done
                                    ? "bg-emerald-500 border-emerald-400 text-slate-950"
                                    : "border-slate-500 bg-transparent"
                                }`}
                              >
                                {item.done && <Check size={11} />}
                              </span>
                              <span className={`text-xs ${item.done ? "line-through text-slate-500" : "text-slate-200"}`}>
                                {item.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <UserCheck size={13} className="text-sky-400" />
                          <select
                            aria-label={`Assign cleaner for ${task.target}`}
                            value={task.cleaner}
                            onChange={(e) => reassignCleaner(task.id, e.target.value)}
                            className="rounded-lg bg-[#090D1A] border border-white/12 px-2 py-1 text-[11px] text-white cursor-pointer"
                          >
                            {SANDBOX_BUILDING.cleaners.map((cl) => (
                              <option key={cl} value={cl}>{cl}</option>
                            ))}
                          </select>
                        </div>

                        {task.status !== "done" ? (
                          <button
                            type="button"
                            onClick={() => markTurnoverReady(task.id)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                          >
                            {task.unit ? `Mark Unit #${task.unit} Ready to Lease` : "Mark Shift Complete"}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                            <CheckCircle2 size={13} /> Verified Ready
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── TAB 4: VISUAL PARKING LOT GRID (38 STALLS) ── */}
          {activeTab === "parking" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Visual Parking Lot Grid · 38 Stalls</h3>
                    <p className="text-[11px] text-slate-400">
                      Click any bay to inspect plate/permit, assign open stalls, or clear tow warnings
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={parkingSearch}
                      onChange={(e) => setParkingSearch(e.target.value)}
                      placeholder="Search plate, unit, EV..."
                      className="w-full rounded-xl bg-[#090D1A] border border-white/12 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Architectural Lot Map */}
                <div className="rounded-2xl border border-white/12 bg-[#070B16] p-3.5 sm:p-4 space-y-3">
                  {/* North Row: Covered */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      <span>North Row · Covered Resident ($65/mo)</span>
                      <span className="font-mono text-sky-300">Stalls A-01 – A-12</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {stalls.filter((s) => s.zone === "covered").map(renderStallCell)}
                    </div>
                  </div>

                  {/* Drive Lane Divider */}
                  <div className="relative py-2 px-4 rounded-xl bg-white/[0.025] border-y border-dashed border-white/15 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
                    <span className="text-emerald-400 font-bold">ENTRY ▸</span>
                    <span>Central Drive Lane · One-Way Loop</span>
                    <span className="text-sky-400 font-bold">◂ EXIT</span>
                  </div>

                  {/* South Row: Surface */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      <span>South Row · Surface Resident ($45/mo)</span>
                      <span className="font-mono text-sky-300">Stalls B-01 – B-12</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {stalls.filter((s) => s.zone === "surface").map(renderStallCell)}
                    </div>
                  </div>

                  {/* East Wing: Commercial Plaza + EV + Visitor */}
                  <div className="pt-2 border-t border-white/[0.08] grid gap-3 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-2">
                        Commercial Plaza Reserved ($75/mo)
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {stalls.filter((s) => s.zone === "commercial").map(renderStallCell)}
                      </div>
                    </div>
                    <div className="md:col-span-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-2">
                        EV Chargers ($85/mo)
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {stalls.filter((s) => s.zone === "ev").map(renderStallCell)}
                      </div>
                    </div>
                    <div className="md:col-span-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-2">
                        Visitor / Delivery Bays
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {stalls.filter((s) => s.zone === "visitor").map(renderStallCell)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-500/40 border border-sky-400" /> Assigned Resident</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-dashed border-emerald-400" /> Open Stall</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-cyan-500/40 border border-cyan-400" /> EV Bay</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500/40 border border-amber-400" /> Visitor Pass</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500/40 border border-rose-400" /> Violation / Tow Warning</span>
                </div>
              </div>

              {/* Stall Inspector Panel */}
              <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-white/[0.03] p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Stall Inspector</span>
                      <h4 className="text-lg font-bold text-white font-mono">Stall {selectedStall.id}</h4>
                      <p className="text-xs text-slate-400 capitalize">
                        {selectedStall.zone} zone · {selectedStall.monthlyFee > 0 ? `${usd(selectedStall.monthlyFee)}/mo` : "Complimentary"}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                        selectedStall.status === "violation"
                          ? "bg-rose-500/15 border-rose-400/45 text-rose-300"
                          : selectedStall.status === "open"
                            ? "bg-emerald-500/15 border-emerald-400/45 text-emerald-300"
                            : selectedStall.status === "visitor"
                              ? "bg-amber-500/15 border-amber-400/45 text-amber-300"
                              : "bg-sky-500/15 border-sky-400/45 text-sky-300"
                      }`}
                    >
                      {selectedStall.status}
                    </span>
                  </div>

                  {selectedStall.status === "open" ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs text-slate-300">
                        Assign this open stall to an unassigned resident to start billing{" "}
                        <b className="text-emerald-300">{usd(selectedStall.monthlyFee)}/mo</b> immediately:
                      </p>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                          Select Resident Unit
                        </label>
                        <select
                          value={assignUnitChoice}
                          onChange={(e) => setAssignUnitChoice(e.target.value)}
                          className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-3 py-2 text-xs text-white"
                        >
                          {(unassignedResidentUnits.length > 0 ? unassignedResidentUnits : units.slice(0, 8)).map((u) => (
                            <option key={u.unit} value={u.unit}>
                              Unit #{u.unit} — {u.tenant || "Vacant"}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Vehicle</label>
                          <input
                            type="text"
                            value={assignVehicle}
                            onChange={(e) => setAssignVehicle(e.target.value)}
                            className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">License Plate</label>
                          <input
                            type="text"
                            value={assignPlate}
                            onChange={(e) => setAssignPlate(e.target.value)}
                            className="w-full rounded-xl bg-[#090D1A] border border-white/15 px-2.5 py-1.5 text-xs text-white font-mono uppercase"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => assignStallToUnit(selectedStall.id)}
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        Assign Stall {selectedStall.id} (+{usd(selectedStall.monthlyFee)}/mo)
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Assigned Unit</span>
                        <span className="font-bold text-white font-mono">
                          {selectedStall.unit ? `Unit #${selectedStall.unit}` : "Unregistered"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Permit Holder</span>
                        <span className="font-semibold text-white">{selectedStall.holderName || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Vehicle</span>
                        <span className="text-slate-200">{selectedStall.vehicle || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">License Plate</span>
                        <span className="px-2 py-0.5 rounded bg-white/10 font-mono font-bold text-white">
                          {selectedStall.plate || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Permit #</span>
                        <span className="font-mono text-slate-300">{selectedStall.permitNo || "—"}</span>
                      </div>
                      {selectedStall.note && (
                        <div
                          className={`mt-2 p-2.5 rounded-xl border text-[11px] ${
                            selectedStall.status === "violation"
                              ? "bg-rose-500/10 border-rose-400/35 text-rose-200"
                              : "bg-white/[0.04] border-white/10 text-slate-300"
                          }`}
                        >
                          {selectedStall.note}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Stall Actions */}
                <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => toggleStallViolation(selectedStall.id)}
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      selectedStall.status === "violation"
                        ? "bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/45 text-emerald-200"
                        : "bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/40 text-rose-200"
                    }`}
                  >
                    <ShieldAlert size={13} />
                    {selectedStall.status === "violation" ? "Resolve Violation & Clear Stall" : "Flag Permit / Tow Violation"}
                  </button>
                  {selectedStall.status !== "open" && selectedStall.status !== "violation" && (
                    <button
                      type="button"
                      onClick={() => releaseStall(selectedStall.id)}
                      className="w-full py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
                    >
                      Release Stall to Open
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: INTERACTIVE OFF-PLATFORM RENT ROLL ── */}
          {activeTab === "rent" && (
            <div className="space-y-4">
              <CashFlowChart
                data={cashFlowSeries}
                variant="compact"
                pendingRentUpside={metrics.pendingRent}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Off-Platform Rent Roll · Zero Transaction Fees</h3>
                  <p className="text-[11px] text-slate-400">
                    Track Check, Cash, Zelle, Venmo, or ACH — click any unpaid unit to log payment &amp; watch totals update
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      ["all", `Occupied (${metrics.occupiedCount})`],
                      ["unpaid", `Unpaid (${metrics.unpaidCount})`],
                      ["paid", `Paid (${metrics.occupiedCount - metrics.unpaidCount})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRentFilter(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        rentFilter === key
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 overflow-hidden">
                <div className="max-h-[380px] overflow-y-auto help-scroll divide-y divide-white/[0.06]">
                  {filteredRentUnits.map((u) => (
                    <div
                      key={u.unit}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white/[0.015] hover:bg-white/[0.035] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-11 text-center py-1 rounded-lg bg-white/[0.06] font-mono text-xs font-bold text-white flex-shrink-0">
                          #{u.unit}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{u.tenant}</p>
                          <p className="text-[11px] text-slate-400">
                            {u.layout} · Lease ends {u.leaseEnd}
                            {u.parkingStall ? ` · Stall ${u.parkingStall}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-white tabular-nums">{usd(u.monthlyRent)}</span>
                        {u.rentStatus === "paid" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-bold">
                            <CheckCircle2 size={12} /> Paid · {u.paymentMethod}
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                                u.rentStatus === "late"
                                  ? "bg-rose-500/15 text-rose-300 border border-rose-400/35"
                                  : "bg-amber-500/15 text-amber-300 border border-amber-400/35"
                              }`}
                            >
                              {u.rentStatus}
                            </span>
                            {(["Zelle", "Check", "Cash"] as PaymentMethod[]).map((method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => markUnitRentPaid(u.unit, method)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                              >
                                Log {method}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. Unobtrusive Bottom Sandbox Conversion Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-white/[0.08] bg-gradient-to-r from-indigo-500/[0.08] via-sky-500/[0.06] to-cyan-500/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Sparkles size={14} className="text-cyan-400 flex-shrink-0" />
            <span>
              <b className="text-white">Zero-signup live test drive</b> — try clicking units, dispatching tickets, completing cleaner turns, or assigning parking stalls.
            </span>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white whitespace-nowrap"
          >
            Import your own building free for {TRIAL_DAYS} days <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
