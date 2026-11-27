import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDiscountPercent, formatMoneyMinor } from '@/lib/utils/currency';
import type { BookSummary } from '@/types/domain';

export function BookCard({ book }: { book: BookSummary }) {
  const discount = formatDiscountPercent(book.priceMinor, book.compareAtMinor);

  return (
    <article className="group flex flex-col rounded-2xl border border-paper-border bg-paper-elevated p-5 transition-colors hover:border-stone/50">
      <Link
        href={`/books/${book.slug}`}
        className="book-stage relative mb-5 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl bg-paper-muted/70 p-4 focus-visible:outline-2 focus-visible:outline-forest"
      >
        <div
          className="relative h-full w-auto max-w-[78%] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:[transform:rotateY(-12deg)_rotateX(3deg)]"
          style={{
            aspectRatio: '3 / 4',
            backgroundColor: book.coverHex,
            boxShadow: `-10px 14px 24px rgba(20,20,20,0.22), inset 4px 0 0 ${book.spineHex}`,
            borderRadius: '3px 8px 8px 3px',
          }}
        >
          {book.coverImagePath ? (
            <img
              src={book.coverImagePath}
              alt={`${book.title} cover`}
              width={360}
              height={480}
              loading="lazy"
              className="h-full w-full rounded-[3px_8px_8px_3px] object-cover"
            />
          ) : (
            <div className="flex h-full flex-col justify-between p-4 text-white">
              <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">
                {book.category?.name ?? 'Monograph'}
              </span>
              <span className="font-editorial text-lg font-semibold leading-snug">
                {book.title}
              </span>
            </div>
          )}
        </div>
        {book.isNewRelease ? (
          <Badge className="absolute left-3 top-3" variant="default">
            New Edition
          </Badge>
        ) : null}
        {book.priceMinor === 0 ? (
          <Badge className="absolute right-3 top-3" variant="secondary">
            Open Access
          </Badge>
        ) : discount ? (
          <Badge className="absolute right-3 top-3" variant="dark">
            -{discount}%
          </Badge>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-stone-readable">
            <span className="truncate font-mono uppercase tracking-[0.08em]">
              {book.category?.name ?? 'Technical Edition'}
            </span>
            <span className="shrink-0 font-mono">{book.pageCount}p</span>
          </div>

          <h3 className="mt-1.5 font-editorial text-lg font-semibold leading-snug text-ink">
            <Link href={`/books/${book.slug}`} className="hover:text-forest transition-colors">
              {book.title}
            </Link>
          </h3>

          <p className="mt-1 text-xs text-stone-readable">
            {book.author?.name ?? 'AVENLEAF Press'}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-stone-readable leading-relaxed">
            {book.shortDescription}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-paper-border pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-sm font-semibold text-ink">
              {formatMoneyMinor(book.priceMinor, book.currency, { freeLabel: 'Free' })}
            </span>
            {book.compareAtMinor && book.compareAtMinor > book.priceMinor ? (
              <span className="font-mono text-xs text-stone-readable line-through">
                {formatMoneyMinor(book.compareAtMinor, book.currency)}
              </span>
            ) : null}
          </div>
          <Link
            href={`/books/${book.slug}`}
            className="inline-flex min-h-9 items-center rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-ink transition-colors hover:border-forest hover:bg-sage hover:text-forest"
          >
            Inspect →
          </Link>
        </div>
      </div>
    </article>
  );
}
