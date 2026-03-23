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
