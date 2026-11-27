import { NextResponse } from 'next/server';
import { deleteReaderItem, listReaderEntries, mutateEntitledBook } from '@/lib/http/auth-api';
import { bookmarkSchema } from '@/lib/validation/schemas';

export function GET(_request: Request, context: { params: Promise<{ bookId: string }> }) {
  return listReaderEntries(
    'bookmarks',
    context,
    'id, page_number, label, created_at',
    { column: 'page_number', ascending: true },
    'bookmarks',
  );
}

export function POST(request: Request, context: { params: Promise<{ bookId: string }> }) {
  return mutateEntitledBook(
    request,
    context,
    bookmarkSchema,
    async ({ userId, bookId, supabase, body }) => {
      const { data, error } = await supabase
        .from('bookmarks')
        .upsert(
          {
            user_id: userId,
            book_id: bookId,
            page_number: body.pageNumber,
            label: body.label ?? `Page ${body.pageNumber}`,
          },
          { onConflict: 'user_id,book_id,page_number' },
        )
        .select('id, page_number, label, created_at')
        .single();

      return error
        ? NextResponse.json({ error: 'Could not save bookmark.' }, { status: 500 })
        : NextResponse.json({ ok: true, bookmark: data });
    },
  );
}

export function DELETE(request: Request, context: { params: Promise<{ bookId: string }> }) {
  return deleteReaderItem('bookmarks', request, context);
}
