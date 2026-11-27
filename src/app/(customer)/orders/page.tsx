import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatMoneyMinor } from '@/lib/utils/currency';

export const metadata: Metadata = {
  title: 'Orders & Receipts',
  description: 'Review your AVENLEAF order history and sandbox fulfillment records.',
};

export default async function OrdersPage() {
  const user = await requireAuthenticatedUser('/orders');
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, status, mode, currency, total_minor, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Billing & Receipts"
        title="Order History"
        description="View itemized receipts and fulfillment status across sandbox and live orders."
      />

      {!orders || orders.length === 0 ? (
        <EmptyShelfState
          title="No orders yet"
          description="Completed sandbox or purchased orders will appear here with itemized receipts."
          actionHref="/books"
          actionLabel="Explore Catalogue"
        />
      ) : (
        <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-paper-elevated">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex flex-col gap-3 p-5 transition-colors hover:bg-paper-muted/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-ink">
                    {order.order_number}
                  </span>
                  <Badge
                    variant={
                      order.status === 'paid' || order.status === 'test_paid'
                        ? 'default'
                        : 'secondary'
                    }
                  >
                    {order.status}
                  </Badge>
                  <Badge variant="outline">{order.mode}</Badge>
                </div>
                <p className="font-mono text-xs text-stone-readable">
                  {new Date(order.created_at).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-base font-semibold text-ink">
                  {formatMoneyMinor(order.total_minor, order.currency, { freeLabel: 'Free' })}
                </span>
                <span className="text-xs font-medium text-forest">Receipt →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
