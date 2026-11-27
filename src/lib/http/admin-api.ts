import { NextResponse } from 'next/server';
import type { z } from 'zod';
import {
  AuthError,
  requireStaffApi,
  type AppPermission,
  type StaffSession,
} from '@/lib/auth/guards';
import { ConfigurationError } from '@/lib/env';
import { parseValidatedBody } from '@/lib/http/api';
import { createClient } from '@/lib/supabase/server';
import type { Json } from '@/types/database';

export function buildPublishedTimestamp(status: string): { published_at?: string | null } {
  return status === 'published' ? { published_at: new Date().toISOString() } : {};
}

export async function runAdminMutation<TSchema extends z.ZodType>(
  request: Request,
  permission: AppPermission,
  schema: TSchema,
  audit: { action: string; targetType: string },
  handler: (ctx: {
    session: StaffSession;
    body: z.infer<TSchema>;
  }) => Promise<{ targetId?: string; metadata?: Record<string, Json>; data: unknown }>,
): Promise<NextResponse> {
  try {
    const session = await requireStaffApi(permission);
    const parsed = await parseValidatedBody(request, schema);
    if (!parsed.ok) return parsed.response;

    const result = await handler({ session, body: parsed.data });

    const supabase = await createClient();
    await supabase.from('audit_logs').insert({
      actor_id: session.user.id,
      action: audit.action,
      target_type: audit.targetType,
      target_id: result.targetId ?? null,
      metadata: result.metadata ?? {},
    });

    return NextResponse.json({ ok: true, data: result.data });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof ConfigurationError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Admin operation failed.' },
      { status: 400 },
    );
  }
}
