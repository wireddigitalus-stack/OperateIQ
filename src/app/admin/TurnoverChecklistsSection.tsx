"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Plus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { showToast } from "@/lib/api-client";
import type { TurnoverChecklistRecord } from "@/app/api/cleaning/turnovers/route";

interface UnitOption {
  id: string;
  building: string;
  unitNumber: string;
  status: string;
}

export default function TurnoverChecklistsSection({
  properties,
  cleaners = [],
}: {
  properties: string[];
  cleaners?: string[];
}) {
  const [turnovers, setTurnovers] = useState<TurnoverChecklistRecord[]>([]);
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    unitId: "",
    building: "",
    unitNumber: "",
    assignedCleaner: "",
    moveInDate: "",
    notes: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, uRes] = await Promise.all([
        fetch("/api/cleaning/turnovers"),
        fetch("/api/property-units"),
      ]);
      const tData = await tRes.json().catch(() => ({}));
      const uData = await uRes.json().catch(() => ({}));
      if (Array.isArray(tData.turnovers)) setTurnovers(tData.turnovers);
      if (Array.isArray(uData.units)) setUnits(uData.units);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!form.building && properties[0]) {
      setForm((f) => ({ ...f, building: properties[0] }));
    }
  }, [properties, form.building]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.building.trim() || !form.unitNumber.trim()) {
      showToast("Select a property and enter a Unit #.", "warning");
      return;
    }
    setSavingId("new");
    try {
      const res = await fetch("/api/cleaning/turnovers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not create turnover checklist.");
      if (Array.isArray(data.turnovers)) setTurnovers(data.turnovers);
      setShowAdd(false);
      setForm({
        unitId: "",
        building: properties[0] || "",
        unitNumber: "",
        assignedCleaner: cleaners[0] || "",
        moveInDate: "",
        notes: "",
      });
      showToast(`Turnover checklist started for Unit ${form.unitNumber} (Unit Roster synced).`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to start turnover.", "error");
    } finally {
      setSavingId(null);
    }
  };

  const patchTurnover = async (payload: Record<string, unknown>, id: string) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/cleaning/turnovers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Update failed.");
      if (Array.isArray(data.turnovers)) setTurnovers(data.turnovers);
      if (data.unitSyncedToReady) {
        showToast("Turnover 100% complete — linked unit flipped to Ready to Lease in Unit Roster!", "success");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSavingId(null);
    }
  };

  const deleteTurnover = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/cleaning/turnovers?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Delete failed.");
      if (Array.isArray(data.turnovers)) setTurnovers(data.turnovers);
      showToast("Turnover checklist removed.", "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    } finally {
      setSavingId(null);
    }
  };

  const activeCount = turnovers.filter((t) => t.status !== "ready").length;

  return (
    <div className="mb-6 rounded-2xl border border-purple-400/25 bg-[#0B1020]/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <ClipboardCheck size={16} className="text-purple-400" /> Unit Turnover Make-Ready Checklists
            {activeCount > 0 && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-300">
                {activeCount} Active Turn{activeCount === 1 ? "" : "s"}
              </span>
            )}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Track room-by-room turnover cleaning — hitting 100% flips the unit to Ready to Lease in your Unit Roster automatically
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-xs font-black cursor-pointer"
        >
          <Plus size={13} /> {showAdd ? "Close" : "Start Unit Turnover"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="mb-4 rounded-2xl border border-purple-400/30 bg-purple-500/[0.06] p-4 grid gap-3 sm:grid-cols-12 items-end text-xs"
        >
          {units.length > 0 && (
            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                Pick from Unit Roster
              </label>
              <select
                value={form.unitId}
                onChange={(e) => {
                  const uid = e.target.value;
                  const u = units.find((x) => x.id === uid);
                  if (u) {
                    setForm((f) => ({
                      ...f,
                      unitId: u.id,
                      building: u.building,
                      unitNumber: u.unitNumber,
                    }));
                  } else {
                    setForm((f) => ({ ...f, unitId: "" }));
                  }
                }}
                className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-2 text-white"
              >
                <option value="">— Custom / Manual —</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.building} · #{u.unitNumber} ({u.status})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className={units.length > 0 ? "sm:col-span-3" : "sm:col-span-4"}>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Property *</label>
            <input
              required
              type="text"
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              placeholder="e.g. Maple Ridge"
              className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-2 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Unit # *</label>
            <input
              required
              type="text"
              value={form.unitNumber}
              onChange={(e) => setForm({ ...form, unitNumber: e.target.value })}
              placeholder="e.g. 104"
              className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-2 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cleaner</label>
            <input
              type="text"
              list="turnover-cleaner-suggestions"
              value={form.assignedCleaner}
              onChange={(e) => setForm({ ...form, assignedCleaner: e.target.value })}
              placeholder="Cleaner name"
              className="w-full rounded-xl bg-[#070B14] border border-white/12 px-2.5 py-2 text-white"
            />
            <datalist id="turnover-cleaner-suggestions">
              {cleaners.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="sm:col-span-2 flex gap-1.5">
            <button
              type="submit"
              disabled={savingId === "new"}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black cursor-pointer disabled:opacity-50"
            >
              {savingId === "new" ? "Saving…" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="p-2 rounded-xl bg-white/[0.05] text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin text-purple-400" /> Loading turnover checklists…
        </div>
      ) : turnovers.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-2">
          No active unit turnovers yet. Click &ldquo;Start Unit Turnover&rdquo; whenever a tenant gives notice or moves out.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {turnovers.map((t) => {
            const doneCount = t.checklist.filter((c) => c.done).length;
            const pct = t.checklist.length > 0 ? Math.round((doneCount / t.checklist.length) * 100) : 0;
            const isBusy = savingId === t.id;
            return (
              <div
                key={t.id}
                className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-500/15 border border-purple-400/35 text-purple-300">
                          Make-Ready
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                            t.status === "ready"
                              ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                              : t.status === "in_progress"
                                ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                                : "bg-slate-500/15 border-slate-400/30 text-slate-300"
                          }`}
                        >
                          {t.status === "ready" ? "Ready to Lease" : t.status.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-black text-white">
                        {t.building} · Unit #{t.unitNumber}
                      </h4>
                      {t.moveInDate && (
                        <p className="text-[11px] text-slate-400">Target move-in: {t.moveInDate}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-white">{pct}%</span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => deleteTurnover(t.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                        title="Remove turnover card"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100
                          ? "bg-emerald-400"
                          : "bg-gradient-to-r from-indigo-500 via-purple-400 to-cyan-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Interactive steps */}
                  <div className="mt-3 space-y-1.5">
                    {t.checklist.map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        disabled={isBusy}
                        onClick={() => patchTurnover({ toggleStepId: step.id }, t.id)}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] text-left cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border flex-shrink-0 ${
                            step.done
                              ? "bg-emerald-500 border-emerald-400 text-slate-950"
                              : "border-slate-500"
                          }`}
                        >
                          {step.done && <Check size={11} />}
                        </span>
                        <span className={`text-xs ${step.done ? "line-through text-slate-500" : "text-slate-200"}`}>
                          {step.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <UserCheck size={13} className="text-purple-400" />
                    <span>{t.assignedCleaner}</span>
                  </span>
                  {t.status !== "ready" ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => patchTurnover({ markReady: true }, t.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                    >
                      Mark Unit #{t.unitNumber} Ready to Lease
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <CheckCircle2 size={13} /> Ready to Lease
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
