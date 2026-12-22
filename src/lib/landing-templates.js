import connectDB from "@/lib/db";
import { Template } from "@/models/template.model";

/** Plain objects safe to pass from Server Components → Client Components */
export const FALLBACK_LANDING_TEMPLATES = [
  { _id: "elegance", name: "Elegance", machineName: "elegance", image: "", description: "Clean, professional layout." },
  { _id: "forgotten-hotel", name: "Forgotten Hotel", machineName: "forgotten-hotel", image: "https://picsum.photos/seed/forgotten-hotel/800/600", description: "Cinematic hotel check-in experience." },
  { _id: "museum-of-lost-futures", name: "Museum of Lost Futures", machineName: "museum-of-lost-futures", image: "https://picsum.photos/seed/museum-of-lost-futures/800/600", description: "Interactive museum atrium portfolio." },
  { _id: "the-last-train", name: "The Last Train", machineName: "the-last-train", image: "https://picsum.photos/seed/the-last-train/800/600", description: "Endless train journey portfolio." },
];

/**
 * Fetch templates for the marketing homepage (server-side, SEO-friendly list).
 */
export async function getLandingTemplates() {
  try {
    await connectDB();
    const rows = await Template.find({ machineName: "elegance" })
      .sort({ order: 1, name: 1 })
      .lean();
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
