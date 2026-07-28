import connectDB from "@/lib/db";
import { SysConfig } from "@/models/sysconfig.model";

/** Known settings — DB is source of truth; these seed missing keys + provide fallbacks. */
export const SYSCONFIG_DEFAULTS = Object.freeze({
  trial_days: {
    value: (() => {
      const raw = parseInt(process.env.TRIAL_DAYS, 10);
      return Number.isFinite(raw) && raw > 0 ? raw : 7;
    })(),
    type: "number",
    label: "Free trial length (days)",
    description:
      "How many days a new signup gets on the free trial. Changing this does not alter existing users’ trial end dates.",
    group: "trial",
  },
  trial_expiring_days: {
    value: 2,
    type: "number",
    label: "Trial expiring email window (days)",
    description:
      "Send “trial ending soon” emails when fewer than this many days remain.",
    group: "trial",
  },
});

const CACHE_TTL_MS = 60_000;
const cache = new Map(); // key → { value, expiresAt }

function coerce(value, type) {
  if (type === "number") {
    const n = typeof value === "number" ? value : parseInt(String(value), 10);
    return Number.isFinite(n) ? n : null;
  }
  if (type === "boolean") {
    if (typeof value === "boolean") return value;
    const s = String(value).toLowerCase();
    if (s === "true" || s === "1") return true;
    if (s === "false" || s === "0") return false;
    return null;
  }
  return value == null ? "" : String(value);
}

function fallback(key) {
  return SYSCONFIG_DEFAULTS[key]?.value ?? null;
}

export function clearSysConfigCache(key) {
  if (key) cache.delete(key);
  else cache.clear();
}

/** Ensure every known default exists as a row. */
export async function ensureSysConfigDefaults() {
  await connectDB();
  const ops = Object.entries(SYSCONFIG_DEFAULTS).map(([key, meta]) =>
    SysConfig.updateOne(
      { key },
      {
        $setOnInsert: {
          key,
          value: meta.value,
          type: meta.type,
          label: meta.label,
          description: meta.description,
          group: meta.group,
        },
      },
      { upsert: true }
    )
  );
  await Promise.all(ops);
}

export async function getSysConfig(key) {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;

  try {
    await connectDB();
    let doc = await SysConfig.findOne({ key }).lean();
    if (!doc && SYSCONFIG_DEFAULTS[key]) {
      await ensureSysConfigDefaults();
      doc = await SysConfig.findOne({ key }).lean();
    }
    const type = doc?.type || SYSCONFIG_DEFAULTS[key]?.type || "string";
    const raw = doc?.value ?? fallback(key);
    const value = coerce(raw, type);
    const resolved = value == null ? fallback(key) : value;
    cache.set(key, { value: resolved, expiresAt: Date.now() + CACHE_TTL_MS });
    return resolved;
  } catch (err) {
    console.error(`[sysconfig] get ${key}:`, err);
    return fallback(key);
  }
}

export async function getTrialDays() {
  const n = await getSysConfig("trial_days");
  return Number.isFinite(n) && n > 0 ? n : 7;
}

export async function getTrialExpiringDays() {
  const n = await getSysConfig("trial_expiring_days");
  return Number.isFinite(n) && n > 0 ? n : 2;
}

export async function listSysConfigs() {
  await ensureSysConfigDefaults();
  const docs = await SysConfig.find({}).sort({ group: 1, key: 1 }).lean();
  const byKey = new Map(docs.map((d) => [d.key, d]));

  // Prefer known keys (stable order + metadata), then any extra custom keys
  const known = Object.keys(SYSCONFIG_DEFAULTS).map((key) => {
    const def = SYSCONFIG_DEFAULTS[key];
    const doc = byKey.get(key);
    byKey.delete(key);
    const type = doc?.type || def.type;
    return {
      key,
      value: coerce(doc?.value ?? def.value, type),
      type,
      label: doc?.label || def.label,
      description: doc?.description || def.description,
      group: doc?.group || def.group,
      updatedAt: doc?.updatedAt ?? null,
    };
  });

  const extras = [...byKey.values()].map((doc) => ({
    key: doc.key,
    value: coerce(doc.value, doc.type || "string"),
    type: doc.type || "string",
    label: doc.label || doc.key,
    description: doc.description || "",
    group: doc.group || "general",
    updatedAt: doc.updatedAt ?? null,
  }));

  return [...known, ...extras];
}

export async function setSysConfig(key, rawValue) {
  const def = SYSCONFIG_DEFAULTS[key];
  await connectDB();
  const existing = await SysConfig.findOne({ key }).lean();
  const type = existing?.type || def?.type || "string";
  const value = coerce(rawValue, type);
  if (value == null) {
    throw new Error(`Invalid value for ${key}`);
  }
  if (type === "number" && value < 1) {
    throw new Error(`${key} must be at least 1`);
  }

  const doc = await SysConfig.findOneAndUpdate(
    { key },
    {
      $set: {
        value,
        type,
        label: existing?.label || def?.label || key,
        description: existing?.description || def?.description || "",
        group: existing?.group || def?.group || "general",
      },
      $setOnInsert: { key },
    },
    { upsert: true, new: true }
  ).lean();

  clearSysConfigCache(key);
  return {
    key: doc.key,
    value: coerce(doc.value, type),
    type,
    label: doc.label,
    description: doc.description,
    group: doc.group,
    updatedAt: doc.updatedAt,
  };
}
