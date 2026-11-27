'use client';

import { Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type SyntheticEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SearchInputFormProps {
  initialQuery?: string | undefined;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName.toLowerCase();
  return (
    target.isContentEditable ||
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select'
  );
}

export function SearchInputForm({ initialQuery = '' }: SearchInputFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number | null>(null);
  const urlQuery = searchParams.get('q') ?? initialQuery;
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [value, setValue] = useState(urlQuery);
  const [isPending, startTransition] = useTransition();

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setValue(urlQuery);
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function handleGlobalShortcut(event: KeyboardEvent) {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isEditableElement(event.target)
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    }

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  function commitQuery(rawQuery: string) {
    const trimmed = rawQuery.trim();
    const current = (searchParams.get('q') ?? '').trim();
    if (trimmed === current) {
      return;
    }

    const next = new URLSearchParams(searchParams.toString());
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    const qs = next.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function handleChange(nextValue: string) {
    setValue(nextValue);
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      commitQuery(nextValue);
    }, 180);
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    commitQuery(value);
  }

  function handleClear() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    setValue('');
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="mb-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-paper-border bg-paper-elevated p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-readable"
            aria-hidden="true"
          />
          <label htmlFor="storefront-search-input" className="sr-only">
            Search monographs, authors, topics, and journal essays
          </label>
          <Input
            ref={inputRef}
            id="storefront-search-input"
            type="search"
            value={value}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="Search editions, Postgres, security, React, or essays..."
            className="border-0 bg-transparent pl-10 pr-20 shadow-none focus-visible:outline-none"
          />
          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
            {value ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-stone-readable hover:bg-paper-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <kbd className="hidden rounded border border-paper-border bg-paper px-2 py-0.5 font-mono text-[11px] text-stone-readable sm:inline">
              /
            </kbd>
          </div>
        </div>

        <Button type="submit" disabled={isPending} className="sm:shrink-0">
          {isPending ? 'Searching...' : 'Search Catalogue'}
        </Button>
      </div>
    </form>
  );
}
