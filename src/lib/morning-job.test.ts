import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { newKey } from "./inquiry-key";
import { saveAnswers, submitAnswers, unsubscribe } from "./inquiry-store";
import { morningList, runMorningJob, type MorningDeps } from "./morning-job";
import { LAUNCH_DATE, MORNING_MESSAGES, nextMessageDate, type MorningMessage } from "./morning-messages";
import { answers, delivery, fakeMailer, smtpError, testDb } from "./test-support";

const EARLIER = new Date("2026-12-20T09:00:00Z");
const NEW_YEAR_7AM = new Date("2027-01-01T06:05:00Z"); // 07:05 in Lagos
const MESSAGES: Record<string, MorningMessage> = {
  "2027-01-01": { subject: "Happy New Year, {name}", heading: "Happy New Year, {name}.", paragraphs: ["Go, {name}."] },
  "2027-01-05": { subject: "Your ticket", heading: "Today, {name}.", paragraphs: ["Here it is."], ticket: true },
};

let t: Awaited<ReturnType<typeof testDb>>;
let mail: ReturnType<typeof fakeMailer>;
const originals = { error: console.error };

before(async () => {
  t = await testDb();
  console.error = () => {};
});
after(async () => {
  console.error = originals.error;
  await t.close();
});
beforeEach(async () => {
  await t.db.inquiry.deleteMany();
  await t.db.mailLog.deleteMany();
  await t.db.unsubscribe.deleteMany();
  mail = fakeMailer();
});

const run = (over: Partial<MorningDeps> = {}) =>
  runMorningJob({
    ...delivery(t.db, mail.send, { now: NEW_YEAR_7AM, teamEmails: [] }),
    messages: MESSAGES,
    launchDate: null,
    outOfTime: () => false,
    ...over,
  });

// Signed up and already sent their confirmation, so only morning mail is left.
async function signUp(email: string, over: Parameters<typeof answers>[0] = {}, at = EARLIER) {
  const result = await submitAnswers(
    t.db,
    { key: newKey(), mode: "draft", rev: 1, answers: answers({ email, morningOptIn: true, ...over }) },
    at,
  );
  assert.equal(result.kind, "submitted");
  const { id } = result as { id: string };
  await t.db.mailLog.create({
    data: { dedupeKey: `confirm:${id}:${email}`, kind: "confirm", status: "sent", createdAt: at, updatedAt: at },
  });
  return id;
}
const recipients = () => mail.sent.map((m) => m.to).sort();

describe("morning job", () => {
  test("goes only to people who submitted, opted in and have not unsubscribed", async () => {
    await signUp("yes@example.com");
    await signUp("no@example.com", { morningOptIn: false });
    const gone = await signUp("gone@example.com");
    const token = (await t.db.inquiry.findUniqueOrThrow({ where: { id: gone } })).unsubToken!;
    await unsubscribe(t.db, token, EARLIER);
    await saveAnswers(
      t.db,
      { key: newKey(), mode: "draft", rev: 1, answers: answers({ email: "draft@example.com", morningOptIn: true }) },
      EARLIER,
    );

    const report = await run();
    assert.deepEqual(recipients(), ["yes@example.com"]);
    assert.deepEqual(report, { date: "2027-01-01", sent: 1, failed: 0, note: "done" });
    assert.equal(mail.sent[0].subject, "Happy New Year, Ada");
    assert.ok(mail.sent[0].text.includes("Go, Ada."));
  });

  test("running again sends nothing twice, even to someone who submitted twice", async () => {
    await signUp("ada@example.com");
    await signUp("ada@example.com");
    await run();
    const second = await run({ now: new Date("2027-01-01T07:05:00Z") });
    assert.equal(mail.sent.length, 1);
    assert.equal(second.sent, 0);
  });

  test("two runs at the same moment still send one each", async () => {
    await signUp("a@example.com");
    await signUp("b@example.com");
    await Promise.all([run(), run()]);
    assert.deepEqual(recipients(), ["a@example.com", "b@example.com"]);
  });

  test("a date with no message sends nothing", async () => {
    await signUp("ada@example.com");
    const report = await run({ now: new Date("2027-01-02T06:05:00Z") });
    assert.equal(report.note, "no message for today");
    assert.equal(mail.sent.length, 0);
  });

  test("someone who signed up today, by Lagos time, starts tomorrow", async () => {
    await signUp("yesterday@example.com", {}, new Date("2026-12-31T22:30:00Z")); // 23:30 in Lagos
    await signUp("today@example.com", {}, new Date("2026-12-31T23:30:00Z")); // 00:30 in Lagos
    await run();
    assert.deepEqual(recipients(), ["yesterday@example.com"]);
    assert.equal((await morningList(t.db)).length, 2, "the inbox counts them both");
  });

  test("nothing goes out after the launch date", async () => {
    await signUp("ada@example.com");
    const report = await run({ launchDate: "2026-12-31" });
    assert.equal(report.note, "after the launch date");
    assert.equal(mail.sent.length, 0);
  });

  test("every email has one-click unsubscribe that works", async () => {
    await signUp("ada@example.com");
    await run();
    const [message] = mail.sent;
    const header = message.headers?.["List-Unsubscribe"] ?? "";
    assert.equal(message.headers?.["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
    const token = header.match(/^<https:\/\/velu\.test\/api\/unsubscribe\?t=([A-Za-z0-9_-]{43})>$/)?.[1];
    assert.ok(token);
    assert.ok(message.text.includes(`https://velu.test/unsubscribe?t=${token}`));
    assert.ok(message.html.includes(`https://velu.test/unsubscribe?t=${token}`));

    await unsubscribe(t.db, token, NEW_YEAR_7AM);
    await run({ now: new Date("2027-01-05T06:05:00Z") });
    assert.equal(mail.sent.length, 1);
  });

  test("a failed send is retried by the next run, without repeating the rest", async () => {
    await signUp("a@example.com");
    await signUp("b@example.com");
    mail.failNext(1);
    const first = await run();
    assert.deepEqual([first.sent, first.failed], [1, 1]);
    await run({ now: new Date("2027-01-01T07:05:00Z") });
    assert.deepEqual(recipients(), ["a@example.com", "b@example.com"]);
  });

  test("it stops before the time limit and the next run finishes", async () => {
    await signUp("a@example.com");
    await signUp("b@example.com");
    let checks = 0;
    const first = await run({ outOfTime: () => checks++ > 0 });
    assert.equal(first.note, "out of time; the next run continues");
    assert.equal(mail.sent.length, 1);
    await run();
    assert.equal(mail.sent.length, 2);
  });

  test("it stops at the daily sending limit", async () => {
    await signUp("a@example.com");
    await signUp("b@example.com");
    const report = await run({ dailyLimit: 1 });
    assert.equal(report.note, "daily sending limit reached");
    assert.equal(mail.sent.length, 1);
  });

  test("one inbox written different ways gets one message", async () => {
    await signUp("ada@gmail.com");
    await signUp("a.da+velu@gmail.com");
    await run();
    assert.equal(mail.sent.length, 1);
  });

  test("unsubscribing covers other spellings of the same inbox", async () => {
    const id = await signUp("ada+one@example.com");
    await signUp("ada+two@example.com");
    const token = (await t.db.inquiry.findUniqueOrThrow({ where: { id } })).unsubToken!;
    await unsubscribe(t.db, token, EARLIER);
    await run();
    assert.equal(mail.sent.length, 0);
  });

  test("today's message goes before any catching up, which also watches the time", async () => {
    await signUp("reader@example.com");
    const submitted = await submitAnswers(
      t.db,
      { key: newKey(), mode: "draft", rev: 1, answers: answers({ email: "late@example.com" }) },
      new Date("2026-12-31T20:00:00Z"),
    );
    assert.equal(submitted.kind, "submitted");

    let checks = 0;
    await run({ outOfTime: () => checks++ > 0 });
    assert.deepEqual(recipients(), ["reader@example.com"], "no time left for the confirmation");

    await run({ now: new Date("2027-01-01T07:05:00Z") });
    assert.deepEqual(mail.sent.map((m) => m.to), ["reader@example.com", "late@example.com"]);
  });

  test("it stops when the mail server is down, and the next run sends to everyone", async () => {
    for (const email of ["a", "b", "c", "d", "e"]) await signUp(`${email}@example.com`);
    mail.failNext(3, smtpError("EAUTH", "Invalid login"));
    const first = await run();
    assert.equal(first.note, "the mail server is not accepting mail; the next run tries again");
    assert.deepEqual([first.sent, first.failed], [0, 3]);

    await run({ now: new Date("2027-01-01T07:05:00Z") });
    assert.equal(mail.sent.length, 5);
  });

  test("the launch-day message carries a ticket with the reader's name and the date", async () => {
    await signUp("ada@example.com", { name: "Ada <Okeke>" });
    await run({ now: new Date("2027-01-05T06:05:00Z") });
    const [message] = mail.sent;
    assert.ok(message.html.includes("ADMIT ONE"));
    assert.ok(message.html.includes("Ada &lt;Okeke&gt;"));
    assert.ok(!message.html.includes("<Okeke>"));
    assert.ok(message.text.includes("ADMIT ONE · Ada <Okeke> · 5 January"));
  });
});

test("the real message file has New Year's Day, and dates the launch messages from LAUNCH_DATE", () => {
  assert.ok(MORNING_MESSAGES["2027-01-01"]);
  assert.equal(nextMessageDate("2026-12-24"), "2027-01-01");
  assert.equal(nextMessageDate("2027-06-01", MESSAGES), null);
  const tickets = Object.entries(MORNING_MESSAGES).filter(([, m]) => m.ticket);
  assert.deepEqual(tickets.map(([date]) => date), LAUNCH_DATE ? [LAUNCH_DATE] : []);
});
