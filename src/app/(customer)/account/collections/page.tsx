import type { Metadata } from 'next';
import { CustomerCollectionsClient } from '@/components/customer/CustomerCollectionsClient';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { getCustomerLibrary } from '@/lib/queries/customer';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Personal Shelves',
};

export default async function CustomerCollectionsPage() {
  const user = await requireAuthenticatedUser('/account/collections');
  const supabase = await createClient();

  const [library, { data: cols }] = await Promise.all([
    getCustomerLibrary(supabase, user.id),
    supabase
      .from('customer_collections')
      .select(
        'id, name, description, customer_collection_items(book_id, book:books(id, title, slug))',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const formattedCols = (cols ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    items: (Array.isArray(c.customer_collection_items) ? c.customer_collection_items : []).map(
      (i) => ({
        bookId: i.book_id,
        title: i.book.title,
        slug: i.book.slug,
      }),
    ),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Custom Organization"
        title="Personal Shelves"
        description="Group your unlocked editions into dedicated study folders."
      />
      <CustomerCollectionsClient
        initialCollections={formattedCols}
        libraryBooks={library.map((item) => ({
          bookId: item.bookId,
          title: item.title,
          slug: item.slug,
        }))}
      />
    </div>
  );
}
