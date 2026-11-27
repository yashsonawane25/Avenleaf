import { NextResponse } from 'next/server';
import { z } from 'zod';
import { parseValidatedBody } from '@/lib/http/api';
import { requireApiCustomer } from '@/lib/http/auth-api';

const collectionActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().max(240).optional(),
  }),
  z.object({
    action: z.literal('add_book'),
    collectionId: z.uuid(),
    bookId: z.uuid(),
  }),
  z.object({
    action: z.literal('remove_book'),
    collectionId: z.uuid(),
    bookId: z.uuid(),
  }),
]);

export async function GET() {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const { data } = await auth.supabase
    .from('customer_collections')
    .select(
      'id, name, description, created_at, customer_collection_items(book_id, book:books(id, slug, title))',
    )
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false });

  return NextResponse.json({ collections: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const parsed = await parseValidatedBody(request, collectionActionSchema);
  if (!parsed.ok) return parsed.response;

  if (parsed.data.action === 'create') {
    const { data, error } = await auth.supabase
      .from('customer_collections')
      .insert({
        user_id: auth.user.id,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
      })
      .select('id, name, description')
      .single();

    if (error) {
      return NextResponse.json(
        {
          error: error.code === '23505' ? 'Shelf name already exists.' : 'Unable to create shelf.',
        },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true, collection: data });
  }

  if (parsed.data.action === 'add_book') {
    const { error } = await auth.supabase.from('customer_collection_items').insert({
      collection_id: parsed.data.collectionId,
      book_id: parsed.data.bookId,
    });
    if (error && error.code !== '23505') {
      return NextResponse.json({ error: 'Unable to add book to shelf.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  await auth.supabase
    .from('customer_collection_items')
    .delete()
    .eq('collection_id', parsed.data.collectionId)
    .eq('book_id', parsed.data.bookId);

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const collectionId = searchParams.get('id');
  if (!collectionId) {
    return NextResponse.json({ error: 'Collection id is required.' }, { status: 400 });
  }

  await auth.supabase
    .from('customer_collections')
    .delete()
    .eq('id', collectionId)
    .eq('user_id', auth.user.id);

  return NextResponse.json({ ok: true });
}
