import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookPurchaseActions } from '@/components/editorial/BookPurchaseActions';
import { BookShelfGrid, computeBundlePricing, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getCommerceModeSetting, getPublishedBundles } from '@/lib/queries/storefront';
import { formatMoneyMinor } from '@/lib/utils/currency';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const bundles = await getPublishedBundles();
  const bundle = bundles.find((b) => b.slug === slug);
  if (!bundle) return { title: 'Bundle Not Found' };
  return { title: bundle.title, description: bundle.description };
}

export default async function BundleDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const [bundles, commerceMode] = await Promise.all([
    getPublishedBundles(),
    getCommerceModeSetting(),
  ]);
  const bundle = bundles.find((b) => b.slug === slug);
  if (!bundle) {
    notFound();
  }

  const pricing = computeBundlePricing(bundle.books, bundle.priceMinor, bundle.compareAtMinor);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Bundle Suite"
        title={bundle.title}
        description={bundle.description}
        backHref="/bundles"
        backLabel="All Bundles"
        meta={
          <>
            <Badge variant="default">{bundle.books.length} Editions Included</Badge>
            {pricing.savingsPercent ? (
              <Badge variant="dark">
                Save {pricing.savingsPercent}% (
                {formatMoneyMinor(pricing.savingsMinor, bundle.currency)})
              </Badge>
            ) : null}
          </>
        }
        aside={
          <div className="w-full max-w-xs rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold text-ink">
                {formatMoneyMinor(bundle.priceMinor, bundle.currency)}
              </span>
              {pricing.individualTotalMinor > bundle.priceMinor ? (
                <span className="font-mono text-xs text-stone-readable line-through">
                  {formatMoneyMinor(pricing.individualTotalMinor, bundle.currency)}
                </span>
              ) : null}
            </div>
            <BookPurchaseActions
              bundleId={bundle.id}
              title={bundle.title}
              salesEnabled={commerceMode.salesEnabled}
            />
          </div>
        }
      />

      <h2 className="mb-6 font-editorial text-2xl font-semibold">Included Editions</h2>
      <BookShelfGrid books={bundle.books} columns={3} />
    </div>
  );
}
