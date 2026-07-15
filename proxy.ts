/**
 * Auth proxy (Next.js 16 middleware convention, Edge runtime).
 *
 * Cheap, first-line guard: it only checks for the PRESENCE of the session
 * cookie — it does not verify the JWT (jsonwebtoken needs Node crypto and
 * can't run on the Edge). Full verification happens in the dashboard layout
 * and in each data API via getSession() in the Node runtime.
 *
 * - Unauthenticated users hitting /dashboard/* are sent to /login.
 * - Authenticated users hitting /login or /signup are sent to /dashboard.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth/config';

export default function proxy(req: NextRequest) {
  const hasSession = Boolean(req.cookies.get(SESSION_COOKIE)?.value);
  const { pathname } = req.nextUrl;

  const isProtected = pathname.startsWith('/dashboard');
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (isProtected && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthPage && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
};
