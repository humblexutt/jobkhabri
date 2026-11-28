import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { slug, buildSeoTitle, buildMetaDescription } from '@/lib/seo';

/**
 * POST /api/ingest
 * Called by the Python scraper. Creates or updates a job.
 *
 * Auth: Authorization: Bearer <INGEST_API_KEY>
 * Dedupe: sourceHash (sha256 of the source ad) is unique in the DB.
 */

const PositionSchema = z.object({
  title: z.string().min(1),
  bps: z.string().optional().nullable(),
  posts: z.number().int().positive().optional().nullable(),
  quota: z.string().optional().nullable(),
  qualification: z.string().optional().nullable(),
});

const IngestSchema = z.object({
  title: z.string().min(3),
  organization: z.string().min(2),
  department: z.string().optional().nullable(),
  city: z.string().min(2),
  province: z.string().min(2),
  newspaper: z.string().optional().nullable(),
  profession: z.string().optional().nullable(),
  category: z.enum(['GOVERNMENT', 'PRIVATE', 'CONTRACT', 'INTERNSHIP']).default('GOVERNMENT'),
  bpsScale: z.string().optional().nullable(),
  vacancies: z.number().int().positive().optional().nullable(),
  qualification: z.string().optional().nullable(),
  ageMin: z.number().int().optional().nullable(),
  ageMax: z.number().int().optional().nullable(),
  experience: z.string().optional().nullable(),
  salaryMin: z.number().int().optional().nullable(),
  salaryMax: z.number().int().optional().nullable(),
  descriptionHtml: z.string().min(50),
  howToApplyHtml: z.string().optional().nullable(),
  applyUrl: z.string().url().optional().nullable(),
  sourceUrl: z.string().url().optional().nullable(),
  sourceName: z.string().optional().nullable(),
  sourceHash: z.string().min(16),
  deadline: z.string().datetime().optional().nullable(),
  tags: z.array(z.string()).default([]),
  positions: z.array(PositionSchema).default([]),
});

export async function POST(req: Request) {
  const auth = req.headers.get('authorization') || '';
  const expected = `Bearer ${process.env.INGEST_API_KEY}`;
  if (!process.env.INGEST_API_KEY || auth !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = IngestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 422 }
    );
  }
  const d = parsed.data;

  // Dedupe on the source hash.
  const existing = await prisma.job.findUnique({ where: { sourceHash: d.sourceHash } });
  if (existing) {
    return NextResponse.json({ ok: true, skipped: true, id: existing.id, slug: existing.slug });
  }

  // Build a unique slug: title-org-city, with a numeric suffix on collision.
  const base = slug(`${d.title} ${d.organization} ${d.city}`);
  let jobSlug = base;
  let n = 1;
  while (await prisma.job.findUnique({ where: { slug: jobSlug } })) {
    jobSlug = `${base}-${++n}`;
  }

  const deadline = d.deadline ? new Date(d.deadline) : null;

  const job = await prisma.job.create({
    data: {
      slug: jobSlug,
      title: d.title,
      organization: d.organization,
      organizationSlug: slug(d.organization),
      department: d.department ?? null,
      city: d.city,
      citySlug: slug(d.city),
      province: d.province,
      provinceSlug: slug(d.province),
      newspaper: d.newspaper ?? null,
      newspaperSlug: d.newspaper ? slug(d.newspaper) : null,
      profession: d.profession ?? null,
      professionSlug: d.profession ? slug(d.profession) : null,
      category: d.category,
      status: 'PUBLISHED',
      bpsScale: d.bpsScale ?? null,
      vacancies: d.vacancies ?? null,
      qualification: d.qualification ?? null,
      ageMin: d.ageMin ?? null,
      ageMax: d.ageMax ?? null,
      experience: d.experience ?? null,
      salaryMin: d.salaryMin ?? null,
      salaryMax: d.salaryMax ?? null,
      descriptionHtml: d.descriptionHtml,
      howToApplyHtml: d.howToApplyHtml ?? null,
      applyUrl: d.applyUrl ?? null,
      sourceUrl: d.sourceUrl ?? null,
      sourceName: d.sourceName ?? null,
      sourceHash: d.sourceHash,
      seoTitle: buildSeoTitle({
        title: d.title,
        organization: d.organization,
        vacancies: d.vacancies,
      }),
      seoDescription: buildMetaDescription({
        title: d.title,
        organization: d.organization,
        city: d.city,
        vacancies: d.vacancies,
        bpsScale: d.bpsScale,
        deadline,
      }),
      tags: d.tags,
      deadline,
      positions: {
        create: d.positions.map((p, i) => ({
          title: p.title,
          bps: p.bps ?? null,
          posts: p.posts ?? null,
          quota: p.quota ?? null,
          qualification: p.qualification ?? null,
          sortOrder: i,
        })),
      },
    },
  });

  return NextResponse.json({ ok: true, created: true, id: job.id, slug: job.slug }, { status: 201 });
}
