/**
 * Schema.org structured data for portfolio pages.
 * Outputs JSON-LD ready for injection into <script type="application/ld+json">.
 *
 * Covered types:
 *   Person          — always
 *   WebSite         — always
 *   ProfilePage     — always (Google's recommended type for person pages)
 *   ItemList        — projects list
 *   CreativeWork[]  — each project
 *   Article[]       — each publication
 *   JobPosting[]    — services (optional, as offers)
 *   Offer           — services via Person.makesOffer
 *   EducationalOrganization / OrganizationRole — education
 *   Organization    — experience employers
 */

function trimStr(v) {
  return (typeof v === "string" && v.trim()) ? v.trim() : "";
}

function absUrl(url, base) {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  if (!base) return undefined;
  return `${base.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
}

function isoDate(raw) {
  if (!raw) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

/**
 * Build the complete JSON-LD graph for a portfolio.
 * @param {object} portfolio  MongoDB portfolio document (lean)
 * @param {string} pageUrl    Canonical URL of the portfolio page
 * @param {string} logoUrl    Resolved logo/favicon URL
 */
export function buildPortfolioSchemaOrg(portfolio, pageUrl, logoUrl) {
  if (!portfolio) return [];

  const base = pageUrl ? pageUrl.replace(/\/$/, "") : "";

  const profile = portfolio.profile || {};
  const about = portfolio.about || {};
  const socialLinks = portfolio.socialLinks || {};

  const name = trimStr(profile.name || profile.fullName);
  const headline = trimStr(profile.headline || profile.professionalTitle);
  const description = trimStr(
    about.summary || about.bio || about.description || portfolio.description
  );
  const email = trimStr(profile.email);
  const phone = trimStr(profile.phone);
  const website = trimStr(profile.website);
  const location = trimStr(profile.location);
  const avatarUrl = absUrl(profile.avatar || profile.profileImageUrl, base);
  const logoAbsUrl = absUrl(logoUrl, base);

  // Collect all sameAs links from socialLinks
  const sameAs = [
    socialLinks.github,
    socialLinks.linkedin,
    socialLinks.twitter,
    socialLinks.instagram,
    socialLinks.youtube,
    socialLinks.dribbble,
    socialLinks.behance,
    socialLinks.medium,
    website,
    ...(socialLinks.customLinks || []).map((l) => l.url),
  ]
    .map((u) => trimStr(u))
    .filter((u) => /^https?:\/\//.test(u));

  // ── Person ────────────────────────────────────────────────────
  const personId = `${base}/#person`;
  const person = {
    "@type": "Person",
    "@id": personId,
    name: name || undefined,
    description: description || undefined,
    jobTitle: headline || undefined,
    ...(email ? { email } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(avatarUrl ? { image: { "@type": "ImageObject", url: avatarUrl } } : {}),
    ...(location ? { address: { "@type": "PostalAddress", addressLocality: location } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    url: pageUrl || undefined,
  };

  // ── Skills → knowsAbout ───────────────────────────────────────
  const skills = (Array.isArray(portfolio.skills) ? portfolio.skills : [])
    .filter((s) => s.name)
    .map((s) => trimStr(s.name));
  if (skills.length) person.knowsAbout = skills;

  // ── Languages ─────────────────────────────────────────────────
  const langs = (Array.isArray(profile.languages) ? profile.languages : [])
    .filter((l) => l.name)
    .map((l) => ({ "@type": "Language", name: trimStr(l.name) }));
  if (langs.length) person.knowsLanguage = langs;

  // ── Experience → worksFor / hasOccupation ────────────────────
  const expItems = (Array.isArray(portfolio.experience) ? portfolio.experience : []).filter(
    (e) => e.role || e.title || e.company
  );
  if (expItems.length) {
    person.hasOccupation = expItems.map((e) => ({
      "@type": "Role",
      roleName: trimStr(e.role || e.title),
      startDate: isoDate(e.startDate),
      endDate: e.currentlyWorking ? undefined : isoDate(e.endDate),
      ...(e.company
        ? {
            worksFor: {
              "@type": "Organization",
              name: trimStr(e.company),
              ...(e.logo ? { logo: { "@type": "ImageObject", url: absUrl(e.logo, base) } } : {}),
            },
          }
        : {}),
      description: trimStr(e.description) || undefined,
    }));

    // Current employer as worksFor
    const current = expItems.find((e) => e.currentlyWorking);
    if (current?.company) {
      person.worksFor = { "@type": "Organization", name: trimStr(current.company) };
    }
  }

  // ── Education ────────────────────────────────────────────────
  const eduItems = (Array.isArray(portfolio.education) ? portfolio.education : []).filter(
    (e) => e.institution || e.school
  );
  if (eduItems.length) {
    person.alumniOf = eduItems.map((e) => ({
      "@type": "EducationalOrganization",
      name: trimStr(e.institution || e.school),
      ...(e.logo ? { logo: { "@type": "ImageObject", url: absUrl(e.logo, base) } } : {}),
    }));
  }

  // ── Awards / Achievements ────────────────────────────────────
  const awards = (Array.isArray(portfolio.achievements) ? portfolio.achievements : []).filter(
    (a) => a.title
  );
  if (awards.length) {
    person.award = awards.map((a) => trimStr(a.title));
  }

  // ── Services → makesOffer ────────────────────────────────────
  const serviceItems = (Array.isArray(portfolio.services) ? portfolio.services : []).filter(
    (s) => s.title
  );
  if (serviceItems.length) {
    person.makesOffer = serviceItems.map((s) => ({
      "@type": "Offer",
      name: trimStr(s.title),
      description: trimStr(s.description) || undefined,
      ...(s.price ? { price: trimStr(s.price), priceCurrency: "USD" } : {}),
      ...(s.ctaUrl ? { url: absUrl(s.ctaUrl, base) } : {}),
    }));
  }

  // ── WebSite ───────────────────────────────────────────────────
  const webSiteId = `${base}/#website`;
  const webSite = {
    "@type": "WebSite",
    "@id": webSiteId,
    url: pageUrl || undefined,
    name: name ? `${name}${headline ? ` — ${headline}` : ""}` : (portfolio.title || undefined),
    description: description || undefined,
    ...(logoAbsUrl
      ? { image: { "@type": "ImageObject", url: logoAbsUrl } }
      : {}),
    author: { "@id": personId },
  };

  // ── ProfilePage ───────────────────────────────────────────────
  const profilePage = {
    "@type": "ProfilePage",
    "@id": `${base}/#profilepage`,
    url: pageUrl || undefined,
    name: name ? `${name} — Portfolio` : (portfolio.title || undefined),
    description: description || undefined,
    mainEntity: { "@id": personId },
    ...(logoAbsUrl
      ? { image: { "@type": "ImageObject", url: logoAbsUrl, width: 1200, height: 630 } }
      : {}),
    dateModified: portfolio.updatedAt
      ? new Date(portfolio.updatedAt).toISOString()
      : undefined,
  };

  // ── Projects ─────────────────────────────────────────────────
  const projectItems = (Array.isArray(portfolio.projects) ? portfolio.projects : []).filter(
    (p) => p.title
  );
  const projectGraph = [];
  if (projectItems.length) {
    const itemList = {
      "@type": "ItemList",
      "@id": `${base}/#projects`,
      name: "Projects",
      itemListElement: projectItems.map((proj, idx) => {
        const projId = `${base}/#project-${idx}`;
        const creativeWork = {
          "@type": "CreativeWork",
          "@id": projId,
          name: trimStr(proj.title),
          description: trimStr(proj.description) || undefined,
          ...(proj.thumbnail
            ? { image: { "@type": "ImageObject", url: absUrl(proj.thumbnail || proj.image, base) } }
            : {}),
          ...(proj.liveUrl || proj.link || proj.url
            ? { url: absUrl(proj.liveUrl || proj.link || proj.url, base) }
            : {}),
          ...(proj.githubUrl ? { codeRepository: absUrl(proj.githubUrl, base) } : {}),
          author: { "@id": personId },
          dateCreated: isoDate(proj.startDate),
          dateModified: isoDate(proj.endDate),
          keywords: (proj.tags || []).join(", ") || undefined,
        };
        projectGraph.push(creativeWork);
        return { "@type": "ListItem", position: idx + 1, item: { "@id": projId } };
      }),
    };
    projectGraph.unshift(itemList);
  }

  // ── Publications ─────────────────────────────────────────────
  const publicationItems = (
    Array.isArray(portfolio.publications) ? portfolio.publications : []
  ).filter((p) => p.title);
  const pubGraph = publicationItems.map((pub, idx) => ({
    "@type": "Article",
    "@id": `${base}/#publication-${idx}`,
    headline: trimStr(pub.title),
    description: trimStr(pub.description) || undefined,
    datePublished: isoDate(pub.date),
    author: { "@id": personId },
    publisher: pub.publisher
      ? { "@type": "Organization", name: trimStr(pub.publisher) }
      : undefined,
    url: absUrl(pub.url, base) || undefined,
    image: pub.thumbnail ? { "@type": "ImageObject", url: absUrl(pub.thumbnail, base) } : undefined,
  }));

  // ── Testimonials → Review ─────────────────────────────────────
  const testimonialItems = (
    Array.isArray(portfolio.testimonials) ? portfolio.testimonials : []
  ).filter((t) => t.message);
  if (testimonialItems.length) {
    person.review = testimonialItems.map((t) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: trimStr(t.name) || "Anonymous",
        jobTitle: trimStr(t.role) || undefined,
      },
      reviewBody: trimStr(t.message),
      ...(t.rating ? { reviewRating: { "@type": "Rating", ratingValue: t.rating, bestRating: 5 } } : {}),
    }));
  }

  // ── Certifications → hasCredential ────────────────────────────
  const certItems = (
    Array.isArray(portfolio.certifications) ? portfolio.certifications : []
  ).filter((c) => c.title);
  if (certItems.length) {
    person.hasCredential = certItems.map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: trimStr(c.title),
      credentialCategory: trimStr(c.issuer) || undefined,
      dateCreated: isoDate(c.issueDate),
      expires: isoDate(c.expiryDate),
      url: absUrl(c.credentialUrl, base) || undefined,
    }));
  }

  // ── Final graph ───────────────────────────────────────────────
  return [person, webSite, profilePage, ...projectGraph, ...pubGraph].filter(Boolean);
}

/** Serialize the graph as a JSON-LD string. */
export function buildJsonLd(portfolio, pageUrl, logoUrl) {
  const graph = buildPortfolioSchemaOrg(portfolio, pageUrl, logoUrl);
  if (!graph.length) return null;
  // Injected raw into a <script> tag — user text must not be able to close it.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
