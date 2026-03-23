import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";

/** Plain objects safe to pass from Server Components → Client Components */
export const FALLBACK_LANDING_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", image: "", description: "Clean, professional layout." },
  { _id: "minimal", name: "Minimal", machineName: "minimal", image: "", description: "Minimalist single-page." },
  { _id: "care", name: "Care", machineName: "care", image: "", description: "Designed for medical professionals." },
];

/**
 * Fetch templates for the marketing homepage (server-side, SEO-friendly list).
 */
export async function getLandingTemplates() {
  try {
    await connectDB();
    const rows = await Template.find({}).sort({ order: 1, name: 1 }).lean();
    if (!Array.isArray(rows) || rows.length === 0) {
      return FALLBACK_LANDING_TEMPLATES;
    }
    return rows.map((t) => ({
      _id: String(t._id),
      name: t.name,
      machineName: t.machineName,
      image: t.image || "",
      description: t.description || "",
    }));
  } catch {
    return FALLBACK_LANDING_TEMPLATES;
  }
}
