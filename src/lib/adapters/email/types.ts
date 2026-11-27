export interface EmailSendInput {
  to: string;
  templateKey?: string;
  subject: string;
  markdownBody: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface EmailSendResult {
  provider: 'test' | 'gmail';
  status: 'test_logged' | 'sent' | 'failed';
  deliveryId?: string;
}

export interface EmailProvider {
  readonly id: 'test' | 'gmail';
  sendTransactional(input: EmailSendInput): Promise<EmailSendResult>;
}
