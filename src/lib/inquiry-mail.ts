import type { EmailMessage } from "./email";
import { callName, revenueLabel, type Answers } from "./inquiry-fields";
import { formatDay } from "./lagos";
import type { MorningMessage } from "./morning-messages";

// The HTML and plain-text bodies. Gmail drops web fonts and shadows, so the
// cards use thicker right and bottom borders, and everything is styled inline.

export interface MailContext {
  siteUrl: string;
  year: string;
}

type Content = Omit<EmailMessage, "to">;

const INK = "#0D0D0F";
const PAPER = "#F2F1E8";
const SURFACE = "#F6F5EE";
const LIME = "#C6F135";
const BLUE = "#2563EB";
const FONT = "font-family:Arial,Helvetica,sans-serif";
const CARD = `border:2px solid ${INK};border-right-width:6px;border-bottom-width:6px;border-radius:16px`;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, "<br>");

const paragraph = (value: string) => `<p style="margin:0 0 16px">${multiline(value)}</p>`;
const heading = (value: string) =>
  `<h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">${escapeHtml(value)}</h1>`;
const link = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="color:${BLUE}">${escapeHtml(label)}</a>`;
const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:${LIME};color:${INK};${FONT};font-weight:bold;text-decoration:none;padding:12px 22px;border:2px solid ${INK};border-right-width:4px;border-bottom-width:4px;border-radius:999px">${escapeHtml(label)}</a></p>`;

function layout(ctx: MailContext, title: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${PAPER}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 16px"><img src="${escapeHtml(ctx.siteUrl)}/velu-logo-email.png" width="120" height="35" alt="Velu" style="display:block;border:0"></td></tr>
<tr><td style="background:${SURFACE};${CARD};padding:24px;${FONT};color:${INK};font-size:16px;line-height:1.55">${body}</td></tr>
<tr><td style="padding:16px 4px;${FONT};font-size:12px;line-height:1.6;color:#4a4a48">${footer}© ${escapeHtml(ctx.year)} Velu</td></tr>
</table></td></tr></table></body></html>`;
}

const textFooter = (ctx: MailContext, extra: string[] = []) => ["", ...extra, `© ${ctx.year} Velu`];

function answerRows(answers: Answers): [string, string][] {
  return [
    ["Name", answers.name],
    ["Email", answers.email],
    ["WhatsApp", answers.whatsapp || "Not given"],
    ["Revenue this year", revenueLabel(answers.revenueNow) ?? "Not answered"],
    ["Goal for next year", revenueLabel(answers.revenueGoal) ?? "Not answered"],
    ["What will help", answers.helpText || "Not answered"],
    ["Business needs", answers.topics.join(", ") || "Nothing picked"],
    ["Anything else", answers.notes || "Nothing added"],
    ["Morning emails", answers.morningOptIn ? "Yes" : "No"],
  ];
}

const answersHtml = (answers: Answers) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${answerRows(answers)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-top:1px solid #d9d8cf"><div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#4a4a48">${label}</div><div>${multiline(value)}</div></td></tr>`,
    )
    .join("")}</table>`;

const answersText = (answers: Answers) => answerRows(answers).map(([label, value]) => `${label}: ${value}`);

export function confirmationEmail(
  ctx: MailContext,
  input: { answers: Answers; editUrl: string; unsubscribeUrl: string | null; unsubscribed?: boolean },
): Content {
  const { answers, editUrl, unsubscribeUrl, unsubscribed } = input;
  const title = `Got it, ${callName(answers.name)}.`;
  const intro = "Here is a copy of what you told us. You can change anything with your private link. Please don't share it.";
  const morning = unsubscribed
    ? "You unsubscribed from the morning emails earlier. To start them again, open your private link and press Update my answers."
    : unsubscribeUrl
      ? "You're on the morning list until we launch."
      : "";
  const ignore = "If you didn't fill in this form, you can ignore this email.";

  return {
    subject: "Your answers to Velu",
    html: layout(
      ctx,
      title,
      heading(title) +
        paragraph(intro) +
        button(editUrl, "Update my answers") +
        answersHtml(answers) +
        (morning
          ? `<p style="margin:16px 0 0">${escapeHtml(morning)}${unsubscribeUrl ? ` ${link(unsubscribeUrl, "Unsubscribe")}` : ""}</p>`
          : ""),
      `${escapeHtml(ignore)}<br>`,
    ),
    text: [
      title,
      "",
      intro,
      `Update my answers: ${editUrl}`,
      "",
      ...answersText(answers),
      ...textFooter(ctx, [
        ...(morning ? [unsubscribeUrl ? `${morning} Unsubscribe: ${unsubscribeUrl}` : morning] : []),
        ignore,
      ]),
    ].join("\n"),
  };
}

export function teamEmail(ctx: MailContext, input: { answers: Answers; isUpdate: boolean }): Content {
  const { answers, isUpdate } = input;
  const subject = `${isUpdate ? "Updated" : "New"} inquiry: ${answers.name}`;
  const inbox = `${ctx.siteUrl}/admin/inquiries`;
  return {
    subject,
    html: layout(ctx, subject, heading(subject) + answersHtml(answers) + button(inbox, "Open the inbox"), ""),
    text: [subject, "", ...answersText(answers), "", `Inbox: ${inbox}`, ...textFooter(ctx)].join("\n"),
  };
}

export function morningEmail(
  ctx: MailContext,
  input: { message: MorningMessage; name: string; date: string; unsubscribeUrl: string },
): Content {
  const { message, date, unsubscribeUrl } = input;
  const name = callName(input.name);
  const fill = (value: string) => value.replaceAll("{name}", name);
  const why = "You asked for a morning email from Velu until we launch.";

  const ticket = message.ticket
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px"><tr><td style="background:${LIME};${CARD};border-style:dashed;padding:20px;text-align:center"><div style="font-size:12px;letter-spacing:3px">VELU MASTERCLASS · ADMIT ONE</div><div style="font-size:24px;font-weight:bold;padding:8px 0">${escapeHtml(input.name)}</div><div>${escapeHtml(formatDay(date))}</div></td></tr></table>`
    : "";

  return {
    subject: fill(message.subject),
    html: layout(
      ctx,
      fill(message.subject),
      heading(fill(message.heading)) + message.paragraphs.map((p) => paragraph(fill(p))).join("") + ticket,
      `${escapeHtml(why)} ${link(unsubscribeUrl, "Unsubscribe")}<br>`,
    ),
    text: [
      fill(message.heading),
      "",
      ...message.paragraphs.map(fill),
      ...(message.ticket ? ["", `VELU MASTERCLASS · ADMIT ONE · ${input.name} · ${formatDay(date)}`] : []),
      ...textFooter(ctx, [why, `Unsubscribe: ${unsubscribeUrl}`]),
    ].join("\n"),
  };
}
