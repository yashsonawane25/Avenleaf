import { Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { computeBundlePricing, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedBundles } from '@/lib/queries/storefront';
import { formatMoneyMinor } from '@/lib/utils/currency';

export const metadata: Metadata = {
  title: 'Learning Bundles',
  description: 'Multi-volume technical book bundles with structured savings.',
};

export default async function BundlesPage() {
  const bundles = await getPublishedBundles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Multi-Book Suites"
        title="Curated Bundles"
        description="Save across cohesive sets of monographs paired for full-stack architecture, security isolation, and frontend craft."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {bundles.map((bundle) => {
          const pricing = computeBundlePricing(
            bundle.books,
            bundle.priceMinor,
            bundle.compareAtMinor,
          );
          return (
            <article
              key={bundle.id}
              className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-elevated p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">
                    <Layers className="mr-1 h-3 w-3" aria-hidden="true" />
                    {bundle.books.length} Books
                  </Badge>
                  {pricing.savingsPercent ? (
                    <Badge variant="dark">Save {pricing.savingsPercent}%</Badge>
                  ) : null}
                </div>
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-ink">
                  <Link href={`/bundles/${bundle.slug}`} className="hover:text-forest">
                    {bundle.title}
                  </Link>
                </h2>
                {bundle.subtitle ? (
                  <p className="mt-1 text-xs font-medium text-forest">{bundle.subtitle}</p>
                ) : null}
                <p className="mt-3 text-sm leading-relaxed text-stone-readable">
                  {bundle.description}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-paper-border pt-3 text-xs text-stone-readable">
                  {bundle.books.slice(0, 4).map((b) => (
                    <li key={b.id}>· {b.title}</li>
                  ))}
                  {bundle.books.length > 4 ? (
                    <li className="font-mono text-forest">
                      +{bundle.books.length - 4} more editions
                    </li>
                  ) : null}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-paper-border pt-4">
                <div>
                  <span className="font-mono text-lg font-semibold text-ink">
                    {formatMoneyMinor(bundle.priceMinor, bundle.currency)}
                  </span>
                  {pricing.individualTotalMinor > bundle.priceMinor ? (
                    <span className="ml-2 font-mono text-xs text-stone-readable line-through">
                      {formatMoneyMinor(pricing.individualTotalMinor, bundle.currency)}
                    </span>
                  ) : null}
                </div>
                <Link
                  href={`/bundles/${bundle.slug}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-forest px-4 text-xs font-medium text-white hover:bg-forest-hover"
                >
                  Inspect Bundle
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
