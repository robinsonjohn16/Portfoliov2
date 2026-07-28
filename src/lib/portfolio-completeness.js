import { HUB_SECTIONS } from "@/lib/portfolio-sections";

/** Reuse hub section predicates for admin + user completeness checks. */
export function getSectionCompleteness(portfolio) {
  return HUB_SECTIONS.map((s) => ({
    id: s.id,
    label: s.label,
    path: s.path,
    description: s.description,
    done: Boolean(s.check(portfolio)),
  }));
}

/**
 * Same launch checklist as /dashboard/portfolio, plus section breakdown.
 * @param {object} portfolio
 * @param {{ ownerName?: string }} [opts]
 */
export function getPortfolioCompleteness(portfolio, opts = {}) {
  const sections = getSectionCompleteness(portfolio);
  const completedCount = sections.filter((s) => s.done).length;
  const totalCount = sections.length;
  const completionPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
  const profileComplete = !!(portfolio?.profile?.name || opts.ownerName);
  const hasTemplate = !!(portfolio?.templateId || portfolio?.machineName);

  const checklist = [
    { id: "created", label: "Portfolio created", done: true },
    { id: "profile", label: "Profile filled in", done: profileComplete },
    { id: "content", label: "At least 1 section", done: completedCount > 0 },
    { id: "template", label: "Template selected", done: hasTemplate },
    { id: "published", label: "Portfolio published", done: portfolio?.status === "published" },
  ];

  const missingSections = sections.filter((s) => !s.done);

  return {
    sections,
    completedCount,
    totalCount,
    completionPct,
    checklist,
    missingSections: missingSections.map((s) => ({ id: s.id, label: s.label, path: s.path })),
    launchReady: checklist.every((c) => c.done),
    contentComplete: completedCount === totalCount && totalCount > 0,
  };
}

/** Fields needed to run completeness checks (lean select). */
export const COMPLETENESS_SELECT =
  "title status visibility templateId userId createdAt updatedAt deletedAt deletedSlug profile about skills experience education projects services publications certifications achievements testimonials socialLinks contactForm navbar";
