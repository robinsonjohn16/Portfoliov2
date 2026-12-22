import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { VerificationToken } from "@/models/verification-token.model";
import { sendVerificationEmail } from "@/lib/emails";
import { checkRateLimit, getRateLimitIp } from "@/lib/api-helpers";

const CODE_TTL_MS = 15 * 60 * 1000;
// One fresh code per 30 seconds — stops accidental double-click spam and
// makes deliberate flooding tedious.
const RESEND_COOLDOWN_MS = 30 * 1000;

function generateSixDigitCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    if (
      !checkRateLimit(`resend:${getRateLimitIp(request.headers)}`, 20, 60 * 60 * 1000) ||
      !checkRateLimit(`resend:${String(email).trim().toLowerCase()}`, 10, 60 * 60 * 1000)
    ) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    // Always return success to prevent email enumeration
    if (!user || user.emailVerified) {
      return NextResponse.json({ success: true });
    }

    const existing = await VerificationToken.findOne({ userId: user._id }).sort({
      _id: -1,
    });

    if (existing) {
      const issuedAt = new Date(existing.expiresAt).getTime() - CODE_TTL_MS;
      const sinceLast = Date.now() - issuedAt;
      if (sinceLast < RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - sinceLast) / 1000);
        return NextResponse.json(
          { error: `Please wait ${waitSeconds}s before requesting another code.` },
          { status: 429 }
        );
      }
    }

    await VerificationToken.deleteMany({ userId: user._id });

    const code = generateSixDigitCode();
    const codeHash = await bcrypt.hash(code, 10);

    await VerificationToken.create({
      userId: user._id,
      codeHash,
      attempts: 0,
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    });

    await sendVerificationEmail({ to: user.email, name: user.name, code });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
