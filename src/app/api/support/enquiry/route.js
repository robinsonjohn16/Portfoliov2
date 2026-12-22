import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";
import { APP_CONFIG } from "@/lib/config";
import { checkRateLimit, getClientIp } from "@/lib/api-helpers";

const SUPPORT_EMAIL =
  process.env.SUPPORT_EMAIL ||
  `support@${APP_CONFIG.brandDomain || "portfolify.io"}`;

/**
 * POST /api/support/enquiry — Studio / enterprise form → support inbox
 */
export async function POST(request) {
  try {
    // Public, and it emails an address the caller picks.
    if (!checkRateLimit(`enquiry:${getClientIp(request.headers)}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many enquiries. Please try again later." }, { status: 429 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const seats = String(body.seats ?? "").trim().slice(0, 40);
    const need = String(body.need ?? "").trim().slice(0, 4000);

    if (!email || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      return NextResponse.json({ error: "Add a valid work email so we can reply." }, { status: 400 });
    }

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      return NextResponse.json(
        { error: "Email is not configured. Please email support directly." },
        { status: 503 }
      );
    }

    const session = await getServerSession(authOptions);
    const fromUser = session?.user?.email
      ? `Logged-in user: ${session.user.email} (${session.user.name || "—"})`
      : "Not signed in";

    const app = APP_CONFIG.appName || "Portfolify";
    const subject = `[${app}] Studio / enterprise enquiry`;
    const html = `
      <h2>Studio / enterprise enquiry</h2>
      <p><strong>Work email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Seats needed:</strong> ${escapeHtml(seats || "—")}</p>
      <p><strong>Needs:</strong></p>
      <pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(need || "—")}</pre>
      <hr />
      <p style="color:#666;font-size:13px">${escapeHtml(fromUser)}</p>
    `;

    await sendMail({
      to: SUPPORT_EMAIL,
      subject,
      html,
      replyTo: email,
    });

    try {
      await sendMail({
        to: email,
        subject: `We received your enquiry — ${app}`,
        html: `
          <p>Thanks for reaching out.</p>
          <p>Our team will reply to <strong>${escapeHtml(email)}</strong> shortly about seats and Studio options.</p>
          <p>— ${escapeHtml(app)} support</p>
        `,
      });
    } catch (_) {
      /* confirmation is best-effort */
    }

    return NextResponse.json({ success: true, message: "Enquiry sent. We'll reply by email." });
  } catch (err) {
    console.error("[support/enquiry POST]", err);
    return NextResponse.json(
      { error: "Could not send enquiry. Try again or email support." },
      { status: 500 }
    );
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
