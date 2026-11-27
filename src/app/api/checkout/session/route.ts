import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getEmailProvider } from '@/lib/adapters/email';
import { getPaymentProvider } from '@/lib/adapters/payment';
import { ConfigurationError, hasSupabaseSecretKey } from '@/lib/env';
import { enforceIpRateLimit, parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';
import { getHydratedCart } from '@/lib/queries/customer';
import { createAdminClient } from '@/lib/supabase/admin';
import type { CouponSpec } from '@/lib/utils/pricing';
import { checkoutCreateSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const limited = enforceIpRateLimit(request.headers, 'checkout', 8, 60_000);
  if (limited) return limited;

  const auth = await requireApiCustomer({ requireVerifiedEmail: true });
  if (!auth.ok) return auth.response;

  if (!hasSupabaseSecretKey()) {
    return NextResponse.json(
      {
        error:
          'Sandbox order settlement requires SUPABASE_SECRET_KEY in .env.local so the server can write protected orders and entitlements.',
        code: 'MISSING_SECRET_KEY',
      },
      { status: 503 },
    );
  }

  const parsed = await parseValidatedBody(request, checkoutCreateSchema);
  if (!parsed.ok) return parsed.response;

  const admin = createAdminClient();
  const { data: existingOrder } = await admin
    .from('orders')
    .select('id, order_number, status')
    .eq('idempotency_key', parsed.data.idempotencyKey)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (existingOrder) {
    return NextResponse.json({
      ok: true,
      reused: true,
      orderId: existingOrder.id,
      orderNumber: existingOrder.order_number,
      status: existingOrder.status,
    });
  }

  const initialCart = await getHydratedCart(auth.supabase, auth.user.id);
  if (initialCart.items.length === 0) {
    return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
  }

  let appliedCoupon: { id: string; nextUsedCount: number } | null = null;
  let couponSpec: CouponSpec | null = null;

  if (parsed.data.couponCode && parsed.data.couponCode.length > 0) {
    const { data: coupon } = await admin
      .from('coupons')
      .select('id, discount_type, discount_value, min_order_minor, max_uses, used_count, is_active')
      .ilike('code', parsed.data.couponCode)
      .maybeSingle();

    if (
      coupon?.is_active &&
      initialCart.totals.subtotalMinor >= coupon.min_order_minor &&
      (coupon.max_uses === null || coupon.used_count < coupon.max_uses)
    ) {
      appliedCoupon = { id: coupon.id, nextUsedCount: coupon.used_count + 1 };
      couponSpec = {
        discountType: coupon.discount_type,
        discountValue: coupon.discount_value,
        minOrderMinor: coupon.min_order_minor,
      };
    }
  }

  const finalCart = await getHydratedCart(auth.supabase, auth.user.id, couponSpec);
  const paymentProvider = getPaymentProvider();
  const orderNumber = `AVL-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const { data: orderRow, error: orderError } = await admin
    .from('orders')
    .insert({
      order_number: orderNumber,
      user_id: auth.user.id,
      status: 'pending',
      mode: paymentProvider.isLiveEnabled ? 'live' : 'test',
      currency: finalCart.currency,
      subtotal_minor: finalCart.totals.subtotalMinor,
      discount_minor: finalCart.totals.discountMinor,
      tax_minor: finalCart.totals.taxMinor,
      total_minor: finalCart.totals.totalMinor,
      coupon_id: appliedCoupon?.id ?? null,
      provider: paymentProvider.id,
      idempotency_key: parsed.data.idempotencyKey,
    })
    .select('id, order_number')
    .single();

  if (orderError) {
    return NextResponse.json({ error: 'Unable to create order record.' }, { status: 500 });
  }

  try {
    const paymentResult = await paymentProvider.createOrder({
      orderId: orderRow.id,
      orderNumber: orderRow.order_number,
      amountMinor: finalCart.totals.totalMinor,
      currency: finalCart.currency,
      customerEmail: auth.user.email ?? '',
    });

    await admin.from('order_items').insert(
      finalCart.items.map((item) => ({
        order_id: orderRow.id,
        book_id: item.kind === 'book' ? item.targetId : null,
        bundle_id: item.kind === 'bundle' ? item.targetId : null,
        title_snapshot: item.title,
        unit_price_minor: item.priceMinor,
        quantity: 1,
      })),
    );

    await admin.from('payments').insert({
      order_id: orderRow.id,
      provider: paymentResult.provider,
      provider_payment_id: paymentResult.providerOrderId,
      status: paymentResult.immediateStatus,
      currency: finalCart.currency,
      amount_minor: finalCart.totals.totalMinor,
      raw_metadata: paymentResult.checkoutPayload ?? {},
    });

    if (paymentResult.immediateStatus === 'test_paid') {
      await admin
        .from('orders')
        .update({
          status: 'test_paid',
          provider_order_id: paymentResult.providerOrderId,
          paid_at: new Date().toISOString(),
        })
        .eq('id', orderRow.id);

      const bundleIds = finalCart.items.filter((i) => i.kind === 'bundle').map((i) => i.targetId);

      const entitledBooks = new Map<string, 'bundle' | 'test_purchase'>();
      for (const item of finalCart.items) {
        if (item.kind === 'book') {
          entitledBooks.set(item.targetId, 'test_purchase');
        }
      }

      if (bundleIds.length > 0) {
        const { data: bundleBooks } = await admin
          .from('bundle_items')
          .select('book_id')
          .in('bundle_id', bundleIds);
        for (const row of bundleBooks ?? []) {
          if (!entitledBooks.has(row.book_id)) {
            entitledBooks.set(row.book_id, 'bundle');
          }
        }
      }

      const entitlementRows = Array.from(entitledBooks.entries()).map(([bookId, source]) => ({
        user_id: auth.user.id,
        book_id: bookId,
        order_id: orderRow.id,
        source,
      }));

      if (entitlementRows.length > 0) {
        await admin
          .from('purchase_entitlements')
          .upsert(entitlementRows, { onConflict: 'user_id,book_id', ignoreDuplicates: true });
      }

      if (appliedCoupon) {
        await admin.from('coupon_redemptions').insert({
          coupon_id: appliedCoupon.id,
          user_id: auth.user.id,
          order_id: orderRow.id,
        });
        await admin
          .from('coupons')
          .update({ used_count: appliedCoupon.nextUsedCount })
          .eq('id', appliedCoupon.id);
      }

      if (finalCart.cartId) {
        await admin.from('cart_items').delete().eq('cart_id', finalCart.cartId);
      }

      if (auth.user.email) {
        await getEmailProvider().sendTransactional({
          to: auth.user.email,
          templateKey: 'order-confirmation',
          subject: `Your AVENLEAF sandbox order ${orderRow.order_number} is unlocked`,
          markdownBody: `Sandbox order ${orderRow.order_number} completed. Your digital editions are unlocked in /library.`,
          metadata: { orderId: orderRow.id, orderNumber: orderRow.order_number },
        });
      }
    }

    return NextResponse.json({
      ok: true,
      orderId: orderRow.id,
      orderNumber: orderRow.order_number,
      status: paymentResult.immediateStatus,
    });
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json({ error: err.message, code: 'PAYMENT_DISABLED' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Checkout failed unexpectedly.' }, { status: 500 });
  }
}
