/**
 * Company logo lookup with provider fallback:
 *   brandfetch → logo.dev → companyenrich.com
 *
 * When a provider returns HTTP 429 (or 403), it is marked rate-limited in Redis
 * for five minutes and the next provider is tried.
 */
import { getRedis } from "./redis";

/** Logo.dev industry filter for colleges / universities (see logo.dev/search/categories/college). */
export const LOGO_DEV_COLLEGE_INDUSTRY = "college";

export const LOGO_PROVIDERS = ["brandfetch", "logodev", "companyenrich"];

const RATE_LIMIT_TTL_SEC = 5 * 60;
const CACHE_TTL_SEC = 7 * 24 * 60 * 60;

const inMemoryRateLimits = new Map();
const inMemoryCache = new Map();

function rateLimitKey(provider) {
  return `logo:ratelimit:${provider}`;
}

function cacheKey(normalized) {
  return `logo:cache:${normalized}`;
}

function normalizeCacheInput(company, domain) {
  const parts = [company?.trim().toLowerCase(), domain?.trim().toLowerCase()].filter(Boolean);
  return parts.join("|") || "";
}

export function isDomain(value) {
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(String(value || "").trim());
}

export function normalizeDomain(input) {
  const value = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0];

  return value || null;
}

/** Best-effort domain guess from a company or school name. */
export function guessDomainFromName(name) {
  const cleaned = String(name || "")
    .toLowerCase()
    .replace(/\b(university|college|institute|inc|llc|ltd|corp|corporation|company|co|gmbh|plc|group|holdings)\b\.?/gi, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return null;

  const slug = cleaned.split(" ").filter(Boolean)[0];
  return slug ? `${slug}.com` : null;
}

/** Best-effort .edu domain guess from a school or university name. */
export function guessEducationDomainFromName(name) {
  const raw = String(name || "").trim();
  if (!raw) return null;

  if (isDomain(raw)) {
    return normalizeDomain(raw);
  }

  const lower = raw.toLowerCase();
  const cleaned = lower
    .replace(/\b(the|of|at|in|and)\b/gi, " ")
    .replace(/\b(university|college|institute|school|academy|campus)\b/gi, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return null;

  const words = cleaned.split(" ").filter(Boolean);
  if (!words.length) return null;

  if (words.length === 1) {
    return `${words[0]}.edu`;
  }

  // e.g. "texas austin" → utaustin.edu is unreliable; first token is a reasonable guess.
  return `${words[0]}.edu`;
}

export function resolveEducationLookupInput({ institution = "", domain = "" } = {}) {
  const trimmedInstitution = String(institution || "").trim();
  const trimmedDomain = String(domain || "").trim();

  if (trimmedDomain) {
    const normalized = normalizeDomain(trimmedDomain);
    if (!normalized) return null;
    return { institution: trimmedInstitution || normalized, domain: normalized };
  }

  if (!trimmedInstitution) return null;

  if (isDomain(trimmedInstitution)) {
    const normalized = normalizeDomain(trimmedInstitution);
    return { institution: normalized, domain: normalized };
  }

  const guessed = guessEducationDomainFromName(trimmedInstitution);
  if (!guessed) return null;
  return { institution: trimmedInstitution, domain: guessed };
}

export function resolveLookupInput({ company = "", domain = "" } = {}) {
  const trimmedCompany = String(company || "").trim();
  const trimmedDomain = String(domain || "").trim();

  if (trimmedDomain) {
    const normalized = normalizeDomain(trimmedDomain);
    if (!normalized) return null;
    return { company: trimmedCompany || normalized, domain: normalized };
  }

  if (!trimmedCompany) return null;

  if (isDomain(trimmedCompany)) {
    const normalized = normalizeDomain(trimmedCompany);
    return { company: normalized, domain: normalized };
  }

  const guessed = guessDomainFromName(trimmedCompany);
  if (!guessed) return null;
  return { company: trimmedCompany, domain: guessed };
}

async function isProviderRateLimited(provider) {
  const now = Date.now();
  const mem = inMemoryRateLimits.get(provider);
  if (mem && mem > now) return true;
  if (mem && mem <= now) inMemoryRateLimits.delete(provider);

  const redis = getRedis();
  if (!redis) return false;

  try {
    const hit = await redis.get(rateLimitKey(provider));
    return Boolean(hit);
  } catch {
    return false;
  }
}

async function markProviderRateLimited(provider) {
  const expiresAt = Date.now() + RATE_LIMIT_TTL_SEC * 1000;
  inMemoryRateLimits.set(provider, expiresAt);

  const redis = getRedis();
  if (!redis) return;

  try {
    await redis.set(rateLimitKey(provider), "1", { ex: RATE_LIMIT_TTL_SEC });
  } catch {
    // Non-fatal — in-memory flag still applies for this instance.
  }
}

async function readCache(key) {
  const mem = inMemoryCache.get(key);
  if (mem && mem.expiresAt > Date.now()) return mem.value;
  if (mem) inMemoryCache.delete(key);

  const redis = getRedis();
  if (!redis) return null;

  try {
    const raw = await redis.get(cacheKey(key));
    if (!raw) return null;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw);
      } catch {
        return { url: raw };
      }
    }
    return raw;
  } catch {
    return null;
  }
}

async function writeCache(key, value) {
  inMemoryCache.set(key, {
    value,
    expiresAt: Date.now() + CACHE_TTL_SEC * 1000,
  });

  const redis = getRedis();
  if (!redis) return;

  try {
    await redis.set(cacheKey(key), value, { ex: CACHE_TTL_SEC });
  } catch {
    // Ignore cache write failures.
  }
}

function getReferer() {
  return process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_MAIN_DOMAIN
    ? `https://${String(process.env.NEXT_PUBLIC_MAIN_DOMAIN || "localhost:3000").replace(/^https?:\/\//, "")}`
    : "https://localhost:3000";
}

function buildBrandfetchUrl(domain) {
  const clientId = process.env.BRANDFETCH_CLIENT_ID?.trim();
  if (!clientId || !domain) return null;

  const params = new URLSearchParams({ c: clientId });
  return `https://cdn.brandfetch.io/domain/${encodeURIComponent(domain)}/icon.png?${params}`;
}

function buildLogoDevUrl({ domain, company }) {
  const token = process.env.LOGO_DEV_PUBLISHABLE_KEY?.trim();
  if (!token) return null;

  const params = new URLSearchParams({
    token,
    size: "128",
    format: "png",
    fallback: "404",
  });

  if (domain) {
    return `https://img.logo.dev/${encodeURIComponent(domain)}?${params}`;
  }

  if (company) {
    return `https://img.logo.dev/name/${encodeURIComponent(company)}?${params}`;
  }

  return null;
}

function isLogoDevImageUrl(url) {
  return String(url || "").includes("img.logo.dev/");
}

function isEducationDomain(domain) {
  const d = String(domain || "").toLowerCase();
  if (!d) return false;
  if (d.endsWith(".edu")) return true;
  return /\.(edu|ac)\.[a-z]{2,}$/.test(d);
}

function educationDomainScore(domain) {
  const d = String(domain || "").toLowerCase();
  if (/\.edu$/i.test(d) && !/\.(edu|ac)\.[a-z]{2,}$/i.test(d)) return 100;
  if (/\.edu\.[a-z]{2,}$/i.test(d)) return 80;
  if (/\.ac\.[a-z]{2,}$/i.test(d)) return 70;
  return 0;
}

function pickCollegeSearchHit(hits) {
  if (!Array.isArray(hits) || !hits.length) return null;

  const eduHits = hits.filter((hit) => isEducationDomain(hit?.domain));
  if (!eduHits.length) return null;

  eduHits.sort(
    (a, b) => educationDomainScore(b.domain) - educationDomainScore(a.domain)
  );
  return eduHits[0];
}

function classifyLogoProbeResponse(response) {
  if (response.status === 429 || response.status === 403) {
    return { ok: false, rateLimited: true, status: response.status };
  }

  const contentType = response.headers.get("content-type") || "";

  if (response.ok && contentType.startsWith("image/")) {
    return { ok: true, status: response.status };
  }

  if (response.status === 404) {
    return { ok: false, rateLimited: false, status: 404 };
  }

  return { ok: false, rateLimited: false, status: response.status };
}

async function probeLogoUrl(url) {
  const referer = getReferer();
  const headers = {
    Referer: referer,
    "User-Agent": "Portfolify/1.0 (+company-logo-lookup)",
  };

  try {
    let response = await fetch(url, {
      method: "HEAD",
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (response.status === 405 || response.status === 501) {
      response = await fetch(url, {
        method: "GET",
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
      });
    }

    let probe = classifyLogoProbeResponse(response);

    // Logo.dev returns 404 on HEAD even when GET would return the image.
    if (!probe.ok && isLogoDevImageUrl(url) && probe.status === 404) {
      response = await fetch(url, {
        method: "GET",
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(8000),
      });
      probe = classifyLogoProbeResponse(response);
    }

    return probe;
  } catch {
    return { ok: false, rateLimited: false, status: 0 };
  }
}

function buildCompanyEnrichUrl(domain) {
  if (!domain) return null;
  return `https://api.companyenrich.com/logo/${encodeURIComponent(domain)}`;
}

function providerCandidates({ domain, company }) {
  return {
    brandfetch: buildBrandfetchUrl(domain),
    logodev: buildLogoDevUrl({ domain, company }) || buildLogoDevUrl({ company, domain: null }),
    companyenrich: buildCompanyEnrichUrl(domain),
  };
}

async function orderedProviders() {
  const available = [];

  for (const provider of LOGO_PROVIDERS) {
    if (await isProviderRateLimited(provider)) continue;

    if (provider === "brandfetch" && !process.env.BRANDFETCH_CLIENT_ID?.trim()) continue;
    if (provider === "logodev" && !process.env.LOGO_DEV_PUBLISHABLE_KEY?.trim()) continue;

    available.push(provider);
  }

  // Final fallback: companyenrich when configured providers are rate-limited.
  if (!available.includes("companyenrich") && !(await isProviderRateLimited("companyenrich"))) {
    available.push("companyenrich");
  }

  return available;
}

async function searchLogoDevCollege({ query, strategy = "match", industry = LOGO_DEV_COLLEGE_INDUSTRY } = {}) {
  const secret = process.env.LOGO_DEV_SECRET_KEY?.trim();
  const q = String(query || "").trim();
  if (!secret || !q) return null;

  if (await isProviderRateLimited("logodev")) return null;

  const industries = industry ? [industry, ""] : [""];

  for (const currentIndustry of industries) {
    const params = new URLSearchParams({ q, strategy });
    if (currentIndustry) params.set("industry", currentIndustry);

    try {
      const response = await fetch(`https://api.logo.dev/search?${params}`, {
        headers: {
          Authorization: `Bearer ${secret}`,
          "User-Agent": "Portfolify/1.0 (+education-logo-lookup)",
        },
        signal: AbortSignal.timeout(8000),
      });

      if (response.status === 429 || response.status === 403) {
        await markProviderRateLimited("logodev");
        return null;
      }

      if (!response.ok) continue;

      const data = await response.json();
      const hits = Array.isArray(data) ? data : data?.results || data?.data || [];
      const first = pickCollegeSearchHit(hits);
      if (!first) continue;

      const domain = first.domain ? normalizeDomain(first.domain) : null;
      const url = domain ? buildLogoDevUrl({ domain }) : null;

      if (!url) continue;

      return { url, domain, name: first.name || q };
    } catch {
      continue;
    }
  }

  return null;
}

/**
 * Resolve a school / university logo via Logo.dev only (college category search + .edu domain).
 *
 * @returns {Promise<{ url: string, provider: string, domain: string } | null>}
 */
export async function resolveEducationLogo({ institution = "", domain = "" } = {}) {
  const lookup = resolveEducationLookupInput({ institution, domain });
  if (!lookup) return null;

  const cacheId = `edu:${normalizeCacheInput(lookup.institution, lookup.domain)}`;
  const cached = await readCache(cacheId);
  if (cached?.url) return cached;

  if (!process.env.LOGO_DEV_PUBLISHABLE_KEY?.trim()) return null;

  const publishableKey = process.env.LOGO_DEV_PUBLISHABLE_KEY.trim();
  if (!publishableKey.startsWith("pk_")) {
    console.warn(
      "[resolveEducationLogo] LOGO_DEV_PUBLISHABLE_KEY must start with pk_. Get it from https://www.logo.dev/dashboard"
    );
  }

  if (lookup.institution) {
    const searchQueries = [lookup.institution];
    const hasSchoolWord = /\b(university|college|institute|school|academy)\b/i.test(
      lookup.institution
    );
    if (!hasSchoolWord && lookup.institution.length > 6) {
      searchQueries.push(`${lookup.institution} university`);
    }

    for (const query of searchQueries) {
      const searchHit = await searchLogoDevCollege({ query });
      if (!searchHit?.url) continue;

      const probe = await probeLogoUrl(searchHit.url);
      if (probe.ok) {
        const result = {
          url: searchHit.url,
          provider: "logodev",
          domain: searchHit.domain || lookup.domain,
        };
        await writeCache(cacheId, result);
        return result;
      }
    }
  }

  if (lookup.domain) {
    const url = buildLogoDevUrl({ domain: lookup.domain });
    if (url) {
      const probe = await probeLogoUrl(url);
      if (probe.ok) {
        const result = { url, provider: "logodev", domain: lookup.domain };
        await writeCache(cacheId, result);
        return result;
      }
    }

    // Domain guess failed — try Logo.dev name lookup as last resort.
    const nameUrl = buildLogoDevUrl({ company: lookup.institution });
    if (nameUrl) {
      const probe = await probeLogoUrl(nameUrl);
      if (probe.ok) {
        const result = {
          url: nameUrl,
          provider: "logodev",
          domain: lookup.domain,
        };
        await writeCache(cacheId, result);
        return result;
      }
    }
  }

  return null;
}

/**
 * Resolve a company logo URL using the provider fallback chain.
 *
 * @returns {Promise<{ url: string, provider: string, domain: string } | null>}
 */
export async function resolveCompanyLogo({ company = "", domain = "" } = {}) {
  const lookup = resolveLookupInput({ company, domain });
  if (!lookup?.domain) return null;

  const cacheId = normalizeCacheInput(lookup.company, lookup.domain);
  const cached = await readCache(cacheId);
  if (cached?.url) return cached;

  const urls = providerCandidates(lookup);
  const providers = await orderedProviders();

  for (const provider of providers) {
    const url = urls[provider];
    if (!url) continue;

    const probe = await probeLogoUrl(url);

    if (probe.rateLimited) {
      await markProviderRateLimited(provider);
      continue;
    }

    if (probe.ok) {
      const result = { url, provider, domain: lookup.domain };
      await writeCache(cacheId, result);
      return result;
    }
  }

  return null;
}
