import type { Metadata } from 'next';
import { AdminStatusActionButton } from '@/components/admin/AdminOperationsPanel';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Review Moderation',
};

export default async function AdminReviewsPage() {
  await requireStaffPage('books.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('reviews')
    .select('id, rating, title, body, status, created_at, book:books(title)')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <AdminDataSection
      eyebrow="Quality Control"
      title="Verified Purchaser Reviews"
      description="Moderate reader feedback on published monographs."
      columns={(c) => [
        c.text('book', 'Book', (r) => r.book.title),
        c.mono('rating', 'Rating', (r) => `${r.rating} / 5`),
        c.text('body', 'Feedback', (r) => r.body),
        c.badge('status', 'Visibility', (r) => r.status, 'outline'),
        c.custom('action', 'Moderate', (r) => (
          <AdminStatusActionButton
            endpoint="/api/admin/moderate"
            payload={{
              kind: 'review',
              id: r.id,
              status: r.status === 'published' ? 'hidden' : 'published',
            }}
            label={r.status === 'published' ? 'Hide' : 'Publish'}
            badgeText={r.status === 'published' ? 'Hidden' : 'Published'}
          />
        )),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
