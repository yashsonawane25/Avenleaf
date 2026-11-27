import { NextResponse } from 'next/server';
import { parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';
import { wishlistToggleSchema } from '@/lib/validation/schemas';

export async function GET() {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const { data } = await auth.supabase
    .from('wishlists')
    .select('id, book_id, created_at')
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  return NextResponse.json({ wishlists: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const parsed = await parseValidatedBody(request, wishlistToggleSchema);
  if (!parsed.ok) return parsed.response;

  const { data: existing } = await auth.supabase
    .from('wishlists')
    .select('id')
    .eq('user_id', auth.user.id)
    .eq('book_id', parsed.data.bookId)
    .maybeSingle();

  if (existing) {
    await auth.supabase
      .from('wishlists')
      .delete()
      .eq('id', existing.id)
      .eq('user_id', auth.user.id);
    return NextResponse.json({ ok: true, wishlisted: false });
  }

  const { error } = await auth.supabase.from('wishlists').insert({
    user_id: auth.user.id,
    book_id: parsed.data.bookId,
  });
  if (error) {
    return NextResponse.json({ error: 'Could not save to wishlist.' }, { status: 400 });
  }

  return NextResponse.json({ ok: true, wishlisted: true });
}
