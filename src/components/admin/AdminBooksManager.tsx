'use client';

import { Upload } from 'lucide-react';
import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { AdminSelectField } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { formatMoneyMinor } from '@/lib/utils/currency';

export interface AdminBookRow {
  id: string;
  slug: string;
  title: string;
  price_minor: number;
  status: 'draft' | 'published' | 'archived';
  is_featured_orbit: boolean;
  orbit_order: number;
  page_count: number;
}

export function AdminBooksManager({
  initialBooks,
  categories,
  authors,
}: {
  initialBooks: AdminBookRow[];
  categories: { id: string; name: string }[];
  authors: { id: string; name: string }[];
}) {
  const [books, setBooks] = useState(initialBooks);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [priceInr, setPriceInr] = useState('799');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [authorId, setAuthorId] = useState(authors[0]?.id ?? '');
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCreateBook(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusyId('create');
    try {
      const priceMinor = Math.max(0, Math.round(Number(priceInr || '0') * 100));
      const res = await fetch('/api/admin/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          shortDescription: shortDesc,
          fullDescription: fullDesc,
          categoryId: categoryId || null,
          authorId: authorId || null,
          pageCount: 160,
          priceMinor,
          status: 'draft',
        }),
      });
      const json = (await res.json()) as { data?: AdminBookRow; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error ?? 'Failed to create edition.');
        return;
      }
      const createdBook = json.data;
      setBooks((prev) => [
        {
          ...createdBook,
          is_featured_orbit: false,
          orbit_order: 99,
          page_count: 160,
          price_minor: priceMinor,
        },
        ...prev,
      ]);
      setTitle('');
      setSlug('');
      setShortDesc('');
      setFullDesc('');
      toast.success('Edition created in draft status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handlePatch(book: AdminBookRow, update: Record<string, unknown>) {
    setBusyId(book.id);
    try {
      const res = await fetch('/api/admin/books', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: book.id, ...update }),
      });
      const json = (await res.json()) as { data?: AdminBookRow; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error ?? 'Update failed.');
        return;
      }
      setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, ...json.data } : b)));
      toast.success(`Updated ${book.title}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleUploadPdf(bookId: string, fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    setBusyId(bookId);
    try {
      const fd = new FormData();
      fd.set('file', file);
      fd.set('versionLabel', `1.${Date.now().toString().slice(-4)}`);
      const res = await fetch(`/api/admin/books/${bookId}/upload`, {
        method: 'POST',
        body: fd,
      });
      const json = (await res.json()) as { error?: string; version?: { version_label: string } };
      if (!res.ok) {
        toast.error(json.error ?? 'PDF upload failed.');
        return;
      }
      toast.success(`Uploaded private PDF v${json.version?.version_label ?? ''}.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreateBook}
        className="space-y-4 rounded-2xl border border-paper-border bg-paper-elevated p-6"
      >
        <h2 className="font-editorial text-xl font-semibold">Create New Edition</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            placeholder="Title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slug) {
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                );
              }
            }}
          />
          <Input
            placeholder="url-slug"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <Input
            type="number"
            min="0"
            placeholder="Price (INR)"
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <AdminSelectField
            label="Category"
            value={categoryId}
            onChange={setCategoryId}
            options={categories}
          />
          <AdminSelectField
            label="Author"
            value={authorId}
            onChange={setAuthorId}
            options={authors}
          />
        </div>
        <Input
          placeholder="Short editorial summary (10+ characters)"
          required
          minLength={10}
          value={shortDesc}
          onChange={(e) => setShortDesc(e.target.value)}
        />
        <Textarea
          placeholder="Full synopsis"
          required
          minLength={10}
          value={fullDesc}
          onChange={(e) => setFullDesc(e.target.value)}
        />
        <Button type="submit" disabled={busyId === 'create'}>
          {busyId === 'create' ? 'Creating...' : 'Create Edition'}
        </Button>
      </form>

      <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-paper-elevated">
        {books.map((book) => (
          <div
            key={book.id}
            className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-editorial text-lg font-semibold text-ink">{book.title}</h3>
                <Badge variant={book.status === 'published' ? 'default' : 'secondary'}>
                  {book.status}
                </Badge>
                {book.is_featured_orbit ? (
                  <Badge variant="outline">3D Orbit #{book.orbit_order}</Badge>
                ) : null}
              </div>
              <p className="font-mono text-xs text-stone-readable">
                /{book.slug} · {formatMoneyMinor(book.price_minor, 'INR', { freeLabel: 'Free' })} ·{' '}
                {book.page_count}p
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busyId === book.id}
                onClick={() =>
                  void handlePatch(book, {
                    status: book.status === 'published' ? 'draft' : 'published',
                  })
                }
              >
                {book.status === 'published' ? 'Move to Draft' : 'Publish'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busyId === book.id}
                onClick={() => void handlePatch(book, { isFeaturedOrbit: !book.is_featured_orbit })}
              >
                {book.is_featured_orbit ? 'Remove Orbit' : 'Feature in Orbit'}
              </Button>
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-ink hover:border-forest">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Private PDF</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(e) => void handleUploadPdf(book.id, e.target.files)}
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
