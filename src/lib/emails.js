import { sendMail } from "@/lib/mailer";
import { verificationEmailTemplate, paymentConfirmationTemplate } from "@/lib/email-templates";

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
