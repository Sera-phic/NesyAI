/**
 * Journal Service
 * Business logic for private diary entries (diary_entries table).
 * Every mutation filters by BOTH id and user_id so users can only ever
 * touch their own entries.
 * SERVER-SIDE ONLY
 *
 * Conventions (same as conversation-service):
 * - all DB access via supabaseServer
 * - every function returns { data, error } and never throws to the route
 */

import { getSupabaseServerClient } from '@/lib/supabase/server';

const supabaseServer = getSupabaseServerClient();
import { PAGINATION } from '@/lib/constants';
import { DiaryEntry } from '@/types/database';

export interface JournalPage {
  entries: DiaryEntry[];
  page: number;
  totalPages: number;
  total: number;
}

function logSupabaseError(
  label: string,
  error: any,
  context?: Record<string, unknown>
) {
  console.error(label, {
    ...(context ? { context } : {}),
    message: error?.message,
    details: error?.details,
    hint: error?.hint,
    code: error?.code,
  });
}

/**
 * Paginated entries, newest first. Pages are 1-based.
 */
export async function getEntries(
  userId: string,
  page: number
): Promise<{ data: JournalPage | null; error: Error | null }> {
  try {
    const perPage = PAGINATION.DIARY_ENTRIES_PER_PAGE;
    const from = (page - 1) * perPage;

    const { data, error, count } = await supabaseServer
      .from('diary_entries')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(from, from + perPage - 1);

    if (error) {
      logSupabaseError('Supabase getEntries error:', error, { userId, page });
      throw error;
    }

    const total = count ?? 0;
    return {
      data: {
        entries: data ?? [],
        page,
        totalPages: Math.max(1, Math.ceil(total / perPage)),
        total,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error('Failed to load journal entries'),
    };
  }
}

export async function createEntry(
  userId: string,
  content: string
): Promise<{ data: DiaryEntry | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('diary_entries')
      .insert({ user_id: userId, content })
      .select()
      .single();

    if (error) {
      logSupabaseError('Supabase createEntry error:', error, { userId });
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to create entry'),
    };
  }
}

export async function updateEntry(
  userId: string,
  entryId: string,
  content: string
): Promise<{ data: DiaryEntry | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('diary_entries')
      .update({ content })
      .eq('id', entryId)
      .eq('user_id', userId) // ownership guard
      .select()
      .maybeSingle();

    if (error) {
      logSupabaseError('Supabase updateEntry error:', error, { userId, entryId });
      throw error;
    }
    if (!data) {
      return { data: null, error: new Error('Entry not found') };
    }

    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to update entry'),
    };
  }
}

export async function deleteEntry(
  userId: string,
  entryId: string
): Promise<{ data: boolean; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('diary_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', userId) // ownership guard
      .select('id')
      .maybeSingle();

    if (error) {
      logSupabaseError('Supabase deleteEntry error:', error, { userId, entryId });
      throw error;
    }
    if (!data) {
      return { data: false, error: new Error('Entry not found') };
    }

    return { data: true, error: null };
  } catch (error) {
    return {
      data: false,
      error: error instanceof Error ? error : new Error('Failed to delete entry'),
    };
  }
}
