import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';
import { adminSettingSchema } from '@/lib/validation/schemas';
import type { Json } from '@/types/database';

export function PUT(request: Request) {
  return runAdminMutation(
    request,
    'content.manage',
    adminSettingSchema,
    { action: 'setting.updated', targetType: 'site_settings' },
    async ({ session, body }) => {
      const nextValue = { ...body.value };
      // Safety gate: never allow enabling live commerce from UI while env sales flag is false
      if (body.key === 'commerce_mode' && process.env['AVENLEAF_SALES_ENABLED'] !== 'true') {
        nextValue['sales_enabled'] = false;
      }

      const supabase = await createClient();
      const { data, error } = await supabase
        .from('site_settings')
        .upsert(
          {
            key: body.key,
            value: nextValue as Json,
            is_public: body.isPublic,
            updated_by: session.user.id,
          },
          { onConflict: 'key' },
        )
        .select('key, is_public, updated_at')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.key, data };
    },
  );
}
