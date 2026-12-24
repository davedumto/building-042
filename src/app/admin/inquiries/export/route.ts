import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthed } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { INQUIRY_CSV_HEADERS, inquiryCsvRows } from "@/lib/inquiry";

// Auth-guarded CSV export of every inquiry response.
export async function GET() {
  if (!(await isAuthed())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  let records;
  try {
    records = await prisma.inquiry.findMany({ orderBy: { createdAt: "asc" } });
  } catch (e) {
    console.error("[admin/inquiries/export] read failed:", e);
    return new NextResponse("Could not read responses. Try again shortly.", { status: 503 });
  }

  const csv = toCsv(INQUIRY_CSV_HEADERS, inquiryCsvRows(records));
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="velu-inquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
