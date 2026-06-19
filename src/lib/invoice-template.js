/**
 * Generates a self-contained HTML invoice page.
 * Opened in a new tab it auto-triggers browser print dialog for PDF saving.
 */
export function generateInvoiceHtml({ invoice, appName, appDomain }) {
  const amount  = (invoice.amount / 100).toFixed(2);
  const symbol  = invoice.currency === "INR" ? "₹" : "$";
  const date    = new Date(invoice.paidAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
  const periodLabel = invoice.billing === "yearly" ? "Annual subscription" : "Monthly subscription";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${invoice.invoiceNumber} — ${appName}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #111827; background: #f9fafb; -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .page {
      max-width: 760px; margin: 40px auto; background: #fff;
      border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.08), 0 8px 32px rgba(0,0,0,.06);
      overflow: hidden;
    }
    /* Header band */
    .header {
      background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
      padding: 36px 44px; display: flex; justify-content: space-between; align-items: flex-start;
    }
    .brand-name { font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.5px; }
    .brand-domain { font-size: 12px; color: rgba(255,255,255,.7); margin-top: 2px; }
    .invoice-title { text-align: right; }
    .invoice-title h1 { font-size: 30px; font-weight: 700; color: #fff; letter-spacing: 2px; }
    .invoice-title .inv-number { font-size: 13px; color: rgba(255,255,255,.8); margin-top: 4px; }
    .invoice-title .inv-date   { font-size: 12px; color: rgba(255,255,255,.65); margin-top: 2px; }
    .badge-paid {
      display: inline-block; margin-top: 8px; padding: 3px 12px;
      background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35);
      color: #fff; border-radius: 999px; font-size: 11px; font-weight: 700;
      letter-spacing: .08em; text-transform: uppercase;
    }
    /* Body */
    .body { padding: 40px 44px; }
    /* Parties */
    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 36px; }
    .party-label {
      font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
      color: #9ca3af; margin-bottom: 8px;
    }
    .party-name  { font-size: 15px; font-weight: 600; color: #111827; }
    .party-detail{ font-size: 13px; color: #6b7280; line-height: 1.65; margin-top: 2px; }
    /* Line items */
    .items-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
    .items-table thead tr { background: #f3f4f6; }
    .items-table th {
      padding: 10px 14px; text-align: left; font-size: 11px; font-weight: 600;
      letter-spacing: .08em; text-transform: uppercase; color: #6b7280;
      border-bottom: 1px solid #e5e7eb;
    }
    .items-table th:last-child { text-align: right; }
    .items-table td {
      padding: 16px 14px; font-size: 14px; color: #374151;
      border-bottom: 1px solid #f3f4f6;
    }
    .items-table td:last-child { text-align: right; font-weight: 600; color: #111827; }
    .items-table td.period { color: #9ca3af; font-size: 12px; }
    /* Totals */
    .totals { margin-top: 0; }
    .totals tr td { border: none; padding: 5px 14px; font-size: 13px; color: #6b7280; }
    .totals tr td:last-child { text-align: right; }
    .totals .total-row td {
      font-size: 16px; font-weight: 700; color: #111827;
      padding-top: 14px; border-top: 2px solid #e5e7eb;
    }
    /* Payment reference box */
    .ref-box {
      margin-top: 32px; background: #f9fafb; border: 1px solid #e5e7eb;
      border-radius: 8px; padding: 16px 20px;
    }
    .ref-box .ref-title {
      font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
      color: #9ca3af; margin-bottom: 10px;
    }
    .ref-row { display: flex; gap: 12px; margin-bottom: 5px; }
    .ref-key { font-size: 12px; font-weight: 500; color: #374151; width: 170px; shrink: 0; }
    .ref-val { font-size: 12px; color: #6b7280; font-family: 'Courier New', monospace; word-break: break-all; }
    /* Footer */
    .footer {
      margin-top: 36px; padding-top: 20px; border-top: 1px solid #f3f4f6;
      display: flex; justify-content: space-between; align-items: center;
    }
    .footer-left p  { font-size: 12px; color: #9ca3af; }
    .footer-right p { font-size: 12px; color: #9ca3af; text-align: right; }
    /* Print action bar (hidden when printing) */
    .print-bar {
      background: #1e1b4b; padding: 12px 44px; display: flex; gap: 10px; align-items: center;
    }
    .print-bar p { font-size: 13px; color: rgba(255,255,255,.7); flex: 1; }
    .btn-print {
      padding: 8px 20px; background: #7c3aed; color: #fff; border: none; border-radius: 6px;
      font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-print:hover { background: #6d28d9; }
    @media print {
      body { background: #fff; }
      .page { box-shadow: none; border-radius: 0; margin: 0; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <p>Invoice ready — save as PDF or print.</p>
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
        <div class="inv-date">Date: ${escHtml(date)}</div>
        <div class="badge-paid">Paid</div>
      </div>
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
            <th>Type</th>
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
            <td>GST / Tax</td>
            <td>${symbol}0.00</td>
          </tr>
          <tr class="total-row">
            <td>Total Paid</td>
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
        </div>`
          : ""
      }

      <div class="footer">
        <div class="footer-left">
          <p>Thank you for your subscription!</p>
        </div>
        <div class="footer-right">
          <p>Questions? support@${escHtml(appDomain)}</p>
        </div>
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
