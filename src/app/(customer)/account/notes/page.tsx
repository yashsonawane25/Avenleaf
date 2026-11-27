import { Bookmark, NotebookPen } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Reading Notes & Bookmarks',
};

export default async function AccountNotesPage() {
  const user = await requireAuthenticatedUser('/account/notes');
  const supabase = await createClient();

  const [{ data: notes }, { data: bookmarks }] = await Promise.all([
    supabase
      .from('reading_notes')
      .select('id, book_id, page_number, note_text, created_at, book:books(title, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('bookmarks')
      .select('id, book_id, page_number, label, created_at, book:books(title, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const hasAny = (notes?.length ?? 0) > 0 || (bookmarks?.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <PageIntro
        eyebrow="Annotations"
        title="Notes & Bookmarks"
        description="Highlights, study reminders, and saved pages captured while reading."
      />

      {!hasAny ? (
        <EmptyShelfState
          title="No notes or bookmarks saved yet"
          description="Open any unlocked book inside the AVENLEAF Reader to capture page bookmarks and margin notes."
          actionHref="/library"
          actionLabel="Open My Library"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7 space-y-4">
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-semibold">
              <NotebookPen className="h-5 w-5 text-forest" aria-hidden="true" />
              <span>Study Notes</span>
            </h2>
            <div className="space-y-3">
              {(notes ?? []).map((note) => (
                <div
                  key={note.id}
                  className="rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/reader/${note.book_id}?page=${note.page_number}`}
                      className="font-editorial text-base font-semibold text-ink hover:text-forest"
                    >
                      {note.book.title}
                    </Link>
                    <Badge variant="default">Page {note.page_number}</Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-ink/90 whitespace-pre-wrap">
                    {note.note_text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 space-y-4">
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-semibold">
              <Bookmark className="h-5 w-5 text-forest" aria-hidden="true" />
              <span>Bookmarks</span>
            </h2>
            <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-paper-elevated">
              {(bookmarks ?? []).map((bm) => (
                <Link
                  key={bm.id}
                  href={`/reader/${bm.book_id}?page=${bm.page_number}`}
                  className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-paper-muted/40"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{bm.book.title}</p>
                    <p className="text-xs text-stone-readable">{bm.label ?? 'Saved marker'}</p>
                  </div>
                  <Badge variant="secondary">p. {bm.page_number}</Badge>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
