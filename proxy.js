import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { sessionCookieOptions, supabaseKey, supabaseUrl } from './app/os/auth-config';

export async function proxy(request) {
  let response = NextResponse.next({ request });
  const auth = createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: entries => {
        for (const { name, value } of entries) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of entries) response.cookies.set(name, value, options);
      },
    },
  });
  if (request.cookies.getAll().some(({ name }) => name.startsWith('sb-chudvxzycswvycqsfcev-auth-token'))) {
    await auth.auth.getUser();
  }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/os/:path*'] };
