import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { VerificationToken } from "@/models/verification-token.model";

const MAX_ATTEMPTS = 5;

export async function POST(request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code are required." },
        { status: 400 }
      );
    }

    const cleanCode = String(code).replace(/\D/g, "");
    if (cleanCode.length !== 6) {
      return NextResponse.json(
        { error: "Enter the 6-digit code we sent you." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { error: "We couldn't find an account for that email." },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
      });
    }

    const record = await VerificationToken.findOne({ userId: user._id }).sort({
      _id: -1,
    });

    if (!record) {
      return NextResponse.json(
        { error: "No active verification code. Request a new one." },
        { status: 400 }
      );
    }

    if (record.expiresAt < new Date()) {
      await VerificationToken.deleteOne({ _id: record._id });
      return NextResponse.json(
        { error: "This code has expired. Request a new one." },
        { status: 400 }
      );
    }

    if (record.attempts >= MAX_ATTEMPTS) {
      await VerificationToken.deleteOne({ _id: record._id });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new code." },
        { status: 429 }
      );
    }

    const match = await bcrypt.compare(cleanCode, record.codeHash);
    if (!match) {
      record.attempts += 1;
      await record.save();
      const remaining = Math.max(0, MAX_ATTEMPTS - record.attempts);
      return NextResponse.json(
        {
          error:
            remaining > 0
              ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
              : "Too many incorrect attempts. Request a new code.",
        },
        { status: 400 }
      );
    }

    await User.updateOne(
      { _id: user._id },
      { $set: { emailVerified: new Date() } }
    );
    await VerificationToken.deleteMany({ userId: user._id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
