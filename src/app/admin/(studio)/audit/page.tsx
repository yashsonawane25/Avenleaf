import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Audit Logs',
};

export default async function AdminAuditLogsPage() {
  await requireStaffPage('audit.view');
  const supabase = await createClient();
  const { data } = await supabase
    .from('audit_logs')
    .select('id, actor_id, action, target_type, target_id, created_at')
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <AdminDataSection
      eyebrow="Immutable Ledger"
      title="Administrative Audit Logs"
      description="Every privileged mutation across books, entitlements, policies, settings, and moderations is recorded here."
      columns={[
        {
          key: 'id',
          header: '#',
          render: (r) => <span className="font-mono text-xs">{r.id}</span>,
        },
        {
          key: 'action',
          header: 'Action',
          render: (r) => <Badge variant="default">{r.action}</Badge>,
        },
        {
          key: 'target',
          header: 'Table',
          render: (r) => <span className="font-mono text-xs">{r.target_type}</span>,
        },
        {
          key: 'rec',
          header: 'Record',
          render: (r) => <span className="font-mono text-[11px]">{r.target_id ?? '—'}</span>,
        },
        {
          key: 'actor',
          header: 'Actor',
          render: (r) => (
            <span className="font-mono text-[11px] text-stone-readable">
              {r.actor_id ?? 'system'}
            </span>
          ),
        },
        {
          key: 'ts',
          header: 'Timestamp',
          render: (r) => (
            <span className="font-mono text-xs">
              {new Date(r.created_at).toLocaleString('en-IN')}
            </span>
          ),
        },
      ]}
      rows={data ?? []}
      rowKey={(r) => String(r.id)}
    />
  );
}
