import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Email Templates & Logs',
};

export default async function AdminEmailsPage() {
  await requireStaffPage('emails.manage');
  const supabase = await createClient();
  const [{ data: logs }, { data: templates }] = await Promise.all([
    supabase
      .from('email_delivery_logs')
      .select('id, recipient_email, template_key, subject, status, provider, created_at')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase.from('email_templates').select('key, name').order('key', { ascending: true }),
  ]);

  return (
    <AdminDataSection
      eyebrow="Transactional Communications"
      title="Email Delivery & Templates"
      description={`Gmail OAuth stays disconnected during pre-launch; TestEmailProvider records dispatches cleanly (${templates?.length ?? 0} templates active).`}
      columns={[
        {
          key: 'to',
          header: 'Recipient',
          render: (r) => <span className="font-mono text-xs">{r.recipient_email}</span>,
        },
        {
          key: 'subj',
          header: 'Subject',
          render: (r) => <span className="text-xs font-medium">{r.subject}</span>,
        },
        {
          key: 'tpl',
          header: 'Template',
          render: (r) => <Badge variant="outline">{r.template_key ?? 'custom'}</Badge>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (r) => (
            <Badge variant="secondary">
              {r.status} ({r.provider})
            </Badge>
          ),
        },
        {
          key: 'time',
          header: 'Logged',
          render: (r) => (
            <span className="font-mono text-xs">
              {new Date(r.created_at).toLocaleString('en-IN')}
            </span>
          ),
        },
      ]}
      rows={logs ?? []}
      rowKey={(r) => r.id}
    />
  );
}
