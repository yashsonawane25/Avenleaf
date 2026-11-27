import { NextResponse, type NextRequest } from 'next/server';
import { finalizeAuthRedirect, sanitizeRedirectPath } from '@/lib/auth/redirects';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get('code');
  const nextPath = sanitizeRedirectPath(url.searchParams.get('next'), '/library');

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return finalizeAuthRedirect(supabase, data.user, nextPath, url.origin);
    }
  }

  return NextResponse.redirect(new URL('/auth/error', url.origin));
}
