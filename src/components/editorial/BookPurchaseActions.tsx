'use client';

import { ArrowUpRight, BookOpen, Check, Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface BookPurchaseActionsProps {
  bookId?: string | undefined;
  bundleId?: string | undefined;
  title: string;
  isOwned?: boolean | undefined;
  initialWishlisted?: boolean | undefined;
  salesEnabled?: boolean | undefined;
  compact?: boolean | undefined;
  className?: string | undefined;
}

function extractApiMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record['message'] === 'string') {
    return record['message'];
  }
  const err = record['error'];
  if (typeof err === 'string') {
    return err;
  }
  if (err && typeof err === 'object') {
    const nested = err as Record<string, unknown>;
    if (typeof nested['message'] === 'string') {
      return nested['message'];
    }
  }
  return fallback;
}

function extractWishlistedFlag(payload: unknown): boolean | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record['wishlisted'] === 'boolean') {
    return record['wishlisted'];
  }
  const data = record['data'];
  if (data && typeof data === 'object') {
    const nested = data as Record<string, unknown>;
    if (typeof nested['wishlisted'] === 'boolean') {
      return nested['wishlisted'];
    }
  }
  return null;
}

export function BookPurchaseActions({
  bookId,
  bundleId,
  title,
  isOwned = false,
  initialWishlisted = false,
  salesEnabled = false,
  compact = false,
  className,
}: BookPurchaseActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pendingAction, setPendingAction] = useState<'cart' | 'buy' | 'wishlist' | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);

  function redirectToLogin(reason: string) {
    toast.info(reason);
    const nextUrl = pathname || '/books';
    router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  async function handleAddToCart(proceedToCheckout: boolean) {
    const body = bookId ? { bookId } : bundleId ? { bundleId } : null;
    if (!body) {
      return;
    }

    setPendingAction(proceedToCheckout ? 'buy' : 'cart');
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.status === 401) {
        redirectToLogin('Sign in to add editions to your cart.');
        return;
      }

      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = extractApiMessage(payload, 'Unable to update your cart.');
        if (proceedToCheckout && response.status === 409) {
          toast.info(message);
          router.push('/checkout');
          return;
        }
        toast.error(message);
        return;
      }

      setAddedToCart(true);
      router.refresh();

      if (proceedToCheckout) {
        toast.success(`${title} added — opening sandbox checkout.`);
        router.push('/checkout');
      } else {
        toast.success(`${title} added to your cart.`);
      }
    } catch {
      toast.error('Network error while updating your cart.');
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSaveToWishlist() {
    if (!bookId) {
      return;
    }

    setPendingAction('wishlist');
    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId }),
      });

      if (response.status === 401) {
        redirectToLogin('Sign in to save editions to your wishlist.');
        return;
      }

      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(extractApiMessage(payload, 'Could not update your wishlist.'));
        return;
      }

      const explicitFlag = extractWishlistedFlag(payload);
      const nextState = explicitFlag ?? !wishlisted;
      setWishlisted(nextState);
      toast.success(
        nextState ? `${title} saved to your wishlist.` : `${title} removed from your wishlist.`,
      );
    } catch {
      toast.error('Network error while saving to your wishlist.');
    } finally {
      setPendingAction(null);
    }
  }

  if (isOwned && bookId) {
    return (
      <div className={cn('flex flex-wrap items-center gap-3', className)}>
        <Badge variant="default" className="gap-1.5 px-3 py-1.5 text-xs">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>In Your Library</span>
        </Badge>
        <Button asChild size={compact ? 'sm' : 'default'}>
          <Link href={`/reader/${bookId}`}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Open in Reader</span>
          </Link>
        </Button>
        {!compact ? (
          <Button asChild variant="outline">
            <Link href="/library">View Library</Link>
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      <Button
        type="button"
        size={compact ? 'sm' : 'default'}
        disabled={pendingAction !== null}
        onClick={() => void handleAddToCart(true)}
      >
        <span>
          {pendingAction === 'buy'
            ? 'Preparing...'
            : salesEnabled
              ? 'Proceed to Checkout'
              : 'Buy in Sandbox'}
        </span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="secondary"
        size={compact ? 'sm' : 'default'}
        disabled={pendingAction !== null}
        onClick={() => void handleAddToCart(false)}
      >
        {addedToCart ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {pendingAction === 'cart' ? 'Adding...' : addedToCart ? 'Added to Cart' : 'Add to Cart'}
        </span>
      </Button>

      {bookId ? (
        <Button
          type="button"
          variant="outline"
          size={compact ? 'sm' : 'default'}
          aria-pressed={wishlisted}
          disabled={pendingAction !== null}
          onClick={() => void handleSaveToWishlist()}
        >
          <Heart className={cn('h-4 w-4', wishlisted && 'fill-forest text-forest')} />
          <span>
            {pendingAction === 'wishlist'
              ? 'Saving...'
              : wishlisted
                ? 'Saved to Wishlist'
                : 'Save to Wishlist'}
          </span>
        </Button>
      ) : null}
    </div>
  );
}
