import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import type { EmailMessage } from "./email";
import type { DeliveryDeps } from "./inquiry-delivery";
import { EMPTY_ANSWERS, type Answers } from "./inquiry-fields";

// Shared by the tests that need a database or a mailer. The database is a
// throwaway file built from the same SQL as production, so the tests check the
// migration too. It never points at Turso.

export const sqlFile = (name: string) => readFileSync(join(process.cwd(), "prisma/turso", name), "utf8");

export async function testDb(files = ["001_schema.sql", "002_inquiry_autosave.sql"]) {
  const dir = mkdtempSync(join(tmpdir(), "velu-test-"));
  const url = `file:${join(dir, "test.db")}`;
  const raw = createClient({ url });
  for (const file of files) await raw.executeMultiple(sqlFile(file));
  const db = new PrismaClient({ adapter: new PrismaLibSQL({ url }) });
  return {
    db,
    raw,
    async close() {
      await db.$disconnect();
      raw.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export function fakeMailer() {
  const sent: EmailMessage[] = [];
  let failures = 0;
  let failure = new Error("SMTP is down");
  return {
    sent,
    failNext(times = 1, error = new Error("SMTP is down")) {
      failures = times;
      failure = error;
    },
    async send(message: EmailMessage) {
      if (failures > 0) {
        failures--;
        throw failure;
      }
      sent.push(message);
    },
  };
}

// An error shaped like the ones Nodemailer throws.
export const smtpError = (code: string, message: string) => Object.assign(new Error(message), { code });

export function delivery(
  db: PrismaClient,
  send: DeliveryDeps["send"],
  over: Partial<DeliveryDeps> = {},
): DeliveryDeps {
  return {
    db,
    send,
    siteUrl: "https://velu.test",
    teamEmails: ["team@velu.test"],
    dailyLimit: 400,
    now: new Date("2026-12-24T12:00:00Z"),
    linkSecret: "test-link-secret",
    ...over,
  };
}

export const answers = (over: Partial<Answers> = {}): Answers => ({
  ...EMPTY_ANSWERS,
  name: "Ada Okeke",
  email: "ada@example.com",
  ...over,
});

// The secret in the edit link of a confirmation email.
export const editKeyIn = (message: EmailMessage) => message.text.match(/#edit=([A-Za-z0-9_-]{43})/)?.[1] ?? "";
