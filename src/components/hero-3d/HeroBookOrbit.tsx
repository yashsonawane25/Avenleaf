'use client';

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Grid2x2,
  Orbit,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from 'react';
import { toast } from 'sonner';
import { Book3D } from '@/components/hero-3d/Book3D';
import {
  clampNumber,
  computeGridPositions,
  computeOrbitPositions,
  createBookChannels,
  createBookTargets,
  createDragTracker,
  getBookDimensions,
  releaseDrag,
  startDrag,
  stepBookChannels,
  stepThrowDecay,
  updateDrag,
  type BookChannelMap,
  type BookTargetMap,
  type DragTracker,
  type OrbitPoint,
} from '@/components/hero-3d/physics';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils/cn';
import { formatDiscountPercent, formatMoneyMinor } from '@/lib/utils/currency';
import type { BookSummary, CategoryRow } from '@/types/domain';

export interface HeroBookOrbitProps {
  orbitBooks: BookSummary[];
  allBooks: BookSummary[];
  categories: Pick<CategoryRow, 'id' | 'name' | 'slug'>[];
}

type ViewMode = 'orbit' | 'grid';

interface CartFeedbackState {
  tone: 'success' | 'auth' | 'error';
  message: string;
}

interface PhysicsRuntime {
  channels: BookChannelMap[];
  targets: BookTargetMap[];
  orbitPoints: OrbitPoint[];
  throwOffsetX: Float64Array;
  throwOffsetY: Float64Array;
  throwVelX: Float64Array;
  throwVelY: Float64Array;
  bookDrag: DragTracker;
  stageDrag: DragTracker;
  dragBookIndex: number;
  hoveredIndex: number;
  phase: number;
  phaseVelocity: number;
  pointerX: number;
  pointerY: number;
  pointerInside: boolean;
  stageWidth: number;
  stageHeight: number;
  lastFrameMs: number;
  rafId: number | null;
}

const DESKTOP_STAGE_MIN_HEIGHT = 620;

function subscribeMediaQuery(query: string, callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function useMediaMatches(query: string, serverFallback: boolean): boolean {
  return useSyncExternalStore(
    useCallback((onStoreChange) => subscribeMediaQuery(query, onStoreChange), [query]),
    () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : serverFallback),
    () => serverFallback,
  );
}

function useDocumentHidden(): boolean {
  return useSyncExternalStore(
    useCallback((onStoreChange) => {
      if (typeof document === 'undefined') return () => undefined;
      document.addEventListener('visibilitychange', onStoreChange);
      return () => document.removeEventListener('visibilitychange', onStoreChange);
    }, []),
    () => (typeof document !== 'undefined' ? document.hidden : false),
    () => false,
  );
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatDifficulty(level: BookSummary['difficulty']): string {
  switch (level) {
    case 'beginner':
      return 'Foundational';
    case 'intermediate':
      return 'Intermediate';
    case 'advanced':
      return 'Advanced';
    default:
      return 'All Levels';
  }
}

function HighlightedTitle({ text, query }: { text: string; query: string }) {
  const cleaned = query.trim();
  if (!cleaned) return <>{text}</>;
  const normalizedText = normalizeSearchText(text);
  const normalizedQuery = normalizeSearchText(cleaned);
  const matchIndex = normalizedText.indexOf(normalizedQuery);
  if (matchIndex < 0) return <>{text}</>;

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + cleaned.length);
  const after = text.slice(matchIndex + cleaned.length);

  return (
    <>
      {before}
      <mark className="rounded bg-sage px-0.5 font-semibold text-forest">{match}</mark>
      {after}
    </>
  );
}

function formatBookTransform(ch: BookChannelMap, halfW: number, halfH: number): string {
  return (
    `translate3d(${(ch.x.value - halfW).toFixed(2)}px, ${(ch.y.value - halfH).toFixed(2)}px, ${ch.z.value.toFixed(2)}px) ` +
    `rotateZ(${ch.rz.value.toFixed(2)}deg) ` +
    `rotateX(${ch.rx.value.toFixed(2)}deg) ` +
    `rotateY(${ch.ry.value.toFixed(2)}deg) ` +
    `scale(${ch.s.value.toFixed(4)})`
  );
}

export function HeroBookOrbit({ orbitBooks, allBooks, categories }: HeroBookOrbitProps) {
  const router = useRouter();
  const stageBooks = useMemo(
    () => (orbitBooks.length > 0 ? orbitBooks : allBooks.slice(0, 10)),
    [orbitBooks, allBooks],
  );

  const isBelowTablet = useMediaMatches('(max-width: 767px)', false);
  const prefersReducedMotion = useMediaMatches('(prefers-reduced-motion: reduce)', false);
  const isTabHidden = useDocumentHidden();

  const [viewMode, setViewMode] = useState<ViewMode>('orbit');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [miniCoverIndex, setMiniCoverIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState<number>(-1);
  const [hoveredBook, setHoveredBook] = useState<BookSummary | null>(null);
  const [focusedBook, setFocusedBook] = useState<BookSummary | null>(null);
  const [focusCoverOpen, setFocusCoverOpen] = useState<boolean>(false);
  const [cartLoading, setCartLoading] = useState<boolean>(false);
  const [cartNotice, setCartNotice] = useState<CartFeedbackState | null>(null);
  const [gridContainerHeight, setGridContainerHeight] = useState<number>(DESKTOP_STAGE_MIN_HEIGHT);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const bookButtonRefs = useRef<(HTMLElement | null)[]>([]);
  const runLoopRef = useRef<(() => void) | null>(null);

  const isDesktopInteractive = !isBelowTablet && !prefersReducedMotion;
  const bookCount = stageBooks.length;

  const initialSeedPositions = useMemo(
    () =>
      isDesktopInteractive
        ? computeOrbitPositions(bookCount, 1280, DESKTOP_STAGE_MIN_HEIGHT, 0, 0)
        : [],
    [bookCount, isDesktopInteractive],
  );
  const defaultDims = useMemo(() => getBookDimensions(1280), []);

  const physicsRef = useRef<PhysicsRuntime>({
    channels: [],
    targets: [],
    orbitPoints: [],
    throwOffsetX: new Float64Array(0),
    throwOffsetY: new Float64Array(0),
    throwVelX: new Float64Array(0),
    throwVelY: new Float64Array(0),
    bookDrag: createDragTracker(),
    stageDrag: createDragTracker(),
    dragBookIndex: -1,
    hoveredIndex: -1,
    phase: 0,
    phaseVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    pointerInside: false,
    stageWidth: 1280,
    stageHeight: DESKTOP_STAGE_MIN_HEIGHT,
    lastFrameMs: 0,
    rafId: null,
  });

  // Keep per-book physics arrays synchronized with stageBooks length without allocating during frames.
  useEffect(() => {
    if (!isDesktopInteractive) return;
    const rt = physicsRef.current;
    const len = stageBooks.length;
    const seeded = computeOrbitPositions(len, rt.stageWidth, rt.stageHeight, rt.phase, shuffleSeed);
    rt.channels = Array.from({ length: len }, (_, idx) => {
      const pt = seeded[idx];
      return createBookChannels(
        pt
          ? {
              x: pt.x,
              y: pt.y,
              z: pt.z,
              rx: pt.rx,
              ry: pt.ry,
              rz: pt.rz,
              s: pt.scale,
              o: 1,
              open: 0,
            }
          : undefined,
      );
    });
    rt.targets = Array.from({ length: len }, () => createBookTargets());
    rt.orbitPoints = [];
    rt.throwOffsetX = new Float64Array(len);
    rt.throwOffsetY = new Float64Array(len);
    rt.throwVelX = new Float64Array(len);
    rt.throwVelY = new Float64Array(len);
  }, [isDesktopInteractive, stageBooks, shuffleSeed]);

  // Cycle the miniature cover swatch smoothly while active on desktop.
  useEffect(() => {
    if (!isDesktopInteractive || stageBooks.length <= 1 || isTabHidden) return;
    const timer = window.setInterval(() => {
      setMiniCoverIndex((prev) => (prev + 1) % stageBooks.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isDesktopInteractive, stageBooks.length, isTabHidden]);

  const openBookFocus = useCallback((book: BookSummary) => {
    setSearchOpen(false);
    setHoveredBook(null);
    setCartNotice(null);
    setFocusCoverOpen(false);
    setFocusedBook(book);
  }, []);

  const closeBookFocus = useCallback(() => {
    setFocusedBook(null);
    setFocusCoverOpen(false);
    setCartNotice(null);
  }, []);

  const focusableCatalog = useMemo(() => {
    if (activeCategory === 'all') return stageBooks;
    const matches = stageBooks.filter((book) => book.category?.slug === activeCategory);
    return matches.length > 0 ? matches : stageBooks;
  }, [stageBooks, activeCategory]);

  const stepFocusedBook = useCallback(
    (direction: -1 | 1) => {
      if (!focusedBook || focusableCatalog.length === 0) return;
      const idx = focusableCatalog.findIndex((b) => b.id === focusedBook.id);
      const safeIdx = idx < 0 ? 0 : idx;
      const nextIdx = (safeIdx + direction + focusableCatalog.length) % focusableCatalog.length;
      const nextBook = focusableCatalog[nextIdx];
      if (nextBook) {
        openBookFocus(nextBook);
      }
    },
    [focusedBook, focusableCatalog, openBookFocus],
  );

  // Global keyboard shortcuts: '/' opens search, ArrowLeft/Right cycles Focus View books.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !(
          event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement ||
          event.target instanceof HTMLSelectElement ||
          (event.target instanceof HTMLElement && event.target.isContentEditable)
        )
      ) {
        event.preventDefault();
        setSearchOpen(true);
        searchInputRef.current?.focus();
        return;
      }

      if (focusedBook) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          stepFocusedBook(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          stepFocusedBook(1);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedBook, stepFocusedBook]);

  // Close search popover when clicking outside the command dock search box.
  useEffect(() => {
    if (!searchOpen) return;
    function handleOutsideClick(event: PointerEvent) {
      if (
        searchContainerRef.current &&
        event.target instanceof Node &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [searchOpen]);

  // Measure stage dimensions cleanly via ResizeObserver.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !isDesktopInteractive) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const rt = physicsRef.current;
      rt.stageWidth = rect.width;
      rt.stageHeight = Math.max(DESKTOP_STAGE_MIN_HEIGHT, rect.height);
      if (viewMode === 'grid') {
        const grid = computeGridPositions(stageBooks.length, rect.width, 238, 104, rt.orbitPoints);
        setGridContainerHeight(Math.max(DESKTOP_STAGE_MIN_HEIGHT, grid.requiredHeight));
      }
      runLoopRef.current?.();
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isDesktopInteractive, stageBooks.length, viewMode]);

  // Single centralized requestAnimationFrame loop driving all desktop books.
  useEffect(() => {
    const rt = physicsRef.current;
    const cancelRaf = () => {
      if (rt.rafId !== null) {
        window.cancelAnimationFrame(rt.rafId);
        rt.rafId = null;
      }
      rt.lastFrameMs = 0;
    };

    const shouldPauseHard =
      !isDesktopInteractive || isTabHidden || focusedBook !== null || bookCount === 0;
    if (shouldPauseHard) {
      cancelRaf();
      runLoopRef.current = null;
      return cancelRaf;
    }

    const tick = (nowMs: number) => {
      rt.rafId = null;
      const dt =
        rt.lastFrameMs > 0 ? clampNumber((nowMs - rt.lastFrameMs) / 1000, 0.001, 0.05) : 1 / 60;
      rt.lastFrameMs = nowMs;

      const width = rt.stageWidth;
      const height = rt.stageHeight;
      const dims = getBookDimensions(width);
      const halfW = dims.width * 0.5;
      const halfH = dims.height * 0.5;
      const hasCategoryFilter = activeCategory !== 'all';

      let layoutPoints: OrbitPoint[];
      if (viewMode === 'orbit') {
        if (rt.hoveredIndex < 0 && rt.dragBookIndex < 0 && !rt.stageDrag.isDragging) {
          rt.phase = (rt.phase + (0.0055 + rt.phaseVelocity) * dt) % 1;
        }
        rt.phaseVelocity = stepThrowDecay(rt.phaseVelocity, 3.6, dt);
        layoutPoints = computeOrbitPositions(
          bookCount,
          width,
          height,
          rt.phase,
          shuffleSeed,
          rt.orbitPoints,
        );
      } else {
        const gridResult = computeGridPositions(bookCount, width, 238, 104, rt.orbitPoints);
        layoutPoints = gridResult.positions;
      }

      const normPtrX = width > 0 ? (rt.pointerX - width * 0.5) / (width * 0.5) : 0;
      const normPtrY = height > 0 ? (rt.pointerY - height * 0.5) / (height * 0.5) : 0;

      let anySpringActive = false;

      for (let i = 0; i < bookCount; i += 1) {
        const pt = layoutPoints[i];
        const ch = rt.channels[i];
        const tgt = rt.targets[i];
        const book = stageBooks[i];
        const el = bookButtonRefs.current[i];
        if (!pt || !ch || !tgt || !book || !el) continue;

        let targetX = pt.x;
        let targetY = pt.y;
        let targetZ = pt.z;
        let targetRx = pt.rx;
        let targetRy = pt.ry;
        let targetRz = pt.rz;
        let targetScale = pt.scale;
        let targetOpacity = 1;
        let targetOpen = 0;

        if (hasCategoryFilter) {
          if (book.category?.slug === activeCategory) {
            targetScale *= 1.07;
            targetZ += 26;
          } else {
            targetOpacity = 0.22;
            targetScale *= 0.86;
            targetZ -= 32;
          }
        }

        if (
          viewMode === 'orbit' &&
          rt.pointerInside &&
          rt.dragBookIndex !== i &&
          rt.hoveredIndex !== i
        ) {
          const depthFactor = clampNumber(1 + pt.z / 90, 0.65, 1.35);
          targetX += -normPtrX * 18 * depthFactor;
          targetY += -normPtrY * 12 * depthFactor;
          targetRy += normPtrX * 5.5;
          targetRx += -normPtrY * 4;

          const dxPtr = targetX - rt.pointerX;
          const dyPtr = targetY - rt.pointerY;
          const distPtr = Math.hypot(dxPtr, dyPtr);
          const repelRadius = dims.width * 1.05;
          if (distPtr > 1 && distPtr < repelRadius) {
            const strength = (1 - distPtr / repelRadius) * 16;
            targetX += (dxPtr / distPtr) * strength;
            targetY += (dyPtr / distPtr) * strength;
          }
        }

        const throwX = rt.throwOffsetX[i] ?? 0;
        const throwY = rt.throwOffsetY[i] ?? 0;
        const velX = rt.throwVelX[i] ?? 0;
        const velY = rt.throwVelY[i] ?? 0;
        if (throwX !== 0 || throwY !== 0 || velX !== 0 || velY !== 0) {
          const nextOffsetX = stepThrowDecay(throwX + velX * dt, 5.2, dt);
          const nextOffsetY = stepThrowDecay(throwY + velY * dt, 5.2, dt);
          rt.throwOffsetX[i] = nextOffsetX;
          rt.throwOffsetY[i] = nextOffsetY;
          rt.throwVelX[i] = stepThrowDecay(velX, 6.4, dt);
          rt.throwVelY[i] = stepThrowDecay(velY, 6.4, dt);
          targetX += nextOffsetX;
          targetY += nextOffsetY;
          anySpringActive = true;
        }

        if (rt.hoveredIndex === i && rt.dragBookIndex !== i) {
          targetZ += 68;
          targetScale *= 1.08;
          targetRz *= 0.4;
          targetOpen = 0.08;
        }

        if (rt.dragBookIndex === i) {
          targetX = rt.bookDrag.lastX;
          targetY = rt.bookDrag.lastY;
          targetZ = 112;
          targetScale *= 1.1;
          targetRz = clampNumber(rt.bookDrag.vx * 0.015, -14, 14);
          targetRy = clampNumber(rt.bookDrag.vx * 0.025, -20, 20);
          targetRx = clampNumber(-rt.bookDrag.vy * 0.018, -14, 14);
          targetOpen = 0.05;
        }

        tgt.x = targetX;
        tgt.y = targetY;
        tgt.z = targetZ;
        tgt.rx = targetRx;
        tgt.ry = targetRy;
        tgt.rz = targetRz;
        tgt.s = targetScale;
        tgt.o = targetOpacity;
        tgt.open = targetOpen;

        if (stepBookChannels(ch, tgt, dt)) {
          anySpringActive = true;
        }

        el.style.transform = formatBookTransform(ch, halfW, halfH);
        el.style.opacity = ch.o.value.toFixed(3);
        const priorityBoost = rt.dragBookIndex === i || rt.hoveredIndex === i ? 240 : 0;
        el.style.zIndex = String(Math.round(120 + ch.z.value) + priorityBoost);
        el.style.setProperty('--book-open', ch.open.value.toFixed(3));
      }

      const keepAnimating =
        viewMode === 'orbit' || anySpringActive || Math.abs(rt.phaseVelocity) > 0;
      if (keepAnimating) {
        rt.rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureRunning = () => {
      rt.rafId ??= window.requestAnimationFrame(tick);
    };

    runLoopRef.current = ensureRunning;
    ensureRunning();

    return () => {
      runLoopRef.current = null;
      cancelRaf();
    };
  }, [
    activeCategory,
    bookCount,
    focusedBook,
    isDesktopInteractive,
    isTabHidden,
    shuffleSeed,
    stageBooks,
    viewMode,
  ]);

  const searchResults = useMemo(() => {
    const cleaned = normalizeSearchText(searchQuery.trim());
    if (!cleaned) return allBooks.slice(0, 6);
    const terms = cleaned.split(/\s+/).filter(Boolean);
    return allBooks
      .filter((book) => {
        const haystack = normalizeSearchText(
          [
            book.title,
            book.subtitle ?? '',
            book.author?.name ?? '',
            book.category?.name ?? '',
          ].join(' '),
        );
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 6);
  }, [allBooks, searchQuery]);

  const handleToggleView = useCallback(
    (nextMode: ViewMode) => {
      setViewMode(nextMode);
      const rt = physicsRef.current;
      if (nextMode === 'grid') {
        const grid = computeGridPositions(
          stageBooks.length,
          rt.stageWidth,
          224,
          108,
          rt.orbitPoints,
        );
        setGridContainerHeight(Math.max(DESKTOP_STAGE_MIN_HEIGHT, grid.requiredHeight));
      } else {
        setGridContainerHeight(DESKTOP_STAGE_MIN_HEIGHT);
      }
      runLoopRef.current?.();
    },
    [stageBooks.length],
  );

  const handleShuffle = useCallback(() => {
    setShuffleSeed((prev) => prev + 1);
    const rt = physicsRef.current;
    rt.phaseVelocity = clampNumber(rt.phaseVelocity + 0.36, -0.8, 0.8);
    runLoopRef.current?.();
    toast.success('Editorial shelf re-arranged', { duration: 1600 });
  }, []);

  const handleSearchSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (activeSearchIndex >= 0 && searchResults[activeSearchIndex]) {
        openBookFocus(searchResults[activeSearchIndex]);
        return;
      }
      const trimmed = searchQuery.trim();
      setSearchOpen(false);
      router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    },
    [activeSearchIndex, openBookFocus, router, searchQuery, searchResults],
  );

  const handleSearchKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSearchOpen(true);
        setActiveSearchIndex((prev) =>
          searchResults.length === 0 ? -1 : (prev + 1) % searchResults.length,
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSearchOpen(true);
        setActiveSearchIndex((prev) =>
          searchResults.length === 0
            ? -1
            : (prev - 1 + searchResults.length) % searchResults.length,
        );
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
        setActiveSearchIndex(-1);
        searchInputRef.current?.blur();
      }
    },
    [searchResults.length],
  );

  const handleAddToCart = useCallback(
    async (book: BookSummary) => {
      setCartLoading(true);
      setCartNotice(null);
      try {
        const response = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId: book.id }),
        });

        if (response.status === 401) {
          const authMessage =
            'Please sign in with your verified account to add editions to your cart.';
          setCartNotice({ tone: 'auth', message: authMessage });
          toast.info(authMessage, {
            action: {
              label: 'Sign in',
              onClick: () =>
                router.push(`/login?next=${encodeURIComponent(`/books/${book.slug}`)}`),
            },
          });
          return;
        }

        const payload = (await response.json().catch(() => ({}))) as {
          ok?: boolean;
          message?: string;
          error?: { message?: string } | string;
        };

        if (!response.ok) {
          const errMessage =
            typeof payload.error === 'string'
              ? payload.error
              : (payload.error?.message ??
                payload.message ??
                'Could not add this edition right now.');
          setCartNotice({ tone: 'error', message: errMessage });
          toast.error(errMessage);
          return;
        }

        setCartNotice({
          tone: 'success',
          message: `"${book.title}" is now in your shopping cart.`,
        });
        toast.success(`Added "${book.title}" to your cart`);
        router.refresh();
      } catch {
        const message = 'Network issue while updating cart. Please try again.';
        setCartNotice({ tone: 'error', message });
        toast.error(message);
      } finally {
        setCartLoading(false);
      }
    },
    [router],
  );

  // Stage pointer interactions (drag empty stage to spin orbit; track cursor for parallax/repel).
  const handleStagePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDesktopInteractive || viewMode !== 'orbit') return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('button, a, input, [role="listbox"]')
      ) {
        return;
      }
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const rt = physicsRef.current;
      startDrag(
        rt.stageDrag,
        event.clientX - rect.left,
        event.clientY - rect.top,
        performance.now(),
      );
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [isDesktopInteractive, viewMode],
  );

  const handleStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isDesktopInteractive) return;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const rt = physicsRef.current;
      rt.pointerX = localX;
      rt.pointerY = localY;
      rt.pointerInside = true;

      if (rt.dragBookIndex >= 0) {
        updateDrag(rt.bookDrag, localX, localY, performance.now());
        runLoopRef.current?.();
        return;
      }

      if (rt.stageDrag.isDragging && viewMode === 'orbit') {
        const prevX = rt.stageDrag.lastX;
        updateDrag(rt.stageDrag, localX, localY, performance.now());
        const dx = localX - prevX;
        rt.phase = (rt.phase + dx / Math.max(600, rect.width * 1.4) + 1) % 1;
      }
    },
    [isDesktopInteractive, viewMode],
  );

  const handleStagePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const rt = physicsRef.current;

      if (rt.dragBookIndex >= 0) {
        const idx = rt.dragBookIndex;
        const { vx, vy, wasClick } = releaseDrag(rt.bookDrag, 0.12, 1200);
        rt.dragBookIndex = -1;
        const selectedBook = stageBooks[idx];
        if (wasClick && selectedBook) {
          openBookFocus(selectedBook);
        } else if (!wasClick) {
          rt.throwVelX[idx] = vx * 2.2;
          rt.throwVelY[idx] = vy * 2.2;
          runLoopRef.current?.();
        }
      }

      if (rt.stageDrag.isDragging) {
        const { vx } = releaseDrag(rt.stageDrag, 0.0028, 1.2);
        rt.phaseVelocity = clampNumber(rt.phaseVelocity + vx, -0.9, 0.9);
      }

      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [openBookFocus, stageBooks],
  );

  const handleStageWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      if (!isDesktopInteractive || viewMode !== 'orbit') return;
      // Preserve vertical page scrolling to below-the-fold sections; respond only to horizontal trackpad gesture.
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 2) {
        const rt = physicsRef.current;
        rt.phaseVelocity = clampNumber(rt.phaseVelocity + event.deltaX * 0.00045, -0.75, 0.75);
      }
    },
    [isDesktopInteractive, viewMode],
  );

  const activeMiniBook = stageBooks[miniCoverIndex % Math.max(1, stageBooks.length)];

  const calmShelfBooks = useMemo(() => {
    if (activeCategory === 'all') return stageBooks;
    const filtered = stageBooks.filter((b) => b.category?.slug === activeCategory);
    return filtered.length > 0 ? filtered : stageBooks;
  }, [activeCategory, stageBooks]);

  const focusedIdx = focusedBook ? focusableCatalog.findIndex((b) => b.id === focusedBook.id) : -1;
  const focusedDiscount = focusedBook
    ? formatDiscountPercent(focusedBook.priceMinor, focusedBook.compareAtMinor)
    : null;

  return (
    <section
      aria-label="AVENLEAF Interactive 3D Editorial Stage"
      className="relative w-full overflow-x-clip border-b border-paper-border bg-paper"
    >
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerLeave={() => {
          physicsRef.current.pointerInside = false;
          physicsRef.current.hoveredIndex = -1;
          setHoveredBook(null);
        }}
        onWheel={handleStageWheel}
        style={
          {
            perspective: '1900px',
            perspectiveOrigin: '50% 48%',
            '--grid-h': `${Math.max(DESKTOP_STAGE_MIN_HEIGHT, gridContainerHeight)}px`,
          } as CSSProperties
        }
        className={cn(
          'relative mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-7 px-4 py-8 sm:px-6 md:gap-0 md:py-5 lg:px-8',
          !prefersReducedMotion &&
            (viewMode === 'grid'
              ? 'md:min-h-[var(--grid-h)]'
              : 'md:min-h-[max(620px,calc(100dvh-4.25rem))] md:cursor-grab md:active:cursor-grabbing'),
        )}
      >
        {/* Top Frosted Warm-Paper Command Dock: Search + Category Filter Pills */}
        <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div ref={searchContainerRef} className="relative w-full lg:max-w-xs">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Quick search editions"
              className="flex min-h-11 items-center gap-2 rounded-full border border-paper-border bg-paper/85 px-3.5 shadow-[0_2px_12px_rgba(20,20,20,0.04)] backdrop-blur-md transition-colors focus-within:border-forest"
            >
              <Search className="h-4 w-4 shrink-0 text-stone-readable" aria-hidden="true" />
              <label htmlFor="hero-orbit-search" className="sr-only">
                Search titles, authors, or topics
              </label>
              <input
                ref={searchInputRef}
                id="hero-orbit-search"
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setSearchOpen(true);
                  setActiveSearchIndex(-1);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search titles..."
                autoComplete="off"
                className="w-full bg-transparent text-sm text-ink placeholder:text-stone-readable focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveSearchIndex(-1);
                    searchInputRef.current?.focus();
                  }}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-stone-readable hover:bg-paper-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden rounded border border-paper-border bg-paper-elevated px-1.5 py-0.5 font-mono text-[11px] text-stone-readable sm:inline-block">
                  /
                </kbd>
              )}
            </form>

            {searchOpen ? (
              <div
                role="listbox"
                aria-label="Matching AVENLEAF books"
                className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-paper-border bg-paper-elevated/95 shadow-xl backdrop-blur-md"
              >
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-paper-border/70">
                    {searchResults.map((book, idx) => (
                      <li key={book.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={activeSearchIndex === idx}
                          onClick={() => openBookFocus(book)}
                          className={cn(
                            'flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-paper-muted/80',
                            activeSearchIndex === idx && 'bg-sage/55',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="h-10 w-7.5 shrink-0 rounded-[2px_4px_4px_2px] border border-ink/10"
                            style={{ backgroundColor: book.coverHex }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-editorial text-sm font-semibold text-ink">
                              <HighlightedTitle text={book.title} query={searchQuery} />
                            </span>
                            <span className="block truncate text-xs text-stone-readable">
                              {book.author?.name ?? 'AVENLEAF Press'} ·{' '}
                              {book.category?.name ?? 'Monograph'}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-xs font-medium text-ink">
                            {formatMoneyMinor(book.priceMinor, book.currency, {
                              freeLabel: 'Free',
                            })}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-4 text-sm text-stone-readable">
                    No matching monographs found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
                <div className="border-t border-paper-border bg-paper/75 px-3.5 py-2">
                  <Link
                    href={
                      searchQuery.trim()
                        ? `/search?q=${encodeURIComponent(searchQuery.trim())}`
                        : '/search'
                    }
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between text-xs font-medium text-forest hover:underline"
                  >
                    <span>
                      {searchQuery.trim()
                        ? `Browse all catalog matches for "${searchQuery.trim()}"`
                        : 'Open full catalog search'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {/* Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter editions by discipline"
            className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full border border-paper-border bg-paper/85 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={cn(
                'min-h-9 shrink-0 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer',
                activeCategory === 'all'
                  ? 'bg-ink text-white'
                  : 'text-stone-readable hover:bg-paper-muted hover:text-ink',
              )}
            >
              All
            </button>
            {categories.slice(0, 6).map((cat) => {
              const selected = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setActiveCategory((prev) => (prev === cat.slug ? 'all' : cat.slug))
                  }
                  className={cn(
                    'min-h-9 shrink-0 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? 'bg-forest text-white'
                      : 'text-stone-readable hover:bg-paper-muted hover:text-ink',
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Centered Statement Inside the Orbit (Transitions upward cleanly in Grid View) */}
        <div
          className={cn(
            'pointer-events-none relative z-20 mx-auto flex max-w-xl flex-col items-center text-center',
            !prefersReducedMotion &&
              'md:transition-transform md:duration-500 md:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
            !prefersReducedMotion && viewMode === 'orbit' && 'md:my-auto md:py-8',
            !prefersReducedMotion && viewMode === 'grid' && 'md:mt-3 md:mb-auto md:pb-2',
          )}
        >
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-forest">AVENLEAF</p>
          <h1
            className={cn(
              'mt-2 font-editorial text-4xl font-medium leading-[1.03] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[3.5rem]',
              viewMode === 'grid' && !prefersReducedMotion && 'md:text-4xl lg:text-4xl',
            )}
          >
            Knowledge Without Limits.
          </h1>
          <p
            className={cn(
              'mt-3 max-w-md text-sm leading-relaxed text-stone-readable sm:text-base',
              viewMode === 'grid' && !prefersReducedMotion && 'md:hidden',
            )}
          >
            Tactile digital monographs in systems engineering, PostgreSQL internals, application
            security, and spatial web craft.
          </p>
          <div className="pointer-events-auto mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/books">
                Browse All Editions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className={cn(viewMode === 'grid' && !prefersReducedMotion && 'md:hidden')}
            >
              <Link href="/bundles">Learning Bundles</Link>
            </Button>
          </div>
        </div>

        {/* Desktop 3D Orbit / Morphing Grid Layer */}
        {isDesktopInteractive ? (
          <div
            aria-label="Interactive 3D edition showcase"
            className="pointer-events-none absolute inset-0 z-10 max-md:hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {stageBooks.map((book, idx) => {
              const seed = initialSeedPositions[idx];
              const halfW = defaultDims.width * 0.5;
              const halfH = defaultDims.height * 0.5;
              const initialTransform = seed
                ? `translate3d(${(seed.x - halfW).toFixed(2)}px, ${(seed.y - halfH).toFixed(2)}px, ${seed.z.toFixed(2)}px) rotateZ(${seed.rz.toFixed(2)}deg) rotateX(${seed.rx.toFixed(2)}deg) rotateY(${seed.ry.toFixed(2)}deg) scale(${seed.scale.toFixed(4)})`
                : 'translate3d(0px, 0px, 0px)';
              const isMatch = activeCategory !== 'all' && book.category?.slug === activeCategory;
              const isDimmed = activeCategory !== 'all' && book.category?.slug !== activeCategory;

              return (
                <Book3D
                  key={book.id}
                  book={book}
                  width={defaultDims.width}
                  height={defaultDims.height}
                  depth={defaultDims.depth}
                  isFocused={focusedBook?.id === book.id}
                  isHighlighted={isMatch}
                  isDimmed={isDimmed}
                  interactiveMode="orbit-stage"
                  onSelect={openBookFocus}
                  buttonRef={(el) => {
                    bookButtonRefs.current[idx] = el;
                  }}
                  onPointerEnter={() => {
                    physicsRef.current.hoveredIndex = idx;
                    setHoveredBook(book);
                    runLoopRef.current?.();
                  }}
                  onPointerLeave={() => {
                    if (physicsRef.current.hoveredIndex === idx) {
                      physicsRef.current.hoveredIndex = -1;
                      setHoveredBook(null);
                      runLoopRef.current?.();
                    }
                  }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    const rect = stageRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    const rt = physicsRef.current;
                    rt.dragBookIndex = idx;
                    startDrag(
                      rt.bookDrag,
                      event.clientX - rect.left,
                      event.clientY - rect.top,
                      performance.now(),
                    );
                    runLoopRef.current?.();
                  }}
                  onPointerMove={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    if (rect.width <= 0 || rect.height <= 0) return;
                    const gx = clampNumber(
                      ((event.clientX - rect.left) / rect.width) * 100,
                      0,
                      100,
                    );
                    const gy = clampNumber(
                      ((event.clientY - rect.top) / rect.height) * 100,
                      0,
                      100,
                    );
                    event.currentTarget.style.setProperty('--glint-x', `${gx.toFixed(1)}%`);
                    event.currentTarget.style.setProperty('--glint-y', `${gy.toFixed(1)}%`);
                  }}
                  className="pointer-events-auto absolute left-0 top-0"
                  style={{
                    transform: initialTransform,
                    zIndex: Math.round(120 + (seed?.z ?? 0)),
                  }}
                />
              );
            })}
          </div>
        ) : null}

        {/* Mobile <768px & prefers-reduced-motion calm 2-column / responsive editorial shelf */}
        <div
          className={cn(
            'relative z-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
            !prefersReducedMotion && 'md:hidden',
          )}
        >
          {calmShelfBooks.map((book) => {
            const authorName = book.author?.name ?? 'AVENLEAF Press';
            return (
              <div
                key={book.id}
                className="flex flex-col items-center rounded-2xl border border-paper-border bg-paper-elevated p-3.5 text-center"
              >
                <button
                  type="button"
                  aria-label={`Inspect ${book.title} by ${authorName}`}
                  aria-pressed={focusedBook?.id === book.id}
                  onClick={() => openBookFocus(book)}
                  className="group relative my-1.5 h-[157px] w-[118px] cursor-pointer overflow-hidden rounded-[3px_7px_7px_3px] border border-ink/15 shadow-md transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
                  style={{ backgroundColor: book.coverHex }}
                >
                  {book.coverImagePath ? (
                    <img
                      src={book.coverImagePath}
                      alt=""
                      width={118}
                      height={157}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full flex-col justify-between p-2.5 text-left text-[#F7F4EC]">
                      <span className="font-mono text-[8px] uppercase tracking-wider opacity-85">
                        {book.category?.name ?? 'Edition'}
                      </span>
                      <span className="font-editorial text-xs font-semibold leading-snug">
                        {book.title}
                      </span>
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/25 to-transparent"
                  />
                </button>
                <p className="mt-2 line-clamp-2 font-editorial text-sm font-semibold leading-snug text-ink">
                  {book.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-stone-readable">{authorName}</p>
                <span className="mt-1.5 font-mono text-xs font-semibold text-forest">
                  {formatMoneyMinor(book.priceMinor, book.currency, { freeLabel: 'Free' })}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Frosted Command Dock: Hover Readout + Shuffle Trigger + Orbit/Grid Toggle */}
        <div className="relative z-30 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="hidden min-h-10 items-center gap-2 rounded-full border border-paper-border bg-paper/85 px-3.5 text-xs text-stone-readable backdrop-blur-md md:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <span className="max-w-[28ch] truncate font-mono">
              {hoveredBook
                ? `${hoveredBook.title} · ${hoveredBook.author?.name ?? 'AVENLEAF'}`
                : `${stageBooks.length} featured editions · Click or drag any volume`}
            </span>
          </div>

          <div className="mx-auto flex items-center gap-2 md:mx-0">
            {!prefersReducedMotion ? (
              <div className="hidden items-center gap-2 md:flex">
                <button
                  type="button"
                  onClick={handleShuffle}
                  aria-label="Shuffle orbiting books"
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-paper-border bg-paper/85 px-4 text-xs font-medium text-ink shadow-xs backdrop-blur-md transition-colors hover:border-forest hover:bg-paper-elevated cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-4 -rotate-6 rounded-[2px_3px_3px_2px] border border-ink/20 transition-colors duration-500"
                    style={{
                      backgroundColor: activeMiniBook?.coverHex ?? '#0B3D25',
                      boxShadow: `inset 2px 0 0 ${activeMiniBook?.spineHex ?? '#072918'}`,
                    }}
                  />
                  <span>Shuffle</span>
                </button>

                <div
                  role="group"
                  aria-label="Hero showcase layout"
                  className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper/85 p-1 backdrop-blur-md"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === 'orbit'}
                    onClick={() => handleToggleView('orbit')}
                    className={cn(
                      'inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer',
                      viewMode === 'orbit'
                        ? 'bg-ink text-white'
                        : 'text-stone-readable hover:text-ink',
                    )}
                  >
                    <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Orbit</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'grid'}
                    onClick={() => handleToggleView('grid')}
                    className={cn(
                      'inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer',
                      viewMode === 'grid'
                        ? 'bg-ink text-white'
                        : 'text-stone-readable hover:text-ink',
                    )}
                  >
                    <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Grid</span>
                  </button>
                </div>
              </div>
            ) : null}

            <p
              className={cn(
                'font-mono text-xs text-stone-readable',
                !prefersReducedMotion && 'md:hidden',
              )}
            >
              {calmShelfBooks.length} curated editions · Tap any cover to inspect
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Book Focus View Modal */}
      <Dialog open={focusedBook !== null} onOpenChange={(open) => !open && closeBookFocus()}>
        <DialogContent className="w-[min(95vw,56rem)] overflow-hidden p-0">
          {focusedBook ? (
            <div className="grid md:grid-cols-12">
              {/* Left Exhibition Stage with Animated Hardcover Opening */}
              <div className="relative flex flex-col items-center justify-center bg-paper-muted/75 px-6 py-10 md:col-span-5 md:border-r md:border-paper-border">
                <div
                  className="flex min-h-[280px] w-full items-center justify-center"
                  style={{ perspective: '1300px', perspectiveOrigin: '50% 45%' }}
                >
                  <div
                    className={cn(
                      'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
                      focusCoverOpen ? 'translate-x-10 sm:translate-x-14' : 'translate-x-0',
                    )}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <Book3D
                      book={focusedBook}
                      width={176}
                      height={235}
                      depth={24}
                      isFocused={focusCoverOpen}
                      interactiveMode="static-card"
                      onSelect={() => setFocusCoverOpen((prev) => !prev)}
                      style={{
                        transform: focusCoverOpen
                          ? 'rotateY(10deg) rotateX(3deg)'
                          : 'rotateY(14deg) rotateX(4deg)',
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous edition"
                    onClick={() => stepFocusedBook(-1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-elevated text-ink hover:bg-paper cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={focusCoverOpen}
                    onClick={() => setFocusCoverOpen((prev) => !prev)}
                    className="inline-flex min-h-10 items-center rounded-full border border-paper-border bg-paper-elevated px-4 text-xs font-medium text-ink hover:border-forest cursor-pointer"
                  >
                    {focusCoverOpen ? 'Close Cover' : 'Open Cover'}
                  </button>
                  <button
                    type="button"
                    aria-label="Next edition"
                    onClick={() => stepFocusedBook(1)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-elevated text-ink hover:bg-paper cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                {focusedIdx >= 0 ? (
                  <p className="mt-2 font-mono text-[11px] text-stone-readable">
                    Edition {focusedIdx + 1} of {focusableCatalog.length}
                  </p>
                ) : null}
              </div>

              {/* Right Details & Actions */}
              <div className="flex flex-col justify-between gap-5 p-6 sm:p-8 md:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2 pr-10">
                    <Badge variant="default">
                      {focusedBook.category?.name ?? 'Technical Monograph'}
                    </Badge>
                    <Badge variant="outline">{formatDifficulty(focusedBook.difficulty)}</Badge>
                    {focusedBook.isNewRelease ? <Badge variant="dark">New Edition</Badge> : null}
                  </div>

                  <DialogTitle className="mt-3 text-2xl sm:text-3xl leading-tight">
                    {focusedBook.title}
                  </DialogTitle>
                  {focusedBook.subtitle ? (
                    <p className="mt-1 text-sm font-medium text-forest">{focusedBook.subtitle}</p>
                  ) : null}
                  <DialogDescription className="mt-2">
                    By {focusedBook.author?.name ?? 'AVENLEAF Editorial Press'}
                    {focusedBook.author?.role_title ? ` · ${focusedBook.author.role_title}` : ''}
                  </DialogDescription>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-paper-border bg-paper px-3.5 py-2.5 text-center font-mono text-xs">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-stone-readable">
                        Length
                      </span>
                      <span className="font-semibold text-ink">{focusedBook.pageCount} pages</span>
                    </div>
                    <div className="border-x border-paper-border">
                      <span className="block text-[10px] uppercase tracking-wider text-stone-readable">
                        Format
                      </span>
                      <span className="font-semibold text-ink">{focusedBook.fileFormat}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-stone-readable">
                        Language
                      </span>
                      <span className="font-semibold text-ink">{focusedBook.language}</span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-stone-readable">
                    {focusedBook.shortDescription}
                  </p>
                </div>

                <div className="space-y-4 border-t border-paper-border pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-2xl font-semibold text-ink">
                        {formatMoneyMinor(focusedBook.priceMinor, focusedBook.currency, {
                          freeLabel: 'Free',
                        })}
                      </span>
                      {focusedBook.compareAtMinor &&
                      focusedBook.compareAtMinor > focusedBook.priceMinor ? (
                        <span className="font-mono text-sm text-stone-readable line-through">
                          {formatMoneyMinor(focusedBook.compareAtMinor, focusedBook.currency)}
                        </span>
                      ) : null}
                    </div>
                    {focusedDiscount ? (
                      <Badge variant="default">Save {focusedDiscount}%</Badge>
                    ) : null}
                  </div>

                  {cartNotice ? (
                    <div
                      role="status"
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs',
                        cartNotice.tone === 'success' && 'border-forest/25 bg-sage/60 text-forest',
                        cartNotice.tone === 'auth' && 'border-paper-border bg-paper text-ink',
                        cartNotice.tone === 'error' && 'border-red-800/25 bg-red-50 text-red-900',
                      )}
                    >
                      <span>{cartNotice.message}</span>
                      {cartNotice.tone === 'auth' ? (
                        <Link
                          href={`/login?next=${encodeURIComponent(`/books/${focusedBook.slug}`)}`}
                          className="font-semibold text-forest underline underline-offset-4"
                        >
                          Sign In →
                        </Link>
                      ) : cartNotice.tone === 'success' ? (
                        <Link
                          href="/cart"
                          className="font-semibold text-forest underline underline-offset-4"
                        >
                          View Cart →
                        </Link>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                    <Button
                      type="button"
                      disabled={cartLoading}
                      onClick={() => handleAddToCart(focusedBook)}
                      className="flex-1"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>{cartLoading ? 'Adding...' : 'Add to Cart'}</span>
                    </Button>
                    <Button asChild variant="secondary" className="flex-1">
                      <Link href={`/books/${focusedBook.slug}/preview`}>
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        <span>Read Sample Chapter</span>
                      </Link>
                    </Button>
                  </div>

                  <Link
                    href={`/books/${focusedBook.slug}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-paper-border bg-paper px-4 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest"
                  >
                    <span>Inspect Full Details</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
