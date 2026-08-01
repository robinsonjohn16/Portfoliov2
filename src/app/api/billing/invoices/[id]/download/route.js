import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/db";
import { Invoice } from "@/models/invoice.model";
import { generateInvoiceHtml } from "@/lib/invoice-template";

export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await connectDB();
    const invoice = await Invoice.findOne({
      _id:    id,
      userId: session.user.id,
    }).lean();

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const html = generateInvoiceHtml({
      invoice,
      appName:   process.env.NEXT_PUBLIC_APP_NAME   || "Portfolify",
      appDomain: process.env.NEXT_PUBLIC_BRAND_DOMAIN || "portfolify.io",
    });

    return new Response(html, {
      headers: {
        "Content-Type":        "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="invoice-${invoice.invoiceNumber}.html"`,
      },
    });
  } catch (err) {
    console.error("[billing/invoices/download]", err);
    return NextResponse.json({ error: "Failed to generate invoice" }, { status: 500 });
  }
}
