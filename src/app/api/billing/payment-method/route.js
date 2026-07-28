import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { getRazorpay } from "@/lib/razorpay";

/**
 * GET — display card summary (never returns PAN/CVC).
 * Tries Razorpay subscription → card last4 when available.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("name paymentMethod subscription payment packageId")
      .populate("packageId", "slug isTrial")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let method = user.paymentMethod
      ? {
          brand: user.paymentMethod.brand || null,
          last4: user.paymentMethod.last4 || null,
          expMonth: user.paymentMethod.expMonth || null,
          expYear: user.paymentMethod.expYear || null,
        }
      : null;

    const subId = user.subscription?.razorpaySubscriptionId;
    if (subId && (!method?.last4)) {
      try {
        const rzp = getRazorpay();
        const sub = await rzp.subscriptions.fetch(subId);
        // Razorpay may expose card on customer / payment method depending on plan
        const card =
          sub?.card ||
          sub?.payment_method?.card ||
          null;
        if (card?.last4) {
          method = {
            brand: (card.network || card.type || "Card").toString(),
            last4: String(card.last4),
            expMonth: card.expiry_month ? Number(card.expiry_month) : null,
            expYear: card.expiry_year ? Number(card.expiry_year) : null,
          };
          await User.findByIdAndUpdate(session.user.id, {
            paymentMethod: { ...method, updatedAt: new Date() },
          });
        }
      } catch (rzpErr) {
        console.warn("[billing/payment-method] Razorpay fetch skipped:", rzpErr?.message);
      }
    }

    const pkg = user.packageId;
    const isTrial = pkg?.isTrial === true;
    const hasPaid =
      (!isTrial && (user.subscription?.status === "active" || !!user.payment?.paidAt)) ||
      (!!method?.last4);

    return NextResponse.json({
      paymentMethod: method,
      hasPaidMethod: hasPaid && !isTrial,
      cardholder: user.name || "",
      managedBy: "razorpay",
    });
  } catch (err) {
    console.error("[billing/payment-method GET]", err);
    return NextResponse.json({ error: "Failed to load payment method" }, { status: 500 });
  }
}
