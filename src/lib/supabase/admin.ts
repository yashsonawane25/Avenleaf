import { createClient } from '@supabase/supabase-js';
import { getPublicEnv, getSupabaseSecretKey } from '@/lib/env';
import type { Database } from '@/types/database';

/**
 * Privileged server-only Supabase client (bypasses RLS).
 * Never import in client components or expose keys in browser bundles.
 */
export function createAdminClient() {
  const { supabaseUrl } = getPublicEnv();
  const secretKey = getSupabaseSecretKey();

  return createClient<Database>(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
