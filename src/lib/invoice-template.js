const PERIOD_LABELS = { "1m": "1 month", "3m": "3 months", "6m": "6 months", "12m": "12 months" };

/**
 * Generates a self-contained HTML invoice / payment receipt page.
 * Opened in a new tab it auto-triggers the browser print dialog for PDF saving.
 */
export function generateInvoiceHtml({ invoice, appName, appDomain }) {
  const amount = (invoice.amount / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = invoice.currency === "INR" ? "₹" : "$";
  const date = new Date(invoice.paidAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const periodLabel = PERIOD_LABELS[invoice.period] ?? invoice.period;
  const brand = String(appName || "portfolify.io").replace(/\.io$/i, "");
  const domain = appDomain || "portfolify.io";

  const status = (invoice.status ?? "paid").toLowerCase();
  const statusLabel = { paid: "Paid", refunded: "Refunded", failed: "Failed" }[status] ?? status;
  const statusTone = {
    paid: { color: "#0f7a5a", bg: "#e8f7f1" },
    refunded: { color: "#b86a1c", bg: "#fff4e8" },
    failed: { color: "#b4233d", bg: "#fdecee" },
  }[status] ?? { color: "#0f7a5a", bg: "#e8f7f1" };

  const hasRefs =
    invoice.razorpayPaymentId || invoice.razorpayOrderId || invoice.razorpaySubscriptionId;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice ${escHtml(invoice.invoiceNumber)} — ${escHtml(appName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --ink: #18213f;
      --muted: #6f789a;
      --line: #e4e8f2;
      --paper: #eef0f6;
      --surface: #ffffff;
      --accent: #2b6cff;
      --navy: #1e2748;
    }
    body {
      font-family: "Sora", ui-sans-serif, system-ui, sans-serif;
      color: var(--ink);
      background: var(--paper);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      line-height: 1.45;
    }
    .shell { max-width: 740px; margin: 0 auto; padding: 28px 20px 48px; }
    .print-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      margin-bottom: 16px;
    }
    .print-bar p { font-size: 13px; color: var(--muted); }
    .btn-print {
      appearance: none; border: none; cursor: pointer;
      height: 40px; padding: 0 18px; border-radius: 12px;
      background: var(--navy); color: #fff;
      font: 600 13px/1 "Sora", sans-serif;
    }
    .btn-print:hover { background: #151c36; }
    .page {
      background: var(--surface);
      border: 1px solid rgba(113, 123, 158, 0.18);
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 18px 50px rgba(24, 33, 63, 0.07);
    }
    .top {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 24px;
      padding: 32px 40px 26px;
      border-bottom: 1px solid var(--line);
      background:
        radial-gradient(120% 80% at 100% 0%, rgba(43, 108, 255, 0.08), transparent 55%),
        linear-gradient(180deg, #f8f9fd 0%, #ffffff 100%);
    }
    .brand-mark {
      display: flex; align-items: center; gap: 12px;
    }
    .brand-mark .mark {
      width: 40px; height: 40px; border-radius: 11px;
      background: var(--navy); color: #fff;
      display: grid; place-items: center;
      font-size: 16px; font-weight: 700; letter-spacing: -0.04em;
      flex-shrink: 0;
    }
    .brand-name { font-size: 18px; font-weight: 700; letter-spacing: -0.03em; color: var(--ink); }
    .brand-domain { font-size: 12px; color: var(--muted); margin-top: 2px; }
    .invoice-meta { text-align: right; }
    .invoice-meta .eyebrow {
      font-size: 11px; font-weight: 600; letter-spacing: 0.14em;
      text-transform: uppercase; color: var(--muted);
    }
    .invoice-meta h1 {
      margin-top: 6px; font-size: 26px; font-weight: 700;
      letter-spacing: -0.04em; color: var(--ink);
    }
    .invoice-meta .number {
      margin-top: 8px; font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 12.5px; color: var(--muted);
    }
    .status {
      display: inline-flex; align-items: center; margin-top: 12px;
      height: 26px; padding: 0 10px; border-radius: 8px;
      font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em;
      text-transform: uppercase;
      color: ${statusTone.color}; background: ${statusTone.bg};
    }
    .amount-band {
      display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 16px;
      padding: 22px 40px;
      border-bottom: 1px solid var(--line);
      background: #fbfbfe;
    }
    .amount-band .label {
      font-size: 11px; font-weight: 600; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--muted);
    }
    .amount-band .desc {
      margin-top: 6px; font-size: 14px; color: var(--ink); font-weight: 500;
      max-width: 360px;
    }
    .amount-band .value {
      font-size: 32px; font-weight: 700; letter-spacing: -0.04em; color: var(--ink);
      font-variant-numeric: tabular-nums; line-height: 1;
    }
    .amount-band .date {
      margin-top: 6px; font-size: 12px; color: var(--muted); text-align: right;
    }
    .body { padding: 32px 40px 36px; }
    .parties {
      display: grid; grid-template-columns: 1fr 1fr; gap: 28px;
      margin-bottom: 30px;
    }
    .party-label {
      font-size: 10.5px; font-weight: 600; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--muted); margin-bottom: 8px;
    }
    .party-name { font-size: 15px; font-weight: 600; color: var(--ink); }
    .party-detail { margin-top: 4px; font-size: 13px; color: var(--muted); line-height: 1.65; }
    .items {
      width: 100%; border-collapse: collapse;
      border: 1px solid var(--line); border-radius: 12px; overflow: hidden;
    }
    .items thead th {
      padding: 12px 16px; text-align: left;
      font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
      text-transform: uppercase; color: var(--muted);
      background: #f4f6fb; border-bottom: 1px solid var(--line);
    }
    .items thead th:last-child { text-align: right; }
    .items tbody td {
      padding: 16px; font-size: 14px; color: var(--ink);
      border-bottom: 1px solid var(--line); vertical-align: top;
    }
    .items tbody td:last-child {
      text-align: right; font-weight: 600;
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .items tbody tr:last-child td { border-bottom: none; }
    .item-sub { margin-top: 4px; font-size: 12px; color: var(--muted); }
    .totals {
      width: min(280px, 100%); margin: 18px 0 0 auto;
      border-collapse: collapse;
    }
    .totals td {
      padding: 7px 0; font-size: 13px; color: var(--muted);
    }
    .totals td:last-child {
      text-align: right; color: var(--ink);
      font-variant-numeric: tabular-nums;
    }
    .totals .total-row td {
      padding-top: 14px; margin-top: 6px;
      border-top: 1.5px solid var(--ink);
      font-size: 15px; font-weight: 700; color: var(--ink);
    }
    .ref-box {
      margin-top: 28px; padding: 16px 18px;
      border: 1px solid var(--line); border-radius: 12px; background: #fbfbfe;
    }
    .ref-title {
      font-size: 11px; font-weight: 600; letter-spacing: 0.1em;
      text-transform: uppercase; color: var(--muted); margin-bottom: 12px;
    }
    .ref-row {
      display: grid; grid-template-columns: 140px 1fr; gap: 10px;
      margin-bottom: 8px;
    }
    .ref-row:last-child { margin-bottom: 0; }
    .ref-key { font-size: 12px; font-weight: 600; color: var(--ink); }
    .ref-val {
      font-size: 12px; color: var(--muted);
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      word-break: break-all;
    }
    .footer {
      margin-top: 32px; padding-top: 18px; border-top: 1px solid var(--line);
      display: flex; justify-content: space-between; align-items: flex-end; gap: 16px;
    }
    .footer p { font-size: 12.5px; color: var(--muted); }
    .footer .note { margin-top: 4px; font-size: 11.5px; color: #99a1bb; }
    .footer a { color: var(--accent); text-decoration: none; font-weight: 600; }
    @media print {
      body { background: #fff; }
      .shell { padding: 0; max-width: none; }
      .print-bar { display: none; }
      .page {
        box-shadow: none; border: none; border-radius: 0;
      }
      .top { background: #fff; }
    }
    @media (max-width: 640px) {
      .top, .body, .amount-band { padding-left: 22px; padding-right: 22px; }
      .top { flex-direction: column; }
      .invoice-meta { text-align: left; }
      .amount-band { flex-direction: column; align-items: flex-start; }
      .amount-band .date { text-align: left; }
      .parties { grid-template-columns: 1fr; gap: 18px; }
      .ref-row { grid-template-columns: 1fr; gap: 2px; }
      .footer { flex-direction: column; align-items: flex-start; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <div class="print-bar">
      <p>Payment receipt — save as PDF or print.</p>
      <button class="btn-print" type="button" onclick="window.print()">Print / Save PDF</button>
    </div>

    <div class="page">
      <div class="top">
        <div class="brand-mark">
          <div class="mark">${escHtml(brand.charAt(0).toUpperCase())}</div>
          <div>
            <div class="brand-name">${escHtml(brand)}</div>
            <div class="brand-domain">${escHtml(domain)}</div>
          </div>
        </div>
        <div class="invoice-meta">
          <div class="eyebrow">Payment receipt</div>
          <h1>Invoice</h1>
          <div class="number">${escHtml(invoice.invoiceNumber)}</div>
          <div class="status">${escHtml(statusLabel)}</div>
        </div>
      </div>

      <div class="amount-band">
        <div>
          <div class="label">Amount ${status === "refunded" ? "refunded" : "paid"}</div>
          <div class="desc">${escHtml(invoice.description || "Subscription")}</div>
        </div>
        <div>
          <div class="value">${symbol}${escHtml(amount)}</div>
          <div class="date">${escHtml(date)}</div>
        </div>
      </div>

      <div class="body">
        <div class="parties">
          <div>
            <div class="party-label">From</div>
            <div class="party-name">${escHtml(brand)}</div>
            <div class="party-detail">${escHtml(domain)}<br>support@${escHtml(domain)}</div>
          </div>
          <div>
            <div class="party-label">Bill to</div>
            <div class="party-name">${escHtml(invoice.userName || "—")}</div>
            <div class="party-detail">${escHtml(invoice.userEmail || "—")}</div>
          </div>
        </div>

        <table class="items">
          <thead>
            <tr>
              <th>Description</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                ${escHtml(invoice.description || "Subscription")}
                <div class="item-sub">${escHtml(periodLabel)} billing period</div>
              </td>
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
              <td>Tax (included)</td>
              <td>${symbol}0.00</td>
            </tr>
            <tr class="total-row">
              <td>Total ${status === "refunded" ? "refunded" : "paid"}</td>
              <td>${symbol}${escHtml(amount)}</td>
            </tr>
          </tbody>
        </table>

        ${
          hasRefs
            ? `<div class="ref-box">
          <div class="ref-title">Payment reference</div>
          ${invoice.razorpayPaymentId ? `<div class="ref-row"><span class="ref-key">Payment ID</span><span class="ref-val">${escHtml(invoice.razorpayPaymentId)}</span></div>` : ""}
          ${invoice.razorpayOrderId ? `<div class="ref-row"><span class="ref-key">Order ID</span><span class="ref-val">${escHtml(invoice.razorpayOrderId)}</span></div>` : ""}
          ${invoice.razorpaySubscriptionId ? `<div class="ref-row"><span class="ref-key">Subscription ID</span><span class="ref-val">${escHtml(invoice.razorpaySubscriptionId)}</span></div>` : ""}
          <div class="ref-row"><span class="ref-key">Processor</span><span class="ref-val">Razorpay</span></div>
        </div>`
            : ""
        }

        <div class="footer">
          <div>
            <p>Thank you for subscribing to ${escHtml(brand)}.</p>
            <p class="note">This is a computer-generated receipt and does not require a signature.</p>
          </div>
          <p><a href="mailto:support@${escHtml(domain)}">support@${escHtml(domain)}</a></p>
        </div>
      </div>
    </div>
  </div>

  <script>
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
