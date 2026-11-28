import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { randomBytes } from 'crypto';

const Schema = z.object({ email: z.string().email(), city: z.string().optional(), province: z.string().optional() });

/** POST /api/subscribe — double opt-in job alerts. */
export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || '';
  let payload: unknown;

  if (contentType.includes('application/json')) {
    payload = await req.json();
  } else {
    const fd = await req.formData();
    payload = Object.fromEntries(fd.entries());
  }

  const parsed = Schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: 'A valid email address is required.' }, { status: 422 });
  }

  const { email, city, province } = parsed.data;
  const token = randomBytes(24).toString('hex');

  await prisma.subscriber.upsert({
    where: { email: email.toLowerCase() },
    update: { city: city ?? null, province: province ?? null },
    create: { email: email.toLowerCase(), city: city ?? null, province: province ?? null, token },
  });

  // In production: send a confirmation email via Resend with
  // `${SITE_URL}/api/subscribe/confirm?token=${token}`
  return NextResponse.json({ ok: true, message: 'Check your inbox to confirm your subscription.' });
}
