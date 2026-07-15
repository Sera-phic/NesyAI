/**
 * POST /api/auth/signup
 * Create an account, start a session (HTTP-only cookie).
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createUser } from '@/lib/services/user-service';
import { setSessionCookie } from '@/lib/auth/session';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().trim().min(1).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const { email, password, fullName } = parsed.data;
  const result = await createUser({ email, password, fullName });

  if (result.error === 'email_taken') {
    return NextResponse.json(
      { error: 'An account with this email already exists' },
      { status: 409 }
    );
  }
  if (result.error) {
    return NextResponse.json({ error: 'Could not create account' }, { status: 500 });
  }

  const user = result.data;
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, full_name: user.full_name },
  });
  setSessionCookie(res, { id: user.id, email: user.email, name: user.full_name });
  return res;
}
