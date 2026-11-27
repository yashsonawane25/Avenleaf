import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BookCard } from '@/components/editorial/BookCard';
import type { Database } from '@/types/database';
import type { BookSummary } from '@/types/domain';

export const DIFFICULTY_LABELS: Record<Database['public']['Enums']['difficulty_level'], string> = {
  all: 'All Levels',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function readSearchParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return value[0];
  }
  return undefined;
}

export interface BundlePricingSummary {
  individualTotalMinor: number;
  savingsMinor: number;
  savingsPercent: number | null;
}

export function computeBundlePricing(
  books: readonly BookSummary[],
  priceMinor: number,
  compareAtMinor: number | null,
): BundlePricingSummary {
  const booksTotal = books.reduce((sum, book) => sum + Math.max(0, book.priceMinor), 0);
  const individualTotalMinor = Math.max(booksTotal, compareAtMinor ?? 0);
  const savingsMinor = Math.max(0, individualTotalMinor - priceMinor);
  const savingsPercent =
    individualTotalMinor > priceMinor && individualTotalMinor > 0
      ? Math.round((savingsMinor / individualTotalMinor) * 100)
      : null;

  return { individualTotalMinor, savingsMinor, savingsPercent };
}

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description?: string | null | undefined;
  backHref?: string | undefined;
  backLabel?: string | undefined;
  meta?: ReactNode | undefined;
  aside?: ReactNode | undefined;
  children?: ReactNode | undefined;
}

export function PageIntro({
  eyebrow,
  title,
  description,
  backHref,
  backLabel,
  meta,
  aside,
  children,
}: PageIntroProps) {
  return (
    <header className="mb-10 border-b border-paper-border pb-8">
      {backHref ? (
        <Link
          href={backHref}
          className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-paper-border bg-paper-elevated px-3.5 text-xs font-medium text-stone-readable transition-colors hover:border-stone/50 hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{backLabel ?? 'Back'}</span>
        </Link>
      ) : null}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-forest">{eyebrow}</p>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="text-base leading-relaxed text-stone-readable sm:text-lg">
              {description}
            </p>
          ) : null}
          {meta ? <div className="flex flex-wrap items-center gap-2.5 pt-1">{meta}</div> : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>

      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  );
}

interface EmptyShelfStateProps {
  eyebrow?: string | undefined;
  title: string;
  description: string;
  actionHref?: string | undefined;
  actionLabel?: string | undefined;
  secondaryHref?: string | undefined;
  secondaryLabel?: string | undefined;
}

export function EmptyShelfState({
  eyebrow = 'Nothing on this shelf yet',
  title,
  description,
  actionHref,
  actionLabel,
  secondaryHref,
  secondaryLabel,
}: EmptyShelfStateProps) {
  return (
    <div className="rounded-2xl border border-paper-border bg-paper-elevated px-6 py-12 text-center sm:px-10">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
        <BookOpen className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-stone-readable">{eyebrow}</p>
      <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-readable">
        {description}
      </p>
      {actionHref || secondaryHref ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionHref && actionLabel ? (
            <Link
              href={actionHref}
              className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white transition-colors hover:bg-forest-hover"
            >
              {actionLabel}
            </Link>
          ) : null}
          {secondaryHref && secondaryLabel ? (
            <Link
              href={secondaryHref}
              className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink transition-colors hover:border-stone/50 hover:bg-paper-muted"
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface BookShelfGridProps {
  books: readonly BookSummary[];
  columns?: 3 | 4 | undefined;
  emptyTitle?: string | undefined;
  emptyDescription?: string | undefined;
  emptyActionHref?: string | undefined;
  emptyActionLabel?: string | undefined;
}

export function BookShelfGrid({
  books,
  columns = 3,
  emptyTitle = 'No editions match this view',
  emptyDescription = 'Try adjusting active filters or return to the full AVENLEAF catalogue.',
  emptyActionHref = '/books',
  emptyActionLabel = 'Browse All Editions',
}: BookShelfGridProps) {
  if (books.length === 0) {
    return (
      <EmptyShelfState
        title={emptyTitle}
        description={emptyDescription}
        actionHref={emptyActionHref}
        actionLabel={emptyActionLabel}
      />
    );
  }

  return (
    <div
      className={
        columns === 4
          ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4'
          : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
      }
    >
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
