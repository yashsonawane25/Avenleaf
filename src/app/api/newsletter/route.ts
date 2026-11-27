import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIpKey } from '@/lib/utils/rate-limit';
import { newsletterSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const ip = getClientIpKey(request.headers);
  const limit = checkRateLimit(`newsletter:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a minute.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert({ email: parsed.data.email.toLowerCase(), status: 'subscribed' });

  if (error && error.code !== '23505') {
    return NextResponse.json({ error: 'Could not save subscription.' }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message:
      error?.code === '23505'
        ? 'You are already subscribed to AVENLEAF dispatches.'
        : 'Subscribed! New monograph releases will appear in your inbox.',
  });
}
