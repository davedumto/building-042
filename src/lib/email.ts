import "server-only";
import nodemailer from "nodemailer";

// Email over SMTP with Nodemailer. Velu sends through Gmail: SMTP_HOST is
// smtp.gmail.com, SMTP_PORT 465 and SMTP_PASS a Google "app password".

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

let transporter: nodemailer.Transporter | null = null;

function getTransport(): nodemailer.Transporter | null {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Nodemailer waits minutes by default, longer than the server lets a
    // request run.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return transporter;
}

const sender = () =>
  process.env.EMAIL_FROM || (process.env.SMTP_USER ? `Velu <${process.env.SMTP_USER}>` : "Velu");

// Sends or throws. Without SMTP settings it fails in production, so nothing is
// recorded as sent; in development it only notes the recipient and subject.
// Bodies are never logged, because they can hold private edit links.
export async function deliver(msg: EmailMessage): Promise<void> {
  const tx = getTransport();
  if (!tx) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP_HOST is not set");
    console.log(`[email:console-mode] To: ${msg.to} · ${msg.subject}`);
    return;
  }
  await tx.sendMail({ from: sender(), ...msg });
}

// Never throws, for callers where a failed email must not break anything.
export async function sendEmail(msg: EmailMessage): Promise<boolean> {
  try {
    await deliver(msg);
    return true;
  } catch (err) {
    console.error("[email] send failed:", err);
    return false;
  }
}

// The "you're in" welcome email, personalized by builder number + persona.
export function welcomeEmail(params: {
  name: string;
  builderNo: number;
  personaLine: string;
  whatsappInvite: string;
  referralLink: string;
}): EmailMessage {
  const serial = `Builder No. ${String(params.builderNo).padStart(4, "0")}`;
  const subject = `You're in, ${params.name.split(" ")[0]} · ${serial} / Enugu`;
  const text = [
    `${serial} / Enugu`,
    ``,
    `${params.personaLine}`,
    ``,
    `Join the WhatsApp community: ${params.whatsappInvite}`,
    `Your referral link (share it, earn the bounty): ${params.referralLink}`,
    ``,
    `The Enugu Creative Movement`,
  ].join("\n");

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#faf9f1;padding:32px;color:#111">
    <div style="max-width:520px;margin:auto;background:#fff;border:1px solid #e3e0d1;border-radius:16px;padding:32px">
      <p style="font-family:monospace;letter-spacing:2px;color:#0f9d58;margin:0 0 8px">${serial} / ENUGU</p>
      <h1 style="font-size:26px;margin:0 0 16px">You're in, ${escapeHtml(params.name.split(" ")[0])}.</h1>
      <p style="color:#3a3a36;line-height:1.6">${escapeHtml(params.personaLine)}</p>
      <a href="${params.whatsappInvite}" style="display:inline-block;background:#12b368;color:#fff;text-decoration:none;padding:14px 22px;border-radius:999px;font-weight:600;margin:16px 0">Join the WhatsApp community →</a>
      <p style="color:#6b7280;font-size:14px;margin-top:24px">Share your link, earn the Creative Bounty:</p>
      <p style="font-family:monospace;font-size:14px;background:#f2f0e3;padding:12px;border-radius:8px;word-break:break-all">${params.referralLink}</p>
      <p style="color:#6b7280;font-size:13px;margin-top:24px">The Enugu Creative Movement</p>
    </div>
  </div>`;

  return { to: "", subject, text, html };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
