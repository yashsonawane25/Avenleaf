import type { Metadata } from 'next';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Roadmaps',
};

export default async function AdminRoadmapsPage() {
  await requireStaffPage('content.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('roadmaps')
    .select('id, title, slug, difficulty, estimated_hours, status')
    .order('created_at', { ascending: false });

  return (
    <AdminDataSection
      eyebrow="Study Tracks"
      title="Learning Roadmaps"
      description="Ordered milestone study sequences linking published AVENLEAF editions."
      columns={(c) => [
        c.text('title', 'Roadmap', (r) => r.title),
        c.badge('diff', 'Difficulty', (r) => r.difficulty, 'outline'),
        c.mono('hrs', 'Est. Hours', (r) => `${r.estimated_hours}h`),
        c.badge('status', 'Status', (r) => r.status),
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
    />
  );
}
