import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OrderTotalsBreakdown } from '@/components/commerce/OrderTotalsBreakdown';
import { PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatMoneyMinor } from '@/lib/utils/currency';

export const metadata: Metadata = {
  title: 'Order Receipt',
};

export default async function OrderDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const user = await requireAuthenticatedUser(`/orders/${id}`);
  const supabase = await createClient();

  const { data: order } = await supabase
    .from('orders')
    .select(
      'id, order_number, status, mode, currency, subtotal_minor, discount_minor, tax_minor, total_minor, created_at, paid_at, order_items(id, title_snapshot, unit_price_minor, quantity)',
    )
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <PageIntro
        eyebrow="Digital Receipt"
        title={order.order_number}
        description={`Placed on ${new Date(order.created_at).toLocaleString('en-IN')}`}
        backHref="/orders"
        backLabel="All Orders"
        meta={
          <>
            <Badge variant="default">{order.status}</Badge>
            <Badge variant="outline">{order.mode} mode</Badge>
          </>
        }
      />

      <div className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8 space-y-6">
        <ul className="divide-y divide-paper-border">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="font-medium text-ink">{item.title_snapshot}</span>
              <span className="font-mono">
                {formatMoneyMinor(item.unit_price_minor, order.currency, { freeLabel: 'Free' })}
              </span>
            </li>
          ))}
        </ul>

        <OrderTotalsBreakdown
          subtotalMinor={order.subtotal_minor}
          discountMinor={order.discount_minor}
          totalMinor={order.total_minor}
          currency={order.currency}
        />

        <div className="pt-2">
          <Link
            href="/library"
            className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
          >
            Open Unlocked Editions in Library
          </Link>
        </div>
      </div>
    </div>
  );
}
