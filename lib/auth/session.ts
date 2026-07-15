/**
 * Session helpers for server components & route handlers.
 * Reads the HTTP-only cookie and verifies the JWT (full verification
 * happens here in the Node runtime; the Edge middleware only does a
 * cheap presence check).
 * SERVER-SIDE ONLY.
 */

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from './config';
import { signToken, verifyToken, SessionPayload } from './jwt';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
}

/**
 * Returns the current authenticated user from the session cookie,
 * or null if there is no valid session.
 */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  return { id: payload.sub, email: payload.email, name: payload.name };
}

/**
 * Attach a freshly-signed session cookie to a NextResponse.
 * Used by the login & signup route handlers.
 */
export function setSessionCookie(res: NextResponse, user: SessionUser): void {
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
  };
  res.cookies.set(SESSION_COOKIE, signToken(payload), sessionCookieOptions());
}

/** Clear the session cookie (logout). */
export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));
}
