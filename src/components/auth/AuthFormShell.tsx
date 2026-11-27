import Link from 'next/link';
import type { ReactNode } from 'react';
import { AvenleafLogo } from '@/components/brand/AvenleafLogo';
import { Input } from '@/components/ui/input';

export function AuthEmailField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-medium text-ink">
        Email Address
      </label>
      <Input
        id={id}
        type="email"
        autoComplete="email"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="you@domain.com"
      />
    </div>
  );
}

export function AuthPasswordField({
  id,
  label = 'Password',
  autoComplete,
  value,
  onChange,
  placeholder = '••••••••',
  minLength,
}: {
  id: string;
  label?: string;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-medium text-ink">
        {label}
      </label>
      <Input
        id={id}
        type="password"
        autoComplete={autoComplete}
        minLength={minLength}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function AuthFormShell({
  eyebrow,
  title,
  description,
  errorMessage,
  statusMessage,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  errorMessage?: string | null;
  statusMessage?: string | null;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="w-full max-w-md space-y-6 rounded-3xl border border-paper-border bg-paper-elevated p-7 sm:p-9 shadow-xs">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <AvenleafLogo href="/" />
          <Link href="/" className="text-xs font-medium text-stone-readable hover:text-forest">
            ← Back to Store
          </Link>
        </div>
        <div className="space-y-1.5 pt-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-forest">{eyebrow}</p>
          <h1 className="font-editorial text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-stone-readable">{description}</p>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-800/25 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900"
        >
          {errorMessage}
        </div>
      ) : null}

      {statusMessage ? (
        <div
          role="status"
          className="rounded-xl border border-forest/25 bg-sage/55 px-4 py-3 text-xs leading-relaxed text-forest"
        >
          {statusMessage}
        </div>
      ) : null}

      {children}

      {footer ? (
        <div className="border-t border-paper-border pt-4 text-xs text-stone-readable">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
