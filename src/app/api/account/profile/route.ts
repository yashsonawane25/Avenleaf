import { NextResponse } from 'next/server';
import { parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';
import { profileUpdateSchema } from '@/lib/validation/schemas';

export async function PATCH(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const parsed = await parseValidatedBody(request, profileUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { error } = await auth.supabase
    .from('profiles')
    .update({
      full_name: parsed.data.fullName,
      ...(typeof parsed.data.marketingOptIn === 'boolean'
        ? { marketing_opt_in: parsed.data.marketingOptIn }
        : {}),
    })
    .eq('id', auth.user.id);

  if (error) {
    return NextResponse.json({ error: 'Could not update profile.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, message: 'Profile saved.' });
}

export async function DELETE() {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const requestedAt = new Date().toISOString();
  const { error } = await auth.supabase
    .from('profiles')
    .update({ deletion_requested_at: requestedAt })
    .eq('id', auth.user.id);

  if (error) {
    return NextResponse.json({ error: 'Unable to record deletion request.' }, { status: 500 });
  }
  return NextResponse.json({
    ok: true,
    deletionRequestedAt: requestedAt,
    message: 'Account deletion request logged for compliance review.',
  });
}
