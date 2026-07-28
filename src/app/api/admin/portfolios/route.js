import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { User } from "@/models/user.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { requireAdmin, apiError } from "@/lib/api-helpers";
import {
  COMPLETENESS_SELECT,
  getPortfolioCompleteness,
} from "@/lib/portfolio-completeness";

/**
 * GET /api/admin/portfolios
 * Query:
 *   deleted=1     soft-deleted only
 *   check=1       include completeness (sections + launch checklist)
 *   q=            search title / owner email / name
 *   status=       published | draft | archived
 *   incomplete=1  only portfolios with missing content sections
 *   id=           single portfolio detail (with check)
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { searchParams } = new URL(request.url);
    const deletedOnly =
      searchParams.get("deleted") === "1" || searchParams.get("deleted") === "true";
    const withCheck =
      searchParams.get("check") === "1" || searchParams.get("check") === "true";
    const incompleteOnly =
      searchParams.get("incomplete") === "1" ||
      searchParams.get("incomplete") === "true";
    const statusFilter = (searchParams.get("status") || "").trim();
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const singleId = (searchParams.get("id") || "").trim();

    await connectDB();

    const filter = deletedOnly
      ? { deletedAt: { $ne: null } }
      : { deletedAt: null };

    if (singleId) filter._id = singleId;
    if (statusFilter && ["published", "draft", "archived"].includes(statusFilter)) {
      filter.status = statusFilter;
    }

    const select = withCheck
      ? COMPLETENESS_SELECT
      : "title status visibility deletedAt deletedSlug deletedBy userId templateId createdAt updatedAt";

    const portfolios = await Portfolio.find(filter)
      .select(select)
      .sort(deletedOnly ? { deletedAt: -1 } : { updatedAt: -1 })
      .limit(singleId ? 1 : 200)
      .lean();

    const userIds = [...new Set(portfolios.map((p) => p.userId?.toString()).filter(Boolean))];
    const templateIds = [
      ...new Set(portfolios.map((p) => p.templateId?.toString()).filter(Boolean)),
    ];
    const portfolioIds = portfolios.map((p) => p._id);

    const [users, templates, domains] = await Promise.all([
      userIds.length
        ? User.find({ _id: { $in: userIds } }).select("name email").lean()
        : [],
      templateIds.length
        ? Template.find({ _id: { $in: templateIds } }).select("name machineName").lean()
        : [],
      portfolioIds.length
        ? Domain.find({ portfolioId: { $in: portfolioIds }, type: "subdomain" })
            .select("portfolioId slug domain")
            .lean()
        : [],
    ]);

    const userById = Object.fromEntries(users.map((u) => [u._id.toString(), u]));
    const templateById = Object.fromEntries(
      templates.map((t) => [t._id.toString(), t])
    );
    const domainByPortfolio = Object.fromEntries(
      domains.map((d) => [d.portfolioId.toString(), d])
    );

    let rows = portfolios.map((p) => {
      const uid = p.userId?.toString?.() || "";
      const owner = userById[uid];
      const tid = p.templateId?.toString?.() || "";
      const tmpl = templateById[tid];
      const domain = domainByPortfolio[p._id.toString()];
      const machineName = tmpl?.machineName?.trim()?.toLowerCase() || null;

      const base = {
        id: p._id.toString(),
        title: p.title,
        status: p.status,
        visibility: p.visibility,
        deletedAt: p.deletedAt ?? null,
        deletedSlug: p.deletedSlug || "",
        deletedBy: p.deletedBy?.toString?.() || null,
        userId: uid || null,
        templateId: tid || null,
        templateName: tmpl?.name || null,
        machineName,
        slug: domain?.slug || p.deletedSlug || "",
        url: domain?.domain ? `https://${domain.domain}` : null,
        owner: owner
          ? { id: uid, name: owner.name, email: owner.email }
          : uid
            ? { id: uid, name: null, email: null }
            : null,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };

      if (!withCheck) return base;

      const completeness = getPortfolioCompleteness(
        { ...p, machineName, templateId: tid || null },
        { ownerName: owner?.name }
      );

      return { ...base, completeness };
    });

    if (q) {
      rows = rows.filter((r) => {
        const hay = [
          r.title,
          r.slug,
          r.owner?.name,
          r.owner?.email,
          r.machineName,
          r.templateName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    if (incompleteOnly && withCheck) {
      rows = rows.filter((r) => !r.completeness?.contentComplete);
    }

    return NextResponse.json({ portfolios: rows });
  } catch (err) {
    console.error("[GET /api/admin/portfolios]", err);
    return apiError("Failed to list portfolios.", 500);
  }
}
