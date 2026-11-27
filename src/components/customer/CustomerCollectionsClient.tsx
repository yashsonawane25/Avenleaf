'use client';

import { FolderPlus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ShelfRecord {
  id: string;
  name: string;
  description: string | null;
  items: { bookId: string; title: string; slug: string }[];
}

export function CustomerCollectionsClient({
  initialCollections,
  libraryBooks,
}: {
  initialCollections: ShelfRecord[];
  libraryBooks: { bookId: string; title: string; slug: string }[];
}) {
  const [collections, setCollections] = useState(initialCollections);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/account/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', name }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        collection?: { id: string; name: string; description: string | null };
        error?: string;
      };
      if (!res.ok || !data.collection) {
        toast.error(data.error ?? 'Could not create shelf.');
        return;
      }
      const createdCollection = data.collection;
      setCollections((prev) => [{ ...createdCollection, items: [] }, ...prev]);
      setName('');
      toast.success('Personal reading shelf created.');
    } finally {
      setCreating(false);
    }
  }

  async function handleAddBook(collectionId: string, bookId: string) {
    if (!bookId) return;
    const book = libraryBooks.find((b) => b.bookId === bookId);
    const res = await fetch('/api/account/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add_book', collectionId, bookId }),
    });
    if (res.ok && book) {
      setCollections((prev) =>
        prev.map((col) =>
          col.id === collectionId && !col.items.some((i) => i.bookId === bookId)
            ? { ...col, items: [...col.items, book] }
            : col,
        ),
      );
      toast.success(`Added ${book.title} to shelf.`);
    }
  }

  async function handleDelete(collectionId: string) {
    const res = await fetch(`/api/account/collections?id=${encodeURIComponent(collectionId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCollections((prev) => prev.filter((c) => c.id !== collectionId));
      toast.success('Shelf removed.');
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-2xl border border-paper-border bg-paper-elevated p-5 sm:flex-row"
      >
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New shelf name (e.g., Distributed Systems Q3)"
          required
          minLength={2}
        />
        <Button type="submit" disabled={creating} className="shrink-0">
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>{creating ? 'Creating...' : 'Create Shelf'}</span>
        </Button>
      </form>

      {collections.length === 0 ? (
        <p className="rounded-2xl border border-paper-border bg-paper-elevated p-6 text-sm text-stone-readable">
          Create personal reading shelves to organize owned editions by project or study goal.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {collections.map((col) => (
            <article
              key={col.id}
              className="rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-editorial text-xl font-semibold text-ink">{col.name}</h2>
                  <p className="font-mono text-xs text-stone-readable">
                    {col.items.length} editions
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete shelf ${col.name}`}
                  onClick={() => handleDelete(col.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border text-stone-readable hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {col.items.length > 0 ? (
                <ul className="space-y-1.5 text-sm">
                  {col.items.map((item) => (
                    <li key={item.bookId}>
                      <Link href={`/reader/${item.bookId}`} className="text-forest hover:underline">
                        · {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              {libraryBooks.length > 0 ? (
                <select
                  aria-label={`Add owned edition to ${col.name}`}
                  defaultValue=""
                  onChange={(e) => {
                    void handleAddBook(col.id, e.target.value);
                    e.target.value = '';
                  }}
                  className="min-h-10 w-full rounded-xl border border-paper-border bg-paper px-3 text-xs text-ink"
                >
                  <option value="" disabled>
                    + Add edition from your library...
                  </option>
                  {libraryBooks.map((book) => (
                    <option key={book.bookId} value={book.bookId}>
                      {book.title}
                    </option>
                  ))}
                </select>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
