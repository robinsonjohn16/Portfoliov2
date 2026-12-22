import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { getDefaultTemplateId } from "@/lib/template-resolve";
import { generatePortfolioDemoWithAi } from "@/lib/ai-portfolio-demo";
import { flushPortfolioCacheForPortfolio } from "@/lib/portfolio-cache";
import { APP_CONFIG } from "@/lib/config";
import { normalizeSlug } from "@/lib/slug-helpers";
import { activePortfolioFilter } from "@/lib/portfolio-soft-delete";

function slugFromEmail(email) {
  const local = String(email || "").split("@")[0] || "portfolio";
  return normalizeSlug(local) || `user-${Date.now().toString(36)}`;
}

async function ensurePortfolioForUser(user) {
  let portfolio = await Portfolio.findOne({ userId: user._id, ...activePortfolioFilter });
  if (portfolio) return portfolio;

  const templateId = await getDefaultTemplateId(Template);
  portfolio = await Portfolio.create({
    userId: user._id,
    templateId,
    title: `${user.name || "My"} Portfolio`,
    description: "",
    status: "draft",
    visibility: "public",
  });

  const rootHost = APP_CONFIG.mainDomain.split(":")[0];
  let slug = slugFromEmail(user.email);
  const taken = await Domain.findOne({ type: "subdomain", slug }).select("_id").lean();
  if (taken) slug = `${slug}-${user._id.toString().slice(-6)}`;

  await Domain.create({
    portfolioId: portfolio._id,
    userId: user._id,
    type: "subdomain",
    slug,
    domain: `${slug}.${rootHost}`,
    isPrimary: true,
    verified: true,
  });

  return portfolio;
}

// POST /api/admin/users/[id]/fill-portfolio-demo
export async function POST(request, context) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await context.params;
    if (!id) return apiError("User ID required.");

    let body;
    try {
      body = await request.json();
    } catch {
      return apiError("Invalid JSON body.");
    }

    const category = String(body?.category || "").trim();
    if (category.length < 2) {
      return apiError("Category is required (e.g. Full-Stack Developer, UI/UX Designer).");
    }

    await connectDB();

    const user = await User.findById(id).select("name email").lean();
    if (!user) return apiError("User not found.", 404);

    const portfolio = await ensurePortfolioForUser(user);
    const demoData = await generatePortfolioDemoWithAi({
      category,
      userEmail: user.email,
      userName: user.name,
    });

    const updated = await Portfolio.findByIdAndUpdate(
      portfolio._id,
      { $set: demoData },
      { new: true, runValidators: true }
    ).lean();

    await flushPortfolioCacheForPortfolio(portfolio._id.toString());

    return NextResponse.json({
      success: true,
      message: `Portfolio filled with AI demo data for "${category}".`,
      portfolio: {
        id: updated._id.toString(),
        title: updated.title,
        category,
      },
    });
  } catch (err) {
    console.error("[POST /api/admin/users/[id]/fill-portfolio-demo]", err);
    return apiError(
      process.env.NODE_ENV === "development" ? err.message : "Failed to generate demo portfolio.",
      500
    );
  }
}
