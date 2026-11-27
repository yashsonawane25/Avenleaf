import { ArrowRight, BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageIntro } from '@/components/editorial/PageIntro';
import { SafeMarkdown } from '@/components/editorial/SafeMarkdown';
import { getBookDetailBySlug, getBookPageMetadata } from '@/lib/queries/storefront';
import { formatMoneyMinor } from '@/lib/utils/currency';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  return getBookPageMetadata(slug, true);
}

export default async function BookSamplePreviewPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const book = await getBookDetailBySlug(slug);
  if (!book) {
    notFound();
  }

  const excerpt =
    book.preview?.excerptMarkdown ??
    `## Preview — ${book.title}\n\n${book.shortDescription}\n\n${book.fullDescription}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Free Sample Excerpt"
        title={book.title}
        description={`${book.preview?.pageCount ?? 12}-page preview · ${book.author?.name ?? 'AVENLEAF Press'}`}
        backHref={`/books/${book.slug}`}
        backLabel="Back to Edition Details"
      />

      <article className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-10">
        <SafeMarkdown markdown={excerpt} />
      </article>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-forest/20 bg-sage/45 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-forest">
            Full {book.pageCount}-Page Digital Monograph
          </p>
          <p className="mt-1 font-editorial text-xl font-semibold text-ink">
            Unlock {book.title} for{' '}
            {formatMoneyMinor(book.priceMinor, book.currency, { freeLabel: 'Free' })}
          </p>
        </div>
        <Link
          href={`/books/${book.slug}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-white hover:bg-forest-hover"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Continue to Edition</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
