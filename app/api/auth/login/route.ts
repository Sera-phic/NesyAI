/**
 * POST /api/auth/login
 * Verify credentials, start a session (HTTP-only cookie).
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureCanonicalUser, getUserByEmail } from '@/lib/services/user-service';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const user = await getUserByEmail(email);

  // Generic message — don't reveal whether the email exists.
  const invalid = () =>
    NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });

  if (!user || !user.password_hash) return invalid();

  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) return invalid();

  const canonicalUser = await ensureCanonicalUser({
    email: user.email,
    password,
    fullName: user.full_name,
  });

  if (!canonicalUser) return invalid();

  const res = NextResponse.json({
    user: { id: canonicalUser.id, email: canonicalUser.email, full_name: canonicalUser.full_name },
  });
  setSessionCookie(res, { id: canonicalUser.id, email: canonicalUser.email, name: canonicalUser.full_name });
  return res;
}
