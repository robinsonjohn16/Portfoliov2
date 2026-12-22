import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/api-helpers";
import connectDB from "@/lib/db";
import { Portfolio } from "@/models/portfolio.model";
import { Domain } from "@/models/domain.model";
import { Template } from "@/models/template.model";
import { resolveTemplateId, getDefaultTemplateId } from "@/lib/template-resolve";
import { createPortfolioSchema, formatZodError } from "@/lib/validations/portfolio.schemas";
import { APP_CONFIG } from "@/lib/config";
import { normalizeSlug } from "@/lib/slug-helpers";
import { getPublishAccessForUserId } from "@/lib/trial";
import { activePortfolioFilter } from "@/lib/portfolio-soft-delete";
import { isSubdomainContested } from "@/lib/claim-subdomain";

function isValidObjectId(v) {
  return v && typeof v === "string" && v.length === 24 && /^[a-f0-9]{24}$/i.test(v);
}

// POST /api/portfolios — create a new portfolio for the authenticated user
export async function POST(request) {
  try {
    // ── Auth: verify JWT, extract MongoDB user _id ──────────────────────────
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "You must be signed in to publish a portfolio." },
        { status: 401 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = createPortfolioSchema.safeParse(body);
    if (!parsed.success) {
      const { error, details } = formatZodError(parsed.error);
      return NextResponse.json(
        details ? { error, details } : { error },
        { status: 400 }
      );
    }
    const portfolioData = parsed.data;
    const slug = normalizeSlug(portfolioData.slug);
    if (!slug) {
      return NextResponse.json(
        {
          error: "Choose a valid subdomain. Use letters, numbers, and hyphens — reserved names aren’t allowed.",
          code: "INVALID_SLUG",
        },
        { status: 400 }
      );
    }
    const profile = portfolioData.profile || {};
    const about = portfolioData.about || {};
    const skills = portfolioData.skills || [];
    const experience = portfolioData.experience || [];
    const education = portfolioData.education || [];
    const customization = portfolioData.customization ?? {};

    // ── DB operations ───────────────────────────────────────────────────────
    try {
      await connectDB();
    } catch {
      return NextResponse.json(
        { error: "Database unavailable. Please try again later." },
        { status: 503 }
      );
    }

    // Trial / paid gate — expired trial cannot publish a new live site
    const access = await getPublishAccessForUserId(userId);
    if (!access.ok) {
      return NextResponse.json(
        { error: access.reason, code: access.code },
        { status: 402 }
      );
    }

    // One active portfolio per user. Soft-deleted portfolios do not block a new create.
    const existingPortfolio = await Portfolio.findOne({
      userId,
      ...activePortfolioFilter,
    })
      .select("_id")
      .lean();
    if (existingPortfolio) {
      return NextResponse.json(
        {
          error: "You already have a portfolio. Edit your existing one instead of creating a new one.",
          code: "PORTFOLIO_EXISTS",
          portfolioId: existingPortfolio._id?.toString?.() || existingPortfolio._id,
        },
        { status: 409 }
      );
    }

    const templateIdResolved = portfolioData.templateId
      ? await resolveTemplateId(portfolioData.templateId, Template).catch((err) => {
          if (err?.code === "TEMPLATE_NOT_FOUND") return null;
          throw err;
        })
      : await getDefaultTemplateId(Template);
    if (portfolioData.templateId && !templateIdResolved) {
      return NextResponse.json({ error: `Template not found: ${portfolioData.templateId}` }, { status: 404 });
    }

    // Unique slug: subdomain must be unique (stored only in Domain)
    const rootHost = APP_CONFIG.mainDomain.split(":")[0];
    const subdomainHost = `${slug}.${rootHost}`;
    const existingDomain = await Domain.findOne({ type: "subdomain", $or: [{ slug }, { domain: subdomainHost }] });
    if (existingDomain) {
      return NextResponse.json(
        {
          error: "That subdomain is already taken. Try another name.",
          code: "SLUG_TAKEN",
        },
        { status: 409 }
      );
    }

    // ── Create portfolio (no slug; slug lives in Domain) ──────────────────────
    const portfolio = await Portfolio.create({
      userId,
      title: portfolioData.title || "My Portfolio",
      description: portfolioData.description || "",
      templateId: templateIdResolved,
      customization,
      status: "published",
      visibility: "public",
      version: 1,
      profile: {
        name: profile.fullName || profile.name || "",
        headline: profile.professionalTitle || profile.headline || "",
        tagline: profile.tagline || "",
        avatar: profile.profileImageUrl || profile.avatar || null,
        logo: profile.logo || null,
        location: profile.location || "",
        email: profile.email || "",
        phone: profile.phone || "",
        website: profile.website || "",
        resumeUrl: profile.resumeUrl || "",
        availability: profile.availability || "",
      },
      about: {
        summary: about.summary || about.bio || "",
        description: about.description || "",
        highlights: about.highlights || [],
        yearsOfExperience: about.yearsOfExperience || null,
      },
      skills: skills.map((s, idx) => ({
        name: s.name || s,
        level: s.level || "",
        category: s.category || "",
        icon: s.icon || "",
        order: s.order ?? idx,
      })),
      experience: experience.map((exp, idx) => ({
        company: exp.company || "",
        role: exp.title || exp.role || "",
        logo: exp.logo || "",
        location: exp.location || "",
        type: exp.type || "",
        description: exp.description || "",
        achievements: exp.achievements || [],
        startDate: exp.startDate || exp.period?.split("–")[0]?.trim() || "",
        endDate: exp.endDate || exp.period?.split("–")[1]?.trim() || "",
        currentlyWorking: exp.currentlyWorking || false,
        order: exp.order ?? idx,
      })),
      education: education.map((ed, idx) => ({
        institution: ed.school || ed.institution || "",
        degree: ed.degree || "",
        field: ed.field || "",
        logo: ed.logo || "",
        location: ed.location || "",
        startDate: ed.startDate || ed.period?.split("–")[0]?.trim() || "",
        endDate: ed.endDate || ed.period?.split("–")[1]?.trim() || "",
        currentlyStudying: ed.currentlyStudying || false,
        grade: ed.grade || "",
        description: ed.details || ed.description || "",
        order: ed.order ?? idx,
      })),
      certifications: portfolioData.certifications || [],
      achievements: portfolioData.achievements || [],
      testimonials: portfolioData.testimonials || [],
      socialLinks: portfolioData.socialLinks || {},
    });

    // ── Create subdomain record (slug stored only here) ──────────────────────
    const domainStr = `${slug}.${rootHost}`;
    await Domain.create({
      domain: domainStr,
      slug,
      portfolioId: portfolio._id,
      userId,
      type: "subdomain",
      isPrimary: true,
      verified: true,
    });

    // Parallel requests can all pass the checks above, so look again now that this
    // one is stored, and undo it if another got in.
    const secondSite = await Portfolio.exists({
      userId,
      ...activePortfolioFilter,
      _id: { $ne: portfolio._id },
    });
    const contested = !secondSite && (await isSubdomainContested(domainStr, portfolio._id));
    if (secondSite || contested) {
      await Domain.deleteMany({ portfolioId: portfolio._id });
      await Portfolio.deleteOne({ _id: portfolio._id });
      return NextResponse.json(
        secondSite
          ? {
              error: "You already have a portfolio. Edit your existing one instead of creating a new one.",
              code: "PORTFOLIO_EXISTS",
              portfolioId: secondSite._id.toString(),
            }
          : { error: "That subdomain is already taken. Try another name.", code: "SLUG_TAKEN" },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      portfolio: {
        id: portfolio._id.toString(),
        title: portfolio.title,
        slug,
        url: domainStr,
        status: portfolio.status,
      },
    });
  } catch (error) {
    console.error("[POST /api/portfolios]", error);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Failed to create portfolio. Please try again.",
      },
      { status: 500 }
    );
  }
}

// GET /api/portfolios — list portfolios for the authenticated user
export async function GET(request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();

    // 1. User's active portfolios (soft-deleted excluded)
    const portfolios = await Portfolio.find({ userId, ...activePortfolioFilter })
      .select("title status visibility templateId createdAt updatedAt")
      .sort({ createdAt: -1 })
      .lean();

    const portfolioIds = portfolios.map((p) => p._id);

    const templateIdSet = [
      ...new Set(
        portfolios
          .map((p) => p.templateId?.toString?.())
          .filter((id) => id && isValidObjectId(id))
      ),
    ];

    // 2 & 3 — run in parallel; neither depends on the other
    const [subdomainDomains, templateDocs] = await Promise.all([
      Domain.find({ portfolioId: { $in: portfolioIds }, type: "subdomain" })
        .select("portfolioId slug")
        .lean(),
      templateIdSet.length
        ? Template.find({ _id: { $in: templateIdSet } }).select("_id machineName").lean()
        : Promise.resolve([]),
    ]);

    const slugByPortfolioId = {};
    subdomainDomains.forEach((d) => {
      slugByPortfolioId[d.portfolioId.toString()] = d.slug || "";
    });
    const machineNameById = {};
    templateDocs.forEach((t) => {
      machineNameById[t._id.toString()] =
        t.machineName?.trim?.().toLowerCase?.() || "elegance";
    });

    // 4. Build response
    const portfoliosWithSlug = portfolios.map((p) => {
      const tidStr = p.templateId?.toString?.() ?? null;
      const machineName = (tidStr && machineNameById[tidStr]) || "elegance";
      return {
        ...p,
        id: p._id.toString(),
        templateId: tidStr,
        machineName,
        slug: slugByPortfolioId[p._id.toString()] ?? "",
      };
    });

    return NextResponse.json({ portfolios: portfoliosWithSlug });
  } catch (error) {
    console.error("[GET /api/portfolios]", error);
    return NextResponse.json({ error: "Failed to fetch portfolios." }, { status: 500 });
  }
}
