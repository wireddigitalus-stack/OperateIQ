"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Car,
  Loader2,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { showToast } from "@/lib/api-client";
import type {
  ParkingStallRecord,
  ParkingStallStatus,
  ParkingZone,
} from "@/app/api/parking-grid/route";

interface ParkingPropertyOption {
  id: string;
  name: string;
  displayName?: string;
}

interface ParkingTenantOption {
  id: string;
  name: string;
  building?: string;
  unit?: string;
  status?: string;
}

function usd(v: number) {
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

export default function ParkingGridSection({
  properties,
  tenants,
  selectedPropertyName,
}: {
  properties: ParkingPropertyOption[];
  tenants: ParkingTenantOption[];
  selectedPropertyName?: string | null;
}) {
  const [stalls, setStalls] = useState<ParkingStallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [propertyFilter, setPropertyFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedStallId, setSelectedStallId] = useState<string | null>(null);

  // Modals
  const [showGenerate, setShowGenerate] = useState(false);
  const [showAddStall, setShowAddStall] = useState(false);

  // Generate Lot Form
  const [genForm, setGenForm] = useState({
    propertyName: "",
    coveredCount: 8,
    coveredFee: 65,
    surfaceCount: 12,
    surfaceFee: 45,
    evCount: 2,
    evFee: 85,
    adaCount: 2,
    visitorCount: 4,
  });

  // Single Stall Form
  const [addForm, setAddForm] = useState({
    propertyName: "",
    code: "",
    zone: "surface" as ParkingZone,
    monthlyFee: 45,
    note: "",
  });

  // Stall Assignment Form
  const [assignTenantId, setAssignTenantId] = useState("");
  const [assignHolder, setAssignHolder] = useState("");
  const [assignUnit, setAssignUnit] = useState("");
  const [assignVehicle, setAssignVehicle] = useState("");
  const [assignPlate, setAssignPlate] = useState("");
  const [assignPermit, setAssignPermit] = useState("");
  const [assignFee, setAssignFee] = useState("45");
  const [assignNote, setAssignNote] = useState("");

  useEffect(() => {
    if (selectedPropertyName) {
      setPropertyFilter(selectedPropertyName);
      setGenForm((f) => ({ ...f, propertyName: selectedPropertyName }));
      setAddForm((f) => ({ ...f, propertyName: selectedPropertyName }));
    } else if (properties[0]?.name) {
      setGenForm((f) => (f.propertyName ? f : { ...f, propertyName: properties[0].name }));
      setAddForm((f) => (f.propertyName ? f : { ...f, propertyName: properties[0].name }));
    }
  }, [selectedPropertyName, properties]);

  const loadStalls = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/parking-grid");
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.stalls)) {
        setStalls(data.stalls);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStalls();
  }, [loadStalls]);

  const visibleStalls = useMemo(() => {
    const activeProp = selectedPropertyName || (propertyFilter !== "all" ? propertyFilter : null);
    if (!activeProp) return stalls;
    return stalls.filter((s) => s.propertyName.toLowerCase() === activeProp.toLowerCase());
  }, [stalls, selectedPropertyName, propertyFilter]);

  const selectedStall = useMemo(
    () => visibleStalls.find((s) => s.id === selectedStallId) || visibleStalls[0] || null,
    [visibleStalls, selectedStallId]
  );

  // Sync assignment editor whenever selected stall changes
  useEffect(() => {
    if (!selectedStall) return;
    setAssignTenantId(selectedStall.tenantId || "");
    setAssignHolder(selectedStall.holderName || "");
    setAssignUnit(selectedStall.unit || "");
    setAssignVehicle(selectedStall.vehicle || "");
    setAssignPlate(selectedStall.plate || "");
    setAssignPermit(selectedStall.permitNo || "");
    setAssignFee(String(selectedStall.monthlyFee ?? 0));
    setAssignNote(selectedStall.note || "");
  }, [selectedStall]);

  const metrics = useMemo(() => {
    const assigned = visibleStalls.filter((s) => s.status === "assigned");
    const open = visibleStalls.filter((s) => s.status === "open").length;
    const violations = visibleStalls.filter((s) => s.status === "violation").length;
    const monthlyRev = assigned.reduce((sum, s) => sum + (Number(s.monthlyFee) || 0), 0);
    return {
      total: visibleStalls.length,
      assignedCount: assigned.length,
      open,
      violations,
      monthlyRev,
    };
  }, [visibleStalls]);

  const activeTenants = useMemo(() => {
    const activeProp = selectedPropertyName || (propertyFilter !== "all" ? propertyFilter : null);
    const list = tenants.filter((t) => (t.status || "active") === "active");
    if (!activeProp) return list;
    const propMatched = list.filter((t) => (t.building || "").toLowerCase() === activeProp.toLowerCase());
    return propMatched.length > 0 ? propMatched : list;
  }, [tenants, selectedPropertyName, propertyFilter]);

  const matchesSearch = (s: ParkingStallRecord) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [s.code, s.unit, s.holderName, s.plate, s.vehicle, s.permitNo, s.status, s.zone, s.propertyName]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  };

  const handleGenerateLot = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProp = genForm.propertyName.trim() || properties[0]?.name || "Main Property";
    setSaving(true);
    try {
      const res = await fetch("/api/parking-grid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_lot",
          ...genForm,
          propertyName: targetProp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not generate parking lot.");
      if (Array.isArray(data.stalls)) setStalls(data.stalls);
      setShowGenerate(false);
      showToast(`Generated ${data.added || 0} visual parking stalls for ${targetProp}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to generate lot.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSingleStall = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProp = addForm.propertyName.trim() || properties[0]?.name || "Main Property";
    if (!addForm.code.trim()) {
      showToast("Enter a stall label (e.g. A-13 or EV-05).", "warning");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/parking-grid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_stall",
          ...addForm,
          propertyName: targetProp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not add stall.");
      if (Array.isArray(data.stalls)) setStalls(data.stalls);
      if (data.stall?.id) setSelectedStallId(data.stall.id);
      setShowAddStall(false);
      setAddForm((f) => ({ ...f, code: "", note: "" }));
      showToast(`Added stall ${addForm.code.toUpperCase()}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add stall.", "error");
    } finally {
      setSaving(false);
    }
  };

  const patchStall = async (payload: Record<string, unknown>, successMsg: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/parking-grid", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update stall.");
      if (Array.isArray(data.stalls)) setStalls(data.stalls);
      showToast(successMsg, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update stall.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStall) return;
    const isVisitor = selectedStall.zone === "visitor";
    const status: ParkingStallStatus = isVisitor ? "visitor" : "assigned";
    patchStall(
      {
        id: selectedStall.id,
        status,
        tenantId: assignTenantId || null,
        holderName: assignHolder.trim() || (assignUnit ? `Unit ${assignUnit}` : "Assigned"),
        unit: assignUnit.trim() || null,
        vehicle: assignVehicle.trim() || null,
        plate: assignPlate.trim().toUpperCase() || null,
        permitNo: assignPermit.trim().toUpperCase() || null,
        monthlyFee: Number(assignFee) || 0,
        note: assignNote.trim(),
      },
      `Saved Stall ${selectedStall.code}${assignUnit ? ` → Unit ${assignUnit}` : ""}.`
    );
  };

  const handleDeleteStall = async (id: string, code: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/parking-grid?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete stall.");
      if (Array.isArray(data.stalls)) setStalls(data.stalls);
      setSelectedStallId(null);
      showToast(`Removed stall ${code}.`, "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete stall.", "error");
    } finally {
      setSaving(false);
    }
  };

  const renderStallTile = (s: ParkingStallRecord) => {
    const isSelected = selectedStall?.id === s.id;
    const matched = matchesSearch(s);
    const tone: Record<ParkingStallStatus, string> = {
      assigned:
        s.zone === "ev"
          ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:border-cyan-300"
          : s.zone === "ada"
            ? "bg-indigo-500/20 border-indigo-400/45 text-indigo-200 hover:border-indigo-300"
            : "bg-sky-500/15 border-sky-400/35 text-sky-200 hover:border-sky-300",
      open: "bg-emerald-500/[0.08] border-emerald-400/35 border-dashed text-emerald-300 hover:bg-emerald-500/15",
      visitor: "bg-amber-500/15 border-amber-400/40 text-amber-200 hover:border-amber-300",
      violation: "bg-rose-500/20 border-rose-400/60 text-rose-200 hover:border-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.22)]",
    };
    return (
      <button
        key={s.id}
        type="button"
        onClick={() => setSelectedStallId(s.id)}
        className={`relative rounded-xl border p-2 text-left transition-all cursor-pointer ${tone[s.status]} ${
          isSelected ? "ring-2 ring-white shadow-[0_0_16px_rgba(56,189,248,0.45)] z-10" : ""
        } ${matched ? "opacity-100" : "opacity-20"}`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-mono font-bold">{s.code}</span>
          {s.status === "violation" ? (
            <AlertTriangle size={11} className="text-rose-400" />
          ) : s.zone === "ev" ? (
            <Zap size={11} className="text-cyan-300" />
          ) : s.status === "open" ? (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          ) : (
            <Car size={11} className="opacity-75" />
          )}
        </div>
        <div className="mt-1 text-[11px] font-bold text-white truncate">
          {s.status === "assigned"
            ? s.unit
              ? `Unit ${s.unit}`
              : s.holderName || "Assigned"
            : s.status === "visitor"
              ? s.unit
                ? `Guest #${s.unit}`
                : "Visitor"
              : s.status === "violation"
                ? "VIOLATION"
                : "OPEN"}
        </div>
        <div className="text-[9px] font-mono opacity-80 truncate">
          {s.plate || (s.monthlyFee > 0 ? `$${s.monthlyFee}/mo` : s.zone.toUpperCase())}
        </div>
      </button>
    );
  };

  const covered = visibleStalls.filter((s) => s.zone === "covered");
  const surface = visibleStalls.filter((s) => s.zone === "surface");
  const ev = visibleStalls.filter((s) => s.zone === "ev");
  const ada = visibleStalls.filter((s) => s.zone === "ada");
  const visitor = visibleStalls.filter((s) => s.zone === "visitor");

  return (
    <div className="mt-10 mb-8 rounded-2xl border border-cyan-500/20 bg-[#0B1020]/90 p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Car size={18} className="text-cyan-400" /> Visual Parking Lot Grid
            {metrics.total > 0 && (
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300">
                {metrics.assignedCount}/{metrics.total} Assigned · {usd(metrics.monthlyRev)}/mo
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Assign resident stalls, look up license plates in 1 second, track paid parking income &amp; log 24-hr tow warnings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!selectedPropertyName && properties.length > 1 && (
            <select
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
              className="rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-xs text-white"
            >
              <option value="all">All Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.displayName || p.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setShowAddStall(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/12 text-xs font-bold text-slate-200 cursor-pointer"
          >
            <Plus size={13} /> Add Stall
          </button>
          <button
            type="button"
            onClick={() => setShowGenerate(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-black shadow-md hover:opacity-95 cursor-pointer"
          >
            <Sparkles size={13} /> {metrics.total === 0 ? "Generate Lot Grid" : "Add Stall Row"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 size={16} className="animate-spin text-cyan-400" /> Loading parking grid…
        </div>
      ) : visibleStalls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cyan-400/25 bg-cyan-500/[0.03] p-10 text-center">
          <Car size={34} className="mx-auto text-cyan-400/50 mb-3" />
          <p className="text-sm font-bold text-white">No visual parking stalls configured yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Generate a bird&apos;s-eye stall grid (Covered, Surface, EV, ADA &amp; Visitor) in 5 seconds so you can track permits, plates, violations, and monthly parking revenue.
          </p>
          <button
            type="button"
            onClick={() => setShowGenerate(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-black shadow-lg cursor-pointer"
          >
            <Sparkles size={14} /> Generate Visual Lot Grid
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left 8 cols: Search + Lot Map */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="text-slate-300">
                  Open: <b className="text-emerald-400">{metrics.open}</b>
                </span>
                <span className="text-slate-300">
                  Assigned: <b className="text-sky-300">{metrics.assignedCount}</b>
                </span>
                {metrics.violations > 0 && (
                  <span className="text-rose-300 font-bold">
                    {metrics.violations} Violation{metrics.violations === 1 ? "" : "s"}
                  </span>
                )}
              </div>
              <div className="relative w-full sm:w-60">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search plate, unit, resident..."
                  className="w-full rounded-xl bg-[#070B14] border border-white/12 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#060913] p-4 space-y-3">
              {covered.length > 0 && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    North Row · Covered Resident ({covered.length})
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {covered.map(renderStallTile)}
                  </div>
                </div>
              )}

              {(covered.length > 0 || surface.length > 0) && (
                <div className="py-1.5 px-3 rounded-xl bg-white/[0.025] border-y border-dashed border-white/15 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  <span className="text-emerald-400 font-bold">ENTRY ▸</span>
                  <span>Drive Lane</span>
                  <span className="text-sky-400 font-bold">◂ EXIT</span>
                </div>
              )}

              {surface.length > 0 && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    South Row · Surface Resident ({surface.length})
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {surface.map(renderStallTile)}
                  </div>
                </div>
              )}

              {(ev.length > 0 || ada.length > 0 || visitor.length > 0) && (
                <div className="pt-2 border-t border-white/[0.08] grid gap-3 md:grid-cols-12">
                  {ev.length > 0 && (
                    <div className="md:col-span-4">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 mb-2">
                        EV Chargers ({ev.length})
                      </div>
                      <div className="grid grid-cols-2 gap-2">{ev.map(renderStallTile)}</div>
                    </div>
                  )}
                  {ada.length > 0 && (
                    <div className="md:col-span-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-2">
                        ADA ({ada.length})
                      </div>
                      <div className="grid grid-cols-2 gap-2">{ada.map(renderStallTile)}</div>
                    </div>
                  )}
                  {visitor.length > 0 && (
                    <div className="md:col-span-5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-2">
                        Visitor / Guest ({visitor.length})
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{visitor.map(renderStallTile)}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right 4 cols: Stall Inspector & Assignment */}
          {selectedStall && (
            <div className="lg:col-span-4 rounded-2xl border border-white/12 bg-white/[0.03] p-4 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      {selectedStall.propertyName}
                    </span>
                    <h3 className="text-lg font-black text-white font-mono">Stall {selectedStall.code}</h3>
                    <p className="text-[11px] text-slate-400 capitalize">
                      {selectedStall.zone} zone · {selectedStall.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeleteStall(selectedStall.id, selectedStall.code)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    title="Delete stall"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <form onSubmit={handleAssignSubmit} className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Link Resident (Optional)
                    </label>
                    <select
                      value={assignTenantId}
                      onChange={(e) => {
                        const tid = e.target.value;
                        setAssignTenantId(tid);
                        const t = activeTenants.find((x) => x.id === tid);
                        if (t) {
                          setAssignHolder(t.name);
                          setAssignUnit(t.unit || "");
                        }
                      }}
                      className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-2 text-xs text-white"
                    >
                      <option value="">— Select Tenant or enter manually —</option>
                      {activeTenants.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.unit ? `Unit ${t.unit} — ` : ""}
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Unit #</label>
                      <input
                        type="text"
                        value={assignUnit}
                        onChange={(e) => setAssignUnit(e.target.value)}
                        placeholder="e.g. 204"
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Fee ($/mo)</label>
                      <input
                        type="number"
                        min={0}
                        value={assignFee}
                        onChange={(e) => setAssignFee(e.target.value)}
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Permit Holder</label>
                    <input
                      type="text"
                      value={assignHolder}
                      onChange={(e) => setAssignHolder(e.target.value)}
                      placeholder="Resident or Guest name"
                      className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Vehicle</label>
                      <input
                        type="text"
                        value={assignVehicle}
                        onChange={(e) => setAssignVehicle(e.target.value)}
                        placeholder="2023 Honda CR-V"
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">License Plate</label>
                      <input
                        type="text"
                        value={assignPlate}
                        onChange={(e) => setAssignPlate(e.target.value)}
                        placeholder="ABC-1234"
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Permit #</label>
                      <input
                        type="text"
                        value={assignPermit}
                        onChange={(e) => setAssignPermit(e.target.value)}
                        placeholder="P-204"
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Note</label>
                      <input
                        type="text"
                        value={assignNote}
                        onChange={(e) => setAssignNote(e.target.value)}
                        placeholder="Optional note"
                        className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                  >
                    {saving ? "Saving…" : `Save / Assign Stall ${selectedStall.code}`}
                  </button>
                </form>
              </div>

              <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    selectedStall.status === "violation"
                      ? patchStall(
                          {
                            id: selectedStall.id,
                            status: "open",
                            unit: null,
                            tenantId: null,
                            holderName: null,
                            vehicle: null,
                            plate: null,
                            permitNo: null,
                            note: "",
                          },
                          `Cleared violation on Stall ${selectedStall.code}.`
                        )
                      : patchStall(
                          {
                            id: selectedStall.id,
                            status: "violation",
                            note: assignNote || "24-hr tow / permit warning logged",
                          },
                          `Flagged violation on Stall ${selectedStall.code}.`
                        )
                  }
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    selectedStall.status === "violation"
                      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                      : "bg-rose-500/15 border-rose-400/40 text-rose-200 hover:bg-rose-500/25"
                  }`}
                >
                  <ShieldAlert size={13} />
                  {selectedStall.status === "violation" ? "Resolve Violation & Reopen" : "Flag 24-Hr Tow Violation"}
                </button>
                {selectedStall.status !== "open" && selectedStall.status !== "violation" && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      patchStall(
                        {
                          id: selectedStall.id,
                          status: "open",
                          unit: null,
                          tenantId: null,
                          holderName: null,
                          vehicle: null,
                          plate: null,
                          permitNo: null,
                          note: "",
                        },
                        `Released Stall ${selectedStall.code} back to Open.`
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Release Stall to Open
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Generate Lot Grid Modal */}
      {showGenerate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleGenerateLot}
            className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0B1020] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">Generate Visual Parking Lot Grid</h3>
                <p className="text-xs text-slate-400">Choose stall counts by zone — you can customize every bay afterward.</p>
              </div>
              <button type="button" onClick={() => setShowGenerate(false)} className="p-1.5 text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Property</label>
              {properties.length > 0 ? (
                <select
                  value={genForm.propertyName}
                  onChange={(e) => setGenForm({ ...genForm, propertyName: e.target.value })}
                  className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-xs text-white"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.displayName || p.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={genForm.propertyName}
                  onChange={(e) => setGenForm({ ...genForm, propertyName: e.target.value })}
                  placeholder="Property Name"
                  className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-xs text-white"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Covered Stalls (A-01…)</label>
                <input type="number" min={0} max={60} value={genForm.coveredCount} onChange={(e) => setGenForm({ ...genForm, coveredCount: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Covered Rate ($/mo)</label>
                <input type="number" min={0} value={genForm.coveredFee} onChange={(e) => setGenForm({ ...genForm, coveredFee: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Surface Stalls (B-01…)</label>
                <input type="number" min={0} max={80} value={genForm.surfaceCount} onChange={(e) => setGenForm({ ...genForm, surfaceCount: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Surface Rate ($/mo)</label>
                <input type="number" min={0} value={genForm.surfaceFee} onChange={(e) => setGenForm({ ...genForm, surfaceFee: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">EV Bays (EV-01…)</label>
                <input type="number" min={0} max={20} value={genForm.evCount} onChange={(e) => setGenForm({ ...genForm, evCount: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">EV Rate ($/mo)</label>
                <input type="number" min={0} value={genForm.evFee} onChange={(e) => setGenForm({ ...genForm, evFee: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">ADA Stalls</label>
                <input type="number" min={0} max={12} value={genForm.adaCount} onChange={(e) => setGenForm({ ...genForm, adaCount: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Visitor / Guest Stalls</label>
                <input type="number" min={0} max={30} value={genForm.visitorCount} onChange={(e) => setGenForm({ ...genForm, visitorCount: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowGenerate(false)} className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-black cursor-pointer disabled:opacity-50">
                {saving ? "Generating…" : "Generate Stalls"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Single Stall Modal */}
      {showAddStall && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleAddSingleStall}
            className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0B1020] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Add Parking Stall</h3>
              <button type="button" onClick={() => setShowAddStall(false)} className="p-1.5 text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Property</label>
                <select
                  value={addForm.propertyName}
                  onChange={(e) => setAddForm({ ...addForm, propertyName: e.target.value })}
                  className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.displayName || p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Stall Code *</label>
                  <input required type="text" value={addForm.code} onChange={(e) => setAddForm({ ...addForm, code: e.target.value })} placeholder="e.g. A-13" className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white font-mono uppercase" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Zone</label>
                  <select value={addForm.zone} onChange={(e) => setAddForm({ ...addForm, zone: e.target.value as ParkingZone })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white">
                    <option value="covered">Covered</option>
                    <option value="surface">Surface</option>
                    <option value="ev">EV Charger</option>
                    <option value="ada">ADA</option>
                    <option value="visitor">Visitor</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Monthly Fee ($)</label>
                <input type="number" min={0} value={addForm.monthlyFee} onChange={(e) => setAddForm({ ...addForm, monthlyFee: Number(e.target.value) })} className="w-full rounded-xl bg-[#070B14] border border-white/12 px-3 py-2 text-white" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddStall(false)} className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer">
                {saving ? "Adding…" : "Add Stall"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
