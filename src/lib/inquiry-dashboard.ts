import { decodeTopics, groupOf, submittedTime, type InquiryRecord } from "./inquiry";
import { REVENUE_RANGES, callName, isEmail, revenueLabel } from "./inquiry-fields";
import { lagosDate } from "./lagos";
import { INQUIRY_GROUPS } from "./site";
import { normalizeWhatsapp } from "./validation";

// Rows, filtering and counts for the admin inbox. Everything is pure. The
// server builds the rows once, so dates read the same on server and browser,
// and the browser filters and counts them.

export const ALL_TOPICS: string[] = INQUIRY_GROUPS.flatMap((g) => [...g.topics]);

export interface ResponseView {
  id: string;
  draft: boolean; // saved but never sent
  name: string;
  email: string;
  phone: string | null; // as typed
  whatsapp: string | null; // E.164, only when the typed number can be messaged
  topics: string[];
  note: string | null;
  revenueNow: string; // a REVENUE_RANGES value, "" when not answered
  revenueNowLabel: string | null;
  revenueGoalLabel: string | null;
  help: string | null; // what they think will help
  morning: boolean;
  daysAgo: number; // calendar days in Lagos; 0 is today
  sentAt: string; // ISO, for <time dateTime>
  timeLabel: string; // "6:09 pm"
  dayLabel: string; // "24 Dec"
  longDayLabel: string; // "Thu, 24 Dec 2026"
  greeting: string; // the draft both contact links open with
  whatsappHref: string | null;
  emailHref: string | null;
}

/* ---------- preparing rows ---------- */

const DAY_MS = 86_400_000;
const TZ = "Africa/Lagos";

const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true });
const dayFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short" });
const longDayFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" });

// Calendar days between two moments as read on a Lagos calendar, never negative.
export function lagosDaysAgo(then: Date, now: Date): number {
  const days = (Date.parse(lagosDate(now)) - Date.parse(lagosDate(then))) / DAY_MS;
  return Math.max(0, Math.round(days));
}

export function greetingFor(fullName: string, draft = false): string {
  const who = callName(fullName);
  const hello = who ? `Hi ${who}` : "Hi";
  return draft ? `${hello}, you started the Velu inquiry form.` : `${hello}, thanks for filling in the Velu inquiry form.`;
}

export function whatsappLink(e164: string, message: string): string {
  return `https://wa.me/${e164.slice(1)}?text=${encodeURIComponent(message)}`;
}

// The address is user input, so it is encoded too: it must not be able to add
// mailto headers such as ?bcc=.
export function emailLink(email: string, message: string): string {
  const address = encodeURIComponent(email).replace(/%40/g, "@");
  const subject = encodeURIComponent("Your Velu inquiry");
  return `mailto:${address}?subject=${subject}&body=${encodeURIComponent(message)}`;
}

export function prettyPhone(e164: string): string {
  return e164.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, "+234 $1 $2 $3");
}

export function toResponseView(record: InquiryRecord & { id: string }, now: Date): ResponseView {
  const phone = record.whatsapp?.trim() || null;
  const whatsapp = phone ? normalizeWhatsapp(phone) : null;
  const draft = record.status === "draft";
  // When it was sent, or for a draft when it was last saved.
  const at = submittedTime(record) ?? record.updatedAt ?? record.createdAt;
  const greeting = greetingFor(record.name, draft);
  return {
    id: record.id,
    draft,
    name: record.name.trim() || "No name yet",
    email: record.email,
    phone,
    whatsapp,
    topics: [...new Set(decodeTopics(record.topics))],
    note: record.notes?.trim() || null,
    revenueNow: record.revenueNow ?? "",
    revenueNowLabel: revenueLabel(record.revenueNow),
    revenueGoalLabel: revenueLabel(record.revenueGoal),
    help: record.helpText?.trim() || null,
    morning: record.morningOptIn,
    daysAgo: lagosDaysAgo(at, now),
    sentAt: at.toISOString(),
    timeLabel: timeFmt.format(at),
    dayLabel: dayFmt.format(at),
    longDayLabel: longDayFmt.format(at),
    greeting,
    whatsappHref: whatsapp ? whatsappLink(whatsapp, greeting) : null,
    emailHref: isEmail(record.email) ? emailLink(record.email, greeting) : null,
  };
}

// Newest first by the time each row shows: when it was sent, or for a draft
// when it was last saved. The list's day headings depend on this order.
export function toResponseViews(records: (InquiryRecord & { id: string })[], now: Date): ResponseView[] {
  return records.map((r) => toResponseView(r, now)).sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

/* ---------- filtering ---------- */

export interface ResponseFilters {
  query: string;
  status: "" | "submitted" | "draft";
  maxDaysAgo: number | null; // 1 = today only, 7 = the last 7 days
  topicKey: string; // "" for all, a topic label, or groupKey(title)
  onWhatsapp: boolean;
  withNote: boolean;
}

export const NO_FILTERS: ResponseFilters = {
  query: "",
  status: "",
  maxDaysAgo: null,
  topicKey: "",
  onWhatsapp: false,
  withNote: false,
};

const GROUP_PREFIX = "g:";

export function groupKey(title: string): string {
  return GROUP_PREFIX + title;
}

export function matchesTopicKey(row: ResponseView, key: string): boolean {
  if (!key) return true;
  if (!key.startsWith(GROUP_PREFIX)) return row.topics.includes(key);
  const group = key.slice(GROUP_PREFIX.length);
  return row.topics.some((t) => groupOf(t) === group);
}

// Lower-case without accents, so "olamide" finds "Ọlámídé".
export function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
}

export function matchesSearch(row: ResponseView, query: string): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  const text = fold([row.name, row.email, row.phone ?? "", row.note ?? "", row.help ?? "", ...row.topics].join("\n"));
  if (text.includes(q)) return true;
  // "0801 234" should also find a number stored as +234 801 234….
  if (!/^[\d\s()+-]{4,}$/.test(q)) return false;
  const digits = q.replace(/\D/g, "").replace(/^0/, "");
  return digits !== "" && (row.whatsapp ?? row.phone ?? "").replace(/\D/g, "").includes(digits);
}

// Every filter except the topic one. The demand chart counts these rows, so
// picking a topic there does not collapse the other bars.
export function filterBase(rows: ResponseView[], filters: ResponseFilters): ResponseView[] {
  return rows.filter(
    (r) =>
      (!filters.status || r.draft === (filters.status === "draft")) &&
      (filters.maxDaysAgo === null || r.daysAgo < filters.maxDaysAgo) &&
      (!filters.onWhatsapp || r.whatsapp !== null) &&
      (!filters.withNote || r.note !== null) &&
      matchesSearch(r, filters.query),
  );
}

export function hasActiveFilters(filters: ResponseFilters): boolean {
  return Boolean(
    filters.query.trim() ||
      filters.status ||
      filters.maxDaysAgo !== null ||
      filters.topicKey ||
      filters.onWhatsapp ||
      filters.withNote,
  );
}

/* ---------- counts ---------- */

export interface Summary {
  total: number;
  lastWeek: number;
  onWhatsapp: number;
  withNote: number;
}

export function summarize(rows: ResponseView[]): Summary {
  return {
    total: rows.length,
    lastWeek: rows.filter((r) => r.daysAgo < 7).length,
    onWhatsapp: rows.filter((r) => r.whatsapp !== null).length,
    withNote: rows.filter((r) => r.note !== null).length,
  };
}

export interface DemandItem {
  key: string; // a topicKey
  label: string;
  count: number;
}

// Array sort is stable, so ties keep the order of the inquiry form.
const byCount = (items: DemandItem[]) => items.sort((a, b) => b.count - a.count);

// Responses per topic. Every listed topic appears, including zeros. A topic
// saved before it was renamed or removed still gets a row.
export function topicDemand(rows: ResponseView[]): DemandItem[] {
  const counts = new Map(ALL_TOPICS.map((t) => [t, 0]));
  for (const r of rows) {
    for (const t of r.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return byCount([...counts].map(([topic, count]) => ({ key: topic, label: topic, count })));
}

// Responses with at least one pick in each area.
export function groupDemand(rows: ResponseView[]): DemandItem[] {
  const titles: string[] = INQUIRY_GROUPS.map((g) => g.title);
  if (rows.some((r) => matchesTopicKey(r, groupKey("Other")))) titles.push("Other");
  return byCount(
    titles.map((title) => ({
      key: groupKey(title),
      label: title,
      count: rows.filter((r) => matchesTopicKey(r, groupKey(title))).length,
    })),
  );
}

// The short chart: the most picked, never a row of zeros, and never hiding the
// topic that is filtering the list.
export function topDemand(items: DemandItem[], limit: number, selectedKey: string): DemandItem[] {
  const top = items.filter((i) => i.count > 0).slice(0, limit);
  const selected = items.find((i) => i.key === selectedKey);
  return selected && !top.includes(selected) ? [...top, selected] : top;
}

// Whether a bar belongs to the current topic filter. The others are greyed.
export function isRelatedKey(barKey: string, filterKey: string): boolean {
  if (!filterKey || barKey === filterKey) return true;
  const barIsGroup = barKey.startsWith(GROUP_PREFIX);
  const filterIsGroup = filterKey.startsWith(GROUP_PREFIX);
  if (filterIsGroup && !barIsGroup) return groupKey(groupOf(barKey)) === filterKey;
  if (barIsGroup && !filterIsGroup) return barKey === groupKey(groupOf(filterKey));
  return false;
}

export interface RevenueDemand {
  value: string;
  label: string;
  responses: number;
  top: DemandItem[];
}

// The most wanted skills within each revenue range people picked.
export function demandByRevenue(rows: ResponseView[], limit: number): RevenueDemand[] {
  return REVENUE_RANGES.map(({ value, label }) => {
    const group = rows.filter((r) => r.revenueNow === value);
    return { value, label, responses: group.length, top: topDemand(topicDemand(group), limit, "") };
  }).filter((r) => r.responses > 0);
}

/* ---------- list helpers ---------- */

// The topic a list row shows: the one being filtered on, when there is one.
export function leadTopic(row: ResponseView, filterKey: string): string | undefined {
  const match = filterKey && row.topics.find((t) => matchesTopicKey({ ...row, topics: [t] }, filterKey));
  return match || row.topics[0];
}

// Starts a long note near the search hit, so the reader sees why it matched.
export function noteSnippet(note: string, query: string): string {
  const q = fold(query.trim());
  const at = q ? fold(note).indexOf(q) : -1;
  return `“${at > 60 ? `…${note.slice(at - 30)}` : note}”`;
}

export function dayBucket(daysAgo: number): string {
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return daysAgo < 7 ? "Past 7 days" : "Earlier";
}

// For the "copy emails" button. Drafts are left out: they never pressed send.
export function uniqueEmails(rows: ResponseView[]): string[] {
  return [...new Set(rows.filter((r) => !r.draft && isEmail(r.email)).map((r) => r.email.toLowerCase()))];
}
