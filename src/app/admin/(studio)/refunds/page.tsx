import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Refunds Ledger',
};

export default async function AdminRefundsPage() {
  await requireStaffPage('orders.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('refunds')
    .select('id, order_id, amount_minor, reason, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Billing Operations"
      title="Refunds Ledger"
      description="Recorded manual/sandbox refunds and dispute adjustments."
      columns={(c) => [
        c.mono('order', 'Order UUID', (r) => r.order_id),
        c.money('amt', 'Amount', (r) => ({ minor: r.amount_minor, currency: 'INR' })),
        c.text('reason', 'Reason', (r) => r.reason),
        c.badge('status', 'Status', (r) => r.status, 'outline'),
        c.date('date', 'Recorded', (r) => r.created_at),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
