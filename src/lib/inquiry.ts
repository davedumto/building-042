import { currentTopic, revenueLabel } from "./inquiry-fields";
import { INQUIRY_GROUPS } from "./site";

// Shared by the server action (write), the admin page and the CSV export
// (read). Topics are stored as a JSON array string so a topic label can
// never break the format.

export const INQUIRY_CSV_HEADERS = [
  "Status",
  "Submitted At (UTC)",
  "Last Saved (UTC)",
  "Name",
  "Email",
  "WhatsApp",
  "Revenue This Year",
  "Goal For Next Year",
  "What Will Help",
  "Topics",
  "Topic Groups",
  "Notes",
  "Morning Emails",
];

export interface InquiryRecord {
  createdAt: Date;
  name: string;
  email: string;
  whatsapp: string | null;
  topics: string; // JSON array
  notes: string | null;
  status: string; // "draft" | "submitted"
  submittedAt: Date | null;
  updatedAt: Date | null;
  revenueNow: string | null;
  revenueGoal: string | null;
  helpText: string | null;
  morningOptIn: boolean;
}

export function encodeTopics(topics: string[]): string {
  return JSON.stringify(topics);
}

// Tolerant: a corrupted row yields an empty list rather than breaking the
// whole admin page.
export function decodeTopics(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((t): t is string => typeof t === "string").map(currentTopic)
      : [];
  } catch {
    return [];
  }
}

const GROUP_OF = new Map<string, string>(
  INQUIRY_GROUPS.flatMap((g) => g.topics.map((t) => [t, g.title] as const)),
);

export function groupOf(topic: string): string {
  return GROUP_OF.get(topic) ?? "Other";
}

export interface TopicTally {
  topic: string;
  group: string;
  count: number;
}

// Counts how many people picked each topic, most popular first. Ties keep
// the order the topics appear in INQUIRY_GROUPS, so the output is stable.
export function tallyTopics(records: InquiryRecord[]): TopicTally[] {
  const counts = new Map<string, number>();
  for (const r of records) {
    for (const t of new Set(decodeTopics(r.topics))) {
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
  }
  const order = new Map(
    [...GROUP_OF.keys()].map((t, i) => [t, i] as const),
  );
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, group: groupOf(topic), count }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        (order.get(a.topic) ?? Infinity) - (order.get(b.topic) ?? Infinity),
    );
}

// Rows from before drafts existed have no submittedAt; they were sent when made.
export function submittedTime(r: Pick<InquiryRecord, "status" | "submittedAt" | "createdAt">): Date | null {
  return r.status === "draft" ? null : (r.submittedAt ?? r.createdAt);
}

// One row per response. Topics are joined with "; " so a spreadsheet cell
// reads cleanly and an AI agent can split them back out.
export function inquiryCsvRows(records: InquiryRecord[]): (string | null)[][] {
  return records.map((r) => {
    const topics = decodeTopics(r.topics);
    const groups = [...new Set(topics.map(groupOf))];
    return [
      r.status,
      submittedTime(r)?.toISOString() ?? null,
      (r.updatedAt ?? r.createdAt).toISOString(),
      r.name,
      r.email,
      r.whatsapp,
      revenueLabel(r.revenueNow),
      revenueLabel(r.revenueGoal),
      r.helpText,
      topics.join("; "),
      groups.join("; "),
      r.notes,
      r.morningOptIn ? "Yes" : "No",
    ];
  });
}
