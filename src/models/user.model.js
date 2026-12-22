import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    // Optional: only present for credential-based accounts
    password: {
      type: String,
      select: false,
      default: null,
    },
    // Sessions that signed in before this are no longer valid
    passwordChangedAt: {
      type: Date,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    phonecode: {
      type: String,
      default: null,
      trim: true,
      maxlength: [30, "Phone code cannot exceed 30 characters"],
    },
    phone: {
      type: String,
      default: null,
      trim: true,
      maxlength: [30, "Phone cannot exceed 30 characters"],
    },
    emailVerified: {
      type: Date,
      default: null,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Subscription: user is linked to one package (trial or paid)
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      default: null,
    },
    // When set, trial access ends at this date (for trial package users)
    trialEndsAt: {
      type: Date,
      default: null,
    },
    // Idempotency for trial lifecycle emails (cron)
    trialEmails: {
      expiringSentAt: { type: Date, default: null },
      expiredSentAt: { type: Date, default: null },
    },
    // AI wallet: tokens for AI features (e.g. resume parse). Default 50 = 5 free usages (10 tokens each).
    aiTokens: {
      type: Number,
      default: 50,
      min: 0,
    },

    // Last one-time payment record (filled by /api/payments/razorpay/verify)
    payment: {
      razorpayOrderId:   { type: String, default: null },
      razorpayPaymentId: { type: String, default: null },
      planId:            { type: String, default: null },
      // 1m | 3m | 6m | 12m
      period:            { type: String, default: null },
      paidAt:            { type: Date,   default: null },
    },

    // Recurring subscription (filled by webhook or subscription checkout)
    subscription: {
      razorpaySubscriptionId: { type: String, default: null },
      // active | cancelled | halted | pending | null
      status:             { type: String, default: null },
      planId:             { type: String, default: null },
      // 1m | 3m | 6m | 12m
      period:             { type: String, default: null },
      currentPeriodStart: { type: Date,   default: null },
      currentPeriodEnd:   { type: Date,   default: null },
      // true = access continues until period end, then stops
      cancelAtPeriodEnd:  { type: Boolean, default: false },
    },

    // Replaced subscriptions Razorpay has not confirmed as cancelled yet
    subscriptionsToCancel: { type: [String], default: undefined },

    // Invoice / tax details (user-editable)
    billingInfo: {
      company: { type: String, default: "", trim: true, maxlength: 200 },
      vat:     { type: String, default: "", trim: true, maxlength: 80 },
      address: { type: String, default: "", trim: true, maxlength: 500 },
      email:   { type: String, default: "", trim: true, maxlength: 200 },
    },

    // Display-only card summary from Razorpay (never store PAN/CVC)
    paymentMethod: {
      brand:    { type: String, default: null },
      last4:    { type: String, default: null },
      expMonth: { type: Number, default: null },
      expYear:  { type: Number, default: null },
      updatedAt:{ type: Date,   default: null },
    },

    // Analytics email digest — Pro+ only
    analyticsReport: {
      enabled:  { type: Boolean, default: false },
      email:    { type: String,  default: "", trim: true, maxlength: 200 },
      // weekly | monthly
      cadence:  { type: String,  enum: ["weekly", "monthly"], default: "weekly" },
      lastSentAt: { type: Date, default: null },
    },

    // Product tours the user has finished (ids from dashboard-tours)
    completedTours: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Explicit (MongoDB would create one for unique:true, but explicit is unambiguous)
userSchema.index({ email: 1 });
// Admin user-list queries filter by package and role frequently
userSchema.index({ packageId: 1 });
userSchema.index({ role: 1 });

export const User =
  mongoose.models?.User || mongoose.model("User", userSchema);
