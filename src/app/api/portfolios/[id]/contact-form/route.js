import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { getAuthenticatedUserId, apiError } from "@/lib/api-helpers";

// GET /api/portfolios/[id]/contact-form — fetch form config (owner)
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId contactForm").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    return NextResponse.json({ contactForm: portfolio.contactForm ?? { fields: [], isEnabled: false } });
  } catch (err) {
    console.error("[GET /api/portfolios/[id]/contact-form]", err);
    return apiError("Failed to load contact form.", 500);
  }
}

// PUT /api/portfolios/[id]/contact-form — save form config (owner)
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const userId = await getAuthenticatedUserId(request);
    if (!userId) return apiError("Unauthorized.", 401);

    const body = await request.json();
    const { fields, isEnabled } = body;

    if (!Array.isArray(fields)) return apiError("fields must be an array.");
    if (fields.length > 100) return apiError("A form can have up to 100 fields.");

    const VALID_TYPES = ["text", "email", "phone", "number", "date", "time", "url", "textarea", "select", "radio", "checkbox", "file"];
    for (const f of fields) {
      if (!f.id || typeof f.id !== "string") return apiError("Each field must have an id.");
      if (!VALID_TYPES.includes(f.type)) return apiError(`Invalid field type: ${f.type}`);
      if (!f.label || typeof f.label !== "string") return apiError("Each field must have a label.");
    }

    await connectDB();
    const portfolio = await Portfolio.findById(id).select("userId").lean();
    if (!portfolio) return apiError("Portfolio not found.", 404);
    if (portfolio.userId.toString() !== userId) return apiError("Forbidden.", 403);

    await Portfolio.findByIdAndUpdate(id, {
      $set: {
        "contactForm.fields": fields,
        "contactForm.isEnabled": Boolean(isEnabled),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[PUT /api/portfolios/[id]/contact-form]", err);
    return apiError("Failed to save contact form.", 500);
  }
}
