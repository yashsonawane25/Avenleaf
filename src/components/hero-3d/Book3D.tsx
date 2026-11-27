'use client';

import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '@/lib/utils/cn';
import type { BookSummary } from '@/types/domain';

export interface Book3DProps {
  book: BookSummary;
  width: number;
  height: number;
  depth: number;
  isFocused?: boolean;
  isDimmed?: boolean;
  isHighlighted?: boolean;
  interactiveMode?: 'orbit-stage' | 'static-card';
  onSelect?: (book: BookSummary) => void;
  onPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onPointerMove?: (event: ReactPointerEvent<HTMLElement>) => void;
  buttonRef?: (el: HTMLElement | null) => void;
  className?: string;
  style?: CSSProperties;
  tabIndex?: number;
}

interface PageEdgeSpec {
  key: 'fore' | 'top' | 'bottom';
  width: number;
  height: number;
  transform: string;
  stripeDirection: '90deg' | '0deg';
}

const PAPER_EDGE_COLOR = '#F7F4EC';

function updateGlintFromPointer(event: ReactPointerEvent<HTMLElement>): void {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const xPct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
  event.currentTarget.style.setProperty('--glint-x', `${xPct.toFixed(1)}%`);
  event.currentTarget.style.setProperty('--glint-y', `${yPct.toFixed(1)}%`);
}

export function Book3D({
  book,
  width,
  height,
  depth,
  isFocused = false,
  isDimmed = false,
  isHighlighted = false,
  interactiveMode = 'orbit-stage',
  onSelect,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  buttonRef,
  className,
  style,
  tabIndex = 0,
}: Book3DProps) {
  const halfDepth = depth / 2;
  const pageBlockDepth = Math.max(8, depth - 3);
  const halfPageDepth = pageBlockDepth / 2;
  const authorName = book.author?.name ?? 'AVENLEAF Press';
  const categoryName = book.category?.name ?? 'Technical Edition';

  const pageEdges: PageEdgeSpec[] = [
    {
      key: 'fore',
      width: pageBlockDepth,
      height: height - 8,
      transform: `translate3d(${width - 3 - halfPageDepth}px, 4px, 0) rotateY(90deg)`,
      stripeDirection: '90deg',
    },
    {
      key: 'top',
      width: width - 5,
      height: pageBlockDepth,
      transform: `translate3d(2px, ${4 - halfPageDepth}px, 0) rotateX(90deg)`,
      stripeDirection: '0deg',
    },
    {
      key: 'bottom',
      width: width - 5,
      height: pageBlockDepth,
      transform: `translate3d(2px, ${height - 4 - halfPageDepth}px, 0) rotateX(-90deg)`,
      stripeDirection: '0deg',
    },
  ];

  const isStaticCard = interactiveMode === 'static-card';
  const combinedStyle: CSSProperties = {
    width,
    height,
    transformStyle: 'preserve-3d',
    '--book-open': isStaticCard ? (isFocused ? '1' : '0') : undefined,
    '--glint-x': '28%',
    '--glint-y': '22%',
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={buttonRef}
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerMove={(event) => {
        if (isStaticCard) {
          updateGlintFromPointer(event);
        }
        onPointerMove?.(event);
      }}
      style={combinedStyle}
      className={cn(
        'group relative select-none',
        isStaticCard &&
          'transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none',
        isDimmed && 'pointer-events-auto',
        className,
      )}
    >
      <button
        type="button"
        tabIndex={tabIndex}
        aria-label={`Inspect ${book.title} by ${authorName}`}
        aria-pressed={isFocused}
        onClick={() => {
          if (isStaticCard) {
            onSelect?.(book);
          }
        }}
        onKeyDown={(event) => {
          if (!isStaticCard && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onSelect?.(book);
          }
        }}
        style={{ transform: 'translateZ(36px)' }}
        className="absolute inset-0 z-20 appearance-none rounded-[4px] border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
      >
        <span className="sr-only">
          Inspect {book.title} by {authorName}
        </span>
      </button>

      <span
        aria-hidden="true"
        className="book-3d-wrap pointer-events-none relative block h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Warm diffused floor shadow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block rounded-lg"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(46, 34, 20, 0.28) 0%, rgba(46, 34, 20, 0.09) 56%, transparent 78%)',
            transform: `translate3d(10px, 16px, ${-halfDepth - 12}px) scale(1.06)`,
          }}
        />

        {/* Back hardcover board */}
        <span
          aria-hidden="true"
          className="book-face block overflow-hidden shadow-inner"
          style={{
            backgroundColor: book.spineHex,
            borderRadius: '6px 2px 2px 6px',
            transform: `translateZ(${-halfDepth}px) rotateY(180deg)`,
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
          }}
        >
          <span className="flex h-full w-full flex-col items-center justify-end p-3 text-center">
            <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#F7F4EC]/95">
              AVENLEAF PRESS
            </span>
          </span>
        </span>

        {/* Inner first page visible when hardcover swings open */}
        <span
          aria-hidden="true"
          className="book-face block overflow-hidden border border-[#DDD5C4]"
          style={{
            width: width - 5,
            height: height - 8,
            left: 2,
            top: 4,
            backgroundColor: PAPER_EDGE_COLOR,
            borderRadius: '1px 4px 4px 1px',
            transform: `translateZ(${halfDepth - 2}px)`,
            boxShadow: 'inset 10px 0 18px -10px rgba(20, 20, 20, 0.22)',
          }}
        >
          <span className="flex h-full w-full flex-col justify-between p-3.5 text-ink">
            <span className="block border-b border-paper-border pb-2">
              <span className="block font-mono text-[8px] uppercase tracking-[0.16em] text-forest">
                {categoryName}
              </span>
              <span className="mt-1 block font-editorial text-xs font-semibold leading-tight text-ink">
                {book.title}
              </span>
            </span>
            <span className="my-auto block text-[9px] leading-relaxed text-stone-readable line-clamp-4">
              {book.shortDescription}
            </span>
            <span className="block border-t border-paper-border pt-1.5 font-mono text-[8px] text-stone-readable">
              {authorName} · {book.pageCount}p
            </span>
          </span>
        </span>

        {/* Textured cloth spine with rotated monograph title */}
        <span
          aria-hidden="true"
          className="book-face flex items-center justify-center overflow-hidden"
          style={{
            width: depth,
            height,
            backgroundColor: book.spineHex,
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.14) 0%, transparent 32%, rgba(0,0,0,0.22) 100%)',
            transform: `translate3d(${-halfDepth}px, 0, 0) rotateY(-90deg)`,
          }}
        >
          <span
            className="block max-h-[82%] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-[#F7F4EC]/90"
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
            }}
          >
            {book.title}
          </span>
        </span>

        {/* Cream block top, bottom, and fore-edge pages (#F7F4EC) */}
        {pageEdges.map((edge) => (
          <span
            key={edge.key}
            aria-hidden="true"
            className="book-face block"
            style={{
              width: edge.width,
              height: edge.height,
              backgroundColor: PAPER_EDGE_COLOR,
              backgroundImage: `repeating-linear-gradient(${edge.stripeDirection}, ${PAPER_EDGE_COLOR} 0px, ${PAPER_EDGE_COLOR} 2px, #E6DFCF 2px, #E6DFCF 3px)`,
              transform: edge.transform,
            }}
          />
        ))}

        {/* Hinged front hardcover leaf swinging open to -155deg */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-0 block',
            isStaticCard &&
              'transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
          )}
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transform: `translateZ(${halfDepth}px) rotateY(calc(var(--book-open, 0) * -155deg))`,
          }}
        >
          {/* Outer front cover with SVG artwork + specular sheen */}
          <span
            className={cn(
              'book-face block overflow-hidden',
              isHighlighted && 'ring-2 ring-forest/70 ring-offset-1 ring-offset-paper',
            )}
            style={{
              backgroundColor: book.coverHex,
              borderRadius: '2px 6px 6px 2px',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12), 0 1px 2px rgba(20, 20, 20, 0.16)',
            }}
          >
            {book.coverImagePath ? (
              <img
                src={book.coverImagePath}
                alt=""
                width={360}
                height={480}
                draggable={false}
                decoding="async"
                className="h-full w-full select-none object-cover"
              />
            ) : (
              <span className="flex h-full w-full flex-col justify-between p-3.5 text-[#F7F4EC]">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-75">
                  {categoryName}
                </span>
                <span className="font-editorial text-sm font-semibold leading-snug">
                  {book.title}
                </span>
                <span className="text-[10px] opacity-80">{authorName}</span>
              </span>
            )}

            {/* Left binding hinge crease */}
            <span
              className="pointer-events-none absolute inset-y-0 left-[3%] block w-[2.2%]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.16) 55%, transparent 100%)',
              }}
            />

            {/* Cursor-responsive soft-light specular sheen */}
            <span
              className="pointer-events-none absolute inset-0 block"
              style={{
                background:
                  'radial-gradient(circle at var(--glint-x, 28%) var(--glint-y, 22%), rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.06) 36%, transparent 70%)',
                mixBlendMode: 'soft-light',
              }}
            />
          </span>

          {/* Inside front endpaper revealed when opened */}
          <span
            className="book-face block overflow-hidden p-3"
            style={{
              backgroundColor: book.endpaperHex,
              borderRadius: '6px 2px 2px 6px',
              transform: 'rotateY(180deg)',
              boxShadow: 'inset -10px 0 16px -10px rgba(20, 20, 20, 0.16)',
            }}
          >
            <span className="flex h-full w-full flex-col items-center justify-between rounded border border-ink/15 p-2.5 text-center">
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-ink">
                Ex Libris
              </span>
              <span className="h-4 w-4 rounded-full border border-ink/25 bg-paper/75" />
              <span className="font-mono text-[7px] uppercase tracking-[0.18em] text-ink">
                AVENLEAF
              </span>
            </span>
          </span>
        </span>
      </span>
    </div>
  );
}
