import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { deliverSubmission, retryDeliveries } from "./inquiry-delivery";
import { newKey } from "./inquiry-key";
import { loadAnswers, saveAnswers, submitAnswers } from "./inquiry-store";
import { MAX_ATTEMPTS, sendOnce } from "./mail-outbox";
import { answers, delivery, editKeyIn, fakeMailer, smtpError, testDb } from "./test-support";

const NOW = new Date("2026-12-24T12:00:00Z");
const hours = (n: number) => new Date(NOW.getTime() + n * 3_600_000);

let t: Awaited<ReturnType<typeof testDb>>;
let mail: ReturnType<typeof fakeMailer>;
const originalError = console.error;

before(async () => {
  t = await testDb();
  console.error = () => {}; // failed sends are expected here
});
after(async () => {
  console.error = originalError;
  await t.close();
});
beforeEach(async () => {
  await t.db.inquiry.deleteMany();
  await t.db.mailLog.deleteMany();
  await t.db.unsubscribe.deleteMany();
  mail = fakeMailer();
});

const deps = (over: Parameters<typeof delivery>[2] = {}) => delivery(t.db, mail.send, over);
async function submit(over: Parameters<typeof answers>[0] = {}, key = newKey(), rev = 1, now = NOW) {
  const result = await submitAnswers(t.db, { key, mode: "draft", rev, answers: answers(over) }, now);
  assert.equal(result.kind, "submitted");
  return (result as { id: string }).id;
}
const to = (address: string) => mail.sent.filter((m) => m.to === address);

describe("send once", () => {
  const job = (key: string, over: object = {}) => ({
    key,
    kind: "morning" as const,
    inquiryId: "x",
    now: NOW,
    dailyLimit: 10,
    build: () => ({ to: "a@b.co", subject: "s", html: "h", text: "t" }),
    ...over,
  });

  test("the same key is only ever sent once, even by runs at the same moment", async () => {
    const results = await Promise.all([1, 2, 3].map(() => sendOnce(t.db, mail.send, job("k"))));
    results.push(await sendOnce(t.db, mail.send, job("k", { now: hours(48) })));
    assert.equal(results.filter((r) => r === "sent").length, 1);
    assert.equal(mail.sent.length, 1);
  });

  test("a failed send can be tried again, but not for ever", async () => {
    mail.failNext(MAX_ATTEMPTS + 5);
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      assert.equal(await sendOnce(t.db, mail.send, job("k")), "failed");
    }
    assert.equal(await sendOnce(t.db, mail.send, job("k")), "skipped");
    const log = await t.db.mailLog.findUniqueOrThrow({ where: { dedupeKey: "k" } });
    assert.equal(log.attempts, MAX_ATTEMPTS);
    assert.equal(log.error, "SMTP is down");
  });

  test("it says when the mail server itself is the problem", async () => {
    const cases = [
      ["EAUTH", "Invalid login", "down"],
      ["ETIMEDOUT", "Connection timeout", "down"],
      ["EENVELOPE", "Data command failed: 550 5.4.5 Daily user sending limit exceeded", "down"],
      ["EENVELOPE", "Recipient rejected: 550 5.1.1 no such user", "failed"],
    ];
    for (const [i, [code, message, expected]] of cases.entries()) {
      mail.failNext(1, smtpError(code, message));
      assert.equal(await sendOnce(t.db, mail.send, job(`case-${i}`)), expected, message);
    }
  });

  test("a morning message that may have gone out is never sent again", async () => {
    mail.failNext(1, smtpError("ETIMEDOUT", "Timeout"));
    await sendOnce(t.db, mail.send, job("may-have-arrived"));
    assert.equal(await sendOnce(t.db, mail.send, job("may-have-arrived")), "skipped");

    mail.failNext(1, smtpError("ETIMEDOUT", "Connection timeout"));
    await sendOnce(t.db, mail.send, job("never-connected"));
    assert.equal(await sendOnce(t.db, mail.send, job("never-connected")), "sent");
  });

  test("a send cut off half way is tried again, except for morning messages", async () => {
    for (const kind of ["confirm", "morning"] as const) {
      const row = { dedupeKey: kind, kind, status: "sending", createdAt: NOW, updatedAt: NOW };
      await t.db.mailLog.create({ data: row });
    }
    const resend = (kind: "confirm" | "morning", now: Date) =>
      sendOnce(t.db, mail.send, { ...job(kind, { now }), kind });
    assert.equal(await resend("confirm", new Date(NOW.getTime() + 60_000)), "skipped", "it may still be going");
    assert.equal(await resend("confirm", hours(1)), "sent");
    assert.equal(await resend("morning", hours(1)), "skipped");
  });

  test("the daily limit holds, and lifts a day later", async () => {
    const one = { dailyLimit: 1 };
    assert.equal(await sendOnce(t.db, mail.send, job("a", one)), "sent");
    assert.equal(await sendOnce(t.db, mail.send, job("b", one)), "limit");
    assert.equal(await sendOnce(t.db, mail.send, job("b", { ...one, now: hours(25) })), "sent");
  });
});

describe("confirmation and team copy", () => {
  test("the edit link in the confirmation opens exactly those answers", async () => {
    const id = await submit({ notes: "Teach me ads", revenueNow: "1m-5m" });
    await deliverSubmission(deps(), id);

    const [confirmation] = to("ada@example.com");
    const key = editKeyIn(confirmation);
    assert.ok(confirmation.text.includes(`https://velu.test/inquiry#edit=${key}`));
    assert.equal((await loadAnswers(t.db, key))?.answers.notes, "Teach me ads");

    const [team] = to("team@velu.test");
    assert.equal(team.subject, "New inquiry: Ada Okeke");
    assert.ok(!team.text.includes("#edit=") && !team.html.includes("#edit="), "no private link to the team");
  });

  test("delivering twice sends nothing new", async () => {
    const id = await submit();
    await deliverSubmission(deps(), id);
    await deliverSubmission(deps(), id);
    assert.equal(mail.sent.length, 2);
  });

  test("a draft is never emailed", async () => {
    await saveAnswers(t.db, { key: newKey(), mode: "draft", rev: 1, answers: answers() }, NOW);
    const { id } = await t.db.inquiry.findFirstOrThrow();
    await deliverSubmission(deps(), id);
    await retryDeliveries(deps());
    assert.equal(mail.sent.length, 0);
  });

  test("a failed email leaves the submission in place and is resent later", async () => {
    const id = await submit();
    mail.failNext(2);
    await deliverSubmission(deps(), id);
    assert.equal(mail.sent.length, 0);
    assert.equal((await t.db.inquiry.findUniqueOrThrow({ where: { id } })).status, "submitted");

    await retryDeliveries(deps({ now: hours(20) }));
    assert.deepEqual(mail.sent.map((m) => m.to).sort(), ["ada@example.com", "team@velu.test"]);
    assert.ok(await loadAnswers(t.db, editKeyIn(to("ada@example.com")[0])), "the resent link works");
  });

  test("a submission whose emails never started is picked up", async () => {
    await submit();
    await retryDeliveries(deps({ now: hours(20) }));
    assert.equal(mail.sent.length, 2);
  });

  test("an update tells the team again, without a second confirmation", async () => {
    const key = newKey();
    const id = await submit({}, key, 1);
    await deliverSubmission(deps(), id);
    await submit({ notes: "changed" }, key, 2);
    await deliverSubmission(deps(), id);
    assert.equal(to("ada@example.com").length, 1);
    assert.deepEqual(
      to("team@velu.test").map((m) => m.subject),
      ["New inquiry: Ada Okeke", "Updated inquiry: Ada Okeke"],
    );
  });

  test("edits that only autosaved reach the team with the daily run, once", async () => {
    const key = newKey();
    const id = await submit({}, key, 1);
    await deliverSubmission(deps(), id);
    await saveAnswers(t.db, { key, mode: "draft", rev: 2, answers: answers({ notes: "later thought" }) }, hours(1));

    await retryDeliveries(deps({ now: hours(20) }));
    await retryDeliveries(deps({ now: hours(21) }));
    assert.equal(to("team@velu.test").length, 2);
    assert.ok(to("team@velu.test")[1].text.includes("later thought"));
  });

  test("a new address gets its own confirmation and link", async () => {
    const key = newKey();
    const id = await submit({ email: "typo@example.com" }, key, 1);
    await deliverSubmission(deps(), id);
    const old = editKeyIn(to("typo@example.com")[0]);
    await submit({ email: "ada@example.com" }, key, 2);
    await deliverSubmission(deps(), id);

    assert.equal(await loadAnswers(t.db, old), null);
    assert.ok(await loadAnswers(t.db, editKeyIn(to("ada@example.com")[0])));
  });

  test("one address gets at most three confirmations a day, however many forms name it", async () => {
    for (let i = 0; i < 6; i++) await deliverSubmission(deps(), await submit());
    assert.equal(to("ada@example.com").length, 3);
    assert.equal(to("team@velu.test").length, 6, "the team still hears about every one");
  });

  test("sending again carries the same link, so the first copy still works", async () => {
    const id = await submit();
    // Delivered, but the mail server went quiet before saying so.
    const delivered: string[] = [];
    await deliverSubmission(
      deps({
        send: async (message) => {
          delivered.push(editKeyIn(message));
          throw smtpError("ETIMEDOUT", "Timeout");
        },
      }),
      id,
    );
    await retryDeliveries(deps({ now: hours(20) }));
    assert.equal(editKeyIn(to("ada@example.com")[0]), delivered[0]);
    assert.ok(await loadAnswers(t.db, delivered[0]));
  });

  test("going back to an earlier address brings its link back to life", async () => {
    const key = newKey();
    const id = await submit({ email: "first@example.com" }, key, 1);
    await deliverSubmission(deps(), id);
    const original = editKeyIn(to("first@example.com")[0]);

    await submit({ email: "second@example.com" }, key, 2);
    await deliverSubmission(deps(), id);
    assert.equal(await loadAnswers(t.db, original), null);

    await submit({ email: "first@example.com" }, key, 3);
    await deliverSubmission(deps(), id);
    assert.ok(await loadAnswers(t.db, original));
    assert.equal(to("first@example.com").length, 1, "without emailing it twice");
  });

  test("without a secret the link is random and still works", async () => {
    const id = await submit();
    await deliverSubmission(deps({ linkSecret: null }), id);
    assert.ok(await loadAnswers(t.db, editKeyIn(to("ada@example.com")[0])));
  });

  test("one inbox written different ways still gets at most three a day", async () => {
    const spellings = ["a.da@gmail.com", "ada+1@gmail.com", "ada+2@googlemail.com", "ad.a@gmail.com", "ada@gmail.com"];
    for (const email of spellings) await deliverSubmission(deps(), await submit({ email }));
    assert.equal(mail.sent.filter((m) => m.to !== "team@velu.test").length, 3);
  });

  test("retrying gives up when the mail server is down", async () => {
    for (const email of ["a", "b", "c", "d", "e"]) await submit({ email: `${email}@example.com` });
    let attempts = 0;
    await retryDeliveries(
      deps({
        now: hours(20),
        send: async () => {
          attempts++;
          throw smtpError("EAUTH", "Invalid login");
        },
      }),
    );
    assert.equal(attempts, 3);
  });

  test("without team addresses only the confirmation goes, and the copy follows once they are set", async () => {
    const id = await submit();
    await deliverSubmission(deps({ teamEmails: [] }), id);
    assert.equal(mail.sent.length, 1);
    await retryDeliveries(deps({ now: hours(20) }));
    assert.equal(to("team@velu.test").length, 1);
  });

  test("an unsubscribed person is told so, not that they are on the list", async () => {
    await t.db.unsubscribe.create({ data: { email: "ada@example.com", createdAt: NOW } });
    await deliverSubmission(deps(), await submit({ morningOptIn: true }));
    const [confirmation] = to("ada@example.com");
    assert.ok(confirmation.text.includes("You unsubscribed from the morning emails earlier"));
    assert.ok(!confirmation.text.includes("on the morning list"));
    assert.ok(!confirmation.text.includes("/unsubscribe?t="));
  });
});
