import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Issued Certificates',
};

export default async function AdminCertificatesPage() {
  await requireStaffPage('customers.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('certificates')
    .select(
      'id, certificate_code, recipient_name, issued_at, book:books(title), roadmap:roadmaps(title)',
    )
    .order('issued_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Credentials"
      title="Reader Certificates"
      description="Verifiable completion certificates issued via `/api/admin/certificates`."
      columns={[
        {
          key: 'code',
          header: 'Code',
          render: (r) => (
            <span className="font-mono text-xs font-semibold">{r.certificate_code}</span>
          ),
        },
        { key: 'recipient', header: 'Recipient', render: (r) => <span>{r.recipient_name}</span> },
        {
          key: 'subject',
          header: 'Credential',
          render: (r) => (
            <span className="text-xs">{r.roadmap?.title ?? r.book?.title ?? '—'}</span>
          ),
        },
        {
          key: 'date',
          header: 'Issued',
          render: (r) => (
            <span className="font-mono text-xs">
              {new Date(r.issued_at).toLocaleDateString('en-IN')}
            </span>
          ),
        },
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
