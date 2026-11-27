import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function NotFoundPage() {
  return (
    <StatusScreen
      code="404 · Page Not Found"
      title="This page is not on our shelves"
      description="The book, essay, or route you requested may have moved or does not exist."
      primaryHref="/"
      primaryLabel="Return to Orbit"
      secondaryAction={
        <Link
          href="/books"
          className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink hover:border-stone/50"
        >
          Browse Catalogue
        </Link>
      }
    />
  );
}
