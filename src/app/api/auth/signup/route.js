import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { Package } from "@/models/package.model";
import { VerificationToken } from "@/models/verification-token.model";
import { sendVerificationEmail } from "@/lib/emails";
import { getTrialDays } from "@/lib/sysconfig";
import { checkRateLimit, getRateLimitIp, isPlainEmail } from "@/lib/api-helpers";

const CODE_TTL_MS = 15 * 60 * 1000;

function generateSixDigitCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

async function issueCode(user) {
  const code = generateSixDigitCode();
  const codeHash = await bcrypt.hash(code, 10);

  await VerificationToken.deleteMany({ userId: user._id });
  await VerificationToken.create({
    userId: user._id,
    codeHash,
    attempts: 0,
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });

  await sendVerificationEmail({ to: user.email, name: user.name, code });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!isPlainEmail(normalizedEmail)) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }
    if (
      !checkRateLimit(`signup:${getRateLimitIp(request.headers)}`, 20, CODE_TTL_MS) ||
      !checkRateLimit(`signup:${normalizedEmail}`, 5, CODE_TTL_MS)
    ) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      // An admin account is never handed over by signing up again.
      if (!existingUser.emailVerified && existingUser.role !== "admin") {
        // Re-issue a fresh code for the unverified account so the user can
        // continue. Take the password from this request: nobody has proved they
        // own the email yet, and keeping the first one would let a stranger
        // pre-register an address and share the account once it is verified.
        await User.updateOne(
          { _id: existingUser._id, emailVerified: null },
          { $set: { password: await bcrypt.hash(password, 10) } }
        );
        try {
          await issueCode(existingUser);
        } catch (mailErr) {
          console.error("Signup resend mail error:", mailErr);
          return NextResponse.json(
            { error: "Couldn't send verification email. Please try again in a moment." },
            { status: 500 }
          );
        }
        return NextResponse.json({
          success: true,
          status: "pending_verification",
          email: existingUser.email,
        });
      }

      return NextResponse.json(
        {
          error: "An account with this email already exists. Please log in instead.",
          code: "ACCOUNT_EXISTS",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const trialPackage = await Package.findOne({ slug: "trial" }).select("_id").lean();
    const packageId = trialPackage?._id ?? null;
    const trialDays = await getTrialDays();
    const trialEndsAt = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000);

    const user = await User.create({
      name: name?.trim() || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
      isActive: true,
      packageId,
      trialEndsAt,
      // emailVerified stays null until they submit the code
    });

    try {
      await issueCode(user);
    } catch (mailErr) {
      // Roll back so the user can retry with the same email
      console.error("Signup mail error:", mailErr);
      await User.deleteOne({ _id: user._id });
      return NextResponse.json(
        { error: "Couldn't send verification email. Please try again in a moment." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      status: "pending_verification",
      email: user.email,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
