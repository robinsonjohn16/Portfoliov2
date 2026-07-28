import mongoose from "mongoose";

/**
 * Pre-aggregated daily stats per portfolio. Dashboard reads only from this.
 * One document per (portfolioId, date). Worker upserts while processing events.
 */
const analyticsDailySchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
      index: true,
    },
    /** Date only (YYYY-MM-DD) */
    date: { type: String, required: true, index: true },
    views: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    /** Map of path -> count for top pages */
    pageCounts: { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Map of referrer (domain or "direct") -> count */
    referrerCounts: { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Device breakdown counts */
    deviceCounts: {
      desktop: { type: Number, default: 0 },
      mobile:  { type: Number, default: 0 },
      tablet:  { type: Number, default: 0 },
    },
    /** ISO 3166-1 alpha-2 country code → count (from CF-IPCountry header) */
    countryCounts:  { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Hour of day (0–23 as string key) → count (UTC) */
    hourCounts:     { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Browser name → count (Chrome, Firefox, Safari, Edge, Opera, Other) */
    browserCounts:  { type: mongoose.Schema.Types.Mixed, default: {} },
    /** Customer-useful conversion actions (contact, resume, project, service, form). */
    eventCounts: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    strict: true,
  }
);

analyticsDailySchema.index({ portfolioId: 1, date: 1 }, { unique: true });

export const AnalyticsDaily =
  mongoose.models?.AnalyticsDaily ||
  mongoose.model("AnalyticsDaily", analyticsDailySchema);
