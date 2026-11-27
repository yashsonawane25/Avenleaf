import Link from 'next/link';
import type { ReactNode } from 'react';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';

export function StatusScreen({
  code,
  title,
  description,
  primaryHref = '/',
  primaryLabel = 'Return Home',
  secondaryAction,
}: {
  code: string;
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryAction?: ReactNode;
}) {
  return (
    <main className="paper-grain-surface flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-paper-border bg-paper-elevated p-8 sm:p-10 text-center space-y-5 shadow-xs">
        <div className="flex justify-center">
          <AvenleafLogo href="/" />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-forest">{code}</p>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="text-sm leading-relaxed text-stone-readable">{description}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={primaryHref}
            className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
          >
            {primaryLabel}
          </Link>
          {secondaryAction}
        </div>
      </div>
    </main>
  );
}
