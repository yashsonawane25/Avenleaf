import { z } from 'zod';
import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';

const grantSchema = z.object({
  userId: z.uuid(),
  bookId: z.uuid(),
});

const revokeSchema = z.object({
  id: z.uuid(),
  revoke: z.boolean(),
});

export function POST(request: Request) {
  return runAdminMutation(
    request,
    'orders.manage',
    grantSchema,
    { action: 'entitlement.granted', targetType: 'purchase_entitlements' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('purchase_entitlements')
        .upsert(
          {
            user_id: body.userId,
            book_id: body.bookId,
            source: 'admin_grant',
            revoked_at: null,
          },
          { onConflict: 'user_id,book_id' },
        )
        .select('id, license_code, source')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, data };
    },
  );
}

export function PATCH(request: Request) {
  return runAdminMutation(
    request,
    'orders.manage',
    revokeSchema,
    { action: 'entitlement.updated', targetType: 'purchase_entitlements' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('purchase_entitlements')
        .update({ revoked_at: body.revoke ? new Date().toISOString() : null })
        .eq('id', body.id)
        .select('id, revoked_at')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, data };
    },
  );
}
