import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookShelfGrid, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedCollections } from '@/lib/queries/storefront';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const collections = await getPublishedCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) return { title: 'Collection Not Found' };
  return {
    title: collection.title,
    description: collection.description ?? `Curated collection: ${collection.title}.`,
  };
}

export default async function CollectionDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const collections = await getPublishedCollections();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Curated Shelf"
        title={collection.title}
        description={collection.description}
        backHref="/collections"
        backLabel="All Collections"
        meta={<Badge variant="default">{collection.books.length} monographs</Badge>}
      />
      <BookShelfGrid books={collection.books} columns={3} />
    </div>
  );
}
