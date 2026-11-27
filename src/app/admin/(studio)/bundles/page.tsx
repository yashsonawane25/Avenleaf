import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Bundles',
};

export default async function AdminBundlesPage() {
  await requireStaffPage('books.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('bundles')
    .select('id, title, slug, currency, price_minor, is_featured, status')
    .order('created_at', { ascending: false });

  return (
    <AdminDataSection
      eyebrow="Packages"
      title="Multi-Book Bundles"
      description="Bundled learning packages automatically expanding into individual book entitlements on order settlement."
      columns={(c) => [
        c.text('title', 'Bundle', (r) => r.title),
        c.mono('slug', 'Slug', (r) => r.slug),
        c.money('price', 'Price', (r) => ({ minor: r.price_minor, currency: r.currency })),
        c.badge('status', 'Status', (r) => r.status),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
