'use client';

import { RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Book3D } from '@/components/hero-3d/Book3D';
import type { BookSummary } from '@/types/domain';

export function BookInspectStage({ book }: { book: BookSummary }) {
  const [opened, setOpened] = useState(false);

  return (
    <div className="book-stage relative flex flex-col items-center justify-center rounded-3xl border border-paper-border bg-paper-muted/65 px-6 py-12">
      <div className="relative flex items-center justify-center py-4">
        <Book3D
          book={book}
          width={216}
          height={292}
          depth={30}
          isFocused={opened}
          interactiveMode="static-card"
          onSelect={() => setOpened((prev) => !prev)}
          style={{
            transform: opened
              ? 'rotateY(-22deg) rotateX(4deg)'
              : `rotateY(-16deg) rotateX(6deg) rotateZ(${book.baseTiltDeg * 0.4}deg)`,
            transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>

      <button
        type="button"
        onClick={() => setOpened((prev) => !prev)}
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{opened ? 'Close Hardcover' : 'Open Cover Preview'}</span>
      </button>
    </div>
  );
}
