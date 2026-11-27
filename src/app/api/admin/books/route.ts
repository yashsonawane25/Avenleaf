import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireStaffApi } from '@/lib/auth/guards';
import { buildPublishedTimestamp, runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';
import { adminBookSchema } from '@/lib/validation/schemas';

const bookPatchSchema = z.object({
  id: z.uuid(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  priceMinor: z.number().int().min(0).optional(),
  isFeaturedOrbit: z.boolean().optional(),
  orbitOrder: z.number().int().min(1).max(999).optional(),
});

const bookDeleteSchema = z.object({
  id: z.uuid(),
});

export function POST(request: Request) {
  return runAdminMutation(
    request,
    'books.manage',
    adminBookSchema,
    { action: 'book.created', targetType: 'books' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('books')
        .insert({
          slug: body.slug,
          title: body.title,
          subtitle: body.subtitle ?? null,
          author_id: body.authorId ?? null,
          category_id: body.categoryId ?? null,
          short_description: body.shortDescription,
          full_description: body.fullDescription,
          difficulty: body.difficulty,
          page_count: body.pageCount,
          price_minor: body.priceMinor,
          compare_at_minor: body.compareAtMinor ?? null,
          cover_hex: body.coverHex,
          spine_hex: body.spineHex,
          endpaper_hex: body.endpaperHex,
          is_featured_orbit: body.isFeaturedOrbit,
          orbit_order: body.orbitOrder,
          is_new_release: body.isNewRelease,
          status: body.status,
          ...buildPublishedTimestamp(body.status),
        })
        .select('id, slug, title, status')
        .single();

      if (error) throw new Error(error.message);
      await supabase.from('book_versions').insert({
        book_id: data.id,
        version_label: '1.0.0',
        changelog: 'Initial edition record',
        is_current: true,
      });

      return { targetId: data.id, metadata: { slug: data.slug }, data };
    },
  );
}

export function PATCH(request: Request) {
  return runAdminMutation(
    request,
    'books.manage',
    bookPatchSchema,
    { action: 'book.updated', targetType: 'books' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('books')
        .update({
          ...(body.status ? { status: body.status, ...buildPublishedTimestamp(body.status) } : {}),
          ...(typeof body.priceMinor === 'number' ? { price_minor: body.priceMinor } : {}),
          ...(typeof body.isFeaturedOrbit === 'boolean'
            ? { is_featured_orbit: body.isFeaturedOrbit }
            : {}),
          ...(typeof body.orbitOrder === 'number' ? { orbit_order: body.orbitOrder } : {}),
        })
        .eq('id', body.id)
        .select('id, title, status, price_minor, is_featured_orbit')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { status: data.status }, data };
    },
  );
}

export function DELETE(request: Request) {
  return runAdminMutation(
    request,
    'books.manage',
    bookDeleteSchema,
    { action: 'book.archived', targetType: 'books' },
    async ({ body }) => {
      const supabase = await createClient();
      const { error } = await supabase
        .from('books')
        .update({ status: 'archived', is_featured_orbit: false })
        .eq('id', body.id);

      if (error) throw new Error(error.message);
      return { targetId: body.id, data: { archivedId: body.id } };
    },
  );
}

export async function GET() {
  const session = await requireStaffApi('books.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('books')
    .select('id, slug, title, status, price_minor')
    .order('orbit_order', { ascending: true });
  return NextResponse.json({ actorId: session.user.id, books: data ?? [] });
}
