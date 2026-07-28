/**
 * Generates a self-contained HTML invoice / payment receipt page.
 * Opened in a new tab it auto-triggers the browser print dialog for PDF saving.
 */
export function generateInvoiceHtml({ invoice, appName, appDomain }) {
  const amount  = (invoice.amount / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol  = invoice.currency === "INR" ? "₹" : "$";
  const date    = new Date(invoice.paidAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
  const periodLabel = invoice.billing === "yearly" ? "Annual subscription" : "Monthly subscription";

  const status = (invoice.status ?? "paid").toLowerCase();
  const statusLabel = { paid: "Paid", refunded: "Refunded", failed: "Failed" }[status] ?? status;
  const statusColors = {
    paid:     { bg: "rgba(255,255,255,.18)", border: "rgba(255,255,255,.4)" },
    refunded: { bg: "rgba(251,191,36,.25)",  border: "rgba(251,191,36,.6)" },
    failed:   { bg: "rgba(248,113,113,.25)", border: "rgba(248,113,113,.6)" },
  };
  const badge = statusColors[status] ?? statusColors.paid;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${escHtml(invoice.invoiceNumber)} — ${escHtml(appName)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #0f172a; background: #f1f5f9;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .page {
      max-width: 720px; margin: 40px auto; background: #fff;
      border-radius: 16px; box-shadow: 0 1px 3px rgba(15,23,42,.08), 0 12px 40px rgba(15,23,42,.08);
      overflow: hidden;
    }
    /* Header band */
    .header {
      background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 55%, #6d28d9 100%);
      padding: 36px 44px; display: flex; justify-content: space-between; align-items: flex-start;
      position: relative; overflow: hidden;
    }
    .header::after {
      content: ""; position: absolute; top: -60px; right: -40px;
      width: 220px; height: 220px; border-radius: 50%;
      background: rgba(255,255,255,.08);
    }
    .brand-name { font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
    .brand-domain { font-size: 12px; color: rgba(255,255,255,.75); margin-top: 3px; }
    .invoice-title { text-align: right; position: relative; z-index: 1; }
    .invoice-title h1 { font-size: 26px; font-weight: 800; color: #fff; letter-spacing: 3px; }
    .invoice-title .inv-number { font-size: 13px; color: rgba(255,255,255,.85); margin-top: 5px; font-family: 'Courier New', monospace; }
    .invoice-title .inv-date   { font-size: 12px; color: rgba(255,255,255,.7); margin-top: 2px; }
    .badge-status {
      display: inline-block; margin-top: 10px; padding: 4px 14px;
      background: ${badge.bg}; border: 1px solid ${badge.border};
      color: #fff; border-radius: 999px; font-size: 11px; font-weight: 700;
      letter-spacing: .1em; text-transform: uppercase;
    }
    /* Amount hero strip */
    .amount-strip {
      display: flex; justify-content: space-between; align-items: center;
      padding: 22px 44px; background: #f8fafc; border-bottom: 1px solid #e2e8f0;
    }
    .amount-strip .label {
      font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #64748b;
    }
    .amount-strip .value { font-size: 28px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
    .amount-strip .meta  { font-size: 12px; color: #64748b; margin-top: 2px; }
    /* Body */
    .body { padding: 36px 44px 40px; }
    /* Parties */
    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px; }
    .party-label {
      font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
      color: #94a3b8; margin-bottom: 8px;
    }
    .party-name  { font-size: 15px; font-weight: 600; color: #0f172a; }
    .party-detail{ font-size: 13px; color: #64748b; line-height: 1.65; margin-top: 2px; }
    /* Line items */
    .items-table { width: 100%; border-collapse: collapse; }
    .items-table thead tr { background: #f1f5f9; }
    .items-table th {
      padding: 11px 14px; text-align: left; font-size: 11px; font-weight: 700;
      letter-spacing: .08em; text-transform: uppercase; color: #64748b;
    }
    .items-table th:first-child { border-radius: 8px 0 0 8px; }
    .items-table th:last-child  { border-radius: 0 8px 8px 0; text-align: right; }
    .items-table td {
      padding: 16px 14px; font-size: 14px; color: #334155;
      border-bottom: 1px solid #f1f5f9;
    }
    .items-table td:last-child { text-align: right; font-weight: 600; color: #0f172a; }
    .items-table td.period { color: #94a3b8; font-size: 12px; }
    /* Totals */
    .totals { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .totals td { padding: 6px 14px; font-size: 13px; color: #64748b; }
    .totals td:last-child { text-align: right; }
    .totals .total-row td {
      font-size: 17px; font-weight: 800; color: #0f172a;
      padding-top: 14px; border-top: 2px solid #e2e8f0;
    }
    .totals .total-row td:last-child { color: #7c3aed; }
    /* Payment reference box */
    .ref-box {
      margin-top: 30px; background: #f8fafc; border: 1px solid #e2e8f0;
      border-radius: 10px; padding: 16px 20px;
    }
    .ref-box .ref-title {
      font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
      color: #94a3b8; margin-bottom: 10px;
    }
    .ref-row { display: flex; gap: 12px; margin-bottom: 6px; }
    .ref-row:last-child { margin-bottom: 0; }
    .ref-key { font-size: 12px; font-weight: 600; color: #334155; width: 150px; flex-shrink: 0; }
    .ref-val { font-size: 12px; color: #64748b; font-family: 'Courier New', monospace; word-break: break-all; }
    /* Footer */
    .footer {
      margin-top: 34px; padding-top: 20px; border-top: 1px solid #f1f5f9;
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
    }
    .footer p { font-size: 12px; color: #94a3b8; }
    .footer .note { font-size: 11px; color: #cbd5e1; margin-top: 3px; }
    /* Print action bar (hidden when printing) */
    .print-bar {
      max-width: 720px; margin: 0 auto; padding: 14px 0 0;
      display: flex; gap: 12px; align-items: center; justify-content: flex-end;
    }
    .print-bar p { font-size: 13px; color: #64748b; }
    .btn-print {
      padding: 9px 22px; background: #7c3aed; color: #fff; border: none; border-radius: 8px;
      font-size: 13px; font-weight: 600; cursor: pointer;
      box-shadow: 0 2px 6px rgba(124,58,237,.35);
    }
    .btn-print:hover { background: #6d28d9; }
    @media print {
      body { background: #fff; }
      .page { box-shadow: none; border-radius: 0; margin: 0; max-width: none; }
      .print-bar { display: none; }
    }
    @media (max-width: 640px) {
      .header, .body, .amount-strip { padding-left: 22px; padding-right: 22px; }
      .parties { grid-template-columns: 1fr; gap: 20px; }
      .page { margin: 16px; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <p>Payment receipt — save as PDF or print.</p>
    <button class="btn-print" onclick="window.print()">Print / Save PDF</button>
  </div>

  <div class="page">
    <div class="header">
      <div>
        <div class="brand-name">${escHtml(appName)}</div>
        <div class="brand-domain">${escHtml(appDomain)}</div>
      </div>
      <div class="invoice-title">
        <h1>INVOICE</h1>
        <div class="inv-number">${escHtml(invoice.invoiceNumber)}</div>
        <div class="inv-date">${escHtml(date)}</div>
        <div class="badge-status">${escHtml(statusLabel)}</div>
      </div>
    </div>

    <div class="amount-strip">
      <div>
        <div class="label">Amount ${status === "refunded" ? "Refunded" : "Paid"}</div>
        <div class="meta">${escHtml(invoice.description)}</div>
      </div>
      <div class="value">${symbol}${escHtml(amount)}</div>
    </div>

    <div class="body">
      <div class="parties">
        <div>
          <div class="party-label">From</div>
          <div class="party-name">${escHtml(appName)}</div>
          <div class="party-detail">${escHtml(appDomain)}<br>support@${escHtml(appDomain)}</div>
        </div>
        <div>
          <div class="party-label">Bill To</div>
          <div class="party-name">${escHtml(invoice.userName || "—")}</div>
          <div class="party-detail">${escHtml(invoice.userEmail || "—")}</div>
        </div>
      </div>

      <table class="items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Billing</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${escHtml(invoice.description)}</td>
            <td class="period">${escHtml(periodLabel)}</td>
            <td>${symbol}${escHtml(amount)}</td>
          </tr>
        </tbody>
      </table>

      <table class="totals">
        <tbody>
          <tr>
            <td>Subtotal</td>
            <td>${symbol}${escHtml(amount)}</td>
          </tr>
          <tr>
            <td>GST / Tax (included)</td>
            <td>${symbol}0.00</td>
          </tr>
          <tr class="total-row">
            <td>Total ${status === "refunded" ? "Refunded" : "Paid"}</td>
            <td>${symbol}${escHtml(amount)}</td>
          </tr>
        </tbody>
      </table>

      ${
        invoice.razorpayPaymentId || invoice.razorpayOrderId || invoice.razorpaySubscriptionId
          ? `<div class="ref-box">
          <div class="ref-title">Payment Reference</div>
          ${invoice.razorpayPaymentId ? `<div class="ref-row"><span class="ref-key">Payment ID</span><span class="ref-val">${escHtml(invoice.razorpayPaymentId)}</span></div>` : ""}
          ${invoice.razorpayOrderId   ? `<div class="ref-row"><span class="ref-key">Order ID</span><span class="ref-val">${escHtml(invoice.razorpayOrderId)}</span></div>` : ""}
          ${invoice.razorpaySubscriptionId ? `<div class="ref-row"><span class="ref-key">Subscription ID</span><span class="ref-val">${escHtml(invoice.razorpaySubscriptionId)}</span></div>` : ""}
          <div class="ref-row"><span class="ref-key">Payment Method</span><span class="ref-val">Razorpay</span></div>
        </div>`
          : ""
      }

      <div class="footer">
        <div>
          <p>Thank you for your subscription!</p>
          <p class="note">This is a computer-generated receipt and does not require a signature.</p>
        </div>
        <p>Questions? support@${escHtml(appDomain)}</p>
      </div>
    </div>
  </div>

  <script>
    // Auto-open print dialog when the tab is opened stand-alone
    if (window.opener === null && !window.frameElement) {
      window.addEventListener("load", () => setTimeout(() => window.print(), 500));
    }
  </script>
</body>
</html>`;
}

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
