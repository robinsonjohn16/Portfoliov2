const appName = process.env.NEXT_PUBLIC_APP_NAME || "App";
const appUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const brand = String(appName).replace(/\.io$/i, "");
const logoUrl = `${appUrl}/brand/portfolify-logo-lockup.png`;
const trialBannerUrl = `${appUrl}/email/trial-banner.png`;

/** User-supplied text (names, titles, form answers) must be escaped before it enters an email. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function baseLayout(content, { footerNote } = {}) {
  const footer =
    footerNote ||
    `You received this email because you have an account on ${brand}.<br>If you didn't expect this, you can safely ignore it.`;
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;padding:0;background:#eef1f8;font-family:'Segoe UI',Arial,sans-serif">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f8;padding:40px 16px">
        <tr><td align="center">
          <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 28px rgba(18,26,62,0.08)">
            <tr>
              <td style="background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);padding:22px 32px">
                <table cellpadding="0" cellspacing="0"><tr>
                  <td style="padding-right:12px;vertical-align:middle">
                    <img src="${logoUrl}" alt="${brand}" width="120" height="28" style="display:block;height:28px;width:auto;border:0" />
                  </td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:32px">
                ${content}
              </td>
            </tr>
            <tr>
              <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e5e7eb">
                <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6">
                  ${footer}
                </p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

function ctaButton(href, label, color = "#2563eb") {
  return `
    <a href="${href}"
       style="display:inline-block;padding:13px 26px;background:${color};color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px">
      ${label}
    </a>
  `;
}

export function paymentConfirmationTemplate({ invoice, appDomain }) {
  const amount  = (invoice.amount / 100).toFixed(2);
  const symbol  = invoice.currency === "INR" ? "₹" : "$";
  const date    = new Date(invoice.paidAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
  const downloadUrl = `${appUrl}/api/billing/invoices/${invoice._id}/download`;

  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Payment confirmed!</h2>
    <p style="margin:0 0 20px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${escapeHtml(invoice.userName || "there")},</p>
    <p style="margin:0 0 24px;color:#374151;font-size:15px;line-height:1.7">
      Your payment was successful. Thank you for subscribing to ${appName}!
    </p>
    <table width="100%" cellpadding="0" cellspacing="0"
           style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:24px">
      <tr>
        <td style="padding:16px 20px">
          <p style="margin:0 0 10px;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em">
            Invoice Details
          </p>
          <p style="margin:0 0 6px;color:#111827;font-size:14px">
            <strong>Invoice:</strong> ${invoice.invoiceNumber}
          </p>
          <p style="margin:0 0 6px;color:#111827;font-size:14px">
            <strong>Plan:</strong> ${invoice.description}
          </p>
          <p style="margin:0 0 6px;color:#111827;font-size:14px">
            <strong>Date:</strong> ${date}
          </p>
          <p style="margin:0;color:#111827;font-size:16px;font-weight:700">
            Amount: ${symbol}${amount}
          </p>
        </td>
      </tr>
    </table>
    ${ctaButton(downloadUrl, "Download Invoice")}
    <p style="margin:28px 0 0;color:#9ca3af;font-size:13px;line-height:1.6">
      Manage your subscription any time from your
      <a href="${appUrl}/dashboard/billing" style="color:#7c3aed">billing dashboard</a>.
    </p>
  `;
  return {
    subject: `Payment confirmed — ${invoice.invoiceNumber} (${symbol}${amount})`,
    html: baseLayout(content),
  };
}

export function verificationEmailTemplate({ name, code }) {
  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Verify your email</h2>
    <p style="margin:0 0 20px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${escapeHtml(name || "there")},</p>
    <p style="margin:0 0 24px;color:#374151;font-size:15px;line-height:1.7">
      Thanks for signing up! Enter the verification code below to activate your account.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">
      <tr>
        <td align="center" style="background:#f3f4f6;border:1px solid #e5e7eb;border-radius:10px;padding:22px">
          <p style="margin:0 0 6px;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.1em">
            Your verification code
          </p>
          <p style="margin:0;color:#111827;font-size:36px;font-weight:700;letter-spacing:10px;font-family:'Courier New',monospace">
            ${code}
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.6">
      This code expires in <strong>15 minutes</strong>. If you didn't request this, you can safely ignore this email.
    </p>
  `;
  return {
    subject: `${code} is your ${appName} verification code`,
    html: baseLayout(content),
  };
}

export function portfolioDeleteConfirmTemplate({ name, portfolioTitle, confirmUrl }) {
  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Confirm portfolio deletion</h2>
    <p style="margin:0 0 16px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${escapeHtml(name || "there")},</p>
    <p style="margin:0 0 20px;color:#374151;font-size:15px;line-height:1.7">
      We received a request to permanently delete
      <strong>${escapeHtml(portfolioTitle || "your portfolio")}</strong>.
      This removes the site, content, and analytics for that portfolio.
      You can create a new portfolio anytime after deletion.
    </p>
    <table cellpadding="0" cellspacing="0" style="margin:0 0 24px">
      <tr>
        <td style="background:#c4425a;border-radius:10px">
          <a href="${confirmUrl}" style="display:inline-block;padding:14px 22px;color:#fff;font-size:14px;font-weight:700;text-decoration:none">
            Yes, delete my portfolio
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px;color:#9ca3af;font-size:13px;line-height:1.6">
      This link expires in <strong>1 hour</strong>. If you didn&apos;t request this, ignore this email — nothing will be deleted.
    </p>
    <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6;word-break:break-all">
      Or open: ${confirmUrl}
    </p>
  `;
  return {
    subject: `Confirm deletion of ${portfolioTitle || "your portfolio"}`,
    html: baseLayout(content),
  };
}

export function trialExpiringTemplate({ name, daysLeft, trialEndsAt }) {
  const endLabel = trialEndsAt
    ? new Date(trialEndsAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "soon";
  const days = Math.max(1, Number(daysLeft) || 1);
  const pricingUrl = `${appUrl}/dashboard/pricing`;

  const content = `
    <img src="${trialBannerUrl}" alt="" width="456" style="display:block;width:100%;max-width:456px;height:auto;border-radius:12px;margin:0 0 22px" />
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Your free trial ends in ${days} day${days === 1 ? "" : "s"}</h2>
    <p style="margin:0 0 16px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${escapeHtml(name || "there")},</p>
    <p style="margin:0 0 18px;color:#374151;font-size:15px;line-height:1.7">
      Your ${brand} trial ends on <strong>${endLabel}</strong>.
      After that, publishing stays locked until you upgrade — and live sites are taken offline.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;margin:0 0 24px">
      <tr><td style="padding:16px 18px">
        <p style="margin:0;color:#1e40af;font-size:14px;line-height:1.6">
          Upgrade now to keep your subdomain live, analytics running, and edits publishing without interruption.
        </p>
      </td></tr>
    </table>
    ${ctaButton(pricingUrl, "Choose a plan")}
    <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;line-height:1.6">
      Your content stays editable in the dashboard — upgrade to keep publishing without interruption.
    </p>
  `;
  return {
    subject: `Your ${brand} trial ends in ${days} day${days === 1 ? "" : "s"}`,
    html: baseLayout(content, {
      footerNote: `Trial reminder from ${brand}. Manage billing at ${appUrl}/dashboard/billing`,
    }),
  };
}

export function trialExpiredTemplate({ name }) {
  const pricingUrl = `${appUrl}/dashboard/pricing`;
  const dashUrl = `${appUrl}/dashboard`;

  const content = `
    <img src="${trialBannerUrl}" alt="" width="456" style="display:block;width:100%;max-width:456px;height:auto;border-radius:12px;margin:0 0 22px" />
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Your free trial has ended</h2>
    <p style="margin:0 0 16px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${escapeHtml(name || "there")},</p>
    <p style="margin:0 0 18px;color:#374151;font-size:15px;line-height:1.7">
      Your ${brand} trial is over. Live portfolios are taken offline, and you&apos;ll need a paid plan to publish again.
    </p>
    <p style="margin:0 0 22px;color:#374151;font-size:15px;line-height:1.7">
      Good news: your content stays in the dashboard. Upgrade anytime to go live again on the same subdomain (if still available) or pick a new one.
    </p>
    <table cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td>
      ${ctaButton(pricingUrl, "Upgrade to publish")}
    </td></tr></table>
    <p style="margin:16px 0 0;color:#9ca3af;font-size:13px;line-height:1.6">
      Or open your <a href="${dashUrl}" style="color:#2563eb">dashboard</a> to keep editing offline.
    </p>
  `;
  return {
    subject: `Your ${brand} trial ended — upgrade to stay live`,
    html: baseLayout(content, {
      footerNote: `Account notice from ${brand}. Questions? Reply or visit ${appUrl}/contact`,
    }),
  };
}
