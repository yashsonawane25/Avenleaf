'use client';

import {
  Award,
  BookOpen,
  Download,
  FolderKanban,
  Heart,
  LogOut,
  NotebookPen,
  ReceiptText,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';
import { cn } from '@/lib/utils/cn';

const PORTAL_NAV = [
  { href: '/library', label: 'Library', icon: BookOpen },
  { href: '/downloads', label: 'Downloads', icon: Download },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/orders', label: 'Orders', icon: ReceiptText },
  { href: '/account/notes', label: 'Notes', icon: NotebookPen },
  { href: '/account/collections', label: 'Shelves', icon: FolderKanban },
  { href: '/certificates', label: 'Certificates', icon: Award },
  { href: '/account', label: 'Account', icon: User },
];

export function CustomerPortalNav({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/');
    router.refresh();
  }

  return (
    <header className="border-b border-paper-border bg-paper-elevated">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <AvenleafLogo href="/" subtitle="Reader Portal" />
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-stone-readable sm:inline">
            {userEmail}
          </span>
          <Link
            href="/cart"
            className="inline-flex min-h-9 items-center rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-ink hover:border-forest"
          >
            Cart
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3.5 text-xs font-medium text-stone-readable hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Customer portal navigation"
        className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8"
      >
        {PORTAL_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/account'
              ? pathname === '/account'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors',
                active
                  ? 'bg-forest text-white'
                  : 'text-stone-readable hover:bg-paper-muted hover:text-ink',
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
