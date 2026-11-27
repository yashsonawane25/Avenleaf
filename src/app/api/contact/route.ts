import { NextResponse } from 'next/server';
import { enforceIpRateLimit, parseValidatedBody } from '@/lib/http/api';
import { createClient } from '@/lib/supabase/server';
import { contactMessageSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const limited = enforceIpRateLimit(request.headers, 'contact', 4, 60_000);
  if (limited) return limited;

  const parsed = await parseValidatedBody(request, contactMessageSchema);
  if (!parsed.ok) return parsed.response;

  const supabase = await createClient();
  const { error } = await supabase.from('contact_messages').insert({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return NextResponse.json({ error: 'Unable to submit message right now.' }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: 'Your inquiry has been logged for AVENLEAF Editorial Support.',
  });
}
