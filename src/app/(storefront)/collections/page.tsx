import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookShelfGrid, EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedCollections } from '@/lib/queries/storefront';

export const metadata: Metadata = {
  title: 'Collections',
  description:
    'Hand-curated AVENLEAF editorial shelves combining monographs across systems architecture, security, databases, and design engineering.',
};

export default async function CollectionsDirectoryPage() {
  const collections = await getPublishedCollections();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Curated Shelves"
        title="Editorial Collections"
        description="Thematic groupings curated by AVENLEAF editors to pair foundational theory with hands-on systems implementation."
        meta={<Badge variant="default">{collections.length} curated collections</Badge>}
      />

      {collections.length === 0 ? (
        <EmptyShelfState
          title="No curated collections published yet"
          description="Browse the full book catalogue while new editorial shelves are assembled."
          actionHref="/books"
          actionLabel="Explore All Editions"
        />
      ) : (
        <div className="space-y-12">
          {collections.map((collection) => (
            <section
              key={collection.id}
              className="rounded-3xl border border-paper-border bg-paper-elevated/70 p-6 sm:p-8"
            >
              <div className="mb-6 flex flex-col gap-4 border-b border-paper-border pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl space-y-2">
                  <Badge variant="secondary" className="font-mono">
                    {collection.books.length}{' '}
                    {collection.books.length === 1 ? 'edition' : 'editions'}
                  </Badge>
                  <h2 className="font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                    <Link
                      href={`/collections/${collection.slug}`}
                      className="transition-colors hover:text-forest"
                    >
                      {collection.title}
                    </Link>
                  </h2>
                  {collection.description ? (
                    <p className="text-sm leading-relaxed text-stone-readable sm:text-base">
                      {collection.description}
                    </p>
                  ) : null}
                </div>

                <Link
                  href={`/collections/${collection.slug}`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink transition-colors hover:border-forest hover:bg-sage hover:text-forest"
                >
                  <span>Inspect Collection</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <BookShelfGrid
                books={collection.books.slice(0, 4)}
                columns={4}
                emptyTitle="No titles assigned to this shelf yet"
                emptyDescription="Check back soon as editors attach monographs to this collection."
                emptyActionHref="/books"
                emptyActionLabel="View All Editions"
              />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
