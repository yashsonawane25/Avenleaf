import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutClient } from '@/components/commerce/CheckoutClient';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireVerifiedCustomer } from '@/lib/auth/guards';
import { getHydratedCart } from '@/lib/queries/customer';
import { getCommerceModeSetting } from '@/lib/queries/storefront';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Verified digital checkout and sandbox library fulfillment.',
};

export default async function CheckoutPage() {
  const user = await requireVerifiedCustomer('/checkout');
  const [supabase, commerceMode] = await Promise.all([createClient(), getCommerceModeSetting()]);
  const cart = await getHydratedCart(supabase, user.id);

  if (cart.items.length === 0) {
    redirect('/cart');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Secure Checkout"
        title="Complete Your Order"
        description="Server-verified pricing, coupon validation, and instant library fulfillment."
        backHref="/cart"
        backLabel="Back to Cart"
      />
      <CheckoutClient
        cart={cart}
        customerEmail={user.email ?? ''}
        salesEnabled={commerceMode.salesEnabled}
        notice={commerceMode.notice}
      />
    </div>
  );
}
