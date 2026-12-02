import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { sessionCookieOptions, supabaseKey, supabaseUrl } from './auth-config';

export async function osAuth({ writable = false } = {}) {
  const jar = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: entries => {
        if (writable) {
          for (const { name, value, options } of entries) jar.set(name, value, options);
        }
      },
    },
  });
}
