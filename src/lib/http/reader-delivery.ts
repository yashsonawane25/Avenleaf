import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { hasSupabaseSecretKey } from '@/lib/env';
import { requireApiCustomer, verifyUserBookEntitlement } from '@/lib/http/auth-api';
import { generateWatermarkedPdf } from '@/lib/pdf/watermark';
import { createAdminClient } from '@/lib/supabase/admin';
import type { TocChapter } from '@/types/domain';

export async function deliverWatermarkedBookPdf(
  bookId: string,
  deliveryType: 'reader_stream' | 'download',
  clientIp: string,
): Promise<NextResponse> {
  const auth = await requireApiCustomer({ requireVerifiedEmail: true });
  if (!auth.ok) return auth.response;

  const entitlement = await verifyUserBookEntitlement(auth.supabase, auth.user.id, bookId);
  if (!entitlement) {
    return NextResponse.json(
      { error: 'Active purchase license required to access this digital edition.' },
      { status: 403 },
    );
  }

  const { data: book } = await auth.supabase
    .from('books')
    .select(
      `
      id, slug, title, subtitle, short_description, full_description, table_of_contents,
      author:authors(name),
      book_previews(excerpt_markdown),
      book_versions(id, is_current)
    `,
    )
    .eq('id', bookId)
    .maybeSingle();

  if (!book) {
    return NextResponse.json({ error: 'Book not found.' }, { status: 404 });
  }

  const versions = Array.isArray(book.book_versions) ? book.book_versions : [];
  const currentVersion = versions.find((v) => v.is_current) ?? versions[0] ?? null;

  let existingPdfBytes: Uint8Array | null = null;
  if (currentVersion && hasSupabaseSecretKey()) {
    const admin = createAdminClient();
    const { data: fileRow } = await admin
      .from('book_files')
      .select('storage_bucket, storage_path')
      .eq('book_version_id', currentVersion.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fileRow?.storage_path) {
      const { data: blobData, error: dlError } = await admin.storage
        .from(fileRow.storage_bucket)
        .download(fileRow.storage_path);
      if (!dlError) {
        existingPdfBytes = new Uint8Array(await blobData.arrayBuffer());
      }
    }

    const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 16);
    await admin.from('download_logs').insert({
      user_id: auth.user.id,
      book_id: book.id,
      book_version_id: currentVersion.id,
      delivery_type: deliveryType,
      ip_hash: ipHash,
    });
  }

  const excerptMarkdown = book.book_previews?.excerpt_markdown ?? null;

  const toc = Array.isArray(book.table_of_contents)
    ? (book.table_of_contents as unknown as TocChapter[]).filter(
        (c) => typeof c.chapter === 'string' && typeof c.pages === 'string',
      )
    : [];

  const pdfBytes = await generateWatermarkedPdf({
    existingPdfBytes,
    bookTitle: book.title,
    subtitle: book.subtitle,
    authorName: book.author?.name ?? 'AVENLEAF Press',
    shortDescription: book.short_description,
    fullDescription: book.full_description,
    excerptMarkdown,
    tableOfContents: toc,
    recipientEmail: auth.user.email ?? 'verified-reader@avenleaf.store',
    licenseCode: entitlement.license_code,
    orderReference: entitlement.order_id,
  });

  const safeFilename = `${book.slug}-avenleaf.pdf`;
  const disposition =
    deliveryType === 'download'
      ? `attachment; filename="${safeFilename}"`
      : `inline; filename="${safeFilename}"`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': disposition,
      'Cache-Control': 'no-store, private, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
