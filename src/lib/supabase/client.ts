import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getPublicEnv } from '@/lib/env';
import type { Database } from '@/types/database';

let browserClient: SupabaseClient<Database> | undefined;

export function createClient(): SupabaseClient<Database> {
  if (!browserClient) {
    const { supabaseUrl, supabasePublishableKey } = getPublicEnv();
    browserClient = createBrowserClient<Database>(supabaseUrl, supabasePublishableKey);
  }
  return browserClient;
}
