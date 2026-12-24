import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

// Runtime database = Turso (libSQL). Set TURSO_DATABASE_URL and
// TURSO_AUTH_TOKEN. Without them, fall back to a local SQLite file so
// development works offline. The path matches DATABASE_URL="file:./dev.db",
// which the Prisma CLI resolves relative to the prisma/ folder.
// `||` on purpose: an empty string in an env file must fall through too.
const url = process.env.TURSO_DATABASE_URL || "file:./prisma/dev.db";
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

// Reuse a single client across hot-reloads in dev.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrisma() {
  return new PrismaClient({
    adapter: new PrismaLibSQL({ url, authToken }),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
