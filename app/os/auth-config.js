export const supabaseUrl = 'https://chudvxzycswvycqsfcev.supabase.co';
export const supabaseKey = 'sb_publishable_nnujOwWNbES2BL8U_FpzWA_2fYtXCA0';

export const sessionCookieOptions = {
  path: '/os',
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};

export function canAccessOS(user) {
  return user?.app_metadata?.gestiag_os_access === true;
}
