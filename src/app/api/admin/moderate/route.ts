import { z } from 'zod';
import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';

const moderateActionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('review'),
    id: z.uuid(),
    status: z.enum(['pending', 'published', 'hidden']),
  }),
  z.object({
    kind: z.literal('message'),
    id: z.uuid(),
    status: z.enum(['new', 'in_progress', 'resolved']),
  }),
  z.object({
    kind: z.literal('refund'),
    orderId: z.uuid(),
    amountMinor: z.number().int().min(1),
    reason: z.string().trim().min(4).max(400),
  }),
]);

async function updateModerationRow(
  table: 'reviews' | 'contact_messages',
  id: string,
  status: string,
  kind: 'review' | 'message',
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(table)
    .update({ status })
    .eq('id', id)
    .select('id, status')
    .single();
  if (error) throw new Error(error.message);
  return { targetId: data.id, metadata: { kind, status: data.status }, data };
}

export function PATCH(request: Request) {
  return runAdminMutation(
    request,
    'orders.manage',
    moderateActionSchema,
    { action: 'studio.moderation', targetType: 'operations' },
    async ({ session, body }) => {
      if (body.kind === 'review') {
        return updateModerationRow('reviews', body.id, body.status, 'review');
      }
      if (body.kind === 'message') {
        return updateModerationRow('contact_messages', body.id, body.status, 'message');
      }

      const supabase = await createClient();
      const { data, error } = await supabase
        .from('refunds')
        .insert({
          order_id: body.orderId,
          amount_minor: body.amountMinor,
          reason: body.reason,
          status: 'recorded',
          processed_by: session.user.id,
        })
        .select('id, order_id, amount_minor, status')
        .single();
      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { kind: 'refund', orderId: body.orderId }, data };
    },
  );
}
