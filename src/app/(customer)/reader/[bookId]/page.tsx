import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PdfReaderWorkspace } from '@/components/reader/PdfReaderWorkspace';
import { StatusScreen } from '@/components/layout/StatusScreen';
import { requireVerifiedCustomer } from '@/lib/auth/guards';
import { verifyUserBookEntitlement } from '@/lib/http/auth-api';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Distraction-Free Reader',
};

export default async function ReaderPage(props: {
  params: Promise<{ bookId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { bookId } = await props.params;
  const sp = await props.searchParams;
  const user = await requireVerifiedCustomer(`/reader/${bookId}`);
  const supabase = await createClient();

  const { data: book } = await supabase
    .from('books')
    .select('id, slug, title, author:authors(name)')
    .eq('id', bookId)
    .maybeSingle();

  if (!book) {
    notFound();
  }

  const entitlement = await verifyUserBookEntitlement(supabase, user.id, book.id);
  if (!entitlement) {
    return (
      <StatusScreen
        code="403 · License Required"
        title={`Acquire ${book.title} to read`}
        description="Online reading and watermarked PDF downloads require an active purchase license."
        primaryHref={`/books/${book.slug}`}
        primaryLabel="Inspect Edition"
        secondaryAction={
          <Link
            href="/library"
            className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink"
          >
            Back to Library
          </Link>
        }
      />
    );
  }

  const [{ data: progress }, { data: bookmarks }, { data: notes }] = await Promise.all([
    supabase
      .from('reading_progress')
      .select('current_page, theme, zoom')
      .eq('user_id', user.id)
      .eq('book_id', book.id)
      .maybeSingle(),
    supabase
      .from('bookmarks')
      .select('id, page_number, label, created_at')
      .eq('user_id', user.id)
      .eq('book_id', book.id)
      .order('page_number', { ascending: true }),
    supabase
      .from('reading_notes')
      .select('id, page_number, note_text, created_at')
      .eq('user_id', user.id)
      .eq('book_id', book.id)
      .order('created_at', { ascending: false }),
  ]);

  const queryPage = Number(typeof sp['page'] === 'string' ? sp['page'] : NaN);
  const initialPage =
    Number.isFinite(queryPage) && queryPage >= 1
      ? Math.floor(queryPage)
      : (progress?.current_page ?? 1);

  return (
    <PdfReaderWorkspace
      bookId={book.id}
      bookTitle={book.title}
      authorName={book.author?.name ?? 'AVENLEAF Press'}
      licenseCode={entitlement.license_code}
      initialPage={initialPage}
      initialTheme={progress?.theme ?? 'paper'}
      initialZoom={progress?.zoom ?? 1.2}
      initialBookmarks={bookmarks ?? []}
      initialNotes={notes ?? []}
    />
  );
}
