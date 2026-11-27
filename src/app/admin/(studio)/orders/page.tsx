import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Orders Ledger',
};

export default async function AdminOrdersPage() {
  await requireStaffPage('orders.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select('id, order_number, status, mode, currency, total_minor, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Commerce"
      title="Orders Ledger"
      description="All live and test sandbox orders recorded with idempotency verification."
      columns={(c) => [
        c.mono('num', 'Order #', (r) => r.order_number),
        c.badge('status', 'Status', (r) => r.status),
        c.badge('mode', 'Mode', (r) => r.mode, 'outline'),
        c.money('total', 'Total', (r) => ({ minor: r.total_minor, currency: r.currency })),
        c.date('created', 'Created', (r) => r.created_at),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
