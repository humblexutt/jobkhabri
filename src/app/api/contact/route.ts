import { NextResponse } from 'next/server';
import { z } from 'zod';

const Schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  topic: z.string().optional(),
  message: z.string().min(10),
});

/** POST /api/contact — stores the message and (in production) emails the desk. */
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
    return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 422 });
  }

  // Production: persist to a ContactMessage table and send via Resend.
  console.log('[contact]', parsed.data);

  return NextResponse.json({ ok: true, message: 'Thanks — we will reply within two working days.' });
}
