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
