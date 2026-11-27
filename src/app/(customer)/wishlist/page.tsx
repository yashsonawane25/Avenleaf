import type { Metadata } from 'next';
import { BookShelfGrid, PageIntro } from '@/components/editorial/PageIntro';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { mapBookSummary } from '@/lib/queries/storefront';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Wishlist',
  description: 'Editions saved for future study.',
};

export default async function WishlistPage() {
  const user = await requireAuthenticatedUser('/wishlist');
  const supabase = await createClient();
  const { data } = await supabase
    .from('wishlists')
    .select(
      `
      id,
      book:books(
        id, slug, title, subtitle, short_description, difficulty, page_count, language,
        file_format, currency, price_minor, compare_at_minor, cover_image_path,
        cover_hex, spine_hex, endpaper_hex, base_tilt_deg, is_featured_orbit,
        orbit_order, is_new_release,
        author:authors(id, name, slug, role_title),
        category:categories(id, name, slug)
      )
    `,
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const books = (data ?? [])
    .map((item) => item.book)
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => mapBookSummary(b));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Saved Reading"
        title="Wishlist"
        description="Editions you have bookmarked to read or acquire next."
      />
      <BookShelfGrid
        books={books}
        columns={3}
        emptyTitle="Your wishlist is empty"
        emptyDescription="Click the heart icon on any edition page to keep track of future reading."
      />
    </div>
  );
}
