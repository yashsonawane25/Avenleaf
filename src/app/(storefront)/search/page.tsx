import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { BookShelfGrid, PageIntro, readSearchParam } from '@/components/editorial/PageIntro';
import { SearchInputForm } from '@/components/editorial/SearchInputForm';
import { Badge } from '@/components/ui/badge';
import { getPublishedBlogPosts, searchPublishedCatalog } from '@/lib/queries/storefront';

export const metadata: Metadata = {
  title: 'Search Catalogue & Journal',
  description: 'Instant search across AVENLEAF digital books, authors, topics, and essays.',
};

export default async function SearchPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const query = (readSearchParam(sp['q']) ?? '').trim();
  const [books, posts] = await Promise.all([
    searchPublishedCatalog(query),
    getPublishedBlogPosts(),
  ]);

  const lower = query.toLowerCase();
  const matchingPosts = query
    ? posts.filter(
        (post) =>
          post.title.toLowerCase().includes(lower) ||
          post.excerpt.toLowerCase().includes(lower) ||
          post.tags.some((t) => t.toLowerCase().includes(lower)),
      )
    : posts.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Instant Search"
        title="Search AVENLEAF"
        description="Press / anywhere on this page to jump to search across editions, topics, authors, and essays."
      >
        <Suspense fallback={<div className="h-12 rounded-2xl editorial-skeleton" />}>
          <SearchInputForm initialQuery={query} />
        </Suspense>
      </PageIntro>

      <section className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl font-semibold">
            {query ? `Editions matching “${query}”` : 'Featured Editions'}
          </h2>
          <Badge variant="outline">{books.length} found</Badge>
        </div>

        <BookShelfGrid
          books={books}
          columns={3}
          emptyTitle="No matching editions"
          emptyDescription="Try broader engineering keywords such as architecture, Postgres, security, or React."
          emptyActionHref="/books"
          emptyActionLabel="Explore Full Catalogue"
        />
      </section>

      {matchingPosts.length > 0 ? (
        <section className="mt-14 space-y-5 border-t border-paper-border pt-10">
          <h2 className="font-editorial text-2xl font-semibold">
            {query ? 'Related Journal Essays' : 'Recent Essays'}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {matchingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="rounded-2xl border border-paper-border bg-paper-elevated p-5 transition-colors hover:border-forest/50"
              >
                <span className="font-mono text-[11px] uppercase tracking-wider text-forest">
                  {post.category?.name ?? 'Journal'}
                </span>
                <h3 className="mt-2 font-editorial text-lg font-semibold text-ink">{post.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-stone-readable">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
