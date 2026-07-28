import { NextResponse } from "next/server";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { listSysConfigs, setSysConfig, SYSCONFIG_DEFAULTS } from "@/lib/sysconfig";

/**
 * GET /api/admin/sysconfig — list all system settings (admin).
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);
    const configs = await listSysConfigs();
    return NextResponse.json({ configs });
  } catch (err) {
    console.error("[GET /api/admin/sysconfig]", err);
    return NextResponse.json({ error: "Failed to load settings." }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/sysconfig
 * Body: { key, value } or { updates: [{ key, value }, ...] }
 */
export async function PATCH(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await request.json();
    const updates = Array.isArray(body?.updates)
      ? body.updates
      : body?.key != null
        ? [{ key: body.key, value: body.value }]
        : null;

    if (!updates?.length) {
      return NextResponse.json({ error: "Provide key/value or updates[]." }, { status: 400 });
    }

    const results = [];
    for (const item of updates) {
      const key = typeof item.key === "string" ? item.key.trim() : "";
      if (!key) {
        return NextResponse.json({ error: "Each update needs a key." }, { status: 400 });
      }
      if (!SYSCONFIG_DEFAULTS[key] && !key.match(/^[a-z][a-z0-9_]{1,78}$/)) {
        return NextResponse.json({ error: `Invalid key: ${key}` }, { status: 400 });
      }
      results.push(await setSysConfig(key, item.value));
    }

    return NextResponse.json({ configs: results });
  } catch (err) {
    console.error("[PATCH /api/admin/sysconfig]", err);
    return NextResponse.json(
      { error: err.message || "Failed to update settings." },
      { status: 400 }
    );
  }
}
