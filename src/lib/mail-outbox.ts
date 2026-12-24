import type { Prisma, PrismaClient } from "@prisma/client";
import { isUniqueViolation } from "./db-errors";
import type { EmailMessage } from "./email";

// Sends each message at most once. A row with a unique key is written before
// sending, so a second run, or two runs at once, skip what is already taken.
// A send that fails can be retried. A morning message that may have gone out
// ("unsure", or cut off mid-send) is left alone rather than arrive twice.

export type Mailer = (message: EmailMessage) => Promise<void>; // throws on failure
export type MailKind = "confirm" | "team" | "morning" | "welcome";
// "down": the mail server is not taking anything just now.
export type SendResult = "sent" | "skipped" | "failed" | "down" | "limit";

export const MAX_ATTEMPTS = 10;
const DAY_MS = 86_400_000;
const STUCK_MS = 15 * 60_000; // a send still unfinished after this was cut off

// Nodemailer's codes for a connection that failed, dropped or went quiet.
const NETWORK = ["ETIMEDOUT", "ESOCKET", "ECONNECTION"];
const BEFORE_CONNECTING = /^(connect |Connection timeout|Greeting never received)/;
const GMAIL_DAILY_LIMIT = /\b5\.4\.5\b/;

// Which earlier attempts at a message may be sent again.
export function canRetry(kind: MailKind, now: Date): Prisma.MailLogWhereInput {
  const cutOff = { status: "sending", updatedAt: { lt: new Date(now.getTime() - STUCK_MS) } };
  return {
    attempts: { lt: MAX_ATTEMPTS },
    OR: kind === "morning" ? [{ status: "failed" }] : [{ status: "failed" }, cutOff],
  };
}

export interface SendJob {
  key: string;
  kind: MailKind;
  inquiryId: string;
  now: Date;
  dailyLimit: number; // Gmail blocks an account that sends too much
  build: () => EmailMessage | Promise<EmailMessage>; // only runs once claimed
}

async function claim(db: PrismaClient, job: SendJob): Promise<boolean> {
  // Looking first keeps a normal re-run from logging a database error for every
  // message already sent. The insert is still what settles a race.
  const taken = await db.mailLog.findUnique({ where: { dedupeKey: job.key }, select: { status: true } });
  if (!taken) {
    try {
      await db.mailLog.create({
        data: {
          dedupeKey: job.key,
          kind: job.kind,
          inquiryId: job.inquiryId,
          status: "sending",
          createdAt: job.now,
          updatedAt: job.now,
        },
      });
      return true;
    } catch (e) {
      if (!isUniqueViolation(e)) throw e;
      return false; // someone else claimed it this very moment
    }
  }
  const { count } = await db.mailLog.updateMany({
    where: { dedupeKey: job.key, ...canRetry(job.kind, job.now) },
    data: { status: "sending", attempts: { increment: 1 }, updatedAt: job.now },
  });
  return count === 1;
}

export async function sendOnce(db: PrismaClient, send: Mailer, job: SendJob): Promise<SendResult> {
  const lastDay = await db.mailLog.count({
    where: {
      status: { in: ["sent", "sending", "unsure"] },
      updatedAt: { gt: new Date(job.now.getTime() - DAY_MS) },
    },
  });
  if (lastDay >= job.dailyLimit) return "limit";
  if (!(await claim(db, job))) return "skipped";

  const finish = (status: string, error: string | null) =>
    db.mailLog.update({ where: { dedupeKey: job.key }, data: { status, error, updatedAt: job.now } });
  try {
    await send(await job.build());
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    const code = (e as { code?: string } | null)?.code ?? "";
    console.error(`[mail] ${job.kind} send failed: ${reason}`);
    const mayHaveArrived = NETWORK.includes(code) && !BEFORE_CONNECTING.test(reason);
    await finish(job.kind === "morning" && mayHaveArrived ? "unsure" : "failed", reason.slice(0, 300));
    const down = NETWORK.includes(code) || code === "EDNS" || code === "EAUTH" || GMAIL_DAILY_LIMIT.test(reason);
    return down ? "down" : "failed";
  }
  await finish("sent", null);
  return "sent";
}
