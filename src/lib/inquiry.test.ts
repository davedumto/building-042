import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "./csv";
import {
  INQUIRY_CSV_HEADERS,
  decodeTopics,
  encodeTopics,
  groupOf,
  inquiryCsvRows,
  tallyTopics,
} from "./inquiry";
import { cleanAnswers } from "./inquiry-fields";
import { INQUIRY_GROUPS, RENAMED_TOPICS } from "./site";
import { rec } from "./inquiry-fixtures";

test("encodeTopics and decodeTopics round-trip, including commas in labels", () => {
  const topics = ["Monetising your skills", "Tea, biscuits, and AI"];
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
    rec({ topics: ["AI video creation", "Monetising your skills"] }),
    rec({ topics: ["AI video creation", "AI video creation"] }), // duplicate in one submission
    rec({ topics: ["Monetising your skills"] }),
    rec({ topics: [] }),
  ]);
  assert.deepEqual(
    tally.map((t) => [t.topic, t.count]),
    [
      // a tie: the skills topic comes first because it is listed first
      ["Monetising your skills", 2],
      ["AI video creation", 2],
    ],
  );
  assert.equal(tally[0].group, "Turning skills into income");
});

test("tallyTopics puts the more popular topic ahead of an earlier-listed one", () => {
  const tally = tallyTopics([
    rec({ topics: ["AI video creation", "Monetising your skills"] }),
    rec({ topics: ["Monetising your skills"] }),
  ]);
  assert.deepEqual(tally.map((t) => t.topic), ["Monetising your skills", "AI video creation"]);
});

test("tallyTopics on no records is empty", () => {
  assert.deepEqual(tallyTopics([]), []);
});

test("inquiryCsvRows builds one row per person with every field and its status", () => {
  const rows = inquiryCsvRows([
    rec({
      whatsapp: "+2348000000000",
      notes: "Teach me, please",
      topics: ["AI video creation", "Ready-to-use video prompts", "Monetising your skills"],
      submittedAt: new Date("2026-12-24T11:00:00Z"),
      updatedAt: new Date("2026-12-24T12:00:00Z"),
      revenueNow: "none",
      revenueGoal: "5m-20m",
      helpText: "Better ads",
      morningOptIn: true,
    }),
  ]);
  assert.equal(rows[0].length, INQUIRY_CSV_HEADERS.length);
  assert.deepEqual(Object.fromEntries(INQUIRY_CSV_HEADERS.map((h, i) => [h, rows[0][i]])), {
    Status: "submitted",
    "Submitted At (UTC)": "2026-12-24T11:00:00.000Z",
    "Last Saved (UTC)": "2026-12-24T12:00:00.000Z",
    Name: "Ada",
    Email: "ada@example.com",
    WhatsApp: "+2348000000000",
    "Revenue This Year": "No revenue yet",
    "Goal For Next Year": "₦5m – 20m",
    "What Will Help": "Better ads",
    Topics: "AI video creation; Ready-to-use video prompts; Monetising your skills",
    "Topic Groups": "AI video; Turning skills into income",
    Notes: "Teach me, please",
    "Morning Emails": "Yes",
  });
});

test("inquiryCsvRows gives a draft no submission time, and old rows their creation time", () => {
  const [draft, old] = inquiryCsvRows([rec({ status: "draft", topics: [] }), rec({ topics: [] })]);
  assert.deepEqual(draft.slice(0, 3), ["draft", null, "2026-12-24T10:00:00.000Z"]);
  assert.equal(old[1], "2026-12-24T10:00:00.000Z");
});

test("inquiryCsvRows keeps missing answers as null, not the string 'null'", () => {
  const [row] = inquiryCsvRows([rec({ topics: ["Mastering AI prompting"] })]);
  for (const header of ["WhatsApp", "Revenue This Year", "Goal For Next Year", "What Will Help", "Notes"]) {
    assert.equal(row[INQUIRY_CSV_HEADERS.indexOf(header)], null, header);
  }
});

test("the finished CSV cannot run a formula typed into a field", () => {
  const csv = toCsv(INQUIRY_CSV_HEADERS, inquiryCsvRows([rec({ name: "=HYPERLINK(1)", helpText: "@cmd", topics: [] })]));
  assert.ok(csv.includes("'=HYPERLINK(1)"));
  assert.ok(csv.includes("'@cmd"));
});

test("answers given under a topic's old name are read as the new one", () => {
  assert.deepEqual(decodeTopics('["Monetising AI skills","AI video creation"]'), [
    "Monetising your skills",
    "AI video creation",
  ]);
  // an old draft keeps its ticks when it is saved again, without doubling up
  const saved = cleanAnswers({ topics: ["Monetising AI skills", "Monetising your skills", "Not a topic"] });
  assert.deepEqual(saved.topics, ["Monetising your skills"]);
});

test("every rename leads to a topic on the form, and no old name is still offered", () => {
  const offered: string[] = INQUIRY_GROUPS.flatMap((g) => g.topics);
  assert.equal(new Set(offered).size, offered.length, "a topic is listed twice");
  for (const [from, to] of RENAMED_TOPICS) {
    assert.ok(offered.includes(to), `"${to}" is not on the form`);
    assert.ok(!offered.includes(from), `"${from}" is both old and current`);
  }
});
