import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { finalizeAuthRedirect, sanitizeRedirectPath } from '@/lib/auth/redirects';
import { createClient } from '@/lib/supabase/server';

function parseOtpType(value: string | null): EmailOtpType | null {
  switch (value) {
    case 'signup':
    case 'invite':
    case 'magiclink':
    case 'recovery':
    case 'email_change':
    case 'email':
      return value;
    default:
      return null;
  }
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get('token_hash');
  const otpType = parseOtpType(url.searchParams.get('type'));
  const nextPath = sanitizeRedirectPath(url.searchParams.get('next'), '/library');

  if (tokenHash && otpType) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });
    if (!error) {
      return finalizeAuthRedirect(supabase, data.user, nextPath, url.origin);
    }
  }

  return NextResponse.redirect(new URL('/auth/error', url.origin));
}
