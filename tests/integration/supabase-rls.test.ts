import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { Database } from '@/types/database';

function loadPublicSupabaseEnv(): { url: string; anonKey: string } | null {
  let url = process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? '';
  let anonKey = process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] ?? '';

  if (!url || !anonKey) {
    try {
      const raw = readFileSync(resolve(import.meta.dirname, '..', '..', '.env.local'), 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const idx = line.indexOf('=');
        if (idx === -1) continue;
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k === 'NEXT_PUBLIC_SUPABASE_URL' && !url) url = v;
        if (k === 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY' && !anonKey) anonKey = v;
      }
    } catch {
      return null;
    }
  }

  return url && anonKey ? { url, anonKey } : null;
}

const env = loadPublicSupabaseEnv();

describe('Supabase Postgres RLS & public storefront catalog integration', () => {
  it('exposes only published catalog tables to anonymous readers', async () => {
    expect(env).not.toBeNull();
    if (!env) return;

    const supabase = createClient<Database>(env.url, env.anonKey);

    const [{ data: categories, error: catErr }, { data: books, error: bookErr }] =
      await Promise.all([
        supabase.from('categories').select('id, slug, is_active'),
        supabase.from('books').select('id, slug, status'),
      ]);

    expect(catErr).toBeNull();
    expect(bookErr).toBeNull();
    expect((categories ?? []).length).toBeGreaterThanOrEqual(8);
    expect((books ?? []).length).toBeGreaterThanOrEqual(12);
    expect((books ?? []).every((b) => b.status === 'published')).toBe(true);
  }, 15_000);

  it('blocks anonymous reads on private commerce, reader, coupon, and audit tables', async () => {
    expect(env).not.toBeNull();
    if (!env) return;

    const supabase = createClient<Database>(env.url, env.anonKey);

    const [orders, entitlements, coupons, progress, notes, audits, subscribers] = await Promise.all(
      [
        supabase.from('orders').select('id'),
        supabase.from('purchase_entitlements').select('id'),
        supabase.from('coupons').select('id'),
        supabase.from('reading_progress').select('id'),
        supabase.from('reading_notes').select('id'),
        supabase.from('audit_logs').select('id'),
        supabase.from('newsletter_subscribers').select('id'),
      ],
    );

    for (const res of [orders, entitlements, coupons, progress, notes, audits, subscribers]) {
      expect(res.data ?? []).toHaveLength(0);
    }

    const { error: privateBucketErr } = await supabase.storage
      .from('book-pdfs')
      .download('non-existent.pdf');
    expect(privateBucketErr).not.toBeNull();
  }, 15_000);
});
