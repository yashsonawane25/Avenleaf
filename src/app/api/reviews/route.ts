import { NextResponse } from 'next/server';
import { parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer, verifyUserBookEntitlement } from '@/lib/http/auth-api';
import { reviewUpsertSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const auth = await requireApiCustomer({ requireVerifiedEmail: true });
  if (!auth.ok) return auth.response;

  const parsed = await parseValidatedBody(request, reviewUpsertSchema);
  if (!parsed.ok) return parsed.response;

  const entitlement = await verifyUserBookEntitlement(
    auth.supabase,
    auth.user.id,
    parsed.data.bookId,
  );
  if (!entitlement) {
    return NextResponse.json(
      { error: 'Only verified owners of this edition may publish a review.' },
      { status: 403 },
    );
  }

  const { data, error } = await auth.supabase
    .from('reviews')
    .upsert(
      {
        user_id: auth.user.id,
        book_id: parsed.data.bookId,
        rating: parsed.data.rating,
        title: parsed.data.title ?? null,
        body: parsed.data.body,
        status: 'published',
      },
      { onConflict: 'user_id,book_id' },
    )
    .select('id, rating, title, body, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: 'Unable to save review right now.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, review: data });
}
