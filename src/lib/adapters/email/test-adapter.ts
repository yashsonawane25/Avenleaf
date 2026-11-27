import { hasSupabaseSecretKey } from '@/lib/env';
import { createAdminClient } from '@/lib/supabase/admin';
import type { EmailProvider, EmailSendInput, EmailSendResult } from './types';

export class TestEmailProvider implements EmailProvider {
  public readonly id = 'test' as const;

  public async sendTransactional(input: EmailSendInput): Promise<EmailSendResult> {
    if (!hasSupabaseSecretKey()) {
      return { provider: 'test', status: 'test_logged' };
    }

    const admin = createAdminClient();
    const { data } = await admin
      .from('email_delivery_logs')
      .insert({
        recipient_email: input.to,
        template_key: input.templateKey ?? null,
        subject: input.subject,
        status: 'test_logged',
        provider: 'test',
        payload: {
          preview: input.markdownBody.slice(0, 500),
          ...(input.metadata ?? {}),
        },
      })
      .select('id')
      .single();

    return {
      provider: 'test',
      status: 'test_logged',
      ...(data?.id ? { deliveryId: data.id } : {}),
    };
  }
}
