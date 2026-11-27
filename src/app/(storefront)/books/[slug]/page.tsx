import { BookOpen, CheckCircle2, FileText, Globe, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookInspectStage } from '@/components/editorial/BookInspectStage';
import { BookPurchaseActions } from '@/components/editorial/BookPurchaseActions';
import { BookShelfGrid, DIFFICULTY_LABELS } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getOptionalUser } from '@/lib/auth/guards';
import {
  getBookDetailBySlug,
  getBookPageMetadata,
  getCommerceModeSetting,
  getPublishedBooks,
} from '@/lib/queries/storefront';
import { createClient } from '@/lib/supabase/server';
import { formatDiscountPercent, formatMoneyMinor } from '@/lib/utils/currency';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  return getBookPageMetadata(slug, false);
}

export default async function BookDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const book = await getBookDetailBySlug(slug);
  if (!book) {
    notFound();
  }

  const [user, commerceMode, supabase, allCategoryBooks] = await Promise.all([
    getOptionalUser(),
    getCommerceModeSetting(),
    createClient(),
    getPublishedBooks(
      book.category?.slug ? { categorySlug: book.category.slug, limit: 4 } : { limit: 4 },
    ),
  ]);

  let isOwned = false;
  let initialWishlisted = false;
  if (user) {
    const [{ data: ent }, { data: wish }] = await Promise.all([
      supabase
        .from('purchase_entitlements')
        .select('id')
        .eq('user_id', user.id)
        .eq('book_id', book.id)
        .is('revoked_at', null)
        .maybeSingle(),
      supabase
        .from('wishlists')
        .select('id')
        .eq('user_id', user.id)
        .eq('book_id', book.id)
        .maybeSingle(),
    ]);
    isOwned = Boolean(ent);
    initialWishlisted = Boolean(wish);
  }

  const { data: reviewRows } = await supabase
    .from('reviews')
    .select('id, rating, title, body, created_at')
    .eq('book_id', book.id)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(8);

  const relatedBooks = allCategoryBooks.filter((item) => item.id !== book.id).slice(0, 3);
  const discount = formatDiscountPercent(book.priceMinor, book.compareAtMinor);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    description: book.shortDescription,
    bookFormat: 'https://schema.org/EBook',
    numberOfPages: book.pageCount,
    inLanguage: book.language,
    isbn: book.isbn ?? undefined,
    author: {
      '@type': 'Person',
      name: book.author?.name ?? 'AVENLEAF Press',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: book.currency,
      price: (book.priceMinor / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-stone-readable"
      >
        <Link href="/books" className="hover:text-forest">
          Books
        </Link>
        <span>/</span>
        {book.category ? (
          <>
            <Link href={`/categories/${book.category.slug}`} className="hover:text-forest">
              {book.category.name}
            </Link>
            <span>/</span>
          </>
        ) : null}
        <span className="text-ink">{book.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <BookInspectStage book={book} />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {book.category ? <Badge variant="default">{book.category.name}</Badge> : null}
            <Badge variant="outline">{DIFFICULTY_LABELS[book.difficulty]}</Badge>
            {book.currentVersion ? (
              <Badge variant="secondary">v{book.currentVersion.versionLabel}</Badge>
            ) : null}
            {discount ? <Badge variant="dark">Save {discount}%</Badge> : null}
          </div>

          <div className="space-y-2">
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
              {book.title}
            </h1>
            {book.subtitle ? <p className="text-lg text-stone-readable">{book.subtitle}</p> : null}
            <p className="text-sm text-stone-readable">
              By{' '}
              <span className="font-medium text-ink">{book.author?.name ?? 'AVENLEAF Press'}</span>
              {book.author?.role_title ? ` · ${book.author.role_title}` : ''}
            </p>
          </div>

          <p className="text-base leading-relaxed text-ink/90">{book.fullDescription}</p>

          <div className="rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold text-ink">
                  {formatMoneyMinor(book.priceMinor, book.currency, {
                    freeLabel: 'Free Open Edition',
                  })}
                </span>
                {book.compareAtMinor && book.compareAtMinor > book.priceMinor ? (
                  <span className="font-mono text-sm text-stone-readable line-through">
                    {formatMoneyMinor(book.compareAtMinor, book.currency)}
                  </span>
                ) : null}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-forest">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Watermarked PDF + Web Reader
              </span>
            </div>

            <BookPurchaseActions
              bookId={book.id}
              title={book.title}
              isOwned={isOwned}
              initialWishlisted={initialWishlisted}
              salesEnabled={commerceMode.salesEnabled}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-paper-border pt-3 text-xs text-stone-readable">
              <span>{book.licenseTerms}</span>
              <Link
                href={`/books/${book.slug}/preview`}
                className="inline-flex items-center gap-1 font-medium text-forest hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Read Sample Chapter →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-paper-border bg-paper-elevated p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-readable">
                Length
              </span>
              <p className="mt-1 font-mono text-sm font-semibold">{book.pageCount} pages</p>
            </div>
            <div className="rounded-xl border border-paper-border bg-paper-elevated p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-readable">
                Format
              </span>
              <p className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold">
                <FileText className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                {book.fileFormat}
              </p>
            </div>
            <div className="rounded-xl border border-paper-border bg-paper-elevated p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-readable">
                Language
              </span>
              <p className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold">
                <Globe className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                {book.language}
              </p>
            </div>
            <div className="rounded-xl border border-paper-border bg-paper-elevated p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-readable">
                ISBN
              </span>
              <p className="mt-1 truncate font-mono text-xs font-semibold">
                {book.isbn ?? 'Digital'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardContent className="p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">What You Will Learn</h2>
            <ul className="space-y-3">
              {book.learningOutcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardContent className="p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold">Table of Contents</h2>
            <ol className="divide-y divide-paper-border">
              {book.tableOfContents.map((entry) => (
                <li
                  key={entry.chapter}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <span className="font-medium text-ink">{entry.chapter}</span>
                  <span className="shrink-0 font-mono text-xs text-stone-readable">
                    pp. {entry.pages}
                  </span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <section className="mt-14 space-y-5">
        <h2 className="font-editorial text-2xl font-semibold">Verified Reader Reviews</h2>
        {reviewRows && reviewRows.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {reviewRows.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-stone-readable">
                    <span className="font-mono font-semibold text-forest">{review.rating} / 5</span>
                    <span>Verified Owner</span>
                  </div>
                  {review.title ? (
                    <h3 className="font-editorial text-base font-semibold">{review.title}</h3>
                  ) : null}
                  <p className="text-sm text-stone-readable">{review.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-paper-border bg-paper-elevated p-5 text-sm text-stone-readable">
            Verified owners can leave reviews after unlocking this edition in their library.
          </p>
        )}
      </section>

      {relatedBooks.length > 0 ? (
        <section className="mt-14 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold">
            More in {book.category?.name ?? 'AVENLEAF'}
          </h2>
          <BookShelfGrid books={relatedBooks} columns={3} />
        </section>
      ) : null}
    </div>
  );
}
