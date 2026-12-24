import type { PrismaClient } from "@prisma/client";

// A fixed-window counter kept in the database, because serverless functions
// share no memory. Returns false once `limit` is passed in the window.
export async function allow(
  db: PrismaClient,
  name: string,
  limit: number,
  windowMs: number,
  now: Date,
): Promise<boolean> {
  const window = Math.floor(now.getTime() / windowMs);
  const key = `${name}:${window}`;
  const row = await db.rateLimit.upsert({
    where: { key },
    create: { key, count: 1, expiresAt: new Date((window + 1) * windowMs) },
    update: { count: { increment: 1 } },
  });
  return row.count <= limit;
}

export async function dropExpiredLimits(db: PrismaClient, now: Date): Promise<void> {
  await db.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } });
}
