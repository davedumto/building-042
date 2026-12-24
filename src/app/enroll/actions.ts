"use server";

import { prisma } from "@/lib/db";
import { COURSE } from "@/lib/site";

export interface EnrollResult {
  ok: boolean;
  error?: string;
  alreadyEnrolled?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Save an enrollment request. Payment is handled on the payment page;
// this only records who wants a seat so you can follow up.
export async function enroll(input: {
  name: string;
  email: string;
  whatsapp: string;
  heardFrom?: string;
}): Promise<EnrollResult> {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";
  const whatsapp = input.whatsapp?.trim() ?? "";

  if (name.length < 2) return { ok: false, error: "Please enter your full name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (whatsapp.replace(/\D/g, "").length < 7)
    return { ok: false, error: "Please enter a WhatsApp number we can reach you on." };

  const existing = await prisma.enrollment.findUnique({
    where: { email_course: { email, course: COURSE.slug } },
  });
  if (existing) return { ok: true, alreadyEnrolled: existing.status === "PAID" };

  await prisma.enrollment.create({
    data: {
      name: name.slice(0, 120),
      email: email.slice(0, 200),
      whatsapp: whatsapp.slice(0, 40),
      heardFrom: input.heardFrom?.slice(0, 80) || null,
      course: COURSE.slug,
      amountNgn: COURSE.priceNgn,
    },
  });
  return { ok: true };
}
