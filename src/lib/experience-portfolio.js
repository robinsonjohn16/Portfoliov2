/**
 * Light portfolio → cinematic experience mapping (boot titles, hotspots, CTAs).
 */

export function experienceIdentity(portfolio) {
  const profile = portfolio?.profile || {};
  const about = portfolio?.about || {};
  const projects = Array.isArray(portfolio?.projects) ? portfolio.projects : [];
  return {
    name: String(profile.name || "").trim(),
    headline: String(profile.headline || profile.tagline || "").trim(),
    summary: String(about.summary || about.description || "").trim(),
    email: String(profile.email || "").trim(),
    location: String(profile.location || "").trim(),
    projects: projects
      .filter((p) => p && (p.title || p.name))
      .map((p) => ({
        title: String(p.title || p.name || "").trim(),
        description: String(p.description || "").trim(),
        thumbnail: p.thumbnail || "",
        liveUrl: p.liveUrl || p.externalUrl || "",
      })),
  };
}
