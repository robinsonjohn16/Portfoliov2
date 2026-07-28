const normalizeString = (value, fallback) => {
  if (typeof value === "string" && value.trim()) return value.trim();
  return fallback;
};

const normalizeHost = (value, fallback) =>
  normalizeString(value, fallback).toLowerCase();

const DEFAULT_MAIN_DOMAIN = "localhost:3000";

const mainDomain = normalizeHost(
  process.env.NEXT_PUBLIC_MAIN_DOMAIN || process.env.NEXT_PUBLIC_ROOT_DOMAIN,
  DEFAULT_MAIN_DOMAIN
);

const rootDomain = normalizeHost(
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN,
  DEFAULT_MAIN_DOMAIN
);

const brandDomain = normalizeHost(
  process.env.NEXT_PUBLIC_BRAND_DOMAIN || rootDomain,
  rootDomain
);

const appName = normalizeString(process.env.NEXT_PUBLIC_APP_NAME, "portfolify.io");
const appVersion = normalizeString(process.env.NEXT_PUBLIC_APP_VERSION, "2.0");
const storagePrefix = normalizeHost(
  process.env.NEXT_PUBLIC_STORAGE_PREFIX || appName,
  "portfolify"
)
  .replace(/\s+/g, "-")
  .replace(/[^a-z0-9-_]/g, "");

/**
 * Fallback trial length when DB sysconfig is unavailable.
 * Prefer `getTrialDays()` from `@/lib/sysconfig` (SysConfig.trial_days) at runtime.
 * TRIAL_DAYS env still seeds the DB default on first boot.
 */
export const TRIAL_DAYS = (() => {
  const raw = parseInt(process.env.TRIAL_DAYS, 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 7;
})();

export const APP_CONFIG = Object.freeze({
  appName,
  appVersion,
  mainDomain,
  rootDomain,
  brandDomain,
  storagePrefix,
});

export const STORAGE_KEYS = Object.freeze({
  user: `${storagePrefix}_user`,
  builderInitial: `${storagePrefix}_builder_initial`,
  pendingPortfolio: `${storagePrefix}_pending_portfolio`,
  portfolios: `${storagePrefix}_portfolios`,
});
