/**
 * Auth configuration
 * Pure constants only — safe to import from the Edge middleware
 * (no Node-only APIs here).
 */

/** Name of the HTTP-only session cookie. */
export const SESSION_COOKIE = 'nesy_session';

/** Session lifetime in seconds (7 days). */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

/** Cookie options used when setting/clearing the session cookie. */
export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}
