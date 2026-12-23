import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { sendMail } from "@/lib/mailer";
import { APP_CONFIG } from "@/lib/config";
import { escapeHtml } from "@/lib/email-templates";
import { checkRateLimit, isPlainEmail } from "@/lib/api-helpers";

function isPaidUser(user) {
  const pkg = user.packageId;
  if (!pkg || pkg.isTrial) return false;
  if (user.subscription?.status === "active") return true;
  if (user.payment?.paidAt) return true;
  // Named paid packages (slug !== free)
  if (pkg.slug && pkg.slug !== "free" && !pkg.isTrial) return true;
  return false;
}

// GET /api/analytics/report-schedule
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("email analyticsReport subscription payment packageId")
      .populate("packageId", "slug isTrial")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const paid = isPaidUser(user);
    const report = user.analyticsReport || {};

    return NextResponse.json({
      paid,
      schedule: {
        enabled: Boolean(report.enabled),
        email: report.email || user.email || "",
        cadence: report.cadence === "monthly" ? "monthly" : report.cadence === "weekly" ? "weekly" : "weekly",
        lastSentAt: report.lastSentAt || null,
      },
    });
  } catch (err) {
    console.error("[analytics/report-schedule GET]", err);
    return NextResponse.json({ error: "Failed to load schedule" }, { status: 500 });
  }
}

// PATCH /api/analytics/report-schedule — Pro+ only; weekly | monthly
export async function PATCH(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!checkRateLimit(`report-schedule:${session.user.id}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many changes. Please try again later." }, { status: 429 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("email name analyticsReport subscription payment packageId")
      .populate("packageId", "slug isTrial name");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!isPaidUser(user)) {
      return NextResponse.json(
        { error: "Email reports are available on paid plans. Upgrade to Pro to enable digests." },
        { status: 403 }
      );
    }

    const cadence = body.cadence === "monthly" ? "monthly" : "weekly";
    const email = String(body.email ?? user.email ?? "")
      .trim()
      .toLowerCase()
      .slice(0, 200);
    const enabled = body.enabled !== false;

    if (enabled && !isPlainEmail(email)) {
      return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
    }

    user.analyticsReport = {
      enabled,
      email,
      cadence,
      lastSentAt: user.analyticsReport?.lastSentAt || null,
    };
    await user.save();

    // Confirm schedule to the user (actual digests can be sent by a cron later)
    if (enabled && process.env.SMTP_HOST) {
      try {
        const app = APP_CONFIG.appName || "Portfolify";
        await sendMail({
          to: email,
          subject: `${app} analytics reports — ${cadence}`,
          html: `
            <p>Hi ${escapeHtml(user.name || "there")},</p>
            <p>Your portfolio analytics digest is set to <strong>${cadence}</strong> and will be sent to <strong>${escapeHtml(email)}</strong>.</p>
            <p>You can change or turn this off anytime in Dashboard → Analytics.</p>
            <p>— ${app}</p>
          `,
        });
      } catch (mailErr) {
        console.warn("[analytics/report-schedule] confirm mail failed:", mailErr?.message);
      }
    }

    return NextResponse.json({
      success: true,
      schedule: {
        enabled,
        email,
        cadence,
        lastSentAt: user.analyticsReport.lastSentAt,
      },
    });
  } catch (err) {
    console.error("[analytics/report-schedule PATCH]", err);
    return NextResponse.json({ error: "Failed to save schedule" }, { status: 500 });
  }
}
