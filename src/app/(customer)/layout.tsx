import type { ReactNode } from 'react';
import { CustomerPortalNav } from '@/components/layout/CustomerPortalNav';
import { requireAuthenticatedUser } from '@/lib/auth/guards';

export default async function CustomerPortalLayout({ children }: { children: ReactNode }) {
  const user = await requireAuthenticatedUser('/library');

  return (
    <div className="paper-grain-surface flex min-h-dvh flex-col">
      <CustomerPortalNav userEmail={user.email ?? 'Reader'} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  );
}
