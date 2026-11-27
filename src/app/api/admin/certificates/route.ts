import crypto from 'node:crypto';
import { z } from 'zod';
import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';

const certificateSchema = z.object({
  userId: z.uuid(),
  recipientName: z.string().trim().min(2).max(120),
  bookId: z.uuid().optional(),
  roadmapId: z.uuid().optional(),
});

export function POST(request: Request) {
  return runAdminMutation(
    request,
    'customers.manage',
    certificateSchema,
    { action: 'certificate.issued', targetType: 'certificates' },
    async ({ body }) => {
      if (!body.bookId && !body.roadmapId) {
        throw new Error('Select a book or roadmap for the certificate.');
      }
      const code = `AVL-CERT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('certificates')
        .insert({
          user_id: body.userId,
          recipient_name: body.recipientName,
          book_id: body.bookId ?? null,
          roadmap_id: body.roadmapId ?? null,
          certificate_code: code,
        })
        .select('id, certificate_code, recipient_name')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { certificateCode: code }, data };
    },
  );
}
