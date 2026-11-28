import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * GET /api/cron/expire
 * Marks jobs whose deadline has passed as EXPIRED.
 * Schedule: 0 1 * * *  (01:00 PKT daily)
 * Protect with CRON_SECRET in the Authorization header.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const result = await prisma.job.updateMany({
    where: { status: 'PUBLISHED', deadline: { lt: new Date() } },
    data: { status: 'EXPIRED' },
  });

  return NextResponse.json({ ok: true, expired: result.count });
}
