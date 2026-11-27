import { NextResponse } from 'next/server';
import { deleteReaderItem, listReaderEntries, mutateEntitledBook } from '@/lib/http/auth-api';
import { readingNoteSchema } from '@/lib/validation/schemas';

export function GET(_request: Request, context: { params: Promise<{ bookId: string }> }) {
  return listReaderEntries(
    'reading_notes',
    context,
    'id, page_number, note_text, created_at',
    { column: 'created_at', ascending: false },
    'notes',
  );
}

export function POST(request: Request, context: { params: Promise<{ bookId: string }> }) {
  return mutateEntitledBook(
    request,
    context,
    readingNoteSchema,
    async ({ userId, bookId, supabase, body }) => {
      const { data, error } = await supabase
        .from('reading_notes')
        .insert({
          user_id: userId,
          book_id: bookId,
          page_number: body.pageNumber,
          note_text: body.noteText,
        })
        .select('id, page_number, note_text, created_at')
        .single();

      return error
        ? NextResponse.json({ error: 'Could not save reading note.' }, { status: 500 })
        : NextResponse.json({ ok: true, note: data });
    },
  );
}

export function DELETE(request: Request, context: { params: Promise<{ bookId: string }> }) {
  return deleteReaderItem('reading_notes', request, context);
}
