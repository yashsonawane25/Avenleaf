import { NextResponse } from 'next/server';
import { hasSupabaseSecretKey } from '@/lib/env';
import { enforceIpRateLimit, parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';
import { createAdminClient } from '@/lib/supabase/admin';
import { computeCouponDiscountMinor } from '@/lib/utils/pricing';
import { couponValidateSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  const limited = enforceIpRateLimit(request.headers, 'coupon', 15, 60_000);
  if (limited) return limited;

  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  if (!hasSupabaseSecretKey()) {
    return NextResponse.json(
      {
        error: 'Server secret key (SUPABASE_SECRET_KEY) is required to validate private coupons.',
        code: 'MISSING_SECRET_KEY',
      },
      { status: 503 },
    );
  }

  const parsed = await parseValidatedBody(request, couponValidateSchema);
  if (!parsed.ok) return parsed.response;

  const code = parsed.data.code.toUpperCase();
  const admin = createAdminClient();
  const { data: coupon } = await admin
    .from('coupons')
    .select(
      'id, code, description, discount_type, discount_value, min_order_minor, max_uses, used_count, per_user_limit, starts_at, ends_at, is_active',
    )
    .ilike('code', code)
    .maybeSingle();

  if (!coupon?.is_active) {
    return NextResponse.json({ error: 'Coupon code is invalid or inactive.' }, { status: 404 });
  }

  const now = Date.now();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
    return NextResponse.json({ error: 'Coupon promotion has not started yet.' }, { status: 400 });
  }
  if (coupon.ends_at && new Date(coupon.ends_at).getTime() < now) {
    return NextResponse.json({ error: 'Coupon code has expired.' }, { status: 400 });
  }
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return NextResponse.json({ error: 'Coupon usage cap has been reached.' }, { status: 400 });
  }
  if (parsed.data.subtotalMinor < coupon.min_order_minor) {
    return NextResponse.json(
      {
        error: `Minimum order of ₹${(coupon.min_order_minor / 100).toFixed(0)} required for ${coupon.code}.`,
      },
      { status: 400 },
    );
  }

  const { count: userUses } = await admin
    .from('coupon_redemptions')
    .select('id', { count: 'exact', head: true })
    .eq('coupon_id', coupon.id)
    .eq('user_id', auth.user.id);

  if ((userUses ?? 0) >= coupon.per_user_limit) {
    return NextResponse.json(
      { error: 'You have already redeemed this coupon the maximum number of times.' },
      { status: 400 },
    );
  }

  const discountMinor = computeCouponDiscountMinor(parsed.data.subtotalMinor, {
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    minOrderMinor: coupon.min_order_minor,
  });

  return NextResponse.json({
    valid: true,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minOrderMinor: coupon.min_order_minor,
    },
    discountMinor,
  });
}
