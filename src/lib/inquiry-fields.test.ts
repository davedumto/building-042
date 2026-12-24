import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_ANSWERS,
  GOAL_RANGES,
  REVENUE_RANGES,
  callName,
  cleanAnswers,
  isBlank,
  isEmail,
  revenueLabel,
  submitErrors,
} from "./inquiry-fields";
import { isKey, newKey } from "./inquiry-key";
import { addDays, formatDay, lagosDate, startOfLagosDay } from "./lagos";

test("the revenue choices are the seven asked for; a goal of nothing is not offered", () => {
  assert.deepEqual(
    REVENUE_RANGES.map((r) => r.label),
    ["No revenue yet", "Under ₦1m", "₦1m – 5m", "₦5m – 20m", "₦20m – 100m", "Over ₦100m", "Prefer not to say"],
  );
  assert.equal(GOAL_RANGES.length, 6);
  assert.equal(revenueLabel("5m-20m"), "₦5m – 20m");
  assert.equal(revenueLabel("lots"), null);
  assert.equal(revenueLabel(null), null);
});

test("cleanAnswers turns anything at all into safe answers", () => {
  for (const junk of [undefined, null, 7, "text", [], { topics: "x", name: 4, morningOptIn: 1 }]) {
    assert.deepEqual(cleanAnswers(junk), EMPTY_ANSWERS);
  }
  const cleaned = cleanAnswers({ name: "  Ada  ", email: " Ada@Example.COM ", extraField: "x" });
  assert.equal(cleaned.name, "Ada");
  assert.equal(cleaned.email, "ada@example.com");
  assert.ok(!("extraField" in cleaned));
});

test("isEmail takes one plain address and nothing that could name another", () => {
  for (const good of ["a@b.co", "ada.okeke+velu@mail.example.ng", "o'neil_1@x-y.org"]) {
    assert.ok(isEmail(good), good);
  }
  for (const bad of [
    "",
    "ada",
    "ada@example",
    "a b@c.co",
    "a@b@c.co",
    "x<victim@example.com>",
    "x,victim@example.com",
    "a@b.co,c.co",
    "x;victim@example.com",
    '"x"victim@example.com',
    "group:victim@example.com",
    "a@[1.2.3].4",
    "a\\b@c.co",
  ]) {
    assert.ok(!isEmail(bad), bad);
  }
});

test("only name and email are required", () => {
  assert.deepEqual(submitErrors({ name: "Ada", email: "a@b.co" }), {});
  assert.deepEqual(Object.keys(submitErrors({ name: " A ", email: "a@b" })), ["name", "email"]);
});

test("isBlank is true only when nothing at all has been entered", () => {
  assert.ok(isBlank(EMPTY_ANSWERS));
  assert.ok(isBlank({ ...EMPTY_ANSWERS, name: "   " }));
  for (const change of [{ whatsapp: "0" }, { revenueGoal: "1m-5m" }, { topics: ["x"] }, { morningOptIn: true }]) {
    assert.ok(!isBlank({ ...EMPTY_ANSWERS, ...change }), JSON.stringify(change));
  }
});

test("callName keeps a title with its name", () => {
  assert.equal(callName("  Engr. Tunde Bello "), "Engr. Tunde");
  assert.equal(callName("Ada"), "Ada");
  assert.equal(callName(""), "");
});

test("keys are long, random, URL-safe and recognisable", () => {
  const keys = new Set(Array.from({ length: 200 }, newKey));
  assert.equal(keys.size, 200);
  for (const key of keys) assert.ok(isKey(key), key);
  for (const not of ["", "1", "a".repeat(42), "a".repeat(44), "a@".padEnd(43, "a"), 43, null]) {
    assert.ok(!isKey(not), String(not));
  }
});

test("dates follow the Lagos day, which starts at 23:00 UTC", () => {
  assert.equal(lagosDate(new Date("2026-12-31T22:59:59Z")), "2026-12-31");
  assert.equal(lagosDate(new Date("2026-12-31T23:00:00Z")), "2027-01-01");
  assert.equal(startOfLagosDay("2027-01-01").toISOString(), "2026-12-31T23:00:00.000Z");
  assert.equal(addDays("2027-01-03", -5), "2026-12-29");
  assert.equal(formatDay("2027-01-01"), "1 January");
});
