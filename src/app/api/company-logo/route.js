import { NextResponse } from "next/server";
import { getAuthenticatedUserId, apiError, checkRateLimit } from "@/lib/api-helpers";
import { resolveCompanyLogo } from "@/lib/logo-providers";

/**
 * GET /api/company-logo?company=Google&domain=google.com
 *
 * Resolves a company logo via brandfetch → logo.dev → companyenrich fallback.
 */
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    if (!checkRateLimit(`company-logo:${userId}`)) {
      return apiError("Too many logo lookups. Please wait a moment.", 429);
    }

    const { searchParams } = new URL(request.url);
    const company = searchParams.get("company")?.trim() || "";
    const domain = searchParams.get("domain")?.trim() || "";

    if (!company && !domain) {
      return apiError("Provide a company name or domain.", 400);
    }

    const result = await resolveCompanyLogo({ company, domain });

    if (!result) {
      return NextResponse.json({ url: null, provider: null, domain: null });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[GET /api/company-logo]", error);
    return apiError(
      process.env.NODE_ENV === "development" ? error.message : "Failed to resolve company logo.",
      500
    );
  }
}
