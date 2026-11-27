import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { formatMoneyMinor } from '@/lib/utils/currency';

export const metadata: Metadata = {
  title: 'Studio Overview',
};

export default async function AdminOverviewPage() {
  const session = await requireStaffPage();
  const supabase = await createClient();

  const [
    { count: bookCount },
    { count: orderCount },
    { count: entCount },
    { count: dlCount },
    { data: salesSummary },
    { data: recentAudits },
  ] = await Promise.all([
    supabase.from('books').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase
      .from('purchase_entitlements')
      .select('id', { count: 'exact', head: true })
      .is('revoked_at', null),
    supabase.from('download_logs').select('id', { count: 'exact', head: true }),
    supabase
      .from('admin_daily_sales_summary')
      .select('sale_date, mode, currency, paid_order_count, gross_minor')
      .limit(5),
    supabase
      .from('audit_logs')
      .select('id, action, target_type, target_id, created_at')
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const grossMinor = (salesSummary ?? []).reduce((sum, row) => sum + (row.gross_minor ?? 0), 0);

  return (
    <AdminDataSection
      eyebrow="AVENLEAF Operations"
      title="Editorial & Publishing Overview"
      description={`Signed in as ${session.user.email ?? 'Staff'} with MFA aal2 assurance. Live Razorpay & Gmail remain paused safely.`}
      metrics={[
        { label: 'Published Editions', value: bookCount ?? 0 },
        {
          label: 'Total Orders',
          value: orderCount ?? 0,
          hint: formatMoneyMinor(grossMinor, 'INR'),
        },
        { label: 'Active Licenses', value: entCount ?? 0 },
        { label: 'PDF Deliveries', value: dlCount ?? 0 },
      ]}
      columns={[
        {
          key: 'action',
          header: 'Audit Event',
          render: (r) => <Badge variant="outline">{r.action}</Badge>,
        },
        {
          key: 'target',
          header: 'Target',
          render: (r) => <span className="font-mono text-xs">{r.target_type}</span>,
        },
        {
          key: 'id',
          header: 'Record ID',
          render: (r) => (
            <span className="font-mono text-xs text-stone-readable">{r.target_id ?? '—'}</span>
          ),
        },
        {
          key: 'date',
          header: 'Timestamp',
          render: (r) => (
            <span className="font-mono text-xs">
              {new Date(r.created_at).toLocaleString('en-IN')}
            </span>
          ),
        },
      ]}
      rows={recentAudits ?? []}
      rowKey={(r) => String(r.id)}
      emptyText="Audit events will appear as staff edit editions, policies, or orders."
      footer={
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/books"
            className="inline-flex min-h-10 items-center rounded-full bg-forest px-4 text-xs font-medium text-white"
          >
            Manage Books & PDFs
          </Link>
          <Link
            href="/admin/blog"
            className="inline-flex min-h-10 items-center rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink"
          >
            Open Blog CMS
          </Link>
          <Link
            href="/admin/integrations"
            className="inline-flex min-h-10 items-center rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink"
          >
            Check Launch Gates
          </Link>
        </div>
      }
    />
  );
}
