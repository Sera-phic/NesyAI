/**
 * JWT signing / verification (jsonwebtoken).
 * SERVER-SIDE ONLY (uses Node crypto — do NOT import from Edge middleware).
 */

import jwt from 'jsonwebtoken';
import { SESSION_MAX_AGE } from './config';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  // Fail fast on the server if the secret is missing.
  throw new Error('Missing JWT_SECRET environment variable');
}

export interface SessionPayload {
  /** User id (subject). */
  sub: string;
  email: string;
  name: string | null;
}

export function signToken(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET as string, {
    expiresIn: SESSION_MAX_AGE,
  });
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET as string);
    if (typeof decoded === 'string') return null;
    const { sub, email, name } = decoded as jwt.JwtPayload & Partial<SessionPayload>;
    if (!sub || !email) return null;
    return { sub, email, name: name ?? null };
  } catch {
    // Expired, malformed, or tampered token.
    return null;
  }
}
