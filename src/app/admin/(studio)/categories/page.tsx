import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Categories',
};

export default async function AdminCategoriesPage() {
  await requireStaffPage('categories.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('id, name, slug, sort_order, is_active')
    .order('sort_order', { ascending: true });

  return (
    <AdminDataSection
      eyebrow="Taxonomy"
      title="Categories"
      description="Subject classifications powering storefront filter pills and 3D orbit highlighting."
      columns={(c) => [
        c.mono('order', '#', (r) => r.sort_order),
        c.text('name', 'Category', (r) => r.name),
        c.mono('slug', 'Slug', (r) => r.slug),
        c.badge('status', 'Status', (r) => (r.is_active ? 'Active' : 'Hidden')),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
