import Link from 'next/link';
import { BookCard } from '@/components/editorial/BookCard';
import { getPublishedBooks } from '@/lib/queries/storefront';

export default async function HomePage() {
  const books = await getPublishedBooks({ orbitOnly: true });

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-forest">
          AVENLEAF Digital Press
        </p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Knowledge Without Limits.
        </h1>
        <p className="text-base text-stone-readable">
          Interactive 3D technical monographs, architecture guides, and distraction-free study
          editions.
        </p>
        <div className="pt-2">
          <Link
            href="/books"
            className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
          >
            Browse Catalogue
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {books.slice(0, 8).map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
