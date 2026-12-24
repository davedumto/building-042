import { Prisma } from "@prisma/client";

// A unique index refused the write. A local database file reports Prisma's
// P2002, but Turso's remote protocol only says so in the message.
export function isUniqueViolation(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code === "P2002";
  return error instanceof Error && error.message.includes("UNIQUE constraint failed");
}
