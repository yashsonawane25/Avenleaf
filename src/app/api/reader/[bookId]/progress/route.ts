import { NextResponse } from 'next/server';
import { mutateEntitledBook, requireBookReaderContext } from '@/lib/http/auth-api';
import { readerProgressSchema } from '@/lib/validation/schemas';

export async function GET(_request: Request, context: { params: Promise<{ bookId: string }> }) {
  const ctx = await requireBookReaderContext(context);
  if (!ctx.ok) return ctx.response;

  const { data } = await ctx.supabase
    .from('reading_progress')
    .select('current_page, total_pages, theme, zoom, updated_at')
    .eq('user_id', ctx.user.id)
    .eq('book_id', ctx.bookId)
    .maybeSingle();

  return NextResponse.json({ progress: data });
}

export function PUT(request: Request, context: { params: Promise<{ bookId: string }> }) {
  return mutateEntitledBook(
    request,
    context,
    readerProgressSchema,
    async ({ userId, bookId, supabase, body }) => {
      const { error } = await supabase.from('reading_progress').upsert(
        {
          user_id: userId,
          book_id: bookId,
          current_page: body.currentPage,
          ...(body.totalPages ? { total_pages: body.totalPages } : {}),
          ...(body.theme ? { theme: body.theme } : {}),
          ...(body.zoom ? { zoom: body.zoom } : {}),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,book_id' },
      );

      return error
        ? NextResponse.json({ error: 'Unable to save reading progress.' }, { status: 500 })
        : NextResponse.json({ ok: true });
    },
  );
}
