import type { Metadata } from 'next';
import { AdminStatusActionButton } from '@/components/admin/AdminOperationsPanel';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Support Messages',
};

export default async function AdminMessagesPage() {
  await requireStaffPage('customers.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('contact_messages')
    .select('id, name, email, subject, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Support Desk"
      title="Contact Inquiries"
      description="Triage reader and licensing inquiries submitted via /contact."
      columns={(c) => [
        c.custom('from', 'Sender', (r) => (
          <div className="space-y-0.5 text-xs">
            <p className="font-medium text-ink">{r.name}</p>
            <p className="font-mono text-stone-readable">{r.email}</p>
          </div>
        )),
        c.custom('msg', 'Subject & Message', (r) => (
          <div className="max-w-md space-y-1 text-xs">
            <p className="font-semibold text-ink">{r.subject}</p>
            <p className="text-stone-readable">{r.message}</p>
          </div>
        )),
        c.badge('status', 'Status', (r) => r.status, 'outline'),
        c.custom('resolve', 'Action', (r) => (
          <AdminStatusActionButton
            endpoint="/api/admin/moderate"
            payload={{
              kind: 'message',
              id: r.id,
              status: r.status === 'resolved' ? 'new' : 'resolved',
            }}
            label={r.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
            badgeText={r.status === 'resolved' ? 'Reopened' : 'Resolved'}
          />
        )),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
