import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { User } from "@/models/user.model";
import { isPlainEmail } from "@/lib/api-helpers";

function emptyInfo() {
  return { company: "", vat: "", address: "", email: "" };
}

// GET /api/billing/info
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id)
      .select("billingInfo email paymentMethod subscription payment name")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const info = {
      ...emptyInfo(),
      ...(user.billingInfo || {}),
    };
    if (!info.email) info.email = user.email || "";

    return NextResponse.json({
      billingInfo: info,
      paymentMethod: user.paymentMethod ?? null,
      subscription: user.subscription ?? null,
      payment: user.payment ?? null,
      name: user.name ?? "",
    });
  } catch (err) {
    console.error("[billing/info GET]", err);
    return NextResponse.json({ error: "Failed to load billing info" }, { status: 500 });
  }
}

// PATCH /api/billing/info — save company / VAT / address / billing email
export async function PATCH(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    const next = {
      company: String(body.company ?? "").trim().slice(0, 200),
      vat: String(body.vat ?? "").trim().slice(0, 80),
      address: String(body.address ?? "").trim().slice(0, 500),
      email: String(body.email ?? "").trim().slice(0, 200).toLowerCase(),
    };

    if (next.email && !isPlainEmail(next.email)) {
      return NextResponse.json({ error: "Enter a valid billing email." }, { status: 400 });
    }

    await connectDB();
    await User.findByIdAndUpdate(session.user.id, { billingInfo: next });

    return NextResponse.json({ success: true, billingInfo: next });
  } catch (err) {
    console.error("[billing/info PATCH]", err);
    return NextResponse.json({ error: "Failed to save billing info" }, { status: 500 });
  }
}
