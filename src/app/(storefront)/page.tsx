import { ArrowRight, BookOpen, Layers, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { computeBundlePricing } from '@/components/editorial/PageIntro';
import { HeroBookOrbit } from '@/components/hero-3d/HeroBookOrbit';
import { Badge } from '@/components/ui/badge';
import {
  getPublishedBlogPosts,
  getPublishedBooks,
  getPublishedBundles,
  getPublishedCategories,
  getPublishedCollections,
} from '@/lib/queries/storefront';
import { formatMoneyMinor } from '@/lib/utils/currency';

export default async function HomePage() {
  const [orbitBooks, allBooks, categories, bundles, collections, blogPosts] = await Promise.all([
    getPublishedBooks({ orbitOnly: true }),
    getPublishedBooks(),
    getPublishedCategories(),
    getPublishedBundles(),
    getPublishedCollections(),
    getPublishedBlogPosts(),
  ]);

  return (
    <div>
      <HeroBookOrbit orbitBooks={orbitBooks} allBooks={allBooks} categories={categories} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-forest">
              Curated Learning Suites
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-ink">
              Complete Multi-Volume Bundles
            </h2>
          </div>
          <Link
            href="/bundles"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-forest hover:underline"
          >
            <span>Explore all bundles</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {bundles.slice(0, 3).map((bundle) => {
            const pricing = computeBundlePricing(
              bundle.books,
              bundle.priceMinor,
              bundle.compareAtMinor,
            );
            return (
              <article
                key={bundle.id}
                className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-elevated p-6 transition-colors hover:border-stone/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">
                      <Layers className="mr-1 h-3 w-3" aria-hidden="true" />
                      {bundle.books.length} Editions
                    </Badge>
                    {pricing.savingsPercent ? (
                      <Badge variant="dark">Save {pricing.savingsPercent}%</Badge>
                    ) : null}
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-semibold text-ink">
                    <Link href={`/bundles/${bundle.slug}`} className="hover:text-forest">
                      {bundle.title}
                    </Link>
                  </h3>
                  {bundle.subtitle ? (
                    <p className="mt-1 text-xs font-medium text-forest">{bundle.subtitle}</p>
                  ) : null}
                  <p className="mt-3 text-sm leading-relaxed text-stone-readable">
                    {bundle.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-paper-border pt-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-base font-semibold text-ink">
                      {formatMoneyMinor(bundle.priceMinor, bundle.currency)}
                    </span>
                    {pricing.individualTotalMinor > bundle.priceMinor ? (
                      <span className="font-mono text-xs text-stone-readable line-through">
                        {formatMoneyMinor(pricing.individualTotalMinor, bundle.currency)}
                      </span>
                    ) : null}
                  </div>
                  <Link
                    href={`/bundles/${bundle.slug}`}
                    className="inline-flex min-h-9 items-center rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-ink hover:border-forest hover:bg-sage hover:text-forest"
                  >
                    Inspect Pack →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-paper-border bg-paper-elevated/70">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-forest">
                Disciplines & Shelves
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-ink">
                Browse by Subject
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-forest hover:underline"
            >
              <span>All categories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group rounded-2xl border border-paper-border bg-paper p-5 transition-colors hover:border-forest/40 hover:bg-paper-elevated"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-readable">
                  Discipline
                </span>
                <h3 className="mt-1.5 font-editorial text-lg font-semibold text-ink group-hover:text-forest">
                  {cat.name}
                </h3>
                {cat.description ? (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-readable">
                    {cat.description}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-forest">
              Reading Paths
            </p>
            <h2 className="font-editorial text-3xl font-semibold tracking-tight text-ink">
              Curated Shelves & Dispatches
            </h2>
            <p className="text-sm leading-relaxed text-stone-readable">
              Follow structured study collections or read engineering essays from AVENLEAF Press.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/collections"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Curated Collections ({collections.length})</span>
              </Link>
              <Link
                href="/roadmaps"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-paper-border bg-paper-elevated px-5 text-sm font-medium text-ink hover:border-stone/50"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Learning Roadmaps</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {blogPosts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="block rounded-2xl border border-paper-border bg-paper-elevated p-5 transition-colors hover:border-forest/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-readable">
                  <span className="font-mono uppercase tracking-[0.12em] text-forest">
                    {post.category?.name ?? 'Journal'}
                  </span>
                  <span className="font-mono">{post.reading_time_minutes} min read</span>
                </div>
                <h3 className="mt-2 font-editorial text-xl font-semibold text-ink">{post.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-readable">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
