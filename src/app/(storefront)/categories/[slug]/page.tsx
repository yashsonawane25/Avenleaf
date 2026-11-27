import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookShelfGrid, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedBooks, getPublishedCategories } from '@/lib/queries/storefront';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const categories = await getPublishedCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: 'Category Not Found' };
  return {
    title: category.name,
    description: category.description ?? `Explore ${category.name} monographs on AVENLEAF.`,
  };
}

export default async function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const categories = await getPublishedCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const [books, supabase] = await Promise.all([
    getPublishedBooks({ categorySlug: slug }),
    createClient(),
  ]);

  const { data: subcategories } = await supabase
    .from('subcategories')
    .select('id, name, slug')
    .eq('category_id', category.id)
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Discipline Shelf"
        title={category.name}
        description={category.description}
        backHref="/categories"
        backLabel="All Categories"
        meta={
          <>
            <Badge variant="default">{books.length} editions</Badge>
            {(subcategories ?? []).map((sub) => (
              <Badge key={sub.id} variant="outline">
                {sub.name}
              </Badge>
            ))}
          </>
        }
      />
      <BookShelfGrid books={books} columns={3} />
    </div>
  );
}
