import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Newsletter Subscribers',
};

export default async function AdminNewsletterPage() {
  await requireStaffPage('emails.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('newsletter_subscribers')
    .select('id, email, status, created_at')
    .order('created_at', { ascending: false })
    .limit(100);

  return (
    <AdminDataSection
      eyebrow="Audience"
      title="Editorial Dispatch Subscribers"
      description="Readers subscribed via the storefront footer and newsletter signup page."
      columns={(c) => [
        c.mono('email', 'Subscriber Email', (r) => r.email),
        c.badge('status', 'Status', (r) => r.status),
        c.date('date', 'Joined', (r) => r.created_at),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
