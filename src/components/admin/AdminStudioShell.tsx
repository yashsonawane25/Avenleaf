'use client';

import {
  Activity,
  Award,
  BookOpen,
  Compass,
  FileText,
  FolderOpen,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Palette,
  Plug,
  ReceiptText,
  Scale,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

const NAV_GROUPS = [
  {
    label: 'Studio',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/books', label: 'Books & PDFs', icon: BookOpen },
      { href: '/admin/blog', label: 'Blog CMS', icon: FileText },
      { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
      { href: '/admin/collections', label: 'Collections', icon: Layers },
      { href: '/admin/bundles', label: 'Bundles', icon: Layers },
      { href: '/admin/roadmaps', label: 'Roadmaps', icon: Compass },
    ],
  },
  {
    label: 'Commerce & Readers',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: ReceiptText },
      { href: '/admin/customers', label: 'Customers', icon: Users },
      { href: '/admin/entitlements', label: 'Entitlements', icon: KeyRound },
      { href: '/admin/coupons', label: 'Coupons', icon: Tag },
      { href: '/admin/refunds', label: 'Refunds', icon: ReceiptText },
      { href: '/admin/reviews', label: 'Reviews', icon: Star },
      { href: '/admin/certificates', label: 'Certificates', icon: Award },
    ],
  },
  {
    label: 'Operations & Trust',
    items: [
      { href: '/admin/emails', label: 'Email Logs', icon: Mail },
      { href: '/admin/newsletter', label: 'Newsletter', icon: Mail },
      { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
      { href: '/admin/content', label: 'Site Content', icon: Palette },
      { href: '/admin/policies', label: 'Policies', icon: Scale },
      { href: '/admin/branding', label: 'Branding', icon: Palette },
      { href: '/admin/integrations', label: 'Integrations', icon: Plug },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
      { href: '/admin/security', label: 'Security & MFA', icon: ShieldCheck },
      { href: '/admin/audit', label: 'Audit Logs', icon: Activity },
    ],
  },
];

export function AdminStudioShell({
  staffEmail,
  roles,
  currentAal,
  children,
}: {
  staffEmail: string;
  roles: string[];
  currentAal: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <div className="paper-grain-surface flex min-h-dvh">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-paper-border bg-paper-elevated p-4 transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          <AvenleafLogo href="/admin" subtitle="Studio Portal" />
          <button
            type="button"
            aria-label="Close studio sidebar"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper-border lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Admin Studio navigation" className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-readable">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'flex min-h-9 items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium transition-colors',
                      active
                        ? 'bg-forest text-white'
                        : 'text-ink/85 hover:bg-paper-muted hover:text-ink',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-paper-border bg-paper/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open studio navigation"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-elevated lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{roles.join(', ')}</Badge>
              <Badge variant={currentAal === 'aal2' ? 'default' : 'dark'}>
                {currentAal === 'aal2' ? 'MFA aal2 Verified' : 'MFA Setup Required'}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-xs text-stone-readable md:inline">
              {staffEmail}
            </span>
            <Link
              href="/"
              className="inline-flex min-h-9 items-center rounded-full border border-paper-border bg-paper-elevated px-3 text-xs font-medium text-ink hover:border-forest"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-paper-border bg-paper-elevated px-3 text-xs font-medium text-stone-readable hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
