import { NextResponse } from 'next/server';
import { enforceIpRateLimit, parseValidatedBody } from '@/lib/http/api';
import { createClient } from '@/lib/supabase/server';
import { newsletterSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const limited = enforceIpRateLimit(request.headers, 'newsletter', 5, 60_000);
  if (limited) return limited;

  const parsed = await parseValidatedBody(request, newsletterSchema);
  if (!parsed.ok) return parsed.response;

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
