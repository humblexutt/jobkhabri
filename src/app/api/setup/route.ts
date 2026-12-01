import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * POST /api/setup
 * ------------------------------------------------------------------
 * Browser se database tables banane ke liye. Command line ki zaroorat nahi.
 *
 * Body: { "secret": "<SETUP_SECRET>" }
 *
 * Ye route wahi tables banata hai jo prisma/schema.prisma mein hain,
 * lekin raw SQL se — kyunke Vercel par `prisma db push` nahi chalta.
 * Har statement "IF NOT EXISTS" hai, is liye dobara chalane se kuch
 * kharab nahi hota.
 *
 * SETUP_SECRET set na ho to route band rehta hai (404).
 */

const DDL: string[] = [
  // ── enums ────────────────────────────────────────────────────────
  `DO $$ BEGIN
     CREATE TYPE "JobCategory" AS ENUM ('GOVERNMENT', 'PRIVATE', 'CONTRACT', 'INTERNSHIP');
   EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,

  `DO $$ BEGIN
     CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'EXPIRED', 'ARCHIVED');
   EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,

  // ── Job ──────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "Job" (
     "id"               TEXT NOT NULL,
     "slug"             TEXT NOT NULL,
     "title"            TEXT NOT NULL,
     "organization"     TEXT NOT NULL,
     "organizationSlug" TEXT NOT NULL,
     "department"       TEXT,
     "city"             TEXT NOT NULL,
     "citySlug"         TEXT NOT NULL,
     "province"         TEXT NOT NULL,
     "provinceSlug"     TEXT NOT NULL,
     "newspaper"        TEXT,
     "newspaperSlug"    TEXT,
     "profession"       TEXT,
     "professionSlug"   TEXT,
     "category"         "JobCategory" NOT NULL DEFAULT 'GOVERNMENT',
     "status"           "JobStatus"   NOT NULL DEFAULT 'PUBLISHED',
     "bpsScale"         TEXT,
     "vacancies"        INTEGER,
     "qualification"    TEXT,
     "ageMin"           INTEGER,
     "ageMax"           INTEGER,
     "experience"       TEXT,
     "salaryMin"        INTEGER,
     "salaryMax"        INTEGER,
     "descriptionHtml"  TEXT NOT NULL,
     "howToApplyHtml"   TEXT,
     "applyUrl"         TEXT,
     "sourceUrl"        TEXT,
     "sourceName"       TEXT,
     "sourceHash"       TEXT NOT NULL,
     "seoTitle"         TEXT,
     "seoDescription"   TEXT,
     "tags"             TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
     "publishedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     "deadline"         TIMESTAMP(3),
     "createdAt"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     "updatedAt"        TIMESTAMP(3) NOT NULL,
     CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
   );`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "Job_slug_key"       ON "Job"("slug");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Job_sourceHash_key" ON "Job"("sourceHash");`,
  `CREATE INDEX IF NOT EXISTS "Job_status_publishedAt_idx" ON "Job"("status", "publishedAt");`,
  `CREATE INDEX IF NOT EXISTS "Job_citySlug_idx"           ON "Job"("citySlug");`,
  `CREATE INDEX IF NOT EXISTS "Job_provinceSlug_idx"       ON "Job"("provinceSlug");`,
  `CREATE INDEX IF NOT EXISTS "Job_organizationSlug_idx"   ON "Job"("organizationSlug");`,
  `CREATE INDEX IF NOT EXISTS "Job_newspaperSlug_idx"      ON "Job"("newspaperSlug");`,
  `CREATE INDEX IF NOT EXISTS "Job_professionSlug_idx"     ON "Job"("professionSlug");`,
  `CREATE INDEX IF NOT EXISTS "Job_deadline_idx"           ON "Job"("deadline");`,
  `CREATE INDEX IF NOT EXISTS "Job_category_idx"           ON "Job"("category");`,

  // ── Position ─────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "Position" (
     "id"            TEXT NOT NULL,
     "jobId"         TEXT NOT NULL,
     "title"         TEXT NOT NULL,
     "bps"           TEXT,
     "posts"         INTEGER,
     "quota"         TEXT,
     "qualification" TEXT,
     "sortOrder"     INTEGER NOT NULL DEFAULT 0,
     CONSTRAINT "Position_pkey" PRIMARY KEY ("id")
   );`,

  `CREATE INDEX IF NOT EXISTS "Position_jobId_idx" ON "Position"("jobId");`,

  `DO $$ BEGIN
     ALTER TABLE "Position"
       ADD CONSTRAINT "Position_jobId_fkey"
       FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
   EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,

  // ── Source ───────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "Source" (
     "id"         TEXT NOT NULL,
     "name"       TEXT NOT NULL,
     "url"        TEXT NOT NULL,
     "type"       TEXT NOT NULL,
     "enabled"    BOOLEAN NOT NULL DEFAULT true,
     "lastRunAt"  TIMESTAMP(3),
     "lastStatus" TEXT,
     "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT "Source_pkey" PRIMARY KEY ("id")
   );`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "Source_name_key" ON "Source"("name");`,

  // ── IngestLog ────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "IngestLog" (
     "id"        TEXT NOT NULL,
     "source"    TEXT NOT NULL,
     "found"     INTEGER NOT NULL DEFAULT 0,
     "created"   INTEGER NOT NULL DEFAULT 0,
     "skipped"   INTEGER NOT NULL DEFAULT 0,
     "failed"    INTEGER NOT NULL DEFAULT 0,
     "message"   TEXT,
     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT "IngestLog_pkey" PRIMARY KEY ("id")
   );`,

  `CREATE INDEX IF NOT EXISTS "IngestLog_createdAt_idx" ON "IngestLog"("createdAt");`,

  // ── Subscriber ───────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS "Subscriber" (
     "id"             TEXT NOT NULL,
     "email"          TEXT NOT NULL,
     "city"           TEXT,
     "province"       TEXT,
     "confirmed"      BOOLEAN NOT NULL DEFAULT false,
     "token"          TEXT NOT NULL,
     "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     "unsubscribedAt" TIMESTAMP(3),
     CONSTRAINT "Subscriber_pkey" PRIMARY KEY ("id")
   );`,

  `CREATE UNIQUE INDEX IF NOT EXISTS "Subscriber_email_key" ON "Subscriber"("email");`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Subscriber_token_key" ON "Subscriber"("token");`,
];

export async function POST(req: Request) {
  const expected = process.env.SETUP_SECRET;
  if (!expected) {
    return NextResponse.json({ error: 'Setup is disabled' }, { status: 404 });
  }

  let body: { secret?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* empty body is fine */
  }

  if (body.secret !== expected) {
    return NextResponse.json({ error: 'Ghalat secret. Dobara koshish karein.' }, { status: 401 });
  }

  const done: string[] = [];
  const failed: { step: string; error: string }[] = [];

  for (let i = 0; i < DDL.length; i++) {
    try {
      await prisma.$executeRawUnsafe(DDL[i]);
      done.push(`step-${i + 1}`);
    } catch (e) {
      failed.push({ step: `step-${i + 1}`, error: (e as Error).message });
    }
  }

  // Verify: count rows in Job. Agar table na bane to yahan error aayega.
  let jobCount: number | null = null;
  try {
    jobCount = await prisma.job.count();
  } catch (e) {
    failed.push({ step: 'verify', error: (e as Error).message });
  }

  return NextResponse.json(
    {
      ok: failed.length === 0,
      statementsRun: done.length,
      totalStatements: DDL.length,
      jobCount,
      failed,
      next: failed.length === 0
        ? 'Tables ban gaye. Ab /api/setup/seed chalayein ya seedha site kholein.'
        : 'Kuch statements fail hui — neeche error parhein.',
    },
    { status: failed.length === 0 ? 200 : 500 }
  );
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: 'Ye endpoint POST chahiye. /setup page kholein.',
  });
}
