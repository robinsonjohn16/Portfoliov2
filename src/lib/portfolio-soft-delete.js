import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { invalidatePortfolioCache } from "@/lib/portfolio-cache";
import { APP_CONFIG } from "@/lib/config";
import { normalizeSlug } from "@/lib/slug-helpers";

/** Active (not soft-deleted) portfolios only. */
export const activePortfolioFilter = { deletedAt: null };

/**
 * Soft-delete a portfolio for the owner (or admin).
 * Keeps the portfolio document for admin restore; releases subdomain Domains so the user can create a new live site.
 */
export async function softDeletePortfolio(portfolio, { deletedBy = null } = {}) {
  const portfolioId = portfolio._id || portfolio.id;
  const domains = await Domain.find({ portfolioId }).select("domain slug").lean();
  const primary = domains.find((d) => d.slug) || domains[0];
  const deletedSlug = primary?.slug || "";

  await Domain.deleteMany({ portfolioId });
  invalidatePortfolioCache(domains.flatMap((d) => [d.domain, d.slug]));

  await Portfolio.updateOne(
    { _id: portfolioId },
    {
      $set: {
        deletedAt: new Date(),
        deletedBy: deletedBy || null,
        deletedSlug,
        status: "archived",
        visibility: "private",
      },
    },
  );

  return { portfolioId: portfolioId.toString(), deletedSlug, domains };
}

/**
 * Restore a soft-deleted portfolio.
 * @param {object} opts
 * @param {string} [opts.forceSlug] — subdomain to reclaim (defaults to deletedSlug)
 * @param {boolean} [opts.skipDomain] — restore content only; do not recreate Domain
 */
export async function restorePortfolio(portfolioId, { forceSlug, skipDomain = false } = {}) {
  const portfolio = await Portfolio.findById(portfolioId);
  if (!portfolio) return { ok: false, code: "NOT_FOUND", error: "Portfolio not found." };
  if (!portfolio.deletedAt) return { ok: false, code: "NOT_DELETED", error: "Portfolio is not deleted." };

  const activeOther = await Portfolio.findOne({
    userId: portfolio.userId,
    deletedAt: null,
    _id: { $ne: portfolio._id },
  })
    .select("_id")
    .lean();
  if (activeOther) {
    return {
      ok: false,
      code: "PORTFOLIO_EXISTS",
      error: "This user already has an active portfolio. Delete it first before restoring another.",
      portfolioId: activeOther._id.toString(),
    };
  }

  const rootHost = APP_CONFIG.mainDomain.split(":")[0];
  const wanted = skipDomain ? "" : normalizeSlug(forceSlug || portfolio.deletedSlug || "");
  let domainMeta = null;

  if (wanted) {
    const taken = await Domain.findOne({
      type: "subdomain",
      $or: [{ slug: wanted }, { domain: `${wanted}.${rootHost}` }],
    }).lean();

    if (taken) {
      return {
        ok: false,
        code: "SLUG_TAKEN",
        error: `Subdomain "${wanted}" is already in use. Restore without reclaiming it, or pass a different forceSlug.`,
        suggestedSlug: wanted,
      };
    }

    const domainStr = `${wanted}.${rootHost}`;
    await Domain.create({
      domain: domainStr,
      slug: wanted,
      portfolioId: portfolio._id,
      userId: portfolio.userId,
      type: "subdomain",
      isPrimary: true,
      verified: true,
    });
    domainMeta = { slug: wanted, domain: domainStr, url: `https://${domainStr}` };
  }

  portfolio.deletedAt = null;
  portfolio.deletedBy = null;
  portfolio.status = "draft";
  portfolio.visibility = "public";
  await portfolio.save();

  return {
    ok: true,
    portfolio: {
      id: portfolio._id.toString(),
      title: portfolio.title,
      status: portfolio.status,
      deletedSlug: portfolio.deletedSlug || "",
      userId: portfolio.userId?.toString?.() || null,
    },
    domain: domainMeta,
  };
}
