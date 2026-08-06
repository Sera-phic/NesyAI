import { NextRequest, NextResponse } from 'next/server';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { setSessionCookie } from '@/lib/auth/session';
import { syncOAuthUser } from '@/lib/services/user-service';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/dashboard";

  console.log("========== CALLBACK ==========");
  console.log(request.url);
  console.log("CODE =", code);
  console.log("NEXT =", next);


  if (!code) {
    return NextResponse.redirect(new URL('/login?error=oauth_failed', request.url));
  }

  const supabase = await createAuthClient();

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  console.log("Calling exchangeCodeForSession...");
  if (error) {
    console.error("exchangeCodeForSession failed:");
    console.error(error);
  
    return NextResponse.json(
      {
        message: "exchangeCodeForSession failed",
        error,
      },
      { status: 500 }
    );
  }
  
  if (!data.session) {
    return NextResponse.json(
      { message: "No session returned" },
      { status: 500 }
    );
  }
  
  if (!data.user) {
    return NextResponse.json(
      { message: "No user returned" },
      { status: 500 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const safeNext = next.startsWith('/') && next !== '/login' ? next : '/dashboard';
  const res = NextResponse.redirect(new URL(safeNext, appUrl));

  const linkedUser = await syncOAuthUser({
    providerUserId: data.user.id,
    email: data.user.email ?? '',
    fullName:
      data.user.user_metadata?.full_name ||
      data.user.user_metadata?.name ||
      null,
    avatarUrl: data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture || null,
  });

  const sessionName = linkedUser?.full_name
    ?? data.user.user_metadata?.full_name
    ?? data.user.user_metadata?.name
    ?? data.user.email?.split('@')[0]
    ?? null;

  setSessionCookie(res, {
    id: linkedUser?.id ?? data.user.id,
    email: linkedUser?.email ?? data.user.email ?? '',
    name: sessionName,
  });

  return res;
}
