import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getPublicEnv } from '@/lib/env';
import type { Database } from '@/types/database';

const CUSTOMER_PROTECTED_PREFIXES = [
  '/library',
  '/downloads',
  '/wishlist',
  '/orders',
  '/account',
  '/certificates',
  '/checkout',
  '/reader',
  '/read',
];

const API_PROTECTED_PREFIXES = [
  '/api/admin',
  '/api/reader',
  '/api/downloads',
  '/api/checkout',
  '/api/cart',
  '/api/wishlist',
  '/api/reviews',
  '/api/account',
];

function startsWithPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function redirectWithCookies(target: URL, sourceResponse: NextResponse): NextResponse {
  const redirectResponse = NextResponse.redirect(target);
  for (const cookie of sourceResponse.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }
  return redirectResponse;
}

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });
  const { supabaseUrl, supabasePublishableKey } = getPublicEnv();

  const supabase = createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        supabaseResponse = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options);
        }
      },
    },
  });

  // Always call getClaims() immediately after createServerClient.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;
  const pathname = request.nextUrl.pathname;

  if (startsWithPrefix(pathname, API_PROTECTED_PREFIXES) && !claims) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const isAdminLogin = pathname === '/admin/login' || pathname.startsWith('/admin/login/');
  if (startsWithPrefix(pathname, ['/admin']) && !isAdminLogin && !claims) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return redirectWithCookies(loginUrl, supabaseResponse);
  }

  if (startsWithPrefix(pathname, CUSTOMER_PROTECTED_PREFIXES) && !claims) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return redirectWithCookies(loginUrl, supabaseResponse);
  }

  return supabaseResponse;
}
