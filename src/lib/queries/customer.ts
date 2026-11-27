import type { SupabaseClient } from '@supabase/supabase-js';
import { computeCartTotals, type CouponSpec, type TotalsSummary } from '@/lib/utils/pricing';
import type { Database } from '@/types/database';

export interface HydratedCartItem {
  id: string;
  kind: 'book' | 'bundle';
  targetId: string;
  slug: string;
  title: string;
  subtitle: string | null;
  priceMinor: number;
  currency: string;
  coverImagePath: string | null;
  coverHex: string;
  includedBookCount: number;
}

export interface HydratedCart {
  cartId: string | null;
  items: HydratedCartItem[];
  totals: TotalsSummary;
  currency: string;
}

export async function getOrCreateCartId(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<string | null> {
  const { data: existing } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: created } = await supabase
    .from('carts')
    .insert({ user_id: userId })
    .select('id')
    .single();

  return created?.id ?? null;
}

export async function getHydratedCart(
  supabase: SupabaseClient<Database>,
  userId: string,
  coupon: CouponSpec | null = null,
): Promise<HydratedCart> {
  const { data: cartRow } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (!cartRow) {
    return {
      cartId: null,
      items: [],
      totals: computeCartTotals([]),
      currency: 'INR',
    };
  }

  const { data: rawItems } = await supabase
    .from('cart_items')
    .select(
      `
      id,
      book:books(id, slug, title, subtitle, price_minor, currency, cover_image_path, cover_hex, status),
      bundle:bundles(id, slug, title, subtitle, price_minor, currency, cover_image_path, status, bundle_items(book_id))
    `,
    )
    .eq('cart_id', cartRow.id)
    .order('created_at', { ascending: true });

  const items: HydratedCartItem[] = [];

  for (const row of rawItems ?? []) {
    const book = row.book;
    const bundle = row.bundle;

    if (book?.status === 'published') {
      items.push({
        id: row.id,
        kind: 'book',
        targetId: book.id,
        slug: book.slug,
        title: book.title,
        subtitle: book.subtitle,
        priceMinor: book.price_minor,
        currency: book.currency,
        coverImagePath: book.cover_image_path,
        coverHex: book.cover_hex,
        includedBookCount: 1,
      });
    } else if (bundle?.status === 'published') {
      items.push({
        id: row.id,
        kind: 'bundle',
        targetId: bundle.id,
        slug: bundle.slug,
        title: bundle.title,
        subtitle: bundle.subtitle,
        priceMinor: bundle.price_minor,
        currency: bundle.currency,
        coverImagePath: bundle.cover_image_path,
        coverHex: '#0B3D25',
        includedBookCount: Array.isArray(bundle.bundle_items) ? bundle.bundle_items.length : 1,
      });
    }
  }

  const totals = computeCartTotals(
    items.map((item) => ({
      id: item.id,
      unitPriceMinor: item.priceMinor,
      quantity: 1,
    })),
    coupon,
  );

  return {
    cartId: cartRow.id,
    items,
    totals,
    currency: items[0]?.currency ?? 'INR',
  };
}

export async function getCustomerLibrary(supabase: SupabaseClient<Database>, userId: string) {
  const [{ data: entitlements }, { data: progressRows }] = await Promise.all([
    supabase
      .from('purchase_entitlements')
      .select(
        `
        id, book_id, source, license_code, granted_at, order_id,
        book:books(
          id, slug, title, subtitle, page_count, cover_image_path, cover_hex, spine_hex,
          author:authors(name),
          category:categories(name),
          book_versions(id, version_label, is_current, published_at)
        )
      `,
      )
      .eq('user_id', userId)
      .is('revoked_at', null)
      .order('granted_at', { ascending: false }),
    supabase
      .from('reading_progress')
      .select('book_id, current_page, total_pages, updated_at')
      .eq('user_id', userId),
  ]);

  const progressMap = new Map((progressRows ?? []).map((row) => [row.book_id, row]));

  return (entitlements ?? []).map((item) => {
    const book = item.book;
    const versions = Array.isArray(book.book_versions) ? book.book_versions : [];
    const currentVersion = versions.find((v) => v.is_current) ?? versions[0] ?? null;
    const progress = progressMap.get(book.id) ?? null;

    return {
      entitlementId: item.id,
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      subtitle: book.subtitle,
      pageCount: book.page_count,
      coverImagePath: book.cover_image_path,
      coverHex: book.cover_hex,
      spineHex: book.spine_hex,
      authorName: book.author?.name ?? 'AVENLEAF Press',
      categoryName: book.category?.name ?? 'Monograph',
      versionLabel: currentVersion?.version_label ?? '1.0.0',
      licenseCode: item.license_code,
      source: item.source,
      grantedAt: item.granted_at,
      progress,
    };
  });
}
