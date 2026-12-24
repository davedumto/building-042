import "server-only";
import { after } from "next/server";
import { prisma } from "./db";
import { deliver } from "./email";
import type { ApiDeps } from "./inquiry-api";
import { isEmail } from "./inquiry-fields";
import { LAUNCH_DATE, MORNING_MESSAGES } from "./morning-messages";

// The real database, mailer and settings behind the API handlers.

// The address used in emails. SITE_URL wins; on Vercel the production domain is
// known without setting anything.
function siteUrl(): string {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    process.env.SITE_URL ||
    (production ? `https://${production}` : process.env.NEXT_PUBLIC_SITE_URL) ||
    "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

// Gmail blocks a personal account at about 500 a day.
export const dailyMailLimit = () => Number(process.env.MAIL_DAILY_LIMIT) || 400;

export function apiDeps(): ApiDeps {
  return {
    db: prisma,
    now: () => new Date(),
    ipSalt: process.env.ADMIN_TOKEN ?? "velu",
    delivery: () => ({
      db: prisma,
      send: deliver,
      siteUrl: siteUrl(),
      teamEmails: (process.env.TEAM_EMAILS ?? "").split(/[,;\s]+/).filter(isEmail),
      dailyLimit: dailyMailLimit(),
      now: new Date(),
      linkSecret: process.env.ADMIN_TOKEN || null,
    }),
    defer: (task) => after(task),
    messages: MORNING_MESSAGES,
    launchDate: LAUNCH_DATE,
    cronSecret: process.env.CRON_SECRET,
  };
}
