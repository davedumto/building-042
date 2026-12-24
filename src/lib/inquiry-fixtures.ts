import { encodeTopics, type InquiryRecord } from "./inquiry";

// A stored inquiry for tests. Topics are given as a list and encoded the way
// the server action stores them.
export function rec(
  over: Partial<Omit<InquiryRecord, "topics">> & { topics: string[] },
): InquiryRecord {
  return {
    createdAt: new Date("2026-12-24T10:00:00Z"),
    name: "Ada",
    email: "ada@example.com",
    whatsapp: null,
    notes: null,
    ...over,
    topics: encodeTopics(over.topics),
  };
}
