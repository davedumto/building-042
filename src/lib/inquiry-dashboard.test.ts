import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_TOPICS,
  NO_FILTERS,
  dayBucket,
  demandByRevenue,
  emailLink,
  filterBase,
  fold,
  greetingFor,
  groupDemand,
  groupKey,
  hasActiveFilters,
  isRelatedKey,
  lagosDaysAgo,
  leadTopic,
  matchesSearch,
  matchesTopicKey,
  noteSnippet,
  prettyPhone,
  summarize,
  toResponseView,
  toResponseViews,
  topDemand,
  topicDemand,
  uniqueEmails,
  whatsappLink,
  type ResponseFilters,
} from "./inquiry-dashboard";
import { rec } from "./inquiry-fixtures";
import { INQUIRY_GROUPS } from "./site";

const NOW = new Date("2026-12-24T17:30:00Z"); // 6:30 pm in Lagos
const view = (over: Parameters<typeof rec>[0], id = "r1") => toResponseView({ id, ...rec(over) }, NOW);
const filters = (over: Partial<ResponseFilters>): ResponseFilters => ({ ...NO_FILTERS, ...over });
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);

test("lagosDaysAgo counts Lagos calendar days, not 24-hour periods", () => {
  // 00:10 in Lagos is still 23:10 the previous day in UTC.
  assert.equal(lagosDaysAgo(new Date("2026-12-23T23:10:00Z"), NOW), 0);
  assert.equal(lagosDaysAgo(new Date("2026-12-23T22:50:00Z"), NOW), 1);
  assert.equal(lagosDaysAgo(new Date("2026-12-18T12:00:00Z"), NOW), 6);
  assert.equal(lagosDaysAgo(new Date("2026-12-17T12:00:00Z"), NOW), 7);
});

test("lagosDaysAgo never goes negative when the database clock is ahead", () => {
  assert.equal(lagosDaysAgo(new Date("2026-12-26T00:00:00Z"), NOW), 0);
});

test("greetingFor uses the first name, keeping a title with its name", () => {
  const hello = (who: string) => `Hi ${who}, thanks for filling in the Velu inquiry form.`;
  assert.equal(greetingFor("Ada Okeke"), hello("Ada"));
  assert.equal(greetingFor("  Ada  "), hello("Ada"));
  assert.equal(greetingFor("Dr. Ada Okeke"), hello("Dr. Ada"));
  assert.equal(greetingFor("Chief Obi"), hello("Chief Obi"));
  assert.equal(greetingFor("Chief"), hello("Chief"));
});

test("contact links encode the message and cannot gain extra mailto headers", () => {
  assert.equal(whatsappLink("+2348012345678", "Hi & bye"), "https://wa.me/2348012345678?text=Hi%20%26%20bye");
  assert.equal(
    emailLink("a?bcc=x@y.com", "Hi"),
    "mailto:a%3Fbcc%3Dx@y.com?subject=Your%20Velu%20inquiry&body=Hi",
  );
});

test("prettyPhone spaces Nigerian numbers and leaves others alone", () => {
  assert.equal(prettyPhone("+2348012345678"), "+234 801 234 5678");
  assert.equal(prettyPhone("+447700900123"), "+447700900123");
});

test("toResponseView prepares a row with Lagos labels and contact links", () => {
  const row = view({
    createdAt: new Date("2026-12-24T17:09:00Z"),
    whatsapp: " 08012345678 ",
    notes: "  Teach me ads  ",
    topics: ["AI video creation", "AI video creation", "Something old"],
  });
  assert.equal(row.phone, "08012345678");
  assert.equal(row.whatsapp, "+2348012345678");
  assert.deepEqual(row.topics, ["AI video creation", "Something old"]);
  assert.equal(row.note, "Teach me ads");
  assert.equal(row.daysAgo, 0);
  assert.equal(row.sentAt, "2026-12-24T17:09:00.000Z");
  assert.equal(row.timeLabel, "6:09 pm");
  assert.equal(row.dayLabel, "24 Dec");
  assert.equal(row.longDayLabel, "Thu, 24 Dec 2026");
  assert.ok(row.whatsappHref!.startsWith("https://wa.me/2348012345678?text=Hi%20Ada"));
  assert.ok(row.emailHref!.startsWith("mailto:ada@example.com?subject="));
});

test("toResponseView keeps an unusable number without a link, drops blank values, survives bad topics", () => {
  const typed = view({ topics: [], whatsapp: "call me", notes: "   " });
  assert.equal(typed.phone, "call me");
  assert.equal(typed.whatsapp, null);
  assert.equal(typed.whatsappHref, null);
  assert.equal(typed.note, null);

  const blank = toResponseView({ id: "r2", ...rec({ topics: [], whatsapp: "  " }), topics: "not json" }, NOW);
  assert.equal(blank.phone, null);
  assert.deepEqual(blank.topics, []);
});

test("matchesTopicKey matches a topic, a whole area, or everything", () => {
  const row = view({ topics: ["AI video creation"] });
  assert.equal(matchesTopicKey(row, ""), true);
  assert.equal(matchesTopicKey(row, "AI video creation"), true);
  assert.equal(matchesTopicKey(row, "Monetising your skills"), false);
  assert.equal(matchesTopicKey(row, groupKey("AI video")), true);
  assert.equal(matchesTopicKey(row, groupKey("Prompting")), false);
});

test("fold ignores case and accents", () => {
  assert.equal(fold("Ọlámídé NÚÑEZ"), "olamide nunez");
});

test("matchesSearch looks in name, email, number, note and topics", () => {
  const row = view({
    name: "Ọlámídé Bello",
    email: "bello@example.com",
    whatsapp: "+234 801 234 5678",
    notes: "I sell fashion",
    topics: ["AI video creation"],
  });
  for (const q of ["", "  ", "olamide", "BELLO@", "fashion", "video creation", "801 234", "0801 234", "+234801"]) {
    assert.equal(matchesSearch(row, q), true, q);
  }
  for (const q of ["ada", "0903 000", "999999"]) {
    assert.equal(matchesSearch(row, q), false, q);
  }
});

test("matchesSearch does not treat short digit runs as phone numbers", () => {
  const row = view({ topics: [], whatsapp: "08012345678" });
  assert.equal(matchesSearch(row, "0"), true); // literal match in the typed number
  assert.equal(matchesSearch(row, "99"), false);
});

test("filterBase applies every filter except the topic one", () => {
  const rows = [
    view({ topics: ["AI video creation"], whatsapp: "08012345678", notes: "hi" }, "today"),
    view({ topics: [], createdAt: new Date("2026-12-23T12:00:00Z") }, "yesterday"),
    view({ topics: [], createdAt: new Date("2026-12-01T12:00:00Z"), name: "Zed", email: "zed@example.com" }, "old"),
  ];
  assert.deepEqual(ids(filterBase(rows, NO_FILTERS)), ["today", "yesterday", "old"]);
  assert.deepEqual(ids(filterBase(rows, filters({ maxDaysAgo: 1 }))), ["today"]);
  assert.deepEqual(ids(filterBase(rows, filters({ maxDaysAgo: 7 }))), ["today", "yesterday"]);
  assert.deepEqual(ids(filterBase(rows, filters({ onWhatsapp: true }))), ["today"]);
  assert.deepEqual(ids(filterBase(rows, filters({ withNote: true }))), ["today"]);
  assert.deepEqual(ids(filterBase(rows, filters({ query: "zed" }))), ["old"]);
  assert.deepEqual(ids(filterBase(rows, filters({ topicKey: "AI video creation" }))), ["today", "yesterday", "old"]);
});

test("hasActiveFilters ignores a search made of spaces", () => {
  assert.equal(hasActiveFilters(NO_FILTERS), false);
  assert.equal(hasActiveFilters(filters({ query: "   " })), false);
  for (const over of [{ query: "a" }, { maxDaysAgo: 7 }, { topicKey: "x" }, { onWhatsapp: true }, { withNote: true }]) {
    assert.equal(hasActiveFilters(filters(over)), true, JSON.stringify(over));
  }
});

test("summarize counts the rows it is given", () => {
  const rows = [
    view({ topics: [], whatsapp: "08012345678", notes: "hi" }),
    view({ topics: [], createdAt: new Date("2026-12-18T12:00:00Z"), whatsapp: "call me" }),
    view({ topics: [], createdAt: new Date("2026-12-17T12:00:00Z") }),
  ];
  assert.deepEqual(summarize(rows), { total: 3, lastWeek: 2, onWhatsapp: 1, withNote: 1 });
  assert.deepEqual(summarize([]), { total: 0, lastWeek: 0, onWhatsapp: 0, withNote: 0 });
});

test("topicDemand lists every topic, most picked first, ties in form order", () => {
  const demand = topicDemand([
    view({ topics: ["Monetising your skills", "AI video creation"] }),
    view({ topics: ["Monetising your skills"] }),
  ]);
  assert.equal(demand.length, ALL_TOPICS.length);
  assert.deepEqual(
    demand.slice(0, 3).map((d) => [d.label, d.count]),
    [
      ["Monetising your skills", 2],
      ["AI video creation", 1],
      [ALL_TOPICS[0], 0],
    ],
  );
});

test("topicDemand keeps topics that are no longer on the form", () => {
  const demand = topicDemand([view({ topics: ["Something old"] })]);
  assert.deepEqual(demand[0], { key: "Something old", label: "Something old", count: 1 });
});

test("groupDemand counts each response once per area", () => {
  const demand = groupDemand([
    view({ topics: ["AI video creation", "Ready-to-use video prompts"] }),
    view({ topics: ["AI video creation", "Monetising your skills"] }),
  ]);
  assert.equal(demand.length, INQUIRY_GROUPS.length);
  assert.deepEqual(demand[0], { key: groupKey("AI video"), label: "AI video", count: 2 });
  assert.deepEqual(demand[1], { key: groupKey("Turning skills into income"), label: "Turning skills into income", count: 1 });
});

test("groupDemand adds Other only when an unknown topic exists", () => {
  const demand = groupDemand([view({ topics: ["Something old"] })]);
  assert.equal(demand[0].label, "Other");
  assert.equal(demand[0].count, 1);
});

test("topDemand drops zeros and keeps the filtering topic on the chart", () => {
  const items = [
    { key: "a", label: "a", count: 3 },
    { key: "b", label: "b", count: 2 },
    { key: "c", label: "c", count: 1 },
    { key: "d", label: "d", count: 0 },
  ];
  assert.deepEqual(topDemand(items, 2, "").map((i) => i.key), ["a", "b"]);
  assert.deepEqual(topDemand(items, 10, "").map((i) => i.key), ["a", "b", "c"]);
  assert.deepEqual(topDemand(items, 2, "a").map((i) => i.key), ["a", "b"]);
  assert.deepEqual(topDemand(items, 2, "c").map((i) => i.key), ["a", "b", "c"]);
  assert.deepEqual(topDemand(items, 2, "d").map((i) => i.key), ["a", "b", "d"]);
  assert.deepEqual(topDemand([], 2, "a"), []);
});

test("isRelatedKey links topics with their area in both directions", () => {
  const video = groupKey("AI video");
  assert.equal(isRelatedKey("AI video creation", ""), true);
  assert.equal(isRelatedKey("AI video creation", "AI video creation"), true);
  assert.equal(isRelatedKey("AI video creation", video), true);
  assert.equal(isRelatedKey("Monetising your skills", video), false);
  assert.equal(isRelatedKey(video, "AI video creation"), true);
  assert.equal(isRelatedKey(groupKey("Prompting"), "AI video creation"), false);
  assert.equal(isRelatedKey("Ready-to-use video prompts", "AI video creation"), false);
  assert.equal(isRelatedKey(groupKey("Prompting"), video), false);
});

test("leadTopic shows the topic being filtered on", () => {
  const row = view({ topics: ["Monetising your skills", "AI video creation"] });
  assert.equal(leadTopic(row, ""), "Monetising your skills");
  assert.equal(leadTopic(row, "AI video creation"), "AI video creation");
  assert.equal(leadTopic(row, groupKey("AI video")), "AI video creation");
  assert.equal(leadTopic(row, groupKey("Prompting")), "Monetising your skills");
  assert.equal(leadTopic(view({ topics: [] }), ""), undefined);
});

test("noteSnippet quotes the note, starting near a late search hit", () => {
  const long = `${"x".repeat(100)} fashion brand`;
  assert.equal(noteSnippet("short note", ""), "“short note”");
  assert.equal(noteSnippet("short note", "note"), "“short note”");
  assert.equal(noteSnippet(long, "nothing"), `“${long}”`);
  assert.equal(noteSnippet(long, "FASHION"), `“…${long.slice(101 - 30)}”`);
});

test("dayBucket names the day groups", () => {
  assert.deepEqual([0, 1, 2, 6, 7].map(dayBucket), ["Today", "Yesterday", "Past 7 days", "Past 7 days", "Earlier"]);
});

test("uniqueEmails ignores case and repeats", () => {
  const rows = [
    view({ topics: [], email: "Ada@Example.com" }),
    view({ topics: [], email: "ada@example.com" }),
    view({ topics: [], email: "obi@example.com" }),
  ];
  assert.deepEqual(uniqueEmails(rows), ["ada@example.com", "obi@example.com"]);
});

test("a draft is labelled, can be nameless, and is dated by its last save", () => {
  const draft = view({ topics: [], status: "draft", name: " ", email: "", updatedAt: new Date("2026-12-23T12:00:00Z") });
  assert.equal(draft.draft, true);
  assert.equal(draft.name, "No name yet");
  assert.equal(draft.emailHref, null);
  assert.equal(draft.daysAgo, 1);
  assert.equal(draft.greeting, "Hi, you started the Velu inquiry form.");
  assert.equal(greetingFor("Ada Okeke", true), "Hi Ada, you started the Velu inquiry form.");

  const sent = view({ topics: [], submittedAt: new Date("2026-12-22T12:00:00Z"), updatedAt: NOW });
  assert.equal(sent.draft, false);
  assert.equal(sent.daysAgo, 2, "a later edit does not move a submission");
});

test("toResponseView carries revenue, goal, what will help and the morning choice", () => {
  const row = view({ topics: [], revenueNow: "none", revenueGoal: "1m-5m", helpText: "  Ads  ", morningOptIn: true });
  assert.deepEqual(
    [row.revenueNow, row.revenueNowLabel, row.revenueGoalLabel, row.help, row.morning],
    ["none", "No revenue yet", "₦1m – 5m", "Ads", true],
  );
  const empty = view({ topics: [], helpText: "  " });
  assert.deepEqual([empty.revenueNow, empty.revenueNowLabel, empty.help, empty.morning], ["", null, null, false]);
  assert.equal(matchesSearch(row, "ads"), true);
});

test("the status filter separates drafts from submissions", () => {
  const rows = [view({ topics: [] }, "sent"), view({ topics: [], status: "draft" }, "draft")];
  assert.deepEqual(ids(filterBase(rows, filters({ status: "draft" }))), ["draft"]);
  assert.deepEqual(ids(filterBase(rows, filters({ status: "submitted" }))), ["sent"]);
  assert.deepEqual(ids(filterBase(rows, NO_FILTERS)), ["sent", "draft"]);
  assert.equal(hasActiveFilters(filters({ status: "draft" })), true);
});

test("demandByRevenue lists the most wanted skills within each range that has answers", () => {
  const rows = [
    view({ topics: ["AI video creation", "Monetising your skills"], revenueNow: "none" }),
    view({ topics: ["Monetising your skills"], revenueNow: "none" }),
    view({ topics: ["AI video creation"], revenueNow: "5m-20m" }),
    view({ topics: ["AI video creation"] }),
  ];
  const demand = demandByRevenue(rows, 1);
  assert.deepEqual(
    demand.map((d) => [d.label, d.responses, d.top.map((i) => [i.label, i.count])]),
    [
      ["No revenue yet", 2, [["Monetising your skills", 2]]],
      ["₦5m – 20m", 1, [["AI video creation", 1]]],
    ],
  );
  assert.deepEqual(demandByRevenue([view({ topics: [] })], 3), []);
});

test("the emails to copy leave out drafts and half-typed addresses", () => {
  const rows = [
    view({ topics: [], email: "sent@example.com" }),
    view({ topics: [], status: "draft", email: "draft@example.com" }),
    view({ topics: [], email: "half@" }),
  ];
  assert.deepEqual(uniqueEmails(rows), ["sent@example.com"]);
});

test("rows are ordered by the time they show, not by when they were started", () => {
  const at = (day: string) => new Date(`2026-12-${day}T12:00:00Z`);
  const rows = toResponseViews(
    [
      { id: "started-early-sent-today", ...rec({ topics: [], createdAt: at("18"), submittedAt: at("24") }) },
      { id: "sent-yesterday", ...rec({ topics: [], createdAt: at("23"), submittedAt: at("23") }) },
      { id: "draft-touched-today", ...rec({ topics: [], status: "draft", createdAt: at("20"), updatedAt: at("24") }) },
    ],
    NOW,
  );
  assert.deepEqual(ids(rows).slice(-1), ["sent-yesterday"]);
  assert.deepEqual(rows.map((r) => r.daysAgo), [0, 0, 1]);
});
