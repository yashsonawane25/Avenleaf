'use client';

import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  NotebookPen,
  Search,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

type ReaderTheme = 'paper' | 'sepia' | 'night';

interface BookmarkItem {
  id: string;
  page_number: number;
  label: string | null;
  created_at: string;
}

interface NoteItem {
  id: string;
  page_number: number;
  note_text: string;
  created_at: string;
}

interface PdfReaderWorkspaceProps {
  bookId: string;
  bookTitle: string;
  authorName: string;
  licenseCode: string;
  initialPage: number;
  initialTheme: ReaderTheme;
  initialZoom: number;
  initialBookmarks: BookmarkItem[];
  initialNotes: NoteItem[];
}

const THEME_CLASSES: Record<ReaderTheme, { shell: string; bar: string; canvasFilter: string }> = {
  paper: {
    shell: 'bg-paper text-ink',
    bar: 'border-paper-border bg-paper-elevated text-ink',
    canvasFilter: '',
  },
  sepia: {
    shell: 'bg-[#EFE3C8] text-[#2B2113]',
    bar: 'border-[#D7C6A3] bg-[#F5ECD7] text-[#2B2113]',
    canvasFilter: 'sepia-[0.22]',
  },
  night: {
    shell: 'bg-[#141414] text-[#EAE5DA]',
    bar: 'border-white/12 bg-[#1D1D1D] text-[#EAE5DA]',
    canvasFilter: 'invert-[0.88] hue-rotate-180',
  },
};

export function PdfReaderWorkspace({
  bookId,
  bookTitle,
  authorName,
  licenseCode,
  initialPage,
  initialTheme,
  initialZoom,
  initialBookmarks,
  initialNotes,
}: PdfReaderWorkspaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);

  const [numPages, setNumPages] = useState(1);
  const [page, setPage] = useState(Math.max(1, initialPage));
  const [zoom, setZoom] = useState(initialZoom);
  const [theme, setTheme] = useState<ReaderTheme>(initialTheme);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [docError, setDocError] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(initialBookmarks);
  const [notes, setNotes] = useState<NoteItem[]>(initialNotes);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [searching, setSearching] = useState(false);

  const persistProgress = useCallback(
    async (nextPage: number, total: number, nextTheme: ReaderTheme, nextZoom: number) => {
      try {
        await fetch(`/api/reader/${bookId}/progress`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPage: nextPage,
            totalPages: total,
            theme: nextTheme,
            zoom: Number(nextZoom.toFixed(2)),
          }),
        });
      } catch {
        // Non-blocking background sync
      }
    },
    [bookId],
  );

  useEffect(() => {
    let active = true;
    let loadingTask: PDFDocumentLoadingTask | null = null;

    async function loadPdf() {
      setLoadingDoc(true);
      setDocError(null);
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        loadingTask = pdfjs.getDocument({
          url: `/api/reader/${bookId}/document`,
          withCredentials: true,
        });
        const loaded = await loadingTask.promise;
        if (!active) {
          await loadingTask.destroy();
          return;
        }
        pdfRef.current = loaded;
        setNumPages(loaded.numPages);
        setPage((prev) => Math.min(Math.max(1, prev), loaded.numPages));
      } catch {
        if (active) {
          setDocError('Unable to stream protected PDF document right now.');
        }
      } finally {
        if (active) setLoadingDoc(false);
      }
    }

    void loadPdf();
    return () => {
      active = false;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
      if (loadingTask) {
        void loadingTask.destroy();
      }
      pdfRef.current = null;
    };
  }, [bookId]);

  useEffect(() => {
    const doc = pdfRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || loadingDoc) return;

    let cancelled = false;
    async function renderPage() {
      if (!doc || !canvas) return;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const pdfPage = await doc.getPage(page);
      if (cancelled) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const baseViewport = pdfPage.getViewport({ scale: zoom });
      canvas.width = Math.floor(baseViewport.width * dpr);
      canvas.height = Math.floor(baseViewport.height * dpr);
      canvas.style.width = `${Math.floor(baseViewport.width)}px`;
      canvas.style.height = `${Math.floor(baseViewport.height)}px`;

      const context = canvas.getContext('2d');
      if (!context) return;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const renderTask = pdfPage.render({
        canvas,
        canvasContext: context,
        viewport: baseViewport,
      });
      renderTaskRef.current = renderTask;
      try {
        await renderTask.promise;
      } catch {
        // Ignore cancelled renders during rapid paging
      }
    }

    void renderPage();
    return () => {
      cancelled = true;
    };
  }, [page, zoom, loadingDoc, numPages]);

  useEffect(() => {
    if (loadingDoc) return;
    const timer = window.setTimeout(() => {
      void persistProgress(page, numPages, theme, zoom);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [page, numPages, theme, zoom, loadingDoc, persistProgress]);

  useEffect(() => {
    function handleKeys(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLElement &&
        ['input', 'textarea'].includes(event.target.tagName.toLowerCase())
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        setPage((p) => Math.min(numPages, p + 1));
      } else if (event.key === 'ArrowLeft') {
        setPage((p) => Math.max(1, p - 1));
      }
    }
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [numPages]);

  const currentPageBookmarked = bookmarks.some((b) => b.page_number === page);

  async function toggleBookmark() {
    const existing = bookmarks.find((b) => b.page_number === page);
    if (existing) {
      await fetch(`/api/reader/${bookId}/bookmarks?id=${encodeURIComponent(existing.id)}`, {
        method: 'DELETE',
      });
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
      toast.info(`Removed bookmark on page ${page}.`);
      return;
    }

    const res = await fetch(`/api/reader/${bookId}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageNumber: page, label: `Page ${page}` }),
    });
    const data = (await res.json()) as { bookmark?: BookmarkItem };
    if (res.ok && data.bookmark) {
      const savedBookmark = data.bookmark;
      setBookmarks((prev) =>
        [...prev, savedBookmark].sort((a, b) => a.page_number - b.page_number),
      );
      toast.success(`Bookmarked page ${page}.`);
    }
  }

  async function handleAddNote(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!noteInput.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/reader/${bookId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageNumber: page, noteText: noteInput.trim() }),
      });
      const data = (await res.json()) as { note?: NoteItem; error?: string };
      if (!res.ok || !data.note) {
        toast.error(data.error ?? 'Could not save note.');
        return;
      }
      const savedNote = data.note;
      setNotes((prev) => [savedNote, ...prev]);
      setNoteInput('');
      toast.success(`Saved note for page ${page}.`);
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeleteNote(noteId: string) {
    await fetch(`/api/reader/${bookId}/notes?id=${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
    });
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  async function handleSearchText(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const doc = pdfRef.current;
    const term = searchTerm.trim().toLowerCase();
    if (!doc || !term) {
      setSearchMatches([]);
      return;
    }
    setSearching(true);
    try {
      const matchedPages: number[] = [];
      for (let i = 1; i <= doc.numPages; i += 1) {
        const p = await doc.getPage(i);
        const content = await p.getTextContent();
        const pageText = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ')
          .toLowerCase();
        if (pageText.includes(term)) {
          matchedPages.push(i);
        }
      }
      setSearchMatches(matchedPages);
      if (matchedPages[0]) {
        setPage(matchedPages[0]);
      } else {
        toast.info(`No occurrences of “${searchTerm}”.`);
      }
    } finally {
      setSearching(false);
    }
  }

  const themeUi = THEME_CLASSES[theme];

  return (
    <div className={cn('min-h-[calc(100dvh-7rem)] transition-colors duration-200', themeUi.shell)}>
      <div className={cn('sticky top-0 z-30 border-b px-4 py-2.5 sm:px-6', themeUi.bar)}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/library"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-current/20 px-3 text-xs font-medium hover:opacity-80"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Library</span>
            </Link>
            <div className="hidden sm:block">
              <p className="font-editorial text-sm font-semibold leading-tight">{bookTitle}</p>
              <p className="font-mono text-[10px] opacity-70">
                {authorName} · License {licenseCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-current/20 px-2 py-1 text-xs">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-16 text-center font-mono text-xs">
                {page} / {numPages}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= numPages}
                onClick={() => setPage((p) => Math.min(numPages, p + 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-current/20 px-2 py-1 text-xs">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-11 text-center font-mono text-[11px]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-current/20 p-1 text-[11px]">
              {(['paper', 'sepia', 'night'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTheme(mode)}
                  className={cn(
                    'rounded-full px-2.5 py-1 capitalize transition-colors',
                    theme === mode ? 'bg-forest text-white' : 'opacity-75 hover:opacity-100',
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-label="Bookmark current page"
              onClick={() => void toggleBookmark()}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/20',
                currentPageBookmarked && 'bg-forest text-white border-forest',
              )}
            >
              <Bookmark className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((prev) => !prev)}
              className={cn(
                'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-current/20 px-3 text-xs font-medium',
                drawerOpen && 'bg-forest text-white border-forest',
              )}
            >
              <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Notes & Search</span>
            </button>

            <a
              href={`/api/downloads/${bookId}`}
              aria-label="Download watermarked PDF"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/20 hover:opacity-80"
            >
              <Download className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
        <div className="flex-1 flex flex-col items-center justify-start overflow-x-auto">
          {loadingDoc ? (
            <div className="h-[720px] w-full max-w-[600px] rounded-2xl editorial-skeleton" />
          ) : docError ? (
            <div className="max-w-md rounded-2xl border border-red-800/30 bg-red-50 p-6 text-center text-sm text-red-900">
              {docError}
            </div>
          ) : (
            <div className="rounded-xl border border-black/10 shadow-xl overflow-hidden">
              <canvas ref={canvasRef} className={cn('block', themeUi.canvasFilter)} />
            </div>
          )}
        </div>

        {drawerOpen ? (
          <aside className="w-full shrink-0 space-y-6 rounded-2xl border border-paper-border bg-paper-elevated p-5 text-ink lg:w-88">
            <form onSubmit={handleSearchText} className="space-y-2">
              <label htmlFor="reader-search" className="text-xs font-medium text-ink">
                Find in Edition
              </label>
              <div className="flex gap-2">
                <Input
                  id="reader-search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Keyword..."
                />
                <Button type="submit" size="sm" variant="outline" disabled={searching}>
                  <Search className="h-3.5 w-3.5" />
                </Button>
              </div>
              {searchMatches.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {searchMatches.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPage(m)}
                      className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[11px] text-forest"
                    >
                      p. {m}
                    </button>
                  ))}
                </div>
              ) : null}
            </form>

            <div className="border-t border-paper-border pt-4 space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-stone-readable">
                Bookmarks ({bookmarks.length})
              </p>
              {bookmarks.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {bookmarks.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setPage(b.page_number)}
                      className="rounded-full border border-paper-border bg-paper px-3 py-1 font-mono text-xs hover:border-forest"
                    >
                      p. {b.page_number}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-readable">No page bookmarks yet.</p>
              )}
            </div>

            <div className="border-t border-paper-border pt-4 space-y-3">
              <form onSubmit={handleAddNote} className="space-y-2">
                <label htmlFor="reader-note" className="text-xs font-medium text-ink">
                  Add Note for Page {page}
                </label>
                <Textarea
                  id="reader-note"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write a margin reflection..."
                  className="min-h-20"
                />
                <Button type="submit" size="sm" disabled={savingNote} className="w-full">
                  {savingNote ? 'Saving...' : 'Save Note'}
                </Button>
              </form>

              <div className="max-h-72 space-y-2.5 overflow-y-auto pt-1">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-paper-border bg-paper p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setPage(n.page_number)}
                        className="font-mono font-semibold text-forest hover:underline"
                      >
                        Page {n.page_number}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete note"
                        onClick={() => void handleDeleteNote(n.id)}
                        className="text-stone-readable hover:text-red-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="leading-relaxed text-ink whitespace-pre-wrap">{n.note_text}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
