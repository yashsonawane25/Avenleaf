import type { SupabaseClient, User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import type { Database } from '@/types/database';

export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback = '/library',
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  return trimmed;
}

export async function finalizeAuthRedirect(
  supabase: SupabaseClient<Database>,
  user: User | null | undefined,
  nextPath: string,
  origin: string,
): Promise<NextResponse> {
  if (user?.email_confirmed_at) {
    await supabase
      .from('profiles')
      .update({ email_verified_at: user.email_confirmed_at })
      .eq('id', user.id);
  }
  return NextResponse.redirect(new URL(nextPath, origin));
}
