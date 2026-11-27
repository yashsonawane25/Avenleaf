'use client';

import Link from 'next/link';
import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function StorefrontFooter() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const payload = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? 'Could not subscribe right now.');
      } else {
        toast.success(payload.message ?? 'Subscribed to AVENLEAF dispatches.');
        setEmail('');
      }
    } catch {
      toast.error('Network error while subscribing.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="border-t border-paper-border bg-paper-elevated/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <AvenleafLogo href="/" subtitle="Knowledge Without Limits." />
            <p className="max-w-md text-sm leading-relaxed text-stone-readable">
              Independent editorial press publishing focused technical monographs, interactive
              architecture handbooks, and guided study roadmaps.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper px-3 py-1.5 text-xs text-stone-readable">
              <span className="h-2 w-2 rounded-full bg-forest" />
              <span>Pre-launch sandbox mode · INR pricing · Instant watermarked PDF access</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-widest text-stone-readable">
                Catalogue
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/books" className="hover:text-forest">
                    All Editions
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="hover:text-forest">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="hover:text-forest">
                    Collections
                  </Link>
                </li>
                <li>
                  <Link href="/bundles" className="hover:text-forest">
                    Bundles
                  </Link>
                </li>
                <li>
                  <Link href="/roadmaps" className="hover:text-forest">
                    Roadmaps
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-widest text-stone-readable">
                Press
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/blog" className="hover:text-forest">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-forest">
                    About Press
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-forest">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-forest">
                    Support
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-widest text-stone-readable">
                Policies
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/legal/privacy" className="hover:text-forest">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="hover:text-forest">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/legal/refund" className="hover:text-forest">
                    Refunds
                  </Link>
                </li>
                <li>
                  <Link href="/legal/license" className="hover:text-forest">
                    Licensing
                  </Link>
                </li>
                <li>
                  <Link href="/legal/shipping" className="hover:text-forest">
                    Delivery
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-mono text-xs uppercase tracking-widest text-stone-readable">
              Editorial Dispatch
            </h4>
            <p className="text-sm text-stone-readable">
              Occasional release notes when new monographs and roadmaps ship. Zero spam.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for AVENLEAF newsletter
              </label>
              <Input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
              />
              <Button type="submit" disabled={submitting} size="sm" className="w-full">
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-paper-border pt-6 text-xs text-stone-readable sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AVENLEAF Digital Press. Knowledge Without Limits.</p>
          <div className="flex items-center gap-5">
            <Link href="/library" className="hover:text-ink">
              Reader Portal
            </Link>
            <Link href="/admin/login" className="hover:text-ink">
              Studio Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
