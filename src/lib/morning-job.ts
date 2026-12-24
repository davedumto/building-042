import type { PrismaClient } from "@prisma/client";
import { mailContext, retryDeliveries, type DeliveryDeps } from "./inquiry-delivery";
import { mailbox } from "./inquiry-fields";
import { newKey } from "./inquiry-key";
import { morningEmail } from "./inquiry-mail";
import { lagosDate, startOfLagosDay } from "./lagos";
import { sendOnce } from "./mail-outbox";
import type { MorningMessage } from "./morning-messages";
import { dropExpiredLimits } from "./rate-limit";

export interface Subscriber {
  id: string;
  name: string;
  email: string;
  unsubToken: string | null;
}

// Everyone on the morning list, one entry per inbox: submitted, opted in and
// not unsubscribed. `before` keeps out people who submitted today, whose first
// message is tomorrow's. The admin inbox counts the same list.
export async function morningList(db: PrismaClient, before?: Date): Promise<Subscriber[]> {
  const rows = await db.inquiry.findMany({
    where: {
      status: "submitted",
      morningOptIn: true,
      ...(before ? { OR: [{ submittedAt: { lt: before } }, { submittedAt: null, createdAt: { lt: before } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, unsubToken: true },
  });
  const gone = new Set((await db.unsubscribe.findMany()).map((u) => u.email));
  const byMailbox = new Map<string, Subscriber>();
  for (const row of rows) {
    const address = mailbox(row.email);
    if (row.email && !gone.has(address) && !byMailbox.has(address)) byMailbox.set(address, row);
  }
  return [...byMailbox.values()];
}

export interface MorningReport {
  date: string;
  sent: number;
  failed: number;
  note: string;
}

export interface MorningDeps extends DeliveryDeps {
  messages: Record<string, MorningMessage>;
  launchDate: string | null;
  outOfTime: () => boolean; // stop before the server's time limit
}

const GIVE_UP_AFTER = 3; // failures in a row because the mail server is down

export async function runMorningJob(deps: MorningDeps): Promise<MorningReport> {
  const date = lagosDate(deps.now);
  const report: MorningReport = { date, sent: 0, failed: 0, note: "done" };

  // Today's message goes first: it is only any use today, while a missed
  // confirmation can go with a later run.
  report.note = await sendToday(deps, date, report);
  await retryDeliveries(deps, deps.outOfTime);
  await dropExpiredLimits(deps.db, deps.now);
  return report;
}

// Returns how it ended, and counts into `report`.
async function sendToday(deps: MorningDeps, date: string, report: MorningReport): Promise<string> {
  const message = deps.messages[date];
  if (!message) return "no message for today";
  if (deps.launchDate && date > deps.launchDate) return "after the launch date";

  // Looked up once, so a later run gets straight to whoever is left.
  const logged = await deps.db.mailLog.findMany({
    where: { kind: "morning", dedupeKey: { startsWith: `morning:${date}:` }, status: { not: "failed" } },
    select: { dedupeKey: true },
  });
  const done = new Set(logged.map((log) => log.dedupeKey));

  // Longest on the list first.
  const people = (await morningList(deps.db, startOfLagosDay(date))).reverse();
  let down = 0;
  for (const person of people) {
    const key = `morning:${date}:${mailbox(person.email)}`;
    if (done.has(key)) continue;
    if (deps.outOfTime()) return "out of time; the next run continues";
    const result = await sendOnce(deps.db, deps.send, {
      key,
      kind: "morning",
      inquiryId: person.id,
      now: deps.now,
      dailyLimit: deps.dailyLimit,
      build: async () => {
        let token = person.unsubToken;
        if (!token) {
          token = newKey();
          await deps.db.inquiry.update({ where: { id: person.id }, data: { unsubToken: token } });
        }
        const oneClick = `${deps.siteUrl}/api/unsubscribe?t=${token}`;
        return {
          to: person.email,
          headers: {
            "List-Unsubscribe": `<${oneClick}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
          ...morningEmail(mailContext(deps), {
            message,
            name: person.name,
            date,
            unsubscribeUrl: `${deps.siteUrl}/unsubscribe?t=${token}`,
          }),
        };
      },
    });
    if (result === "limit") return "daily sending limit reached";
    if (result === "sent") report.sent++;
    if (result === "failed" || result === "down") report.failed++;
    down = result === "down" ? down + 1 : 0;
    if (down >= GIVE_UP_AFTER) return "the mail server is not accepting mail; the next run tries again";
  }
  return "done";
}
