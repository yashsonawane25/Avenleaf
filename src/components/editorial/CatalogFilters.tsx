'use client';

import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { DIFFICULTY_LABELS } from '@/components/editorial/PageIntro';
import { cn } from '@/lib/utils/cn';
import type { CategoryRow } from '@/types/domain';

interface CatalogFiltersProps {
  categories: readonly Pick<CategoryRow, 'id' | 'name' | 'slug'>[];
  totalCount: number;
}

const DIFFICULTY_OPTIONS = ['all', 'beginner', 'intermediate', 'advanced'] as const;

const SORT_OPTIONS = [
  { value: 'orbit', label: 'Curated Order' },
  { value: 'newest', label: 'Newest Editions' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;

export function CatalogFilters({ categories, totalCount }: CatalogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeCategory = searchParams.get('category') ?? 'all';
  const activeDifficulty = searchParams.get('difficulty') ?? 'all';
  const freeParam = searchParams.get('free');
  const onlyFree = freeParam === '1' || freeParam === 'true';
  const activeSort = searchParams.get('sort') ?? 'orbit';

  const hasActiveFilters =
    activeCategory !== 'all' || activeDifficulty !== 'all' || onlyFree || activeSort !== 'orbit';

  function updateQuery(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || value === 'all' || (key === 'sort' && value === 'orbit')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function resetAll() {
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  }

  return (
    <section
      aria-label="Catalogue filters"
      className={cn(
        'mb-8 space-y-4 rounded-2xl border border-paper-border bg-paper-elevated p-4 sm:p-5 transition-opacity',
        isPending && 'opacity-75',
      )}
    >
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
        <button
          type="button"
          aria-pressed={activeCategory === 'all'}
          onClick={() => updateQuery('category', null)}
          className={cn(
            'inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium transition-colors',
            activeCategory === 'all'
              ? 'border-forest bg-forest text-white'
              : 'border-paper-border bg-paper text-stone-readable hover:border-stone/50 hover:text-ink',
          )}
        >
          All Disciplines
        </button>
        {categories.map((category) => {
          const selected = activeCategory === category.slug;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              onClick={() => updateQuery('category', selected ? null : category.slug)}
              className={cn(
                'inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium transition-colors',
                selected
                  ? 'border-forest/25 bg-sage text-forest'
                  : 'border-paper-border bg-paper text-stone-readable hover:border-stone/50 hover:text-ink',
              )}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 border-t border-paper-border pt-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Difficulty">
          <span className="inline-flex items-center gap-1.5 pr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-stone-readable">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Level
          </span>
          {DIFFICULTY_OPTIONS.map((level) => {
            const selected = activeDifficulty === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={selected}
                onClick={() => updateQuery('difficulty', level === 'all' ? null : level)}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-colors',
                  selected
                    ? 'border-ink bg-ink text-white'
                    : 'border-paper-border bg-paper text-stone-readable hover:text-ink',
                )}
              >
                {DIFFICULTY_LABELS[level]}
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={onlyFree}
            onClick={() => updateQuery('free', onlyFree ? null : '1')}
            className={cn(
              'inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-medium transition-colors',
              onlyFree
                ? 'border-forest bg-sage text-forest'
                : 'border-paper-border bg-paper text-stone-readable hover:text-ink',
            )}
          >
            Free / Open Access
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-stone-readable">
            {totalCount} {totalCount === 1 ? 'edition' : 'editions'}
          </span>

          <label htmlFor="catalog-sort" className="sr-only">
            Sort editions
          </label>
          <select
            id="catalog-sort"
            value={activeSort}
            onChange={(event) => updateQuery('sort', event.target.value)}
            className="min-h-10 rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-ink focus-visible:outline-2 focus-visible:outline-forest"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-stone-readable transition-colors hover:border-stone/50 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
