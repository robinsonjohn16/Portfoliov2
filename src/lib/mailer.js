import nodemailer from "nodemailer";

let _transport = null;

function getTransport() {
  if (!_transport) {
    _transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return _transport;
}

/** An object is one literal address; a string would be parsed as a list of recipients. */
const oneAddress = (value) => (typeof value === "string" ? { name: "", address: value } : value);

/**
 * `to` is one address. Pass an array only for trusted settings that may hold a list.
 * @param {{ from?: string, to: string | string[], subject: string, html: string, replyTo?: string }} options
 */
export async function sendMail({ from, to, subject, html, replyTo }) {
  const defaultFrom = `"${process.env.NEXT_PUBLIC_APP_NAME || "App"}" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`;
  await getTransport().sendMail({
    from: from ?? defaultFrom,
    to: oneAddress(to),
    subject,
    html,
    ...(replyTo ? { replyTo: oneAddress(replyTo) } : {}),
  });
}
