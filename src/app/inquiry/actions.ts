"use server";

import { prisma } from "@/lib/db";
import { INQUIRY_GROUPS } from "@/lib/site";
import { encodeTopics } from "@/lib/inquiry";

export interface InquiryResult {
  ok: boolean;
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED = new Set(INQUIRY_GROUPS.flatMap((g) => g.topics));

// Save one AI inquiry. Topics are checked against the allowed list so a
// bad request can't store arbitrary text in the topics column.
export async function submitInquiry(input: {
  name: string;
  email: string;
  whatsapp?: string;
  topics: string[];
  notes?: string;
}): Promise<InquiryResult> {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";
  const whatsapp = input.whatsapp?.trim() ?? "";
  const topics = (input.topics ?? []).filter((t) => ALLOWED.has(t));

  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (topics.length === 0) return { ok: false, error: "Choose at least one topic." };

  try {
    await prisma.inquiry.create({
      data: {
        name: name.slice(0, 120),
        email: email.slice(0, 200),
        whatsapp: whatsapp ? whatsapp.slice(0, 40) : null,
        topics: encodeTopics(topics),
        notes: input.notes?.trim().slice(0, 2000) || null,
      },
    });
  } catch (e) {
    console.error("[inquiry] save failed:", e);
    return { ok: false, error: "We could not save your response right now. Please try again shortly." };
  }
  return { ok: true };
}
