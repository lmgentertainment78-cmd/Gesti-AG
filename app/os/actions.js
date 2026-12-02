'use server';

import { redirect } from 'next/navigation';
import { osAuth } from './auth';
import { canAccessOS } from './auth-config';

export async function signIn(formData) {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!email || !password || email.length > 254 || password.length > 1024) redirect('/os?error=1');
  const auth = await osAuth({ writable: true });
  const { data, error } = await auth.auth.signInWithPassword({ email, password });
  if (error || !canAccessOS(data.user)) {
    if (data.session) await auth.auth.signOut({ scope: 'local' });
    redirect('/os?error=1');
  }
  redirect('/os');
}

export async function signOut() {
  const auth = await osAuth({ writable: true });
  await auth.auth.signOut({ scope: 'local' });
  redirect('/os');
}
