import { createHmac } from "node:crypto";
import type { Inquiry, PrismaClient } from "@prisma/client";
import { mailbox } from "./inquiry-fields";
import { confirmationEmail, teamEmail, type MailContext } from "./inquiry-mail";
import { newKey } from "./inquiry-key";
import { hashKey, toAnswers } from "./inquiry-store";
import { lagosDate } from "./lagos";
import { canRetry, sendOnce, type Mailer, type SendResult } from "./mail-outbox";

// The confirmation and team copies for submitted inquiries.

export interface DeliveryDeps {
  db: PrismaClient;
  send: Mailer;
  siteUrl: string;
  teamEmails: string[];
  dailyLimit: number;
  now: Date;
  linkSecret: string | null; // keeps an edit link the same every time it is sent
}

const DAY_MS = 86_400_000;
const CONFIRMATIONS_PER_ADDRESS = 3; // per day, whoever asks
const GIVE_UP_AFTER = 3; // failures in a row because the mail server is down

export const mailContext = (deps: Pick<DeliveryDeps, "siteUrl" | "now">): MailContext => ({
  siteUrl: deps.siteUrl,
  year: lagosDate(deps.now).slice(0, 4),
});

const confirmKey = (record: Inquiry) => `confirm:${record.id}:${mailbox(record.email)}`;
const teamKey = (record: Inquiry) => `team:${record.id}:${record.rev}`; // one per saved version

// One link per record and inbox however often it is sent, so a resend never
// breaks a copy already delivered. Only its hash is stored. Without a secret
// there is a new one each time.
function editKeyFor(deps: DeliveryDeps, record: Inquiry): string {
  if (!deps.linkSecret) return newKey();
  const about = `edit:${record.id}:${mailbox(record.email)}`;
  return createHmac("sha256", deps.linkSecret).update(about).digest("base64url");
}

// One confirmation per record and inbox. Changing the email address cuts off
// the previous inbox's link.
export async function sendConfirmation(deps: DeliveryDeps, record: Inquiry): Promise<SendResult> {
  const editKey = editKeyFor(deps, record);
  const allowLink = () =>
    deps.db.inquiry.update({ where: { id: record.id }, data: { editKeyHash: hashKey(editKey) } });
  // A new address clears the link. This restores it for an address the record
  // has used before, which is not emailed again.
  if (deps.linkSecret && !record.editKeyHash) await allowLink();

  const key = confirmKey(record);
  const others = await deps.db.mailLog.count({
    where: {
      kind: "confirm",
      dedupeKey: { endsWith: `:${mailbox(record.email)}`, not: key },
      createdAt: { gt: new Date(deps.now.getTime() - DAY_MS) },
    },
  });
  if (others >= CONFIRMATIONS_PER_ADDRESS) return "skipped";

  return sendOnce(deps.db, deps.send, {
    key,
    kind: "confirm",
    inquiryId: record.id,
    now: deps.now,
    dailyLimit: deps.dailyLimit,
    build: async () => {
      const unsubscribed =
        record.morningOptIn &&
        Boolean(await deps.db.unsubscribe.findUnique({ where: { email: mailbox(record.email) } }));
      await allowLink();
      return {
        to: record.email,
        ...confirmationEmail(mailContext(deps), {
          answers: toAnswers(record),
          // After "#", so the secret is never sent to the server or its logs.
          editUrl: `${deps.siteUrl}/inquiry#edit=${editKey}`,
          unsubscribeUrl:
            record.morningOptIn && record.unsubToken && !unsubscribed
              ? `${deps.siteUrl}/unsubscribe?t=${record.unsubToken}`
              : null,
          unsubscribed,
        }),
      };
    },
  });
}

export async function sendTeamCopy(
  deps: DeliveryDeps,
  record: Inquiry,
  key = teamKey(record),
): Promise<SendResult> {
  if (deps.teamEmails.length === 0) return "skipped";
  const earlier = await deps.db.mailLog.count({
    where: { kind: "team", inquiryId: record.id, dedupeKey: { not: key } },
  });
  return sendOnce(deps.db, deps.send, {
    key,
    kind: "team",
    inquiryId: record.id,
    now: deps.now,
    dailyLimit: deps.dailyLimit,
    build: () => ({
      to: deps.teamEmails.join(", "),
      ...teamEmail(mailContext(deps), { answers: toAnswers(record), isUpdate: earlier > 0 }),
    }),
  });
}

// Runs after the response to a submit or update.
export async function deliverSubmission(deps: DeliveryDeps, id: string): Promise<void> {
  const record = await deps.db.inquiry.findUnique({ where: { id } });
  if (!record || record.status !== "submitted") return;
  await sendConfirmation(deps, record);
  await sendTeamCopy(deps, record);
}

// Run by the daily job: resends what failed (under the same key, so nothing
// goes twice) and sends anything that never started, including a team copy for
// edits that autosaved without the button being pressed.
export async function retryDeliveries(deps: DeliveryDeps, outOfTime: () => boolean = () => false): Promise<void> {
  let down = 0;
  const giveUp = (result: SendResult) => {
    down = result === "down" ? down + 1 : 0;
    return down >= GIVE_UP_AFTER;
  };

  const unfinished = await deps.db.mailLog.findMany({
    where: { kind: { in: ["confirm", "team"] }, ...canRetry("confirm", deps.now) },
  });
  for (const log of unfinished) {
    if (outOfTime()) return;
    const record = log.inquiryId ? await deps.db.inquiry.findUnique({ where: { id: log.inquiryId } }) : null;
    if (!record) continue;
    if (log.kind === "team") {
      if (giveUp(await sendTeamCopy(deps, record, log.dedupeKey))) return;
    } else if (log.dedupeKey === confirmKey(record)) {
      if (giveUp(await sendConfirmation(deps, record))) return;
    }
  }

  const since = new Date(deps.now.getTime() - 3 * DAY_MS);
  const recent = await deps.db.inquiry.findMany({
    where: { status: "submitted", OR: [{ submittedAt: { gt: since } }, { updatedAt: { gt: since } }] },
  });
  // Looked up together, so the usual run does not query once per person.
  const logged = await deps.db.mailLog.findMany({
    where: { inquiryId: { in: recent.map((record) => record.id) } },
    select: { dedupeKey: true },
  });
  const started = new Set(logged.map((log) => log.dedupeKey));
  for (const record of recent) {
    // Rows from before edit links existed have no key and are left alone.
    if (!record.draftKeyHash) continue;
    if (outOfTime()) return;
    if (!started.has(confirmKey(record)) && giveUp(await sendConfirmation(deps, record))) return;
    if (!started.has(teamKey(record)) && giveUp(await sendTeamCopy(deps, record))) return;
  }
}
