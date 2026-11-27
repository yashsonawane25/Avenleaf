export interface PricedLineItem {
  id: string;
  unitPriceMinor: number;
  quantity: number;
}

export interface CouponSpec {
  discountType: 'percent' | 'fixed_minor';
  discountValue: number;
  minOrderMinor: number;
}

export interface TotalsSummary {
  subtotalMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
}

export function computeCouponDiscountMinor(
  subtotalMinor: number,
  coupon: CouponSpec | null,
): number {
  if (!coupon || subtotalMinor <= 0 || subtotalMinor < coupon.minOrderMinor) {
    return 0;
  }

  const rawDiscount =
    coupon.discountType === 'percent'
      ? Math.round((subtotalMinor * Math.min(coupon.discountValue, 100)) / 100)
      : coupon.discountValue;

  return Math.max(0, Math.min(subtotalMinor, rawDiscount));
}

export function computeCartTotals(
  items: readonly PricedLineItem[],
  coupon: CouponSpec | null = null,
): TotalsSummary {
  const subtotalMinor = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPriceMinor) * Math.max(1, item.quantity),
    0,
  );
  const discountMinor = computeCouponDiscountMinor(subtotalMinor, coupon);
  const netMinor = Math.max(0, subtotalMinor - discountMinor);
  // Digital prices shown include tax; GST breakdown can be surfaced cleanly if enabled later.
  const taxMinor = 0;

  return {
    subtotalMinor,
    discountMinor,
    taxMinor,
    totalMinor: netMinor + taxMinor,
  };
}
