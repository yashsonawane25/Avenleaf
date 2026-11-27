import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { AuthError, requireStaffApi } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

const MAX_PDF_BYTES = 262_144_000;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireStaffApi('books.manage');
    const { id: bookId } = await context.params;
    const formData = await request.formData();

    const file = formData.get('file');
    const versionLabelRaw = formData.get('versionLabel');
    const changelogRaw = formData.get('changelog');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'PDF file attachment is required.' }, { status: 400 });
    }
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Only application/pdf uploads are permitted.' },
        { status: 400 },
      );
    }
    if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: 'File size exceeds allowed 250 MB cap.' }, { status: 400 });
    }

    const versionLabel =
      typeof versionLabelRaw === 'string' && versionLabelRaw.trim().length > 0
        ? versionLabelRaw.trim()
        : `1.0.${Date.now().toString().slice(-3)}`;
    const changelog = typeof changelogRaw === 'string' ? changelogRaw.trim() : null;

    const bytes = Buffer.from(await file.arrayBuffer());
    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    const storagePath = `books/${bookId}/${versionLabel}-${sha256.slice(0, 8)}.pdf`;

    const supabase = await createClient();
    const { error: uploadError } = await supabase.storage
      .from('book-pdfs')
      .upload(storagePath, bytes, { contentType: 'application/pdf', upsert: true });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    await supabase.from('book_versions').update({ is_current: false }).eq('book_id', bookId);

    const { data: versionRow, error: verErr } = await supabase
      .from('book_versions')
      .insert({
        book_id: bookId,
        version_label: versionLabel,
        changelog,
        is_current: true,
      })
      .select('id, version_label')
      .single();

    if (verErr) {
      return NextResponse.json({ error: verErr.message }, { status: 500 });
    }

    await supabase.from('book_files').insert({
      book_version_id: versionRow.id,
      storage_bucket: 'book-pdfs',
      storage_path: storagePath,
      file_size_bytes: bytes.byteLength,
      sha256_hash: sha256,
    });

    await supabase.from('audit_logs').insert({
      actor_id: session.user.id,
      action: 'book_pdf.uploaded',
      target_type: 'book_versions',
      target_id: versionRow.id,
      metadata: { bookId, versionLabel, sha256 },
    });

    return NextResponse.json({
      ok: true,
      version: versionRow,
      storagePath,
      sha256,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'PDF upload failed.' }, { status: 500 });
  }
}
