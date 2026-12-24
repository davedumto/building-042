import { createHash } from "node:crypto";
import type { Inquiry, PrismaClient } from "@prisma/client";
import { isUniqueViolation } from "./db-errors";
import { decodeTopics, encodeTopics } from "./inquiry";
import {
  EMPTY_ANSWERS,
  isBlank,
  mailbox,
  submitErrors,
  type AnswerField,
  type Answers,
  type SubmitErrors,
} from "./inquiry-fields";
import { isKey, newKey } from "./inquiry-key";

// Reading and writing inquiries. Every write is keyed by a secret the caller
// holds, never by email, so typing someone else's address can neither show nor
// change their answers. A save only applies if its number (rev) is newer.

export type Mode = "draft" | "edit"; // "edit" = the key came from an emailed link
export type Status = "draft" | "submitted";

export interface SaveInput {
  key: string;
  mode: Mode;
  rev: number;
  answers: Answers;
  fields?: AnswerField[]; // the answers an autosave changes; all when left out
}

export type SaveResult =
  | { kind: "saved" | "stale"; rev: number; status: Status }
  | { kind: "empty" }
  | { kind: "not-found" }
  | { kind: "limited" };

export type SubmitResult =
  | { kind: "invalid"; errors: SubmitErrors }
  | { kind: "not-found" }
  | { kind: "limited" }
  | { kind: "submitted"; id: string; rev: number; optIn: boolean; email: string };

// Asked before a new record is made, so creating records can be limited.
export type CanCreate = () => Promise<boolean>;
const always: CanCreate = async () => true;

export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function findByHash(db: PrismaClient, hash: string): Promise<Inquiry | null> {
  return db.inquiry.findFirst({ where: { OR: [{ draftKeyHash: hash }, { editKeyHash: hash }] } });
}

// The columns for a set of answers. `keep` is a submitted record being
// autosaved: its email only changes when the person presses the button, and a
// half-typed name does not replace the one they sent.
function columns(answers: Answers, previous: Inquiry | null, now: Date, keep: boolean) {
  const name = keep && previous && answers.name.length < 2 ? previous.name : answers.name;
  const email = keep && previous ? previous.email : answers.email;
  const turnedOn = answers.morningOptIn && !previous?.morningOptIn;
  const moved = previous !== null && previous.email !== email;
  return {
    name,
    email,
    whatsapp: answers.whatsapp || null,
    revenueNow: answers.revenueNow || null,
    revenueGoal: answers.revenueGoal || null,
    helpText: answers.helpText || null,
    topics: encodeTopics(answers.topics),
    notes: answers.notes || null,
    morningOptIn: answers.morningOptIn,
    updatedAt: now,
    ...(turnedOn ? { optInAt: now } : {}),
    // A new address cuts off the old inbox: its edit and unsubscribe links die.
    ...(moved ? { editKeyHash: null } : {}),
    ...(moved && previous.unsubToken ? { unsubToken: newKey() } : {}),
  };
}

// An autosave writes only the answers that changed, so a tab that has been open
// a while cannot undo what was typed somewhere else.
function changes(input: SaveInput, previous: Inquiry, now: Date, keep: boolean) {
  const only = input.fields;
  if (!only) return columns(input.answers, previous, now, keep);
  const mine = Object.fromEntries(only.map((field) => [field, input.answers[field]]));
  const data = columns({ ...toAnswers(previous), ...mine }, previous, now, keep);
  const wanted = new Set<string>(only);
  return Object.fromEntries(
    Object.entries(data).filter(([column]) => !(column in EMPTY_ANSWERS) || wanted.has(column)),
  ) as Partial<typeof data>;
}

// Applies the answers if `rev` is newer than what is stored. Returns the record
// as it was before, or the current one when the save was too old.
async function applyIfNewer(
  db: PrismaClient,
  record: Inquiry,
  input: SaveInput,
  now: Date,
  explicit: boolean, // true for the button: the email may change too
): Promise<{ applied: boolean; record: Inquiry }> {
  let current = record;
  // Another pass is only needed if the record changed between read and write.
  for (let attempt = 0; attempt < 3; attempt++) {
    // The button press wins: what the person can see is what gets stored.
    const rev = explicit ? Math.max(input.rev, current.rev + 1) : input.rev;
    const data = explicit
      ? columns(input.answers, current, now, false)
      : changes(input, current, now, current.status === "submitted");
    const { count } = await db.inquiry.updateMany({
      where: { id: current.id, rev: { lt: rev }, status: current.status },
      data: { ...data, rev },
    });
    if (count === 1) return { applied: true, record: current };
    current = await db.inquiry.findUniqueOrThrow({ where: { id: current.id } });
    if (!explicit && current.rev >= input.rev) break;
  }
  return { applied: false, record: current };
}

// Creates the record on first use of a browser key, otherwise returns it. Two
// first saves arriving together still make one record.
async function findOrCreate(
  db: PrismaClient,
  input: SaveInput,
  now: Date,
): Promise<{ record: Inquiry; created: boolean }> {
  const hash = hashKey(input.key);
  try {
    const record = await db.inquiry.create({
      data: {
        ...columns(input.answers, null, now, false),
        status: "draft",
        rev: input.rev,
        draftKeyHash: hash,
        createdAt: now,
      },
    });
    return { record, created: true };
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    const record = await findByHash(db, hash);
    if (!record) throw e;
    return { record, created: false };
  }
}

export async function saveAnswers(
  db: PrismaClient,
  input: SaveInput,
  now: Date,
  canCreate: CanCreate = always,
): Promise<SaveResult> {
  let record = await findByHash(db, hashKey(input.key));
  if (!record) {
    if (input.mode === "edit") return { kind: "not-found" };
    if (isBlank(input.answers)) return { kind: "empty" };
    if (!(await canCreate())) return { kind: "limited" };
    const made = await findOrCreate(db, input, now);
    if (made.created) return { kind: "saved", rev: input.rev, status: "draft" };
    record = made.record;
  }
  const result = await applyIfNewer(db, record, input, now, false);
  return {
    kind: result.applied ? "saved" : "stale",
    rev: result.applied ? input.rev : result.record.rev,
    status: result.record.status as Status,
  };
}

export async function submitAnswers(
  db: PrismaClient,
  input: SaveInput,
  now: Date,
  canCreate: CanCreate = always,
): Promise<SubmitResult> {
  const errors = submitErrors(input.answers);
  if (errors.name || errors.email) return { kind: "invalid", errors };

  const hash = hashKey(input.key);
  let record = await findByHash(db, hash);
  let written = false;
  if (!record) {
    if (input.mode === "edit") return { kind: "not-found" };
    // Nothing was autosaved (the connection was down until now).
    if (!(await canCreate())) return { kind: "limited" };
    const made = await findOrCreate(db, input, now);
    record = made.record;
    written = made.created; // made with exactly these answers
  }
  const previous = record;
  // Never report success for answers that were not written.
  if (!written && !(await applyIfNewer(db, record, input, now, true)).applied) {
    throw new Error("the submission could not be written");
  }

  // An autosave may have landed since, so check what is stored now.
  const stored = await db.inquiry.findUniqueOrThrow({ where: { id: previous.id } });
  const storedErrors = submitErrors(stored);
  if (storedErrors.name || storedErrors.email) return { kind: "invalid", errors: storedErrors };

  await db.inquiry.updateMany({
    where: { id: stored.id, status: "draft" },
    data: { status: "submitted", submittedAt: now, updatedAt: now },
  });
  if (stored.morningOptIn && !stored.unsubToken) {
    await db.inquiry.update({ where: { id: stored.id }, data: { unsubToken: newKey() } });
  }
  // The address was changed through an emailed link: that link becomes this
  // browser's own key, so it keeps saving. The new address gets a fresh link.
  if (previous.editKeyHash === hash && previous.email !== stored.email) {
    await db.inquiry.update({ where: { id: stored.id }, data: { draftKeyHash: hash } });
  }
  // Ticking the box again undoes an unsubscribe only from the emailed link,
  // which proves the person controls that inbox.
  if (stored.morningOptIn && previous.editKeyHash === hash && previous.email === stored.email) {
    await db.unsubscribe.deleteMany({ where: { email: mailbox(stored.email) } });
  }
  // Unticking through that link is the inbox owner saying stop, so it covers
  // every response sent with the address.
  if (!stored.morningOptIn && previous.editKeyHash === hash && previous.optInAt) {
    await db.inquiry.updateMany({ where: { email: stored.email }, data: { morningOptIn: false } });
  }
  return { kind: "submitted", id: stored.id, rev: stored.rev, optIn: stored.morningOptIn, email: stored.email };
}

export function toAnswers(record: Inquiry): Answers {
  return {
    name: record.name,
    email: record.email,
    whatsapp: record.whatsapp ?? "",
    revenueNow: record.revenueNow ?? "",
    revenueGoal: record.revenueGoal ?? "",
    helpText: record.helpText ?? "",
    topics: decodeTopics(record.topics),
    notes: record.notes ?? "",
    morningOptIn: record.morningOptIn,
  };
}

export async function loadAnswers(
  db: PrismaClient,
  key: string,
): Promise<{ answers: Answers; rev: number; status: Status } | null> {
  if (!isKey(key)) return null;
  const record = await findByHash(db, hashKey(key));
  return record && { answers: toAnswers(record), rev: record.rev, status: record.status as Status };
}

export async function unsubscribe(db: PrismaClient, token: string, now: Date): Promise<boolean> {
  if (!isKey(token)) return false;
  const record = await db.inquiry.findUnique({ where: { unsubToken: token } });
  if (!record?.email) return false;
  const address = mailbox(record.email);
  await db.unsubscribe.upsert({
    where: { email: address },
    create: { email: address, createdAt: now },
    update: {},
  });
  await db.inquiry.updateMany({ where: { email: record.email }, data: { morningOptIn: false } });
  return true;
}
