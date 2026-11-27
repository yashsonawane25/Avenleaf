import { formatMoneyMinor } from '@/lib/utils/currency';

export function OrderTotalsBreakdown({
  subtotalMinor,
  discountMinor,
  totalMinor,
  currency,
  totalLabel = 'Total',
  discountLabel = 'Discount',
}: {
  subtotalMinor: number;
  discountMinor: number;
  totalMinor: number;
  currency: string;
  totalLabel?: string;
  discountLabel?: string;
}) {
  return (
    <dl className="space-y-2 border-t border-paper-border pt-4 text-sm">
      <div className="flex justify-between">
        <dt className="text-stone-readable">Subtotal</dt>
        <dd className="font-mono">{formatMoneyMinor(subtotalMinor, currency)}</dd>
      </div>
      {discountMinor > 0 ? (
        <div className="flex justify-between text-forest">
          <dt>{discountLabel}</dt>
          <dd className="font-mono">-{formatMoneyMinor(discountMinor, currency)}</dd>
        </div>
      ) : null}
      <div className="flex justify-between border-t border-paper-border pt-3 text-base font-semibold">
        <dt>{totalLabel}</dt>
        <dd className="font-mono">
          {formatMoneyMinor(totalMinor, currency, { freeLabel: 'Free' })}
        </dd>
      </div>
    </dl>
  );
}
