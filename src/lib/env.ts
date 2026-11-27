export class ConfigurationError extends Error {
  public readonly missingKey: string;

  public constructor(missingKey: string, message?: string) {
    super(
      message ??
        `Missing required environment configuration: ${missingKey}. Configure it in .env.local or your runtime environment.`,
    );
    this.name = 'ConfigurationError';
    this.missingKey = missingKey;
  }
}

export interface PublicEnv {
  supabaseUrl: string;
  supabasePublishableKey: string;
  siteUrl: string;
}

export function getPublicEnv(): PublicEnv {
  const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];
  const supabasePublishableKey =
    process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] ??
    process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

  if (!supabaseUrl) {
    throw new ConfigurationError('NEXT_PUBLIC_SUPABASE_URL');
  }
  if (!supabasePublishableKey) {
    throw new ConfigurationError('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  }

  return {
    supabaseUrl,
    supabasePublishableKey,
    siteUrl: process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000',
  };
}

export function getServerCommerceEnv() {
  return {
    salesEnabled: process.env['AVENLEAF_SALES_ENABLED'] === 'true',
    paymentAdapter: (process.env['AVENLEAF_PAYMENT_ADAPTER'] ?? 'test') as 'test' | 'razorpay',
    emailAdapter: (process.env['AVENLEAF_EMAIL_ADAPTER'] ?? 'test') as 'test' | 'gmail',
  };
}

export function getSupabaseSecretKey(): string {
  const key = process.env['SUPABASE_SECRET_KEY'] ?? process.env['SUPABASE_SERVICE_ROLE_KEY'];
  if (!key || key.trim().length === 0) {
    throw new ConfigurationError(
      'SUPABASE_SECRET_KEY',
      'SUPABASE_SECRET_KEY is not configured. Provide your project Secret Key in .env.local to enable privileged server operations such as private PDF watermarking.',
    );
  }
  return key;
}

export function hasSupabaseSecretKey(): boolean {
  const key = process.env['SUPABASE_SECRET_KEY'] ?? process.env['SUPABASE_SERVICE_ROLE_KEY'];
  return Boolean(key && key.trim().length > 0 && !key.startsWith('#'));
}
