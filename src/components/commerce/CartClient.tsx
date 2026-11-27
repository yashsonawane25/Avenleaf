'use client';

import { ArrowRight, Layers, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyShelfState } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { HydratedCart } from '@/lib/queries/customer';
import { formatMoneyMinor } from '@/lib/utils/currency';

export function CartClient({ initialCart }: { initialCart: HydratedCart }) {
  const [cart, setCart] = useState(initialCart);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleRemove(itemId: string) {
    setRemovingId(itemId);
    try {
      const response = await fetch(`/api/cart?id=${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
      });
      const data = (await response.json()) as { cart?: HydratedCart; error?: string };
      if (!response.ok || !data.cart) {
        toast.error(data.error ?? 'Could not remove item.');
        return;
      }
      setCart(data.cart);
      toast.success('Removed from cart.');
    } catch {
      toast.error('Network error while updating cart.');
    } finally {
      setRemovingId(null);
    }
  }

  if (cart.items.length === 0) {
    return (
      <EmptyShelfState
        eyebrow="Shopping Bag"
        title="Your reading cart is empty"
        description="Explore digital monographs, multi-book bundles, or curated editorial collections."
        actionHref="/books"
        actionLabel="Browse Editions"
        secondaryHref="/bundles"
        secondaryLabel="View Bundles"
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8 space-y-4">
        {cart.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-4 rounded-2xl border border-paper-border bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div
                className="h-20 w-14 shrink-0 overflow-hidden rounded-lg border border-paper-border"
                style={{ backgroundColor: item.coverHex }}
              >
                {item.coverImagePath ? (
                  <img
                    src={item.coverImagePath}
                    alt=""
                    width={56}
                    height={80}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.kind === 'bundle' ? 'default' : 'outline'}>
                    {item.kind === 'bundle' ? (
                      <>
                        <Layers className="mr-1 h-3 w-3" aria-hidden="true" />
                        Bundle ({item.includedBookCount} books)
                      </>
                    ) : (
                      'Digital Edition'
                    )}
                  </Badge>
                </div>
                <Link
                  href={item.kind === 'bundle' ? `/bundles/${item.slug}` : `/books/${item.slug}`}
                  className="block font-editorial text-lg font-semibold text-ink hover:text-forest"
                >
                  {item.title}
                </Link>
                {item.subtitle ? (
                  <p className="text-xs text-stone-readable">{item.subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="font-mono text-base font-semibold text-ink">
                {formatMoneyMinor(item.priceMinor, item.currency, { freeLabel: 'Free' })}
              </span>
              <button
                type="button"
                aria-label={`Remove ${item.title} from cart`}
                disabled={removingId === item.id}
                onClick={() => handleRemove(item.id)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border text-stone-readable transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <aside className="lg:col-span-4 rounded-3xl border border-paper-border bg-paper-elevated p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">Order Summary</h2>
          <ShoppingBag className="h-4 w-4 text-forest" aria-hidden="true" />
        </div>

        <dl className="space-y-2 border-y border-paper-border py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-readable">Items ({cart.items.length})</dt>
            <dd className="font-mono">
              {formatMoneyMinor(cart.totals.subtotalMinor, cart.currency)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-stone-readable">Digital Delivery</dt>
            <dd className="font-mono text-forest">Instant</dd>
          </div>
        </dl>

        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-ink">Subtotal</span>
          <span className="font-mono text-xl font-semibold text-ink">
            {formatMoneyMinor(cart.totals.totalMinor, cart.currency, { freeLabel: 'Free' })}
          </span>
        </div>

        <Button asChild className="w-full">
          <Link href="/checkout">
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>

        <p className="text-xs leading-relaxed text-stone-readable">
          Coupons and sandbox verification run cleanly at checkout.
        </p>
      </aside>
    </div>
  );
}
