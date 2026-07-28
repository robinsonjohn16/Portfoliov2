/**
 * Auto-fill SEO fields from portfolio data — no AI required.
 * Called on server (generateMetadata) and client (SEO panel live preview).
 */

function trim(str, max = 0) {
  if (!str || typeof str !== "string") return "";
  const t = str.trim().replace(/\s+/g, " ");
  return max > 0 && t.length > max ? t.slice(0, max).replace(/\s+\S*$/, "") + "…" : t;
}

function listItems(arr, key = "name", max = 5) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((i) => i && i[key])
    .slice(0, max)
    .map((i) => trim(i[key]));
}

/** Build meta title. Priority: seo.metaTitle → inferred. */
export function buildMetaTitle(portfolio) {
  if (portfolio?.seo?.metaTitle?.trim()) return trim(portfolio.seo.metaTitle, 70);

  const name = trim(portfolio?.profile?.name || portfolio?.profile?.fullName);
  const headline = trim(
    portfolio?.profile?.headline || portfolio?.profile?.professionalTitle
  );

  if (name && headline) return `${name} — ${headline}`;
  if (name) return `${name} · Portfolio`;
  return trim(portfolio?.title) || "Portfolio";
}

/** Build meta description ≤160 chars. Priority: seo.metaDescription → inferred. */
export function buildMetaDescription(portfolio) {
  if (portfolio?.seo?.metaDescription?.trim()) {
    return trim(portfolio.seo.metaDescription, 160);
  }

  const parts = [];

  const summary = trim(
    portfolio?.about?.summary || portfolio?.about?.bio || portfolio?.about?.description
  );
  const name = trim(portfolio?.profile?.name || portfolio?.profile?.fullName);
  const headline = trim(
    portfolio?.profile?.headline || portfolio?.profile?.professionalTitle
  );
  const location = trim(portfolio?.profile?.location);
  const years = portfolio?.about?.yearsOfExperience;

  if (summary) return trim(summary, 160);

  if (name && headline) {
    parts.push(`${name} is a ${headline}`);
  } else if (headline) {
    parts.push(headline);
  }

  if (years) parts.push(`with ${years}+ years of experience`);
  if (location) parts.push(`based in ${location}`);

  const skills = listItems(portfolio?.skills, "name", 3);
  if (skills.length) parts.push(`specialising in ${skills.join(", ")}`);

  return trim(parts.join(", ").replace(/^,\s*/, ""), 160) || "Professional portfolio";
}

/** Build keywords string. Priority: seo.keywords → inferred. */
export function buildKeywords(portfolio) {
  if (portfolio?.seo?.keywords?.trim()) return portfolio.seo.keywords.trim();

  const kw = new Set();

  const name = trim(portfolio?.profile?.name);
  const headline = trim(
    portfolio?.profile?.headline || portfolio?.profile?.professionalTitle
  );
  const location = trim(portfolio?.profile?.location);

  if (name) kw.add(name);
  if (headline) kw.add(headline);
  if (location) kw.add(location);

  listItems(portfolio?.skills, "name", 8).forEach((k) => kw.add(k));

  const cats = new Set(
    (portfolio?.skills || []).map((s) => s.category).filter(Boolean)
  );
  cats.forEach((c) => kw.add(trim(c)));
  kw.add("portfolio");

  return [...kw].filter(Boolean).join(", ");
}

/** OG title (≤95 chars). */
export function buildOgTitle(portfolio) {
  if (portfolio?.seo?.ogTitle?.trim()) return trim(portfolio.seo.ogTitle, 95);
  return buildMetaTitle(portfolio);
}

/** OG description (≤200 chars). */
export function buildOgDescription(portfolio) {
  if (portfolio?.seo?.ogDescription?.trim()) return trim(portfolio.seo.ogDescription, 200);
  return buildMetaDescription(portfolio);
}

/** Twitter handle (strips @ prefix if present). */
export function buildTwitterSite(portfolio) {
  const t = trim(portfolio?.socialLinks?.twitter);
  if (!t) return undefined;
  const handle = t.replace(/^https?:\/\/(www\.)?twitter\.com\//i, "").replace(/^@/, "");
  return handle ? `@${handle}` : undefined;
}

/** Full resolved SEO object ready for generateMetadata. */
export function resolvePortfolioSeo(portfolio, { baseUrl, ogImageUrl, faviconUrl } = {}) {
  const title = buildMetaTitle(portfolio);
  const description = buildMetaDescription(portfolio);
  const keywords = buildKeywords(portfolio);
  const ogTitle = buildOgTitle(portfolio);
  const ogDescription = buildOgDescription(portfolio);
  const twitterSite = buildTwitterSite(portfolio);

  return {
    title,
    description,
    keywords,
    faviconUrl,
    ogTitle,
    ogDescription,
    ogImageUrl,
    twitterSite,
  };
}
