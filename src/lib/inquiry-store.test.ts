import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { newKey } from "./inquiry-key";
import { hashKey, loadAnswers, saveAnswers, submitAnswers, unsubscribe, type SaveInput } from "./inquiry-store";
import { answers, sqlFile, testDb } from "./test-support";

const NOW = new Date("2026-12-24T12:00:00Z");
const LATER = new Date("2026-12-24T12:05:00Z");

const input = (key: string, rev: number, over: Parameters<typeof answers>[0] = {}, mode: SaveInput["mode"] = "draft") => ({
  key,
  mode,
  rev,
  answers: answers(over),
});

describe("inquiry store", () => {
  let t: Awaited<ReturnType<typeof testDb>>;
  before(async () => {
    t = await testDb();
  });
  after(() => t.close());
  beforeEach(async () => {
    await t.db.inquiry.deleteMany();
    await t.db.unsubscribe.deleteMany();
  });

  const only = () => t.db.inquiry.findFirstOrThrow();
  const submit = async (key: string, rev: number, over: Parameters<typeof answers>[0] = {}) => {
    const result = await submitAnswers(t.db, input(key, rev, over), NOW);
    assert.equal(result.kind, "submitted");
    return result as Extract<typeof result, { kind: "submitted" }>;
  };
  // Stands in for the confirmation email, which is where edit keys are made.
  const giveEditKey = async (id: string) => {
    const key = newKey();
    await t.db.inquiry.update({ where: { id }, data: { editKeyHash: hashKey(key) } });
    return key;
  };

  test("a partial save makes a draft that can be incomplete", async () => {
    const key = newKey();
    const result = await saveAnswers(t.db, input(key, 1, { name: "A", email: "" }), NOW);
    assert.deepEqual(result, { kind: "saved", rev: 1, status: "draft" });
    const row = await only();
    assert.equal(row.status, "draft");
    assert.equal(row.name, "A");
    assert.equal(row.email, "");
    assert.equal(row.submittedAt, null);
    assert.notEqual(row.draftKeyHash, key, "only a hash of the key is stored");
  });

  test("nothing is stored for a blank form", async () => {
    const result = await saveAnswers(t.db, input(newKey(), 1, { name: "", email: "" }), NOW);
    assert.equal(result.kind, "empty");
    assert.equal(await t.db.inquiry.count(), 0);
  });

  test("saving again updates the same record", async () => {
    const key = newKey();
    await saveAnswers(t.db, input(key, 1, { name: "Ad" }), NOW);
    await saveAnswers(t.db, input(key, 2, { topics: ["AI video creation"], revenueNow: "1m-5m" }), LATER);
    assert.equal(await t.db.inquiry.count(), 1);
    const row = await only();
    assert.equal(row.name, "Ada Okeke");
    assert.equal(row.revenueNow, "1m-5m");
    assert.equal(row.topics, '["AI video creation"]');
  });

  test("first saves that arrive together still make one record", async () => {
    const key = newKey();
    const results = await Promise.all(
      [1, 2, 3, 4, 5].map((rev) => saveAnswers(t.db, input(key, rev, { notes: `tap ${rev}` }), NOW)),
    );
    assert.equal(await t.db.inquiry.count(), 1);
    assert.ok(results.every((r) => r.kind === "saved" || r.kind === "stale"));
    assert.equal((await only()).notes, "tap 5");
  });

  test("a slow older save does not overwrite a newer one, and a repeat changes nothing", async () => {
    const key = newKey();
    await saveAnswers(t.db, input(key, 5, { notes: "newest" }), NOW);
    const old = await saveAnswers(t.db, input(key, 3, { notes: "old" }), LATER);
    assert.deepEqual(old, { kind: "stale", rev: 5, status: "draft" });
    const repeat = await saveAnswers(t.db, input(key, 5, { notes: "same number again" }), LATER);
    assert.equal(repeat.kind, "stale");
    assert.equal((await only()).notes, "newest");
  });

  test("new records can be limited, without blocking existing ones", async () => {
    const key = newKey();
    const no = async () => false;
    assert.equal((await saveAnswers(t.db, input(key, 1), NOW, no)).kind, "limited");
    assert.equal(await t.db.inquiry.count(), 0);
    await saveAnswers(t.db, input(key, 2), NOW);
    assert.equal((await saveAnswers(t.db, input(key, 3), NOW, no)).kind, "saved");
  });

  test("resume: the key brings back exactly what was saved", async () => {
    const key = newKey();
    const given = answers({
      whatsapp: "+2348012345678",
      revenueNow: "under-1m",
      revenueGoal: "5m-20m",
      helpText: "Better ads",
      topics: ["AI video creation", "Monetising your skills"],
      notes: "Teach me",
      morningOptIn: true,
    });
    await saveAnswers(t.db, { key, mode: "draft", rev: 7, answers: given }, NOW);
    assert.deepEqual(await loadAnswers(t.db, key), { answers: given, rev: 7, status: "draft" });
  });

  test("a wrong or malformed key loads nothing and changes nothing", async () => {
    await saveAnswers(t.db, input(newKey(), 1), NOW);
    assert.equal(await loadAnswers(t.db, newKey()), null);
    assert.equal(await loadAnswers(t.db, "1"), null);
    assert.equal(await loadAnswers(t.db, "ada@example.com"), null);
    const stranger = await saveAnswers(t.db, input(newKey(), 9, { notes: "hi" }, "edit"), NOW);
    assert.equal(stranger.kind, "not-found");
    assert.equal(await t.db.inquiry.count(), 1);
  });

  test("typing someone else's email neither shows nor overwrites their answers", async () => {
    const hers = newKey();
    await submit(hers, 1, { notes: "private note" });
    const mine = newKey();
    await saveAnswers(t.db, input(mine, 1, { name: "Eve", notes: "mine" }), LATER);
    await submit(mine, 2, { name: "Eve Obi", notes: "mine" });
    assert.equal(await t.db.inquiry.count(), 2);
    assert.equal((await loadAnswers(t.db, hers))?.answers.notes, "private note");
    assert.equal((await loadAnswers(t.db, mine))?.answers.notes, "mine");
  });

  test("submit needs only a name and a real email", async () => {
    const key = newKey();
    const bad = await submitAnswers(t.db, input(key, 1, { name: "", email: "nope" }), NOW);
    assert.equal(bad.kind, "invalid");
    assert.deepEqual(Object.keys((bad as { errors: object }).errors), ["name", "email"]);
    assert.equal(await t.db.inquiry.count(), 0);

    await submit(key, 2);
    const row = await only();
    assert.equal(row.status, "submitted");
    assert.equal(row.submittedAt?.toISOString(), NOW.toISOString());
  });

  test("submit turns the autosaved draft into the submission", async () => {
    const key = newKey();
    await saveAnswers(t.db, input(key, 1, { email: "" }), NOW);
    const result = await submit(key, 2, { morningOptIn: true });
    assert.equal(await t.db.inquiry.count(), 1);
    assert.equal(result.optIn, true);
    assert.equal(result.email, "ada@example.com");
    const row = await only();
    assert.ok(row.unsubToken, "opted-in people get an unsubscribe token");
    assert.ok(row.optInAt);
  });

  test("submitting twice keeps one record and the first submission time", async () => {
    const key = newKey();
    const first = await submit(key, 1);
    const again = await submitAnswers(t.db, input(key, 2, { notes: "more" }), LATER);
    assert.equal(again.kind, "submitted");
    assert.equal((again as { id: string }).id, first.id);
    assert.equal(await t.db.inquiry.count(), 1);
    assert.equal((await only()).submittedAt?.toISOString(), NOW.toISOString());
    assert.equal((await only()).notes, "more");
  });

  test("autosaves after submitting keep the sent email and name until the button is pressed", async () => {
    const key = newKey();
    await submit(key, 1);
    await saveAnswers(t.db, input(key, 2, { name: "A", email: "ada@exa", notes: "new" }), LATER);
    let row = await only();
    assert.equal(row.email, "ada@example.com");
    assert.equal(row.name, "Ada Okeke");
    assert.equal(row.notes, "new");
    assert.equal(row.status, "submitted");

    await submit(key, 3, { email: "ada@new.example.com" });
    row = await only();
    assert.equal(row.email, "ada@new.example.com");
  });

  test("changing the email from the browser cuts off the old inbox", async () => {
    const browser = newKey();
    const { id } = await submit(browser, 1, { email: "typo@example.com", morningOptIn: true });
    const emailed = await giveEditKey(id);
    const token = (await only()).unsubToken;

    await submit(browser, 2, { email: "ada@example.com", morningOptIn: true });
    assert.equal(await loadAnswers(t.db, emailed), null, "the old edit link is dead");
    assert.notEqual((await only()).unsubToken, token);
    assert.equal(await unsubscribe(t.db, token!, LATER), false);
    assert.ok(await loadAnswers(t.db, browser), "the browser that made the change still works");
  });

  test("changing the email through the edit link keeps that browser working", async () => {
    const { id } = await submit(newKey(), 1);
    const emailed = await giveEditKey(id);
    const result = await submitAnswers(t.db, input(emailed, 2, { email: "new@example.com" }, "edit"), LATER);
    assert.equal(result.kind, "submitted");
    const next = await saveAnswers(t.db, input(emailed, 3, { notes: "still saving" }, "edit"), LATER);
    assert.equal(next.kind, "saved");
    const row = await only();
    assert.equal(row.editKeyHash, null, "the new inbox gets its own link with the next confirmation");
    assert.equal(row.notes, "still saving");
  });

  test("a bad edit link cannot create a record", async () => {
    const result = await submitAnswers(t.db, input(newKey(), 1, {}, "edit"), NOW);
    assert.equal(result.kind, "not-found");
    assert.equal(await t.db.inquiry.count(), 0);
  });

  test("an autosave changes only the answers it lists", async () => {
    const key = newKey();
    await saveAnswers(t.db, input(key, 1, { notes: "from the laptop", revenueNow: "5m-20m" }), NOW);
    // An older tab, sending the answers it still shows.
    await saveAnswers(t.db, { ...input(key, 2, { notes: "", whatsapp: "080" }), fields: ["whatsapp"] }, LATER);
    const row = await only();
    assert.equal(row.whatsapp, "080");
    assert.equal(row.notes, "from the laptop");
    assert.equal(row.revenueNow, "5m-20m");
    assert.equal(row.rev, 2);
  });

  test("the button stores what was sent, even if something newer had landed", async () => {
    const key = newKey();
    await saveAnswers(t.db, input(key, 40, { notes: "saved by another tab" }), NOW);
    const result = await submit(key, 3, { notes: "what is on this screen" });
    assert.equal(result.rev, 41);
    const row = await only();
    assert.deepEqual([row.status, row.notes], ["submitted", "what is on this screen"]);
  });

  test("unticking through the edit link stops every response with that address", async () => {
    const first = await submit(newKey(), 1, { morningOptIn: true });
    await submit(newKey(), 1, { morningOptIn: true });
    const emailed = await giveEditKey(first.id);
    // Autosave stores the untick first, then the button is pressed.
    await saveAnswers(t.db, { ...input(emailed, 5, { morningOptIn: false }, "edit"), fields: ["morningOptIn"] }, LATER);
    await submitAnswers(t.db, input(emailed, 6, { morningOptIn: false }, "edit"), LATER);
    assert.equal(await t.db.inquiry.count({ where: { morningOptIn: true } }), 0);
  });

  test("an unticked response stays out of the way of one that opted in", async () => {
    const never = await submit(newKey(), 1);
    await submit(newKey(), 1, { morningOptIn: true });
    const emailed = await giveEditKey(never.id);
    await submitAnswers(t.db, input(emailed, 5, { notes: "a typo fixed" }, "edit"), LATER);
    assert.equal(await t.db.inquiry.count({ where: { morningOptIn: true } }), 1);
  });

  test("unsubscribe stops every record with that email and stays until the inbox owner opts back in", async () => {
    const first = await submit(newKey(), 1, { morningOptIn: true });
    await submit(newKey(), 1, { morningOptIn: true });
    const token = (await t.db.inquiry.findUniqueOrThrow({ where: { id: first.id } })).unsubToken!;

    assert.equal(await unsubscribe(t.db, newKey(), NOW), false);
    assert.equal(await unsubscribe(t.db, "nonsense", NOW), false);
    assert.equal(await unsubscribe(t.db, token, NOW), true);
    assert.equal(await unsubscribe(t.db, token, LATER), true, "a second click is harmless");
    assert.equal(await t.db.inquiry.count({ where: { morningOptIn: true } }), 0);
    assert.equal(await t.db.unsubscribe.count(), 1);

    // Anyone can type this address into a new form, so that does not undo it.
    await submit(newKey(), 1, { morningOptIn: true });
    assert.equal(await t.db.unsubscribe.count(), 1);

    // The emailed link proves control of the inbox.
    const emailed = await giveEditKey(first.id);
    await submitAnswers(t.db, input(emailed, 5, { morningOptIn: true }, "edit"), LATER);
    assert.equal(await t.db.unsubscribe.count(), 0);
  });
});

test("the migration keeps old rows and counts them as submitted", async () => {
  const t = await testDb(["001_schema.sql"]);
  try {
    await t.raw.execute(
      `INSERT INTO "VeluInquiry" ("id","name","email","topics","createdAt") VALUES ('old','Ada','ada@example.com','[]','2026-07-02T09:00:00+00:00')`,
    );
    await t.raw.executeMultiple(sqlFile("002_inquiry_autosave.sql"));
    const row = await t.db.inquiry.findUniqueOrThrow({ where: { id: "old" } });
    assert.equal(row.status, "submitted");
    assert.equal(row.submittedAt?.toISOString(), "2026-07-02T09:00:00.000Z");
    assert.equal(row.morningOptIn, false);
    assert.equal(row.rev, 0);
    assert.equal(row.draftKeyHash, null);
  } finally {
    await t.close();
  }
});
