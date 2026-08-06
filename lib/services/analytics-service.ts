/**
 * Analytics Service
 * Business logic for mood check-ins and the wellness analytics summary.
 * SERVER-SIDE ONLY
 *
 * Conventions (same as conversation-service):
 * - all DB access via supabaseServer
 * - every function returns { data, error } and never throws to the route
 */

import { getSupabaseServerClient } from '@/lib/supabase/server';

const supabaseServer = getSupabaseServerClient();
import {
  MoodCheckin,
  AnalyticsSummary,
  MoodTrendPoint,
  ActivityPoint,
} from '@/types/database';

export interface UpsertCheckinParams {
  userId: string;
  mood: number; // 1-5
  energy?: number; // 1-5
  note?: string;
  checkinDate: string; // YYYY-MM-DD (user's local day, sent by client)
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

/** Format a Date as YYYY-MM-DD (UTC-safe for date math on plain dates). */
function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Add days to a YYYY-MM-DD string and return YYYY-MM-DD. */
function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toDateString(d);
}

/**
 * Upsert today's check-in (one row per user per local day).
 */
export async function upsertCheckin(
  params: UpsertCheckinParams
): Promise<{ data: MoodCheckin | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('mood_checkins')
      .upsert(
        {
          user_id: params.userId,
          mood: params.mood,
          energy: params.energy ?? null,
          note: params.note ?? null,
          checkin_date: params.checkinDate,
        },
        { onConflict: 'user_id,checkin_date' }
      )
      .select()
      .single();

    if (error) {
      logSupabaseError('Supabase upsertCheckin error:', error, {
        userId: params.userId,
        checkinDate: params.checkinDate,
        table: 'mood_checkins',
        operation: 'upsert',
      });
      throw error;
    }

    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to save check-in'),
    };
  }
}

/**
 * Get the check-in for a specific local day (usually today), or null.
 */
export async function getCheckinForDate(
  userId: string,
  checkinDate: string
): Promise<{ data: MoodCheckin | null; error: Error | null }> {
  try {
    const { data, error } = await supabaseServer
      .from('mood_checkins')
      .select('*')
      .eq('user_id', userId)
      .eq('checkin_date', checkinDate)
      .maybeSingle();

    if (error) throw error;

    return { data: data ?? null, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to get check-in'),
    };
  }
}

/**
 * Build the full analytics summary for a range ending on `today`
 * (the user's local date, sent by the client).
 *
 * Fetches:
 * - check-ins for the range AND the previous period (for the mood delta)
 * - recent check-in dates (last 366 days) for the streak
 * - user messages in range (via the user's conversations) for activity
 */
export async function getAnalyticsSummary(
  userId: string,
  rangeDays: number,
  today: string
): Promise<{ data: AnalyticsSummary | null; error: Error | null }> {
  try {
    const rangeStart = addDays(today, -(rangeDays - 1));
    const prevStart = addDays(today, -(2 * rangeDays - 1));
    const streakStart = addDays(today, -365);

    // One fetch covers current range, previous period, and streak window.
    const { data: checkins, error: checkinError } = await supabaseServer
      .from('mood_checkins')
      .select('mood, energy, checkin_date')
      .eq('user_id', userId)
      .gte('checkin_date', streakStart)
      .lte('checkin_date', today)
      .order('checkin_date', { ascending: true });

    if (checkinError) {
      logSupabaseError('Supabase getAnalyticsSummary checkins error:', checkinError, {
        userId,
        table: 'mood_checkins',
      });
      throw checkinError;
    }

    const all = checkins ?? [];
    const inRange = all.filter((c) => c.checkin_date >= rangeStart);
    const inPrev = all.filter(
      (c) => c.checkin_date >= prevStart && c.checkin_date < rangeStart
    );

    // --- Averages & delta ---
    const avg = (rows: { mood: number }[]) =>
      rows.length > 0
        ? rows.reduce((sum, r) => sum + r.mood, 0) / rows.length
        : null;
    const averageMood = avg(inRange);
    const prevAverage = avg(inPrev);
    const moodDelta =
      averageMood !== null && prevAverage !== null
        ? averageMood - prevAverage
        : null;

    // --- Streak (consecutive days ending today or yesterday) ---
    const checkinDates = new Set(all.map((c) => c.checkin_date));
    let currentStreak = 0;
    let cursor = checkinDates.has(today) ? today : addDays(today, -1);
    while (checkinDates.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    // --- Distribution (index 0 = mood 1) ---
    const moodDistribution: [number, number, number, number, number] = [
      0, 0, 0, 0, 0,
    ];
    for (const c of inRange) {
      if (c.mood >= 1 && c.mood <= 5) moodDistribution[c.mood - 1] += 1;
    }

    // --- Trend series (one point per day, gaps stay null) ---
    const byDate = new Map(inRange.map((c) => [c.checkin_date, c]));
    const moodTrend: MoodTrendPoint[] = [];
    for (let i = 0; i < rangeDays; i++) {
      const date = addDays(rangeStart, i);
      const c = byDate.get(date);
      moodTrend.push({
        date,
        mood: c?.mood ?? null,
        energy: c?.energy ?? null,
      });
    }

    // --- Chat activity (READ-ONLY on conversations/messages) ---
    const { data: conversations, error: convError } = await supabaseServer
      .from('conversations')
      .select('id')
      .eq('user_id', userId);

    if (convError) {
      logSupabaseError('Supabase getAnalyticsSummary conversations error:', convError, {
        userId,
        table: 'conversations',
      });
      throw convError;
    }

    const conversationIds = (conversations ?? []).map((c) => c.id);
    const messagesByDay = new Map<string, number>();
    const activeConversations = new Set<string>();

    if (conversationIds.length > 0) {
      const { data: messages, error: msgError } = await supabaseServer
        .from('conversation_messages')
        .select('conversation_id, created_at')
        .in('conversation_id', conversationIds)
        .eq('role', 'user')
        .gte('created_at', `${rangeStart}T00:00:00Z`)
        .lte('created_at', `${addDays(today, 1)}T00:00:00Z`);

      if (msgError) {
        logSupabaseError('Supabase getAnalyticsSummary messages error:', msgError, {
          userId,
          table: 'conversation_messages',
        });
        throw msgError;
      }

      for (const m of messages ?? []) {
        const day = m.created_at.slice(0, 10);
        messagesByDay.set(day, (messagesByDay.get(day) ?? 0) + 1);
        activeConversations.add(m.conversation_id);
      }
    }

    const activity: ActivityPoint[] = [];
    for (let i = 0; i < rangeDays; i++) {
      const date = addDays(rangeStart, i);
      activity.push({ date, messages: messagesByDay.get(date) ?? 0 });
    }

    const summary: AnalyticsSummary = {
      rangeDays,
      averageMood,
      moodDelta,
      currentStreak,
      totalCheckins: inRange.length,
      moodDistribution,
      moodTrend,
      activity,
      chatSessions: activeConversations.size,
    };

    return { data: summary, error: null };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error('Failed to build analytics summary'),
    };
  }
}
