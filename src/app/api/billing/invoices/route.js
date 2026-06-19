import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { Invoice } from "@/models/invoice.model";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const invoices = await Invoice.find({ userId: session.user.id })
      .sort({ paidAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ invoices });
  } catch (err) {
    console.error("[billing/invoices GET]", err);
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 });
  }
}
