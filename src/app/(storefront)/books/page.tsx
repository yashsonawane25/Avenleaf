import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogFilters } from '@/components/editorial/CatalogFilters';
import { BookShelfGrid, PageIntro, readSearchParam } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedBooks, getPublishedCategories } from '@/lib/queries/storefront';

export const metadata: Metadata = {
  title: 'All Editions',
  description:
    'Explore AVENLEAF digital monographs across systems architecture, PostgreSQL internals, cybersecurity, AI orchestration, and frontend craft.',
};

type SortOption = 'orbit' | 'newest' | 'price_asc' | 'price_desc';

function parseSortOption(value: string | undefined): SortOption {
  if (value === 'newest' || value === 'price_asc' || value === 'price_desc') {
    return value;
  }
  return 'orbit';
}

export default async function BooksCatalogPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const categorySlug = readSearchParam(sp['category']);
  const difficulty = readSearchParam(sp['difficulty']);
  const freeParam = readSearchParam(sp['free']);
  const onlyFree = freeParam === '1' || freeParam === 'true';
  const sort = parseSortOption(readSearchParam(sp['sort']));

  const [categories, books] = await Promise.all([
    getPublishedCategories(),
    getPublishedBooks({
      ...(categorySlug && categorySlug !== 'all' ? { categorySlug } : {}),
      ...(difficulty && difficulty !== 'all' ? { difficulty } : {}),
      ...(onlyFree ? { onlyFree: true } : {}),
      sort,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Full Catalogue"
        title="Technical Editions & Monographs"
        description="Tactile digital handbooks authored for depth, clarity, and lasting production craft. Every paid edition includes instant online reading and watermarked PDF delivery."
        meta={
          <>
            <Badge variant="default">{books.length} editions shown</Badge>
            <Badge variant="secondary">{categories.length} active disciplines</Badge>
          </>
        }
        aside={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/bundles"
              className="inline-flex min-h-10 items-center rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
            >
              View Bundles
            </Link>
            <Link
              href="/roadmaps"
              className="inline-flex min-h-10 items-center rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
            >
              Learning Roadmaps
            </Link>
          </div>
        }
      />

      <Suspense
        fallback={
          <div className="editorial-skeleton mb-8 h-28 rounded-2xl border border-paper-border" />
        }
      >
        <CatalogFilters categories={categories} totalCount={books.length} />
      </Suspense>

      <BookShelfGrid
        books={books}
        columns={4}
        emptyTitle="No editions match your selected filters"
        emptyDescription="Clear one or more active filters to explore the complete AVENLEAF technical library."
        emptyActionHref="/books"
        emptyActionLabel="Reset All Filters"
      />
    </div>
  );
}
