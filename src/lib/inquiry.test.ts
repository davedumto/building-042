import { test } from "node:test";
import assert from "node:assert/strict";
import {
  decodeTopics,
  encodeTopics,
  groupOf,
  inquiryCsvRows,
  tallyTopics,
} from "./inquiry";
import { rec } from "./inquiry-fixtures";

test("encodeTopics and decodeTopics round-trip, including commas in labels", () => {
  const topics = ["Monetising AI skills", "Tea, biscuits, and AI"];
  assert.deepEqual(decodeTopics(encodeTopics(topics)), topics);
});

test("decodeTopics returns [] for malformed JSON, non-arrays and non-string items", () => {
  assert.deepEqual(decodeTopics("not json"), []);
  assert.deepEqual(decodeTopics('{"a":1}'), []);
  assert.deepEqual(decodeTopics('["ok", 3, null, "also ok"]'), ["ok", "also ok"]);
  assert.deepEqual(decodeTopics(""), []);
});

test("groupOf maps known topics to their group and unknown topics to Other", () => {
  assert.equal(groupOf("AI video creation"), "AI video");
  assert.equal(groupOf("Something new"), "Other");
});

test("tallyTopics counts each person once per topic and sorts by popularity", () => {
  const tally = tallyTopics([
    rec({ topics: ["AI video creation", "Monetising AI skills"] }),
    rec({ topics: ["AI video creation", "AI video creation"] }), // duplicate in one submission
    rec({ topics: ["Monetising AI skills"] }),
    rec({ topics: [] }),
  ]);
  assert.deepEqual(
    tally.map((t) => [t.topic, t.count]),
    [
      // a tie: AI video comes first because it is listed first
      ["AI video creation", 2],
      ["Monetising AI skills", 2],
    ],
  );
  assert.equal(tally[0].group, "AI video");
});

test("tallyTopics puts the more popular topic ahead of an earlier-listed one", () => {
  const tally = tallyTopics([
    rec({ topics: ["AI video creation", "Monetising AI skills"] }),
    rec({ topics: ["Monetising AI skills"] }),
  ]);
  assert.deepEqual(tally.map((t) => t.topic), ["Monetising AI skills", "AI video creation"]);
});

test("tallyTopics on no records is empty", () => {
  assert.deepEqual(tallyTopics([]), []);
});

test("inquiryCsvRows builds one row per person with joined topics and groups", () => {
  const [row] = inquiryCsvRows([
    rec({
      whatsapp: "+2348000000000",
      notes: "Teach me, please",
      topics: ["AI video creation", "Ready-to-use video prompts", "Monetising AI skills"],
    }),
  ]);
  assert.deepEqual(row, [
    "2026-12-24T10:00:00.000Z",
    "Ada",
    "ada@example.com",
    "+2348000000000",
    "AI video creation; Ready-to-use video prompts; Monetising AI skills",
    "AI video; Turning skills into income",
    "Teach me, please",
  ]);
});

test("inquiryCsvRows keeps missing whatsapp and notes as null, not the string 'null'", () => {
  const [row] = inquiryCsvRows([rec({ topics: ["Mastering AI prompting"] })]);
  assert.equal(row[3], null);
  assert.equal(row[6], null);
});
