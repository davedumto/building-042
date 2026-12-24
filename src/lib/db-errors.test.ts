import { test } from "node:test";
import assert from "node:assert/strict";
import { Prisma } from "@prisma/client";
import { isUniqueViolation } from "./db-errors";

const version = { clientVersion: "test" };

test("a refused duplicate is recognised from a local file and from Turso", () => {
  const local = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", ...version });
  // The text Prisma reports over Turso's remote protocol, which has no code.
  const remote = new Prisma.PrismaClientUnknownRequestError(
    "SQLITE_CONSTRAINT: SQLite error: UNIQUE constraint failed: VeluMailLog.dedupeKey",
    version,
  );
  assert.equal(isUniqueViolation(local), true);
  assert.equal(isUniqueViolation(remote), true);
});

test("other failures are not mistaken for a duplicate", () => {
  const missing = new Prisma.PrismaClientKnownRequestError("Record not found", { code: "P2025", ...version });
  assert.equal(isUniqueViolation(missing), false);
  assert.equal(isUniqueViolation(new Error("SQLite error: no such table")), false);
  assert.equal(isUniqueViolation("UNIQUE constraint failed"), false);
});
