/**
 * User Service
 * Business logic for user accounts (auth foundation).
 * SERVER-SIDE ONLY.
 */

import { supabaseServer } from '@/lib/supabase/server';
import { User } from '@/types/database';
import { hashPassword } from '@/lib/auth/password';

/** Postgres unique-violation error code (duplicate email). */
const UNIQUE_VIOLATION = '23505';

export interface CreateUserParams {
  email: string;
  password: string;
  fullName?: string | null;
}

export type CreateUserResult =
  | { data: User; error: null }
  | { data: null; error: 'email_taken' | 'unknown' };

/**
 * Create a new user with a hashed password.
 */
export async function createUser(
  params: CreateUserParams
): Promise<CreateUserResult> {
  try {
    const password_hash = await hashPassword(params.password);

    const { data, error } = await supabaseServer
      .from('users')
      .insert({
        email: params.email.toLowerCase().trim(),
        password_hash,
        full_name: params.fullName?.trim() || null,
      })
      .select()
      .single();

    if (error) {
      if (error.code === UNIQUE_VIOLATION) {
        return { data: null, error: 'email_taken' };
      }
      console.error('createUser error:', error);
      return { data: null, error: 'unknown' };
    }

    return { data: data as User, error: null };
  } catch (err) {
    console.error('createUser failed:', err);
    return { data: null, error: 'unknown' };
  }
}

/**
 * Look up a user by email (includes password_hash for verification).
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const { data, error } = await supabaseServer
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle();

  if (error) {
    console.error('getUserByEmail error:', error);
    return null;
  }
  return (data as User) ?? null;
}

/**
 * Look up a user by id.
 */
export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabaseServer
    .from('users')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getUserById error:', error);
    return null;
  }
  return (data as User) ?? null;
}
