import type { Metadata } from 'next';
import { AdminBlogManager } from '@/components/admin/AdminBlogManager';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Blog CMS',
};

export default async function AdminBlogPage() {
  await requireStaffPage('blog.manage');
  const supabase = await createClient();

  const [{ data: posts }, { data: categories }] = await Promise.all([
    supabase
      .from('blog_posts')
      .select('id, slug, title, status, reading_time_minutes')
      .order('created_at', { ascending: false }),
    supabase.from('blog_categories').select('id, name').order('name', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Editorial Journal"
        title="Blog CMS & Markdown Publisher"
        description="Author articles with sanitized live Markdown preview."
      />
      <AdminBlogManager initialPosts={posts ?? []} categories={categories ?? []} />
    </div>
  );
}
