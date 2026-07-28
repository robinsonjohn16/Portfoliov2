import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { restorePortfolio } from "@/lib/portfolio-soft-delete";

/**
 * POST /api/admin/portfolios/[id]/restore
 * Body: { forceSlug?, skipDomain? }
 * Restores a soft-deleted portfolio for admin / support.
 */
export async function POST(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await context.params;
    if (!id) return apiError("Portfolio ID required.");

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    await connectDB();

    const result = await restorePortfolio(id, {
      forceSlug: body.forceSlug,
      skipDomain: Boolean(body.skipDomain),
    });

    if (!result.ok) {
      const status =
        result.code === "NOT_FOUND" ? 404 : result.code === "SLUG_TAKEN" ? 409 : 400;
      return NextResponse.json(
        { error: result.error, code: result.code, suggestedSlug: result.suggestedSlug },
        { status }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.domain
        ? `Restored. Subdomain ${result.domain.slug} reclaimed — set to draft.`
        : "Restored as draft (no subdomain). Assign a slug when publishing.",
      portfolio: result.portfolio,
      domain: result.domain,
    });
  } catch (err) {
    console.error("[POST /api/admin/portfolios/[id]/restore]", err);
    return apiError(
      process.env.NODE_ENV === "development" ? err.message : "Failed to restore portfolio.",
      500
    );
  }
}
