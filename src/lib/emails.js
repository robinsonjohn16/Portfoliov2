import { sendMail } from "@/lib/mailer";
import {
  verificationEmailTemplate,
  paymentConfirmationTemplate,
  portfolioDeleteConfirmTemplate,
  trialExpiringTemplate,
  trialExpiredTemplate,
} from "@/lib/email-templates";

export async function sendVerificationEmail({ to, name, code }) {
  const { subject, html } = verificationEmailTemplate({ name, code });
  await sendMail({ to, subject, html });
}

export async function sendPaymentConfirmationEmail(invoice) {
  if (!invoice?.userEmail) return;
  const appDomain = process.env.NEXT_PUBLIC_BRAND_DOMAIN || "portfolify.io";
  const { subject, html } = paymentConfirmationTemplate({ invoice, appDomain });
  await sendMail({ to: invoice.userEmail, subject, html });
}

export async function sendPortfolioDeleteConfirmEmail({
  to,
  name,
  portfolioTitle,
  confirmUrl,
}) {
  const { subject, html } = portfolioDeleteConfirmTemplate({
    name,
    portfolioTitle,
    confirmUrl,
  });
  await sendMail({ to, subject, html });
}

export async function sendTrialExpiringEmail({ to, name, daysLeft, trialEndsAt }) {
  if (!to) return;
  const { subject, html } = trialExpiringTemplate({ name, daysLeft, trialEndsAt });
  await sendMail({ to, subject, html });
}

export async function sendTrialExpiredEmail({ to, name }) {
  if (!to) return;
  const { subject, html } = trialExpiredTemplate({ name });
  await sendMail({ to, subject, html });
}
