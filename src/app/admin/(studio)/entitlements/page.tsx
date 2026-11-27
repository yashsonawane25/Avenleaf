import type { Metadata } from 'next';
import {
  AdminEntitlementGrantForm,
  AdminStatusActionButton,
} from '@/components/admin/AdminOperationsPanel';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Entitlements',
};

export default async function AdminEntitlementsPage() {
  await requireStaffPage('orders.manage');
  const supabase = await createClient();

  const [{ data: entitlements }, { data: books }] = await Promise.all([
    supabase
      .from('purchase_entitlements')
      .select('id, user_id, source, license_code, revoked_at, granted_at, book:books(title)')
      .order('granted_at', { ascending: false })
      .limit(50),
    supabase.from('books').select('id, title').order('title', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <AdminDataSection
        eyebrow="Access Control"
        title="Reader Entitlements & Licenses"
        description="Manually grant complimentary licenses or revoke compromised entitlements with full audit trails."
        columns={[
          {
            key: 'book',
            header: 'Edition',
            render: (r) => <span className="font-medium">{r.book.title}</span>,
          },
          {
            key: 'user',
            header: 'User UUID',
            render: (r) => <span className="font-mono text-[11px]">{r.user_id}</span>,
          },
          {
            key: 'src',
            header: 'Source',
            render: (r) => <Badge variant="outline">{r.source}</Badge>,
          },
          {
            key: 'code',
            header: 'License',
            render: (r) => <span className="font-mono text-xs">{r.license_code}</span>,
          },
          {
            key: 'action',
            header: 'Status',
            render: (r) => (
              <AdminStatusActionButton
                endpoint="/api/admin/entitlements"
                payload={{ id: r.id, revoke: !r.revoked_at }}
                label={r.revoked_at ? 'Restore' : 'Revoke'}
                badgeText={r.revoked_at ? 'Restored' : 'Revoked'}
              />
            ),
          },
        ]}
        rows={entitlements ?? []}
        rowKey={(r) => r.id}
        footer={<AdminEntitlementGrantForm books={books ?? []} />}
      />
    </div>
  );
}
