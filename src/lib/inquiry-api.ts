import { createHash, timingSafeEqual } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { ANSWER_FIELDS, cleanAnswers, mailbox } from "./inquiry-fields";
import { isKey } from "./inquiry-key";
import { deliverSubmission, type DeliveryDeps } from "./inquiry-delivery";
import {
  hashKey,
  loadAnswers,
  saveAnswers,
  submitAnswers,
  unsubscribe,
  type SaveInput,
} from "./inquiry-store";
import { lagosDate } from "./lagos";
import { runMorningJob, type MorningReport } from "./morning-job";
import { nextMessageDate, type MorningMessage } from "./morning-messages";
import { allow } from "./rate-limit";

// The request handlers behind /api. Everything they depend on is passed in, so
// tests run them against a local database with a fake mailer.

export interface ApiDeps {
  db: PrismaClient;
  now: () => Date;
  ipSalt: string;
  delivery: () => DeliveryDeps;
  defer: (task: () => Promise<void>) => void; // runs after the response
  messages: Record<string, MorningMessage>;
  launchDate: string | null;
  cronSecret: string | undefined;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
// Generous, because many people can share one mobile network address.
const NEW_RECORDS_PER_ADDRESS_PER_HOUR = 200;
const SUBMITS_PER_ADDRESS_PER_HOUR = 100;
const SAVES_PER_KEY_PER_MINUTE = 120;
const MAX_BODY = 40_000;
const RUN_BUDGET = 250_000; // ms; the route allows 300 s

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  return URL.canParse(origin) && new URL(origin).host === host; // "null" is not parsable
}

function addressHash(request: Request, salt: string): string {
  const ip =
    request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!sameOrigin(request)) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function saveInput(body: Record<string, unknown>): SaveInput | null {
  const { key, mode, rev } = body;
  if (!isKey(key) || (mode !== "draft" && mode !== "edit")) return null;
  if (typeof rev !== "number" || !Number.isInteger(rev) || rev < 1 || rev > 2_000_000_000) return null;
  const listed: unknown[] | null = Array.isArray(body.fields) ? body.fields : null;
  const fields = listed ? ANSWER_FIELDS.filter((field) => listed.includes(field)) : undefined;
  return { key, mode, rev, answers: cleanAnswers(body.answers), fields };
}

// A hidden field that people never see. A bot that fills it gets a normal
// looking answer and nothing is stored.
const isBot = (body: Record<string, unknown>) => Boolean(body.extra);

interface Prepared {
  body: Record<string, unknown>;
  input: SaveInput;
  now: Date;
  canCreate: () => Promise<boolean>;
}

// Shared by save and submit: parse, catch bots, limit how often one key writes.
async function prepare(request: Request, deps: ApiDeps): Promise<Prepared | Response> {
  const body = await readBody(request);
  if (!body) return json({ error: "Bad request" }, 400);
  if (isBot(body)) return json({ ok: true });
  const input = saveInput(body);
  if (!input) return json({ error: "Bad request" }, 400);

  const now = deps.now();
  if (!(await allow(deps.db, `save:${hashKey(input.key)}`, SAVES_PER_KEY_PER_MINUTE, MINUTE, now))) {
    return json({ error: "Too many saves. Retrying shortly." }, 429);
  }
  const canCreate = () =>
    allow(deps.db, `new:${addressHash(request, deps.ipSalt)}`, NEW_RECORDS_PER_ADDRESS_PER_HOUR, HOUR, now);
  return { body, input, now, canCreate };
}

export async function handleSave(request: Request, deps: ApiDeps): Promise<Response> {
  const ready = await prepare(request, deps);
  if (ready instanceof Response) return ready;

  const result = await saveAnswers(deps.db, ready.input, ready.now, ready.canCreate);
  if (result.kind === "not-found") return json({ error: "not-found" }, 404);
  if (result.kind === "limited") return json({ error: "Too many new responses from this network." }, 429);
  if (result.kind === "empty") return json({ ok: true, rev: ready.input.rev });
  return json({ ok: true, rev: result.rev, stale: result.kind === "stale", status: result.status });
}

export async function handleSubmit(request: Request, deps: ApiDeps): Promise<Response> {
  const ready = await prepare(request, deps);
  if (ready instanceof Response) return ready;
  const { input, now } = ready;

  const limit = `submit:${addressHash(request, deps.ipSalt)}`;
  if (!(await allow(deps.db, limit, SUBMITS_PER_ADDRESS_PER_HOUR, HOUR, now))) {
    return json({ error: "Too many submissions from this network. Please try again later." }, 429);
  }

  const result = await submitAnswers(deps.db, input, now, ready.canCreate);
  if (result.kind === "invalid") return json({ errors: result.errors }, 422);
  if (result.kind === "not-found") return json({ error: "not-found" }, 404);
  if (result.kind === "limited") return json({ error: "Too many new responses from this network." }, 429);

  // The answers are saved. Email is sent after the reply, so a slow or failing
  // mail server never loses or blocks a submission.
  deps.defer(async () => {
    try {
      await deliverSubmission(deps.delivery(), result.id);
    } catch (e) {
      console.error("[inquiry] delivery failed:", e);
    }
  });

  let firstMorning: string | null = null;
  const gone = { where: { email: mailbox(result.email) } };
  if (result.optIn && !(await deps.db.unsubscribe.findUnique(gone))) {
    const next = nextMessageDate(lagosDate(now), deps.messages);
    if (next && (!deps.launchDate || next <= deps.launchDate)) firstMorning = next;
  }
  return json({ ok: true, rev: result.rev, optIn: result.optIn, firstMorning });
}

export async function handleLoad(request: Request, deps: ApiDeps): Promise<Response> {
  const body = await readBody(request);
  if (!body) return json({ error: "Bad request" }, 400);
  const found = await loadAnswers(deps.db, String(body.key ?? ""));
  return found ? json(found) : json({ error: "not-found" }, 404);
}

// POST only, so that a mail scanner opening the link changes nothing. Mail apps
// send "List-Unsubscribe=One-Click"; the button on /unsubscribe sends a form.
export async function handleUnsubscribe(request: Request, deps: ApiDeps): Promise<Response> {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const oneClick = (await request.text()).includes("List-Unsubscribe=One-Click");
  const done = await unsubscribe(deps.db, token, deps.now());
  if (oneClick) return new Response(done ? "Unsubscribed" : "Unknown link", { status: done ? 200 : 404 });
  return new Response(null, {
    status: 303,
    headers: { Location: done ? "/unsubscribe?done=1" : "/unsubscribe?bad=1" },
  });
}

function authorised(request: Request, secret: string | undefined): boolean {
  if (!secret) return false;
  const sent = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return sent.length === wanted.length && timingSafeEqual(sent, wanted);
}

export async function handleMorning(request: Request, deps: ApiDeps): Promise<Response> {
  if (!authorised(request, deps.cronSecret)) return json({ error: "Unauthorized" }, 401);
  const started = Date.now();
  const report: MorningReport = await runMorningJob({
    ...deps.delivery(),
    messages: deps.messages,
    launchDate: deps.launchDate,
    outOfTime: () => Date.now() - started > RUN_BUDGET,
  });
  console.log("[morning]", JSON.stringify(report));
  return json(report);
}
