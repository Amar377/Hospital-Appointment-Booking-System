/** Email sending helper (SMTP optional; falls back to console logs). */

import nodemailer from 'nodemailer';

let cachedTransport = null;

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT ?? 587);

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function getTransport() {
  if (cachedTransport) return cachedTransport;
  cachedTransport = buildTransport();
  return cachedTransport;
}

export async function sendEmail({ to, subject, text, html }) {
  if (!to || !subject) return null;

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const transport = getTransport();

  if (!transport || !from) {
    const safeText = text ? `\n${text}` : '';
    console.log(`[mail:disabled] to=${to} subject=${subject}${safeText}`);
    return { disabled: true };
  }

  return transport.sendMail({
    from,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });
}
