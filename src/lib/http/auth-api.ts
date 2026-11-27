import type { SupabaseClient, User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

export type CustomerApiContext =
  | {
      ok: true;
      user: User;
      supabase: SupabaseClient<Database>;
    }
  | {
      ok: false;
      response: NextResponse;
    };

export async function requireApiCustomer(options?: {
  requireVerifiedEmail?: boolean;
}): Promise<CustomerApiContext> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  if (options?.requireVerifiedEmail && !data.user.email_confirmed_at) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: 'Verify your email address before checkout or library downloads.',
          code: 'EMAIL_VERIFICATION_REQUIRED',
        },
        { status: 403 },
      ),
    };
  }

  return { ok: true, user: data.user, supabase };
}

export async function verifyUserBookEntitlement(
  supabase: SupabaseClient<Database>,
  userId: string,
  bookId: string,
) {
  const { data } = await supabase
    .from('purchase_entitlements')
    .select('id, license_code, order_id, source, granted_at')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .is('revoked_at', null)
    .maybeSingle();

  return data;
}

export async function requireBookReaderContext(
  context: { params: Promise<{ bookId: string }> },
  requireEntitlement = false,
): Promise<
  | { ok: true; user: User; supabase: SupabaseClient<Database>; bookId: string }
  | { ok: false; response: NextResponse }
> {
  const auth = await requireApiCustomer();
  if (!auth.ok) return auth;

  const { bookId } = await context.params;
  if (requireEntitlement) {
    const entitlement = await verifyUserBookEntitlement(auth.supabase, auth.user.id, bookId);
    if (!entitlement) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Entitlement required.' }, { status: 403 }),
      };
    }
  }

  return { ok: true, user: auth.user, supabase: auth.supabase, bookId };
}

import type { z } from 'zod';
import { parseValidatedBody } from '@/lib/http/api';

export async function listReaderEntries(
  table: 'bookmarks' | 'reading_notes',
  context: { params: Promise<{ bookId: string }> },
  selectColumns: string,
  orderBy: { column: string; ascending: boolean },
  responseKey: string,
): Promise<NextResponse> {
  const ctx = await requireBookReaderContext(context);
  if (!ctx.ok) return ctx.response;

  const { data } = await ctx.supabase
    .from(table)
    .select(selectColumns)
    .eq('user_id', ctx.user.id)
    .eq('book_id', ctx.bookId)
    .order(orderBy.column, { ascending: orderBy.ascending });

  return NextResponse.json({ [responseKey]: data ?? [] });
}

export async function mutateEntitledBook<TSchema extends z.ZodType>(
  request: Request,
  context: { params: Promise<{ bookId: string }> },
  schema: TSchema,
  handler: (input: {
    userId: string;
    bookId: string;
    supabase: SupabaseClient<Database>;
    body: z.infer<TSchema>;
  }) => Promise<NextResponse>,
): Promise<NextResponse> {
  const ctx = await requireBookReaderContext(context, true);
  if (!ctx.ok) return ctx.response;

  const parsed = await parseValidatedBody(request, schema);
  if (!parsed.ok) return parsed.response;

  return handler({
    userId: ctx.user.id,
    bookId: ctx.bookId,
    supabase: ctx.supabase,
    body: parsed.data,
  });
}

export async function deleteReaderItem(
  table: 'bookmarks' | 'reading_notes',
  request: Request,
  context: { params: Promise<{ bookId: string }> },
): Promise<NextResponse> {
  const ctx = await requireBookReaderContext(context);
  if (!ctx.ok) return ctx.response;

  const itemId = new URL(request.url).searchParams.get('id');
  if (!itemId) {
    return NextResponse.json({ error: 'Item id required.' }, { status: 400 });
  }

  await ctx.supabase
    .from(table)
    .delete()
    .eq('id', itemId)
    .eq('book_id', ctx.bookId)
    .eq('user_id', ctx.user.id);

  return NextResponse.json({ ok: true });
}
