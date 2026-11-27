import { NextResponse } from 'next/server';
import { parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';
import { getHydratedCart, getOrCreateCartId } from '@/lib/queries/customer';
import { cartMutationSchema } from '@/lib/validation/schemas';

export async function GET() {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const cart = await getHydratedCart(auth.supabase, auth.user.id);
  return NextResponse.json(cart);
}

export async function POST(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const parsed = await parseValidatedBody(request, cartMutationSchema);
  if (!parsed.ok) return parsed.response;

  const { bookId, bundleId } = parsed.data;
  const cartId = await getOrCreateCartId(auth.supabase, auth.user.id);
  if (!cartId) {
    return NextResponse.json({ error: 'Unable to initialize shopping cart.' }, { status: 500 });
  }

  if (bookId) {
    const { data: owned } = await auth.supabase
      .from('purchase_entitlements')
      .select('id')
      .eq('user_id', auth.user.id)
      .eq('book_id', bookId)
      .is('revoked_at', null)
      .maybeSingle();

    if (owned) {
      return NextResponse.json({
        ok: true,
        alreadyOwned: true,
        message: 'You already own this edition in My Library.',
      });
    }

    const { error } = await auth.supabase.from('cart_items').insert({
      cart_id: cartId,
      user_id: auth.user.id,
      book_id: bookId,
    });

    if (error && error.code !== '23505') {
      return NextResponse.json({ error: 'Could not add edition to cart.' }, { status: 400 });
    }
  } else if (bundleId) {
    const { error } = await auth.supabase.from('cart_items').insert({
      cart_id: cartId,
      user_id: auth.user.id,
      bundle_id: bundleId,
    });

    if (error && error.code !== '23505') {
      return NextResponse.json({ error: 'Could not add bundle to cart.' }, { status: 400 });
    }
  }

  const cart = await getHydratedCart(auth.supabase, auth.user.id);
  return NextResponse.json({
    ok: true,
    message: 'Added to your cart.',
    cart,
  });
}

export async function DELETE(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get('id');
  if (!itemId) {
    return NextResponse.json({ error: 'Cart item id is required.' }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from('cart_items')
    .delete()
    .eq('id', itemId)
    .eq('user_id', auth.user.id);

  if (error) {
    return NextResponse.json({ error: 'Unable to remove cart item.' }, { status: 500 });
  }

  const cart = await getHydratedCart(auth.supabase, auth.user.id);
  return NextResponse.json({ ok: true, cart });
}
