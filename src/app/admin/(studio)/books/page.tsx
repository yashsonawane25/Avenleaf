import type { Metadata } from 'next';
import { AdminBooksManager } from '@/components/admin/AdminBooksManager';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Books & Private PDFs',
};

export default async function AdminBooksPage() {
  await requireStaffPage('books.manage');
  const supabase = await createClient();

  const [{ data: books }, { data: categories }, { data: authors }] = await Promise.all([
    supabase
      .from('books')
      .select('id, slug, title, price_minor, status, is_featured_orbit, orbit_order, page_count')
      .order('orbit_order', { ascending: true }),
    supabase.from('categories').select('id, name').order('sort_order', { ascending: true }),
    supabase.from('authors').select('id, name').order('name', { ascending: true }),
  ]);

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Catalogue & Storage"
        title="Books, Pricing & Private PDFs"
        description="Create editions, control 3D orbit visibility, and upload watermark-ready PDFs to the private book-pdfs bucket."
      />
      <AdminBooksManager
        initialBooks={books ?? []}
        categories={categories ?? []}
        authors={authors ?? []}
      />
    </div>
  );
}
