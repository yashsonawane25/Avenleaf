import type { ReactNode } from 'react';
import { StorefrontFooter } from '@/components/layout/StorefrontFooter';
import { StorefrontHeader } from '@/components/layout/StorefrontHeader';
import { getOptionalUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const user = await getOptionalUser();
  let cartCount = 0;

  if (user) {
    const supabase = await createClient();
    const { count } = await supabase
      .from('cart_items')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);
    cartCount = count ?? 0;
  }

  return (
    <div className="paper-grain-surface flex min-h-dvh flex-col">
      <StorefrontHeader userEmail={user?.email ?? null} cartCount={cartCount} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <StorefrontFooter />
    </div>
  );
}
