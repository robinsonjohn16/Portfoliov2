import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { User } from "@/models/user.model";
import { Template } from "@/models/template.model";
import { Package } from "@/models/package.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import { hasTemplateComponent } from "@/lib/template-resolve";

/** GET /api/admin/stats — KPI snapshot for admin hub. */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    await connectDB();

    const [
      usersTotal,
      usersAdmin,
      usersActive,
      portfoliosActive,
      portfoliosPublished,
      portfoliosDraft,
      portfoliosDeleted,
      templates,
      packages,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ isActive: true }),
      Portfolio.countDocuments({ deletedAt: null }),
      Portfolio.countDocuments({ deletedAt: null, status: "published" }),
      Portfolio.countDocuments({ deletedAt: null, status: "draft" }),
      Portfolio.countDocuments({ deletedAt: { $ne: null } }),
      Template.find({})
        .select("machineName defaultCustomization customizationFields colorPresets")
        .lean(),
      Package.find({}).sort({ order: 1 }).select("name slug isTrial").lean(),
    ]);

    let templatesReady = 0;
    let templatesIncomplete = 0;
    let templatesNoCode = 0;

    for (const t of templates) {
      const hasCode = hasTemplateComponent(t.machineName);
      const configured =
        Object.keys(t.defaultCustomization || {}).length > 0 &&
        (t.customizationFields?.length || 0) > 0 &&
        (t.colorPresets?.length || 0) > 0;
      if (!hasCode) templatesNoCode += 1;
      else if (configured) templatesReady += 1;
      else templatesIncomplete += 1;
    }

    return NextResponse.json({
      users: { total: usersTotal, admins: usersAdmin, active: usersActive },
      portfolios: {
        active: portfoliosActive,
        published: portfoliosPublished,
        draft: portfoliosDraft,
        deleted: portfoliosDeleted,
      },
      templates: {
        total: templates.length,
        ready: templatesReady,
        incomplete: templatesIncomplete,
        noCode: templatesNoCode,
      },
      packages: packages.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        slug: p.slug,
        isTrial: p.isTrial,
      })),
    });
  } catch (err) {
    console.error("[GET /api/admin/stats]", err);
    return apiError("Failed to load admin stats.", 500);
  }
}
