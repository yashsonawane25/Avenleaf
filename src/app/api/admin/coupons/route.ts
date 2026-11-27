import { z } from 'zod';
import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';
import { adminCouponSchema } from '@/lib/validation/schemas';

const couponPatchSchema = z.object({
  id: z.uuid(),
  isActive: z.boolean(),
});

export function POST(request: Request) {
  return runAdminMutation(
    request,
    'coupons.manage',
    adminCouponSchema,
    { action: 'coupon.created', targetType: 'coupons' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('coupons')
        .insert({
          code: body.code,
          description: body.description ?? null,
          discount_type: body.discountType,
          discount_value: body.discountValue,
          min_order_minor: body.minOrderMinor,
          max_uses: body.maxUses ?? null,
          per_user_limit: body.perUserLimit,
          is_active: body.isActive,
        })
        .select('id, code, discount_type, discount_value, is_active')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { code: data.code }, data };
    },
  );
}

export function PATCH(request: Request) {
  return runAdminMutation(
    request,
    'coupons.manage',
    couponPatchSchema,
    { action: 'coupon.toggled', targetType: 'coupons' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('coupons')
        .update({ is_active: body.isActive })
        .eq('id', body.id)
        .select('id, is_active')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, data };
    },
  );
}
