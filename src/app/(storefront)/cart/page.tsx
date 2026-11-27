import type { Metadata } from 'next';
import Link from 'next/link';
import { CartClient } from '@/components/commerce/CartClient';
import { PageIntro } from '@/components/editorial/PageIntro';
import { getOptionalUser } from '@/lib/auth/guards';
import { getHydratedCart } from '@/lib/queries/customer';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review your selected AVENLEAF digital editions and learning bundles.',
};

export default async function CartPage() {
  const user = await getOptionalUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <PageIntro
          eyebrow="Shopping Cart"
          title="Sign in to view your cart"
          description="Your selected editions and bundle savings sync automatically across sessions once signed in."
        />
        <div className="rounded-3xl border border-paper-border bg-paper-elevated p-8 text-center space-y-4">
          <p className="text-sm text-stone-readable">
            Create an account or sign in to save items, apply discount codes, and unlock your
            library.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/login?next=/cart"
              className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
            >
              Sign In
            </Link>
            <Link
              href="/books"
              className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink"
            >
              Browse Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const cart = await getHydratedCart(supabase, user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Shopping Bag"
        title="Your Cart"
        description="Review selected editions before instant digital fulfillment."
        backHref="/books"
        backLabel="Continue Browsing"
      />
      <CartClient initialCart={cart} />
    </div>
  );
}
