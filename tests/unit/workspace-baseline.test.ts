import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..', '..');

describe('AVENLEAF workspace security & baseline gates', () => {
  it('enforces TypeScript strict mode flags', () => {
    const raw = readFileSync(resolve(root, 'tsconfig.json'), 'utf8');
    const tsconfig = JSON.parse(raw) as { compilerOptions: Record<string, unknown> };

    expect(tsconfig.compilerOptions['strict']).toBe(true);
    expect(tsconfig.compilerOptions['noUncheckedIndexedAccess']).toBe(true);
    expect(tsconfig.compilerOptions['exactOptionalPropertyTypes']).toBe(true);
    expect(tsconfig.compilerOptions['noImplicitAny']).toBe(true);
  });

  it('keeps production sales disabled and payment/email in test mode by default', () => {
    const envExample = readFileSync(resolve(root, '.env.example'), 'utf8');

    expect(envExample).toContain('AVENLEAF_SALES_ENABLED=false');
    expect(envExample).toContain('AVENLEAF_PAYMENT_ADAPTER=test');
    expect(envExample).toContain('AVENLEAF_EMAIL_ADAPTER=test');
  });
});
