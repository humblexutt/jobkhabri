import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * GET /api/jobs?q=&city=&province=&org=&newspaper=&profession=&category=&page=1&limit=20
 * Public read API — also used by the frontend for infinite scroll.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim();
  const city = searchParams.get('city');
  const province = searchParams.get('province');
  const org = searchParams.get('org');
  const newspaper = searchParams.get('newspaper');
  const profession = searchParams.get('profession');
  const category = searchParams.get('category');
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 20)));

  const where = {
    status: 'PUBLISHED' as const,
    ...(city ? { citySlug: city } : {}),
    ...(province ? { provinceSlug: province } : {}),
    ...(org ? { organizationSlug: org } : {}),
    ...(newspaper ? { newspaperSlug: newspaper } : {}),
    ...(profession ? { professionSlug: profession } : {}),
    ...(category ? { category: category as never } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: 'insensitive' as const } },
            { organization: { contains: q, mode: 'insensitive' as const } },
            { city: { contains: q, mode: 'insensitive' as const } },
            { department: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [total, jobs] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        slug: true, title: true, organization: true, city: true, province: true,
        category: true, bpsScale: true, vacancies: true, qualification: true,
        newspaper: true, publishedAt: true, deadline: true, tags: true,
      },
    }),
  ]);

  return NextResponse.json(
    { total, page, limit, pages: Math.ceil(total / limit), jobs },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}
