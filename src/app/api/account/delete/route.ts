import { NextRequest, NextResponse } from "next/server";
import { requireOrgAdmin } from "@/lib/server-auth";
import { supabaseAdmin } from "@/lib/supabase";
import {
  ACTIVE_ORG_COOKIE,
  DEFAULT_PLATFORM_ORG_ID,
  IMPERSONATE_COOKIE,
  isSuperAdmin,
} from "@/lib/platform";
import { checkRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STORAGE_BUCKETS = [
  "tenant-assets",
  "property-images",
  "blog-images",
  "maintenance-photos",
  "crew-photos",
] as const;

function cleanStripeKey(): string {
  return (process.env.STRIPE_SECRET_KEY || "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/^Bearer\s+/i, "")
    .trim();
}

async function purgeOrgPrefix(bucket: string, prefix: string): Promise<void> {
  if (!supabaseAdmin) return;
  const toRemove: string[] = [];
  const queue: string[] = [prefix];

  while (queue.length > 0) {
    const dir = queue.shift()!;
    const { data: entries, error } = await supabaseAdmin.storage
      .from(bucket)
      .list(dir, { limit: 1000 });
    if (error || !entries || entries.length === 0) continue;

    for (const entry of entries) {
      const fullPath = `${dir}/${entry.name}`;
      if (entry.id === null) {
        // Folder entry
        queue.push(fullPath);
      } else {
        toRemove.push(fullPath);
      }
    }
  }

  for (let i = 0; i < toRemove.length; i += 100) {
    const chunk = toRemove.slice(i, i + 100);
    await supabaseAdmin.storage.from(bucket).remove(chunk).catch(() => {});
  }
}

export async function POST(req: NextRequest) {
  // Always allow expired/canceled trial owners to exercise their right to delete their workspace
  const g = await requireOrgAdmin(req, { allowExpired: true, blockTechSupport: true });
  if (!g.ok) return g.res;

  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { orgId, org, role, impersonating, user } = g.ctx;

  if (impersonating) {
    return NextResponse.json(
      { error: "Workspace deletion is disabled while impersonating a customer." },
      { status: 403 }
    );
  }

  if (role !== "owner") {
    return NextResponse.json(
      { error: "Only the workspace owner can permanently delete this workspace." },
      { status: 403 }
    );
  }

  if (orgId === DEFAULT_PLATFORM_ORG_ID || org.slug === "operateiq-demo") {
    return NextResponse.json(
      { error: "The platform demo workspace cannot be deleted." },
      { status: 403 }
    );
  }

  if (!(await checkRateLimit(`acct-delete:${orgId}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const confirmText = String(body.confirm || body.confirmSlug || "").trim().toLowerCase();
  const expectedSlug = String(org.slug || "").trim().toLowerCase();
  const expectedName = String(org.name || "").trim().toLowerCase();

  if (!confirmText || (confirmText !== expectedSlug && confirmText !== expectedName)) {
    return NextResponse.json(
      { error: `Please type "${org.slug}" to confirm permanent deletion.` },
      { status: 400 }
    );
  }

  // 1. Cancel active Stripe subscription strictly before deleting org (never leave ghost billing)
  if (org.stripe_subscription_id) {
    const stripeKey = cleanStripeKey();
    if (!stripeKey) {
      return NextResponse.json(
        { error: "Billing service is temporarily unavailable to cancel your active subscription. Please try again or contact support." },
        { status: 502 }
      );
    }
    try {
      const cancelRes = await fetch(
        `https://api.stripe.com/v1/subscriptions/${encodeURIComponent(org.stripe_subscription_id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${stripeKey}` },
        }
      );
      if (!cancelRes.ok && cancelRes.status !== 404) {
        const errText = await cancelRes.text().catch(() => "");
        console.error("[account/delete] Stripe subscription cancel failed:", cancelRes.status, errText);
        return NextResponse.json(
          { error: "Could not cancel your active Stripe subscription. Workspace was NOT deleted so you will not be double-billed. Please contact support." },
          { status: 502 }
        );
      }
    } catch (err) {
      console.error("[account/delete] Stripe subscription cancel error:", err);
      return NextResponse.json(
        { error: "Network error canceling your active Stripe subscription. Workspace was NOT deleted. Please try again." },
        { status: 502 }
      );
    }
  }

  // 2. Clean up all Supabase Storage files owned by this org across all 5 buckets
  await Promise.allSettled(STORAGE_BUCKETS.map((bucket) => purgeOrgPrefix(bucket, orgId)));

  // 3. Delete organization row (all org-scoped relational child tables cascade on delete)
  const { error: delErr } = await supabaseAdmin
    .from("organizations")
    .delete()
    .eq("id", orgId);

  if (delErr) {
    console.error("[account/delete] delete error:", delErr);
    return NextResponse.json(
      { error: "Failed to delete workspace. Please contact support." },
      { status: 500 }
    );
  }

  // 4. If the owner has zero remaining memberships (and is not a platform super-admin), remove their auth user so they can cleanly re-sign up
  let authUserDeleted = false;
  if (user?.id && !isSuperAdmin(user.email)) {
    try {
      const { count } = await supabaseAdmin
        .from("memberships")
        .select("org_id", { count: "exact", head: true })
        .eq("user_id", user.id);
      if ((count ?? 0) === 0) {
        const { error: authDelErr } = await supabaseAdmin.auth.admin.deleteUser(user.id);
        if (!authDelErr) authUserDeleted = true;
      }
    } catch (authErr) {
      console.warn("[account/delete] auth cleanup notice:", authErr);
    }
  }

  const res = NextResponse.json({
    ok: true,
    success: true,
    deletedOrgId: orgId,
    authUserDeleted,
  });
  res.cookies.delete(ACTIVE_ORG_COOKIE);
  res.cookies.delete(IMPERSONATE_COOKIE);
  return res;
}
