import { handleMorning } from "@/lib/inquiry-api";
import { apiDeps } from "@/lib/inquiry-server";

// Called by Vercel Cron (see vercel.json) with "Authorization: Bearer CRON_SECRET".
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export const GET = (request: Request) => handleMorning(request, apiDeps());
