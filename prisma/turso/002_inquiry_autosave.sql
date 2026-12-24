-- Autosave, private edit links and morning emails for Velu inquiries.
-- Run ONCE against a database that already has 001_schema.sql:
--   turso db shell velu-inquiries < prisma/turso/002_inquiry_autosave.sql
-- Only adds columns, indexes and tables. Existing rows count as submitted.

-- "draft" or "submitted". The default is "submitted" so that rows written by
-- the previous version of the site (before it is redeployed) count too.
ALTER TABLE "VeluInquiry" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'submitted';
ALTER TABLE "VeluInquiry" ADD COLUMN "submittedAt" DATETIME;
ALTER TABLE "VeluInquiry" ADD COLUMN "updatedAt" DATETIME;
ALTER TABLE "VeluInquiry" ADD COLUMN "revenueNow" TEXT;
ALTER TABLE "VeluInquiry" ADD COLUMN "revenueGoal" TEXT;
ALTER TABLE "VeluInquiry" ADD COLUMN "helpText" TEXT;
ALTER TABLE "VeluInquiry" ADD COLUMN "morningOptIn" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "VeluInquiry" ADD COLUMN "optInAt" DATETIME;
-- Save number: an older save never overwrites a newer one.
ALTER TABLE "VeluInquiry" ADD COLUMN "rev" INTEGER NOT NULL DEFAULT 0;
-- SHA-256 of the browser's key and of the emailed edit-link key.
ALTER TABLE "VeluInquiry" ADD COLUMN "draftKeyHash" TEXT;
ALTER TABLE "VeluInquiry" ADD COLUMN "editKeyHash" TEXT;
-- Only able to unsubscribe, so it is stored as is.
ALTER TABLE "VeluInquiry" ADD COLUMN "unsubToken" TEXT;

-- The WHERE keeps a second run from touching drafts.
UPDATE "VeluInquiry" SET "submittedAt" = "createdAt" WHERE "status" = 'submitted' AND "submittedAt" IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "VeluInquiry_draftKeyHash_key" ON "VeluInquiry"("draftKeyHash");
CREATE UNIQUE INDEX IF NOT EXISTS "VeluInquiry_editKeyHash_key" ON "VeluInquiry"("editKeyHash");
CREATE UNIQUE INDEX IF NOT EXISTS "VeluInquiry_unsubToken_key" ON "VeluInquiry"("unsubToken");
CREATE INDEX IF NOT EXISTS "VeluInquiry_email_idx" ON "VeluInquiry"("email");

-- One row per email the site has sent or tried to send. The unique key is what
-- stops anyone getting the same message twice.
CREATE TABLE IF NOT EXISTS "VeluMailLog" (
    "dedupeKey" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "inquiryId" TEXT,
    "status" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "error" TEXT,
    "createdAt" DATETIME NOT NULL,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX IF NOT EXISTS "VeluMailLog_status_updatedAt_idx" ON "VeluMailLog"("status", "updatedAt");

-- Inboxes that unsubscribed from the morning emails, written without "+tags"
-- (and without dots for Gmail).
CREATE TABLE IF NOT EXISTS "VeluUnsubscribe" (
    "email" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL
);

-- Counters that limit how often one person or address can write.
CREATE TABLE IF NOT EXISTS "VeluRateLimit" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL,
    "expiresAt" DATETIME NOT NULL
);
