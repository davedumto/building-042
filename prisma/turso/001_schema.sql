-- Full schema for a Turso database. Apply with:
--   turso db shell <database> < prisma/turso/001_schema.sql

-- CreateTable
CREATE TABLE IF NOT EXISTS "Enrollment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "heardFrom" TEXT,
    "course" TEXT NOT NULL DEFAULT 'ai-advantage',
    "amountNgn" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "VeluInquiry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT,
    "topics" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Enrollment_status_idx" ON "Enrollment"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Enrollment_email_course_key" ON "Enrollment"("email", "course");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "VeluInquiry_createdAt_idx" ON "VeluInquiry"("createdAt");

