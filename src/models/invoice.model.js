import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    razorpayPaymentId:      { type: String, default: null },
    razorpayOrderId:        { type: String, default: null },
    razorpaySubscriptionId: { type: String, default: null },
    // Amount in paise (INR smallest unit). e.g. 66400 = ₹664
    amount:   { type: Number, required: true },
    currency: { type: String, default: "INR" },
    planId:   { type: String, required: true },
    period:   { type: String, enum: ["1m", "3m", "6m", "12m"], required: true },
    status:   { type: String, enum: ["paid", "refunded", "failed"], default: "paid" },
    paidAt:   { type: Date, required: true },
    description: { type: String, default: "" },
    // Snapshot of user info at payment time
    userName:  { type: String, default: "" },
    userEmail: { type: String, default: "" },
  },
  { timestamps: true }
);

invoiceSchema.index({ userId: 1, paidAt: -1 });
invoiceSchema.index({ razorpayPaymentId: 1 });

export const Invoice =
  mongoose.models?.Invoice || mongoose.model("Invoice", invoiceSchema);
