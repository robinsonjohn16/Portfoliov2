import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import crypto from "crypto";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { Invoice } from "@/models/invoice.model";
import { PLAN_PRICES, planLabel, generateInvoiceNumber } from "@/lib/razorpay";
import { sendPaymentConfirmationEmail } from "@/lib/emails";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "Razorpay not configured" }, { status: 503 });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planId,
      billing,
    } = await req.json();

    // Verify HMAC signature
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    await connectDB();

    // Find or fall back to any paid package
    let pkg = null;
    if (planId) {
      pkg = await Package.findOne({
        $or: [{ machineName: planId }, { slug: "paid" }],
      }).lean();
    }
    if (!pkg) {
      pkg = await Package.findOne({ slug: "paid" }).lean();
    }

    const periodEnd = billing === "yearly"
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30  * 24 * 60 * 60 * 1000);

    // Update user subscription
    const updatedUser = await User.findByIdAndUpdate(
      session.user.id,
      {
        packageId:    pkg?._id ?? null,
        trialEndsAt:  periodEnd,
        "payment.razorpayOrderId":   razorpay_order_id,
        "payment.razorpayPaymentId": razorpay_payment_id,
        "payment.planId":            planId,
        "payment.billing":           billing,
        "payment.paidAt":            new Date(),
        "subscription.status":             "active",
        "subscription.planId":             planId,
        "subscription.billing":            billing,
        "subscription.currentPeriodEnd":   periodEnd,
        "subscription.cancelAtPeriodEnd":  false,
      },
      { new: true }
    ).select("name email").lean();

    // Deduplicate: don't create two invoices for the same payment
    const exists = await Invoice.exists({ razorpayPaymentId: razorpay_payment_id });
    if (!exists) {
      const amount = PLAN_PRICES[planId]?.[billing] ?? 0;
      const invoice = await Invoice.create({
        userId:            session.user.id,
        invoiceNumber:     generateInvoiceNumber(),
        razorpayPaymentId: razorpay_payment_id,
        razorpayOrderId:   razorpay_order_id,
        amount,
        currency:          "INR",
        planId,
        billing,
        status:            "paid",
        paidAt:            new Date(),
        description:       planLabel(planId, billing),
        userName:          updatedUser?.name  ?? session.user.name  ?? "",
        userEmail:         updatedUser?.email ?? session.user.email ?? "",
      });

      sendPaymentConfirmationEmail(invoice).catch((e) =>
        console.warn("[razorpay/verify] Email failed:", e.message)
      );
    }

    return NextResponse.json({ success: true, plan: planId, billing });
  } catch (err) {
    console.error("[razorpay/verify]", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
