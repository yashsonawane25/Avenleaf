import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

export function AvenleafLogo({
  href = '/',
  subtitle,
  className,
}: {
  href?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest rounded-md',
        className,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        className="h-7 w-7 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <rect x="2" y="4" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M18 4V32" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7 12C11 11 14 12.5 16 14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M20 14C22 12.5 25 11 29 12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="24.5" cy="22" r="2.5" fill="#0B3D25" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-editorial text-lg font-bold tracking-tight">AVENLEAF</span>
        {subtitle ? (
          <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-readable">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
