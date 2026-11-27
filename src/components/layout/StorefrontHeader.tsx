'use client';

import { BookOpen, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';
import { cn } from '@/lib/utils/cn';

const NAV_LINKS = [
  { href: '/books', label: 'Books' },
  { href: '/collections', label: 'Collections' },
  { href: '/bundles', label: 'Bundles' },
  { href: '/roadmaps', label: 'Roadmaps' },
  { href: '/blog', label: 'Journal' },
];

export function StorefrontHeader({
  userEmail,
  cartCount = 0,
}: {
  userEmail?: string | null;
  cartCount?: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-paper-border/80 bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <AvenleafLogo href="/" />

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-sage text-forest'
                    : 'text-stone-readable hover:bg-paper-muted hover:text-ink',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search books and topics"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-paper-border bg-paper-elevated px-3.5 text-xs font-medium text-stone-readable transition-colors hover:border-stone/50 hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-paper-border bg-paper px-1.5 py-0.5 font-mono text-[10px] text-stone-readable lg:inline">
              /
            </kbd>
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping cart${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-elevated text-ink transition-colors hover:bg-paper-muted"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1 font-mono text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>

          {userEmail ? (
            <Link
              href="/library"
              className="hidden min-h-10 items-center gap-1.5 rounded-full bg-forest px-4 text-xs font-medium text-white transition-colors hover:bg-forest-hover sm:inline-flex"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>My Library</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden min-h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-white transition-colors hover:bg-forest sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-elevated text-ink md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-paper-border bg-paper-elevated px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-ink hover:bg-paper-muted"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-paper-border pt-3">
              <Link
                href={userEmail ? '/library' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full bg-forest text-sm font-medium text-white"
              >
                {userEmail ? 'My Library' : 'Sign In'}
              </Link>
              <Link
                href={userEmail ? '/account' : '/register'}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-paper-border bg-paper text-sm font-medium text-ink"
              >
                {userEmail ? 'Account' : 'Create Account'}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
