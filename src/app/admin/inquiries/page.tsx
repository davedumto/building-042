import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toResponseViews } from "@/lib/inquiry-dashboard";
import { morningList } from "@/lib/morning-job";
import { InquiryInbox } from "./InquiryInbox";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inquiry responses · Velu", robots: { index: false } };

export default async function InquiriesAdminPage() {
  if (!(await isAuthed())) redirect("/admin/login");

  let records;
  let subscribers;
  try {
    records = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } });
    subscribers = await morningList(prisma);
  } catch (e) {
    console.error("[admin/inquiries] read failed:", e);
    return (
      <main className="container-page section w-full">
        <h1 className="display text-4xl">Responses could not be loaded.</h1>
        <p className="mt-5 max-w-xl text-lg text-[color:var(--muted)]">
          The database did not answer. Check the Turso settings and plan, then
          reload this page. The server log has the exact error.
        </p>
      </main>
    );
  }

  // Dates are formatted here, once, so server and browser show the same text.
  const now = new Date();
  return <InquiryInbox rows={toResponseViews(records, now)} morningCount={subscribers.length} />;
}
