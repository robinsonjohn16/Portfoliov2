import { NextResponse } from "next/server";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";
import { resolveEducationLogo } from "@/lib/logo-providers";

/**
 * GET /api/education-logo?institution=Stanford University&domain=stanford.edu
 *
 * Resolves a school logo via Logo.dev (college category search + .edu domain image CDN).
 */
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!checkRateLimit(`education-logo:${userId}`)) {
      return apiError("Too many logo lookups. Please wait a moment.", 429);
    }

    const { searchParams } = new URL(request.url);
    const institution = searchParams.get("institution")?.trim() || "";
    const domain = searchParams.get("domain")?.trim() || "";

    if (!institution && !domain) {
      return apiError("Provide a school name or domain.", 400);
    }

    const result = await resolveEducationLogo({ institution, domain });

    if (!result) {
      return NextResponse.json({ url: null, provider: null, domain: null });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[GET /api/education-logo]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to resolve school logo.",
      500
    );
  }
}
