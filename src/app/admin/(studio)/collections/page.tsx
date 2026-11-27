import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Collections',
};

export default async function AdminCollectionsPage() {
  await requireStaffPage('categories.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('collections')
    .select('id, title, slug, sort_order, status')
    .order('sort_order', { ascending: true });

  return (
    <AdminDataSection
      eyebrow="Curation"
      title="Editorial Collections"
      description="Thematic shelves pairing curated titles across disciplines."
      columns={(c) => [
        c.text('title', 'Collection', (r) => r.title),
        c.mono('slug', 'Slug', (r) => r.slug),
        c.badge('status', 'Status', (r) => r.status),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
