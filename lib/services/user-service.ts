/**
 * User Service
 * Business logic for user accounts (auth foundation).
 * SERVER-SIDE ONLY.
 */

import { getSupabaseServerClient } from '@/lib/supabase/server';
import { User } from '@/types/database';
import { hashPassword } from '@/lib/auth/password';

/** Postgres unique-violation error code (duplicate email). */
const UNIQUE_VIOLATION = '23505';

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

function normalizeName(name?: string | null): string | null {
  const trimmed = name?.trim();
  return trimmed ? trimmed : null;
}

async function findAuthUserByEmail(email: string): Promise<{ id: string } | null> {
  const supabase = getSupabaseServerClient();

  try {
    const { data, error } = await (supabase as any).auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

    if (error || !data?.users) {
      return null;
    }

    const match = data.users.find(
      (user: { email?: string | null }) => user.email?.toLowerCase() === email.toLowerCase()
    );

    return match ? { id: match.id } : null;
  } catch (err) {
    console.error('findAuthUserByEmail failed:', err);
    return null;
  }
}

async function createAuthUser(email: string, password?: string, fullName?: string | null): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  const normalizedEmail = normalizeEmail(email);

  const existing = await findAuthUserByEmail(normalizedEmail);
  if (existing?.id) {
    return existing.id;
  }

  if (!password) {
    return null;
  }

  try {
    const { data, error } = await (supabase as any).auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: normalizeName(fullName),
      },
    });

    if (error) {
      console.error('createAuthUser error:', error);
      return null;
    }

    return data?.user?.id ?? null;
  } catch (err) {
    console.error('createAuthUser failed:', err);
    return null;
  }
}

async function migrateUserReferences(oldUserId: string, newUserId: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  const references = [
    { table: 'wellness_scores', column: 'user_id' },
    { table: 'score_corrections', column: 'user_id' },
    { table: 'ai_tasks', column: 'user_id' },
    { table: 'todos', column: 'user_id' },
    { table: 'diary_entries', column: 'user_id' },
    { table: 'sessions', column: 'user_id' },
    { table: 'therapists', column: 'user_id' },
    { table: 'conversations', column: 'user_id' },
    { table: 'crisis_flags', column: 'user_id' },
    { table: 'crisis_flags', column: 'reviewed_by' },
    { table: 'therapist_messages', column: 'sender_id' },
  ];

  for (const reference of references) {
    const { error } = await supabase
      .from(reference.table)
      .update({ [reference.column]: newUserId })
      .eq(reference.column, oldUserId);

    if (error && error.code !== 'PGRST116') {
      console.error(`Failed to migrate ${reference.table}.${reference.column}:`, error);
    }
  }
}

async function upsertUserRecord(params: {
  id: string;
  email: string;
  passwordHash?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
}): Promise<User | null> {
  const supabase = getSupabaseServerClient();
  const normalizedEmail = normalizeEmail(params.email);

  const existingById = await supabase
    .from('users')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();

  if (existingById.error) {
    console.error('upsertUserRecord existingById error:', existingById.error);
    return null;
  }

  if (existingById.data) {
    const updates: Record<string, string | null> = {
      email: normalizedEmail,
      full_name: normalizeName(params.fullName),
      avatar_url: params.avatarUrl ?? null,
    };

    if (params.passwordHash !== undefined) {
      updates.password_hash = params.passwordHash ?? null;
    }

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      console.error('upsertUserRecord update error:', error);
      return null;
    }

    return data as User;
  }

  const existingByEmail = await supabase
    .from('users')
    .select('*')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (existingByEmail.error) {
    console.error('upsertUserRecord existingByEmail error:', existingByEmail.error);
    return null;
  }

  if (existingByEmail.data && existingByEmail.data.id !== params.id) {
    await migrateUserReferences(existingByEmail.data.id, params.id);
    await supabase.from('users').delete().eq('id', existingByEmail.data.id);
  }

  const insertPayload: Record<string, string | null> = {
    id: params.id,
    email: normalizedEmail,
    full_name: normalizeName(params.fullName),
    avatar_url: params.avatarUrl ?? null,
    password_hash: params.passwordHash ?? null,
  };

  if (existingByEmail.data && existingByEmail.data.password_hash && params.passwordHash === undefined) {
    insertPayload.password_hash = existingByEmail.data.password_hash;
  }

  const { data, error } = await supabase
    .from('users')
    .insert(insertPayload)
    .select()
    .single();

  if (error) {
    console.error('upsertUserRecord insert error:', error);
    return null;
  }

  return data as User;
}

export async function ensureCanonicalUser(params: {
  email: string;
  password?: string;
  fullName?: string | null;
  authUserId?: string;
}): Promise<User | null> {
  const normalizedEmail = normalizeEmail(params.email);
  const existingUser = await getUserByEmail(normalizedEmail);
  const authUserId = params.authUserId ?? (await createAuthUser(normalizedEmail, params.password, params.fullName));

  if (!authUserId) {
    if (existingUser) {
      return existingUser;
    }
    return null;
  }

  return upsertUserRecord({
    id: authUserId,
    email: normalizedEmail,
    passwordHash: params.password ? await hashPassword(params.password) : undefined,
    fullName: params.fullName,
  });
}

export interface CreateUserParams {
  email: string;
  password: string;
  fullName?: string | null;
  authUserId?: string;
}

export interface OAuthUserProfile {
  providerUserId: string;
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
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
    const normalizedEmail = normalizeEmail(params.email);
    const authUserId = params.authUserId ?? (await createAuthUser(normalizedEmail, params.password, params.fullName));
    const user = await ensureCanonicalUser({
      email: normalizedEmail,
      password: params.password,
      fullName: params.fullName,
      authUserId: authUserId ?? undefined,
    });

    if (!user) {
      return { data: null, error: 'unknown' };
    }

    return { data: user, error: null };
  } catch (err) {
    console.error('createUser failed:', err);
    return { data: null, error: 'unknown' };
  }
}

/**
 * Look up a user by email (includes password_hash for verification).
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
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
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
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

export async function syncOAuthUser(profile: OAuthUserProfile): Promise<User | null> {
  try {
    const normalizedEmail = normalizeEmail(profile.email);
    return ensureCanonicalUser({
      email: normalizedEmail,
      fullName: profile.fullName,
      authUserId: profile.providerUserId,
    });
  } catch (err) {
    console.error('syncOAuthUser failed:', err);
    return null;
  }
}
