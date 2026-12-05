import { NextRequest, NextResponse } from "next/server";
import { requireOrg, requireOrgAdmin } from "@/lib/server-auth";
import { apiErrorResponse, safeJsonBody } from "@/lib/pagination";
import { writeActivityLog } from "@/lib/activity-log";

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const HEADERS = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};

export interface TurnoverStep {
  id: string;
  label: string;
  done: boolean;
}

export interface TurnoverChecklistRecord {
  id: string;
  building: string;
  unitNumber: string;
  unitId: string | null;
  assignedCleaner: string;
  moveInDate: string;
  status: "scheduled" | "in_progress" | "ready";
  checklist: TurnoverStep[];
  notes: string;
  updatedAt: string;
}

const DEFAULT_CHECKLIST: Array<{ id: string; label: string }> = [
  { id: "kitchen", label: "Kitchen cabinets, oven & fridge degreaser" },
  { id: "bath", label: "Bathroom tile, vanity & grout sanitize" },
  { id: "floors", label: "Floors mopped/vacuumed & baseboards wiped" },
  { id: "windows", label: "Interior windows, sills & blinds" },
  { id: "walkthrough", label: "Final manager photo walkthrough & keys" },
];

async function loadTurnovers(orgId: string): Promise<TurnoverChecklistRecord[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/site_content?org_id=eq.${encodeURIComponent(orgId)}&section=eq.cleaning_checklists_v1&key=eq.turnovers&select=value&limit=1`,
    { headers: HEADERS, cache: "no-store" }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{ value?: string }>;
  const raw = rows[0]?.value;
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? (parsed as TurnoverChecklistRecord[]) : [];
  } catch {
    return [];
  }
}

async function saveTurnovers(orgId: string, turnovers: TurnoverChecklistRecord[]): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_content?on_conflict=org_id,section,key`, {
    method: "POST",
    headers: { ...HEADERS, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      org_id: orgId,
      section: "cleaning_checklists_v1",
      key: "turnovers",
      value: JSON.stringify(turnovers),
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`turnovers save failed (${res.status}): ${err}`);
  }
}

async function syncPropertyUnitStatus(
  orgId: string,
  opts: { unitId?: string | null; building: string; unitNumber: string },
  nextStatus: "turnover" | "vacant"
): Promise<boolean> {
  try {
    const query = opts.unitId
      ? `${SUPABASE_URL}/rest/v1/property_units?org_id=eq.${encodeURIComponent(orgId)}&id=eq.${encodeURIComponent(opts.unitId)}`
      : `${SUPABASE_URL}/rest/v1/property_units?org_id=eq.${encodeURIComponent(orgId)}&building=eq.${encodeURIComponent(opts.building)}&unit_number=eq.${encodeURIComponent(opts.unitNumber)}`;
    const res = await fetch(query, {
      method: "PATCH",
      headers: { ...HEADERS, Prefer: "return=minimal" },
      body: JSON.stringify({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const g = await requireOrg(req, { allowStaff: true, requireFeature: "cleaning" });
  if (!g.ok) return g.res;

  try {
    const turnovers = await loadTurnovers(g.ctx.orgId);
    return NextResponse.json({ turnovers });
  } catch (err) {
    return apiErrorResponse(err, "Failed to load turnover checklists.", {
      route: "/api/cleaning/turnovers",
      orgId: g.ctx.orgId,
    });
  }
}

export async function POST(req: NextRequest) {
  const g = await requireOrgAdmin(req, { requireFeature: "cleaning" });
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const parsed = await safeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;

  const building = String(body.building || "").trim().slice(0, 120);
  const unitNumber = String(body.unitNumber || "").trim().slice(0, 32);
  if (!building || !unitNumber) {
    return NextResponse.json({ error: "Property and unit number are required." }, { status: 400 });
  }

  try {
    const existing = await loadTurnovers(orgId);
    const customSteps = Array.isArray(body.steps)
      ? body.steps
          .map((label, idx) => ({
            id: `step_${idx + 1}`,
            label: String(label || "").trim().slice(0, 140),
            done: false,
          }))
          .filter((s) => s.label.length > 0)
      : [];

    const created: TurnoverChecklistRecord = {
      id: `trn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      building,
      unitNumber,
      unitId: body.unitId ? String(body.unitId).trim().slice(0, 80) : null,
      assignedCleaner: String(body.assignedCleaner || "").trim().slice(0, 80) || "Unassigned",
      moveInDate: String(body.moveInDate || "").trim().slice(0, 32),
      status: "scheduled",
      checklist:
        customSteps.length > 0
          ? customSteps
          : DEFAULT_CHECKLIST.map((s) => ({ ...s, done: false })),
      notes: String(body.notes || "").trim().slice(0, 280),
      updatedAt: new Date().toISOString(),
    };

    const next = [created, ...existing].slice(0, 200);
    await saveTurnovers(orgId, next);

    // Sync linked unit into "turnover" status automatically
    await syncPropertyUnitStatus(orgId, { unitId: created.unitId, building, unitNumber }, "turnover");

    await writeActivityLog({
      org_id: orgId,
      actor_email: g.ctx.user?.email || "admin",
      actor_name: g.ctx.user?.name || "Admin",
      action: "created",
      resource_type: "cleaning",
      resource_id: created.id,
      resource_name: `Turnover: ${building} · Unit ${unitNumber}`,
    });

    return NextResponse.json({ ok: true, turnover: created, turnovers: next });
  } catch (err) {
    return apiErrorResponse(err, "Failed to create turnover checklist.", {
      route: "/api/cleaning/turnovers",
      orgId,
    });
  }
}

export async function PATCH(req: NextRequest) {
  const g = await requireOrg(req, { allowStaff: true, requireFeature: "cleaning" });
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const parsed = await safeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const id = String(body.id || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Turnover id is required." }, { status: 400 });
  }

  try {
    const turnovers = await loadTurnovers(orgId);
    const idx = turnovers.findIndex((t) => t.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Turnover checklist not found." }, { status: 404 });
    }

    const cur = turnovers[idx];
    let checklist = cur.checklist;
    if (typeof body.toggleStepId === "string" && body.toggleStepId) {
      checklist = cur.checklist.map((s) =>
        s.id === body.toggleStepId ? { ...s, done: !s.done } : s
      );
    } else if (body.markReady === true) {
      checklist = cur.checklist.map((s) => ({ ...s, done: true }));
    }

    const doneCount = checklist.filter((s) => s.done).length;
    const isNowReady = body.markReady === true || (checklist.length > 0 && doneCount === checklist.length);
    const status: TurnoverChecklistRecord["status"] = isNowReady
      ? "ready"
      : doneCount > 0
        ? "in_progress"
        : "scheduled";

    const updated: TurnoverChecklistRecord = {
      ...cur,
      assignedCleaner:
        body.assignedCleaner !== undefined
          ? String(body.assignedCleaner || "").trim().slice(0, 80) || "Unassigned"
          : cur.assignedCleaner,
      moveInDate:
        body.moveInDate !== undefined
          ? String(body.moveInDate || "").trim().slice(0, 32)
          : cur.moveInDate,
      notes: body.notes !== undefined ? String(body.notes || "").trim().slice(0, 280) : cur.notes,
      checklist,
      status,
      updatedAt: new Date().toISOString(),
    };

    const next = [...turnovers];
    next[idx] = updated;
    await saveTurnovers(orgId, next);

    let unitSyncedToReady = false;
    if (isNowReady && cur.status !== "ready") {
      unitSyncedToReady = await syncPropertyUnitStatus(
        orgId,
        { unitId: updated.unitId, building: updated.building, unitNumber: updated.unitNumber },
        "vacant"
      );
    } else if (!isNowReady && cur.status === "ready") {
      await syncPropertyUnitStatus(
        orgId,
        { unitId: updated.unitId, building: updated.building, unitNumber: updated.unitNumber },
        "turnover"
      );
    }

    return NextResponse.json({
      ok: true,
      turnover: updated,
      turnovers: next,
      unitSyncedToReady,
    });
  } catch (err) {
    return apiErrorResponse(err, "Failed to update turnover checklist.", {
      route: "/api/cleaning/turnovers",
      orgId,
    });
  }
}

export async function DELETE(req: NextRequest) {
  const g = await requireOrgAdmin(req, { requireFeature: "cleaning" });
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "Turnover id is required." }, { status: 400 });
  }

  try {
    const turnovers = await loadTurnovers(orgId);
    const next = turnovers.filter((t) => t.id !== id);
    await saveTurnovers(orgId, next);
    return NextResponse.json({ ok: true, turnovers: next });
  } catch (err) {
    return apiErrorResponse(err, "Failed to delete turnover checklist.", {
      route: "/api/cleaning/turnovers",
      orgId,
    });
  }
}
