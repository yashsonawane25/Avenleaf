'use client';

import { Lock, ShieldAlert, Tag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { OrderTotalsBreakdown } from '@/components/commerce/OrderTotalsBreakdown';
import type { HydratedCart } from '@/lib/queries/customer';
import { formatMoneyMinor } from '@/lib/utils/currency';

export function CheckoutClient({
  cart,
  customerEmail,
  salesEnabled,
  notice,
}: {
  cart: HydratedCart;
  customerEmail: string;
  salesEnabled: boolean;
  notice: string;
}) {
  const router = useRouter();
  const idempotencyKey = useId().replaceAll(':', '') + '-' + String(cart.items.length);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountMinor: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const discountMinor = appliedCoupon?.discountMinor ?? 0;
  const finalTotalMinor = Math.max(0, cart.totals.subtotalMinor - discountMinor);

  async function handleValidateCoupon(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setServerError(null);
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalMinor: cart.totals.subtotalMinor,
        }),
      });
      const data = (await response.json()) as {
        valid?: boolean;
        discountMinor?: number;
        coupon?: { code: string };
        error?: string;
      };
      if (!response.ok || !data.valid || !data.coupon) {
        toast.error(data.error ?? 'Coupon is not valid for this cart.');
        return;
      }
      setAppliedCoupon({
        code: data.coupon.code,
        discountMinor: data.discountMinor ?? 0,
      });
      toast.success(`Coupon ${data.coupon.code} applied.`);
    } catch {
      toast.error('Network error validating coupon.');
    } finally {
      setCouponLoading(false);
    }
  }

  async function handleCheckoutSubmit() {
    setSubmitting(true);
    setServerError(null);
    try {
      const response = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: `chk-${idempotencyKey}-${Date.now().toString(36).slice(0, 6)}`,
          couponCode: appliedCoupon?.code,
          mode: 'test',
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        orderId?: string;
        orderNumber?: string;
        status?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setServerError(data.error ?? 'Unable to complete sandbox checkout.');
        return;
      }

      router.push(
        `/payment/success?order=${encodeURIComponent(data.orderNumber ?? '')}&id=${encodeURIComponent(data.orderId ?? '')}`,
      );
    } catch {
      setServerError('Network error during checkout.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7 space-y-6">
        {!salesEnabled ? (
          <div className="rounded-2xl border border-amber-700/25 bg-amber-50/90 p-5 text-sm text-amber-950">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Pre-Launch Sandbox Checkout Active</p>
                <p className="text-xs leading-relaxed text-amber-900">{notice}</p>
              </div>
            </div>
          </div>
        ) : null}

        {serverError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-800/25 bg-red-50 p-4 text-sm text-red-900"
          >
            {serverError}
          </div>
        ) : null}

        <div className="rounded-2xl border border-paper-border bg-paper-elevated p-6 space-y-4">
          <h2 className="font-editorial text-xl font-semibold">License Holder</h2>
          <p className="text-sm text-stone-readable">
            Verified digital delivery recipient:{' '}
            <span className="font-mono text-ink">{customerEmail}</span>
          </p>
          <p className="text-xs text-stone-readable">
            Each unlocked edition receives a unique personal license watermark bound to this email
            address.
          </p>
        </div>

        <form
          onSubmit={handleValidateCoupon}
          className="rounded-2xl border border-paper-border bg-paper-elevated p-6 space-y-3"
        >
          <label
            htmlFor="coupon-input"
            className="flex items-center gap-1.5 text-sm font-medium text-ink"
          >
            <Tag className="h-4 w-4 text-forest" aria-hidden="true" />
            <span>Promotional Coupon</span>
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Input
              id="coupon-input"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Try AVENLEAF20 or READER100"
            />
            <Button type="submit" variant="outline" disabled={couponLoading}>
              {couponLoading ? 'Applying...' : 'Apply'}
            </Button>
          </div>
          {appliedCoupon ? (
            <p className="text-xs font-medium text-forest">
              Applied {appliedCoupon.code} (-
              {formatMoneyMinor(appliedCoupon.discountMinor, cart.currency)})
            </p>
          ) : null}
        </form>
      </div>

      <aside className="lg:col-span-5 rounded-3xl border border-paper-border bg-paper-elevated p-6 space-y-5">
        <h2 className="font-editorial text-xl font-semibold">Checkout Summary</h2>
        <ul className="divide-y divide-paper-border text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-ink">{item.title}</p>
                <p className="text-xs text-stone-readable">
                  {item.kind === 'bundle'
                    ? `${item.includedBookCount}-book bundle`
                    : 'PDF Monograph'}
                </p>
              </div>
              <span className="font-mono font-medium">
                {formatMoneyMinor(item.priceMinor, item.currency, { freeLabel: 'Free' })}
              </span>
            </li>
          ))}
        </ul>

        <OrderTotalsBreakdown
          subtotalMinor={cart.totals.subtotalMinor}
          discountMinor={discountMinor}
          totalMinor={finalTotalMinor}
          currency={cart.currency}
          discountLabel={`Discount (${appliedCoupon?.code ?? ''})`}
          totalLabel={`Total (${salesEnabled ? 'Live' : 'Sandbox Test'})`}
        />

        <Button
          type="button"
          disabled={submitting}
          onClick={handleCheckoutSubmit}
          className="w-full"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? 'Fulfilling Order...' : 'Complete Sandbox Test Order'}</span>
        </Button>

        <p className="text-center text-xs text-stone-readable">
          By continuing you agree to the{' '}
          <Link href="/legal/license" className="underline">
            Digital License Terms
          </Link>
          .
        </p>
      </aside>
    </div>
  );
}
