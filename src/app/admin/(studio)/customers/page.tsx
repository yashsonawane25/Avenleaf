import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Customers',
};

export default async function AdminCustomersPage() {
  await requireStaffPage('customers.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select('id, email, full_name, email_verified_at, deletion_requested_at, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Readers"
      title="Customer Profiles"
      description="Registered reader identities, email verification states, and privacy requests."
      columns={[
        {
          key: 'email',
          header: 'Email',
          render: (r) => <span className="font-mono text-xs">{r.email ?? r.id}</span>,
        },
        { key: 'name', header: 'Name', render: (r) => <span>{r.full_name ?? '—'}</span> },
        {
          key: 'verified',
          header: 'Verification',
          render: (r) => (
            <Badge variant={r.email_verified_at ? 'default' : 'secondary'}>
              {r.email_verified_at ? 'Verified' : 'Pending'}
            </Badge>
          ),
        },
        {
          key: 'id',
          header: 'User UUID',
          render: (r) => <span className="font-mono text-[11px] text-stone-readable">{r.id}</span>,
        },
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
