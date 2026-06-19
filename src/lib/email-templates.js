const appName = process.env.NEXT_PUBLIC_APP_NAME || "App";
const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

function baseLayout(content) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;padding:0;background:#f4f4f7;font-family:'Segoe UI',Arial,sans-serif">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;padding:40px 16px">
        <tr><td align="center">
          <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
            <tr>
              <td style="background:#6366f1;padding:24px 32px">
                <h1 style="margin:0;color:#fff;font-size:20px;font-weight:700;letter-spacing:-0.3px">${appName}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:32px">
                ${content}
              </td>
            </tr>
            <tr>
              <td style="background:#f9f9fb;padding:20px 32px;border-top:1px solid #ececec">
                <p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6">
                  You received this email because an account was created with this address on ${appName}.<br>
                  If you didn't sign up, you can safely ignore this email.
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

export function paymentConfirmationTemplate({ invoice, appDomain }) {
  const amount  = (invoice.amount / 100).toFixed(2);
  const symbol  = invoice.currency === "INR" ? "₹" : "$";
  const date    = new Date(invoice.paidAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
  const downloadUrl = `${appUrl}/api/billing/invoices/${invoice._id}/download`;

  const content = `
    <h2 style="margin:0 0 8px;color:#111827;font-size:22px;font-weight:700">Payment confirmed!</h2>
    <p style="margin:0 0 20px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${invoice.userName || "there"},</p>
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
    <a href="${downloadUrl}"
       style="display:inline-block;padding:12px 28px;background:#7c3aed;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px">
      Download Invoice
    </a>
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
    <p style="margin:0 0 20px;color:#6b7280;font-size:15px;line-height:1.6">Hi ${name || "there"},</p>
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
