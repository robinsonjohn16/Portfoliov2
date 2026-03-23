import mongoose from "mongoose";

/**
 * Raw analytics event (one per page view / action).
 * Worker writes here; dashboard does NOT query this (use analytics-daily).
 * Retention: consider TTL or cron to delete events older than 30–90 days.
 */
const analyticsEventSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
      index: true,
    },
    /** Page path (e.g. "/" or "/portfolio/slug") */
    path: { type: String, default: "/", index: true },
    /** Event type: page_view, click_contact, etc. */
    event: { type: String, default: "page_view", index: true },
    /** Resolved from Domain lookup in worker */
    host: { type: String, default: "" },
    referrer: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    /** Optional: country from geo in worker */
    country: { type: String, default: "" },
    /** For unique visitor approximation (hash of ip + ua or cookie) */
    visitorKey: { type: String, default: "", index: true },
  },
  {
    timestamps: true,
    strict: true,
  }
);

analyticsEventSchema.index({ portfolioId: 1, createdAt: -1 });
// Optional: add TTL in MongoDB to auto-delete old raw events, e.g. db.analyticsevents.createIndex({ createdAt: 1 }, { expireAfterSeconds: 7776000 })

export const AnalyticsEvent =
  mongoose.models?.AnalyticsEvent ||
  mongoose.model("AnalyticsEvent", analyticsEventSchema);
