-- Full schema for a Turso database. Apply with:
--   turso db shell <database> < prisma/turso/001_schema.sql

-- CreateTable
CREATE TABLE IF NOT EXISTS "Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "builderNo" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "persona" TEXT,
    "campus" TEXT,
    "quizCompleted" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT,
    "heardFrom" TEXT,
    "funnelStage" TEXT NOT NULL DEFAULT 'CAPTURED',
    "lastQuizIndex" INTEGER NOT NULL DEFAULT 0,
    "waClicks" INTEGER NOT NULL DEFAULT 0,
    "waFirstClickAt" DATETIME,
    "waLastClickAt" DATETIME,
    "referralCode" TEXT NOT NULL,
    "referredById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Lead_referredById_fkey" FOREIGN KEY ("referredById") REFERENCES "Lead" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "FunnelEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "meta" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FunnelEvent_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Setting" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "value" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "QuizAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "questionKey" TEXT NOT NULL,
    "answerValue" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuizAnswer_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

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
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_builderNo_key" ON "Lead"("builderNo");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_email_key" ON "Lead"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Lead_referralCode_key" ON "Lead"("referralCode");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Lead_persona_idx" ON "Lead"("persona");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Lead_referredById_idx" ON "Lead"("referredById");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Lead_campus_idx" ON "Lead"("campus");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Lead_funnelStage_idx" ON "Lead"("funnelStage");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Lead_heardFrom_idx" ON "Lead"("heardFrom");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelEvent_leadId_idx" ON "FunnelEvent"("leadId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FunnelEvent_stage_idx" ON "FunnelEvent"("stage");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "QuizAnswer_leadId_idx" ON "QuizAnswer"("leadId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "QuizAnswer_leadId_questionKey_key" ON "QuizAnswer"("leadId", "questionKey");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Enrollment_status_idx" ON "Enrollment"("status");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Enrollment_email_course_key" ON "Enrollment"("email", "course");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "VeluInquiry_createdAt_idx" ON "VeluInquiry"("createdAt");

