import { describe, expect, it } from 'vitest';
import { sanitizeRedirectPath } from '@/lib/auth/redirects';
import { formatDiscountPercent, formatMoneyMinor } from '@/lib/utils/currency';
import { estimateReadingMinutes, renderSafeMarkdown } from '@/lib/utils/markdown';
import { computeCartTotals, computeCouponDiscountMinor } from '@/lib/utils/pricing';
import { checkRateLimit } from '@/lib/utils/rate-limit';

describe('currency & pricing math', () => {
  it('formats INR minor units with whole-rupee and fractional paise display', () => {
    expect(formatMoneyMinor(149900, 'INR')).toContain('1,499');
    expect(formatMoneyMinor(149950, 'INR')).toContain('1,499.50');
    expect(formatMoneyMinor(0, 'INR', { freeLabel: 'Complimentary' })).toBe('Complimentary');
  });

  it('computes discount percentages accurately and ignores invalid compare-at prices', () => {
    expect(formatDiscountPercent(120000, 150000)).toBe(20);
    expect(formatDiscountPercent(150000, 120000)).toBeNull();
    expect(formatDiscountPercent(150000, null)).toBeNull();
  });

  it('enforces coupon thresholds, percentage caps, and fixed minor caps', () => {
    expect(
      computeCouponDiscountMinor(100000, {
        discountType: 'percent',
        discountValue: 15,
        minOrderMinor: 50000,
      }),
    ).toBe(15000);

    expect(
      computeCouponDiscountMinor(40000, {
        discountType: 'percent',
        discountValue: 25,
        minOrderMinor: 50000,
      }),
    ).toBe(0);

    expect(
      computeCouponDiscountMinor(50000, {
        discountType: 'fixed_minor',
        discountValue: 80000,
        minOrderMinor: 0,
      }),
    ).toBe(50000);
  });

  it('calculates totals for multi-item carts with coupons', () => {
    const totals = computeCartTotals(
      [
        { id: 'book-1', unitPriceMinor: 129900, quantity: 1 },
        { id: 'bundle-1', unitPriceMinor: 249900, quantity: 1 },
      ],
      { discountType: 'percent', discountValue: 10, minOrderMinor: 100000 },
    );

    expect(totals.subtotalMinor).toBe(379800);
    expect(totals.discountMinor).toBe(37980);
    expect(totals.taxMinor).toBe(0);
    expect(totals.totalMinor).toBe(341820);
  });
});

describe('security & editorial utilities', () => {
  it('blocks open redirects while preserving safe internal routes', () => {
    expect(sanitizeRedirectPath('/library')).toBe('/library');
    expect(sanitizeRedirectPath('/reader/123?page=4')).toBe('/reader/123?page=4');
    expect(sanitizeRedirectPath('https://evil.example')).toBe('/library');
    expect(sanitizeRedirectPath('//evil.example')).toBe('/library');
    expect(sanitizeRedirectPath('/\\evil')).toBe('/library');
    expect(sanitizeRedirectPath(undefined, '/account')).toBe('/account');
  });

  it('strips dangerous HTML tags and event handlers in markdown output', () => {
    const dirty =
      '# Chapter One\n<script>alert(1)</script><img src=x onerror=alert(2) />Safe text.';
    const safe = renderSafeMarkdown(dirty);

    expect(safe).toContain('<h1>Chapter One</h1>');
    expect(safe).toContain('Safe text.');
    expect(safe).not.toContain('<script');
    expect(safe).not.toContain('onerror');
  });

  it('estimates at least 1 minute reading time and enforces rate limits', () => {
    expect(estimateReadingMinutes('Short sample')).toBe(1);
    const key = `vitest-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
