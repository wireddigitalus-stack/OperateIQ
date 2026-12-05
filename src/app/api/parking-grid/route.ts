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

export type ParkingZone = "covered" | "surface" | "ev" | "ada" | "visitor";
export type ParkingStallStatus = "assigned" | "open" | "visitor" | "violation";

export interface ParkingStallRecord {
  id: string; // unique id e.g. "st_173..."
  code: string; // display stall label e.g. "A-01"
  propertyName: string;
  zone: ParkingZone;
  status: ParkingStallStatus;
  unit: string | null;
  tenantId: string | null;
  holderName: string | null;
  vehicle: string | null;
  plate: string | null;
  permitNo: string | null;
  monthlyFee: number;
  note: string;
  updatedAt: string;
}

const VALID_ZONES: ParkingZone[] = ["covered", "surface", "ev", "ada", "visitor"];
const VALID_STATUSES: ParkingStallStatus[] = ["assigned", "open", "visitor", "violation"];

async function loadOrgStalls(orgId: string): Promise<ParkingStallRecord[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/site_content?org_id=eq.${encodeURIComponent(orgId)}&section=eq.parking_grid_v1&key=eq.stalls&select=value&limit=1`,
    { headers: HEADERS, cache: "no-store" }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{ value?: string }>;
  const raw = rows[0]?.value;
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? (parsed as ParkingStallRecord[]) : [];
  } catch {
    return [];
  }
}

async function saveOrgStalls(orgId: string, stalls: ParkingStallRecord[]): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_content?on_conflict=org_id,section,key`, {
    method: "POST",
    headers: { ...HEADERS, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      org_id: orgId,
      section: "parking_grid_v1",
      key: "stalls",
      value: JSON.stringify(stalls),
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(`parking_grid save failed (${res.status}): ${err}`);
  }
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export async function GET(req: NextRequest) {
  const g = await requireOrg(req, { allowStaff: true });
  if (!g.ok) return g.res;

  try {
    const stalls = await loadOrgStalls(g.ctx.orgId);
    const propertyFilter = req.nextUrl.searchParams.get("property")?.trim().toLowerCase();
    const filtered = propertyFilter
      ? stalls.filter((s) => s.propertyName.toLowerCase() === propertyFilter)
      : stalls;
    return NextResponse.json({ stalls: filtered });
  } catch (err) {
    return apiErrorResponse(err, "Failed to load parking grid.", {
      route: "/api/parking-grid",
      orgId: g.ctx.orgId,
    });
  }
}

export async function POST(req: NextRequest) {
  const g = await requireOrgAdmin(req);
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const parsed = await safeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const action = String(body.action || "add_stall");

  try {
    const stalls = await loadOrgStalls(orgId);
    const now = new Date().toISOString();

    if (action === "generate_lot") {
      const propertyName = String(body.propertyName || "").trim().slice(0, 120);
      if (!propertyName) {
        return NextResponse.json({ error: "Property name is required." }, { status: 400 });
      }
      const coveredCount = Math.max(0, Math.min(60, Number(body.coveredCount) || 0));
      const surfaceCount = Math.max(0, Math.min(80, Number(body.surfaceCount) || 0));
      const evCount = Math.max(0, Math.min(20, Number(body.evCount) || 0));
      const adaCount = Math.max(0, Math.min(12, Number(body.adaCount) || 0));
      const visitorCount = Math.max(0, Math.min(30, Number(body.visitorCount) || 0));

      const coveredFee = Math.max(0, Number(body.coveredFee) || 65);
      const surfaceFee = Math.max(0, Number(body.surfaceFee) || 45);
      const evFee = Math.max(0, Number(body.evFee) || 85);

      const totalToAdd = coveredCount + surfaceCount + evCount + adaCount + visitorCount;
      if (totalToAdd === 0) {
        return NextResponse.json({ error: "Select at least 1 stall to generate." }, { status: 400 });
      }
      if (stalls.length + totalToAdd > 600) {
        return NextResponse.json({ error: "Maximum 600 stalls per workspace reached." }, { status: 400 });
      }

      const existingKeys = new Set(
        stalls
          .filter((s) => s.propertyName.toLowerCase() === propertyName.toLowerCase())
          .map((s) => s.code.toUpperCase())
      );

      const created: ParkingStallRecord[] = [];
      const pushZone = (prefix: string, count: number, zone: ParkingZone, fee: number) => {
        for (let i = 1; i <= count; i++) {
          const code = `${prefix}-${pad2(i)}`;
          if (existingKeys.has(code.toUpperCase())) continue;
          existingKeys.add(code.toUpperCase());
          created.push({
            id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            code,
            propertyName,
            zone,
            status: "open",
            unit: null,
            tenantId: null,
            holderName: null,
            vehicle: null,
            plate: null,
            permitNo: null,
            monthlyFee: fee,
            note: "",
            updatedAt: now,
          });
        }
      };

      pushZone("A", coveredCount, "covered", coveredFee);
      pushZone("B", surfaceCount, "surface", surfaceFee);
      pushZone("EV", evCount, "ev", evFee);
      pushZone("ADA", adaCount, "ada", 0);
      pushZone("V", visitorCount, "visitor", 0);

      const next = [...stalls, ...created];
      await saveOrgStalls(orgId, next);

      await writeActivityLog({
        org_id: orgId,
        actor_email: g.ctx.user?.email || "admin",
        actor_name: g.ctx.user?.name || "Admin",
        action: "created",
        resource_type: "property",
        resource_id: propertyName,
        resource_name: `Parking Grid (${created.length} stalls) — ${propertyName}`,
      });

      return NextResponse.json({ ok: true, added: created.length, stalls: next });
    }

    // Single stall creation
    const propertyName = String(body.propertyName || "").trim().slice(0, 120);
    const code = String(body.code || "").trim().toUpperCase().slice(0, 16);
    const zoneRaw = String(body.zone || "surface").toLowerCase();
    const zone: ParkingZone = VALID_ZONES.includes(zoneRaw as ParkingZone)
      ? (zoneRaw as ParkingZone)
      : "surface";
    const monthlyFee = Math.max(0, Number(body.monthlyFee) || 0);

    if (!propertyName || !code) {
      return NextResponse.json({ error: "Property name and stall code are required." }, { status: 400 });
    }
    if (stalls.length >= 600) {
      return NextResponse.json({ error: "Maximum 600 stalls per workspace reached." }, { status: 400 });
    }
    const dup = stalls.some(
      (s) =>
        s.propertyName.toLowerCase() === propertyName.toLowerCase() &&
        s.code.toUpperCase() === code
    );
    if (dup) {
      return NextResponse.json({ error: `Stall ${code} already exists at ${propertyName}.` }, { status: 409 });
    }

    const newStall: ParkingStallRecord = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      code,
      propertyName,
      zone,
      status: "open",
      unit: null,
      tenantId: null,
      holderName: null,
      vehicle: null,
      plate: null,
      permitNo: null,
      monthlyFee,
      note: String(body.note || "").trim().slice(0, 240),
      updatedAt: now,
    };

    const next = [...stalls, newStall];
    await saveOrgStalls(orgId, next);
    return NextResponse.json({ ok: true, stall: newStall, stalls: next });
  } catch (err) {
    return apiErrorResponse(err, "Failed to update parking grid.", {
      route: "/api/parking-grid",
      orgId,
    });
  }
}

export async function PATCH(req: NextRequest) {
  const g = await requireOrgAdmin(req);
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const parsed = await safeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return parsed.res;
  const body = parsed.body;
  const id = String(body.id || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Stall id is required." }, { status: 400 });
  }

  try {
    const stalls = await loadOrgStalls(orgId);
    const idx = stalls.findIndex((s) => s.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Stall not found." }, { status: 404 });
    }

    const current = stalls[idx];
    const nextStatusRaw = body.status !== undefined ? String(body.status).toLowerCase() : current.status;
    const status: ParkingStallStatus = VALID_STATUSES.includes(nextStatusRaw as ParkingStallStatus)
      ? (nextStatusRaw as ParkingStallStatus)
      : current.status;

    const nextZoneRaw = body.zone !== undefined ? String(body.zone).toLowerCase() : current.zone;
    const zone: ParkingZone = VALID_ZONES.includes(nextZoneRaw as ParkingZone)
      ? (nextZoneRaw as ParkingZone)
      : current.zone;

    const updated: ParkingStallRecord = {
      ...current,
      zone,
      status,
      unit: body.unit !== undefined ? (body.unit ? String(body.unit).trim().slice(0, 32) : null) : current.unit,
      tenantId:
        body.tenantId !== undefined ? (body.tenantId ? String(body.tenantId).trim().slice(0, 80) : null) : current.tenantId,
      holderName:
        body.holderName !== undefined ? (body.holderName ? String(body.holderName).trim().slice(0, 120) : null) : current.holderName,
      vehicle:
        body.vehicle !== undefined ? (body.vehicle ? String(body.vehicle).trim().slice(0, 100) : null) : current.vehicle,
      plate:
        body.plate !== undefined ? (body.plate ? String(body.plate).trim().toUpperCase().slice(0, 24) : null) : current.plate,
      permitNo:
        body.permitNo !== undefined ? (body.permitNo ? String(body.permitNo).trim().toUpperCase().slice(0, 32) : null) : current.permitNo,
      monthlyFee:
        body.monthlyFee !== undefined ? Math.max(0, Number(body.monthlyFee) || 0) : current.monthlyFee,
      note: body.note !== undefined ? String(body.note || "").trim().slice(0, 240) : current.note,
      updatedAt: new Date().toISOString(),
    };

    const next = [...stalls];
    next[idx] = updated;
    await saveOrgStalls(orgId, next);

    return NextResponse.json({ ok: true, stall: updated, stalls: next });
  } catch (err) {
    return apiErrorResponse(err, "Failed to update parking stall.", {
      route: "/api/parking-grid",
      orgId,
    });
  }
}

export async function DELETE(req: NextRequest) {
  const g = await requireOrgAdmin(req);
  if (!g.ok) return g.res;
  const { orgId } = g.ctx;

  const id = req.nextUrl.searchParams.get("id")?.trim();
  const propertyName = req.nextUrl.searchParams.get("property")?.trim();

  if (!id && !propertyName) {
    return NextResponse.json({ error: "Stall id or property name is required." }, { status: 400 });
  }

  try {
    const stalls = await loadOrgStalls(orgId);
    const next = id
      ? stalls.filter((s) => s.id !== id)
      : stalls.filter((s) => s.propertyName.toLowerCase() !== propertyName!.toLowerCase());
    await saveOrgStalls(orgId, next);
    return NextResponse.json({ ok: true, stalls: next });
  } catch (err) {
    return apiErrorResponse(err, "Failed to delete parking stall.", {
      route: "/api/parking-grid",
      orgId,
    });
  }
}
