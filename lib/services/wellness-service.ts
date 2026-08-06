/**
 * Wellness Service
 * Business logic for AI-driven per-day wellness assessments and user
 * feedback (corrections). Reads conversation data READ-ONLY; the chat
 * pipeline is never modified.
 * SERVER-SIDE ONLY
 *
 * Conventions (same as conversation-service):
 * - all DB access via supabaseServer
 * - every function returns { data, error } and never throws to the route
 */

import { getSupabaseServerClient } from '@/lib/supabase/server';

const supabaseServer = getSupabaseServerClient();
import {
  analyzeDayConversation,
  TranscriptMessage,
} from '@/lib/ai/wellness-analyzer';
import { WELLNESS } from '@/lib/constants';
import {
  LLMWellnessAnalysis,
  WellnessSeries,
  WellnessSeriesPoint,
  WellnessCorrection,
} from '@/types/database';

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

function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toDateString(d);
}

/** All conversation ids belonging to a user (read-only). */
async function getUserConversationIds(userId: string): Promise<string[]> {
  const { data, error } = await supabaseServer
    .from('conversations')
    .select('id')
    .eq('user_id', userId);

  if (error) {
    logSupabaseError('Supabase getUserConversationIds error:', error, { userId });
    throw error;
  }
  return (data ?? []).map((c) => c.id);
}

/**
 * Distinct days (≤ yesterday, within lookback) where the user sent messages
 * but no wellness score exists yet. Newest first, so recent days appear on
 * the chart soonest.
 */
export async function getPendingDays(
  userId: string,
  today: string
): Promise<{ data: string[] | null; error: Error | null }> {
  try {
    const lookbackStart = addDays(today, -WELLNESS.LOOKBACK_DAYS);
    const conversationIds = await getUserConversationIds(userId);
    if (conversationIds.length === 0) return { data: [], error: null };

    const { data: messages, error: msgError } = await supabaseServer
      .from('conversation_messages')
      .select('created_at')
      .in('conversation_id', conversationIds)
      .eq('role', 'user')
      .gte('created_at', `${lookbackStart}T00:00:00Z`)
      .lt('created_at', `${today}T00:00:00Z`); // completed days only

    if (msgError) {
      logSupabaseError('Supabase getPendingDays messages error:', msgError, { userId });
      throw msgError;
    }

    const activeDays = new Set(
      (messages ?? []).map((m) => m.created_at.slice(0, 10))
    );
    if (activeDays.size === 0) return { data: [], error: null };

    const { data: scored, error: scoreError } = await supabaseServer
      .from('wellness_scores')
      .select('analysis_date')
      .eq('user_id', userId)
      .not('analysis_date', 'is', null)
      .gte('analysis_date', lookbackStart);

    if (scoreError) {
      logSupabaseError('Supabase getPendingDays scores error:', scoreError, { userId });
      throw scoreError;
    }

    const scoredDays = new Set((scored ?? []).map((s) => s.analysis_date));
    const pending = [...activeDays]
      .filter((d) => !scoredDays.has(d))
      .sort()
      .reverse(); // newest first

    return { data: pending, error: null };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error('Failed to find pending days'),
    };
  }
}

/**
 * Analyze one completed day and store the assessment.
 * Idempotent: UNIQUE(user_id, analysis_date) — re-analysis is skipped.
 */
export async function analyzeAndStoreDay(
  userId: string,
  date: string
): Promise<{ data: boolean; error: Error | null }> {
  try {
    const conversationIds = await getUserConversationIds(userId);
    if (conversationIds.length === 0) return { data: false, error: null };

    const { data: messages, error: msgError } = await supabaseServer
      .from('conversation_messages')
      .select('role, content, created_at')
      .in('conversation_id', conversationIds)
      .gte('created_at', `${date}T00:00:00Z`)
      .lt('created_at', `${addDays(date, 1)}T00:00:00Z`)
      .order('created_at', { ascending: true });

    if (msgError) {
      logSupabaseError('Supabase analyzeAndStoreDay messages error:', msgError, {
        userId,
        date,
      });
      throw msgError;
    }

    const transcript: TranscriptMessage[] = (messages ?? [])
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    const { data: result, error: aiError } = await analyzeDayConversation(
      transcript,
      date
    );
    if (aiError || !result) {
      // Analysis failure is non-fatal — the day stays pending and is
      // retried on a later visit.
      return { data: false, error: aiError };
    }

    const { error: insertError } = await supabaseServer
      .from('wellness_scores')
      .upsert(
        {
          user_id: userId,
          score: Math.round(result.score * 100) / 100,
          summary: result.analysis.explanation,
          contributing_signals: { llm_analysis: result.analysis },
          model_version: WELLNESS.MODEL_VERSION,
          rule_version: WELLNESS.RULE_VERSION,
          analysis_date: date,
        },
        { onConflict: 'user_id,analysis_date', ignoreDuplicates: true }
      );

    if (insertError) {
      logSupabaseError('Supabase analyzeAndStoreDay insert error:', insertError, {
        userId,
        date,
      });
      throw insertError;
    }

    return { data: true, error: null };
  } catch (error) {
    return {
      data: false,
      error: error instanceof Error ? error : new Error('Failed to analyze day'),
    };
  }
}

/**
 * The wellness series for the chart + detail panels: analyzed days in range,
 * their corrections, aggregate stats, and how many days still need analysis.
 */
export async function getWellnessSeries(
  userId: string,
  rangeDays: number,
  today: string
): Promise<{ data: WellnessSeries | null; error: Error | null }> {
  try {
    const rangeStart = addDays(today, -(rangeDays - 1));

    const { data: scores, error: scoreError } = await supabaseServer
      .from('wellness_scores')
      .select('id, score, summary, contributing_signals, analysis_date')
      .eq('user_id', userId)
      .not('analysis_date', 'is', null)
      .gte('analysis_date', rangeStart)
      .lte('analysis_date', today)
      .order('analysis_date', { ascending: true });

    if (scoreError) {
      logSupabaseError('Supabase getWellnessSeries scores error:', scoreError, {
        userId,
      });
      throw scoreError;
    }

    const scoreRows = scores ?? [];

    // Latest correction per score (score_corrections keeps the full history;
    // the UI shows the most recent one)
    const correctionsByScore = new Map<string, WellnessCorrection>();
    if (scoreRows.length > 0) {
      const { data: corrections, error: corrError } = await supabaseServer
        .from('score_corrections')
        .select('id, wellness_score_id, corrected_score, user_note, created_at')
        .eq('user_id', userId)
        .in(
          'wellness_score_id',
          scoreRows.map((s) => s.id)
        )
        .order('created_at', { ascending: true });

      if (corrError) {
        logSupabaseError('Supabase getWellnessSeries corrections error:', corrError, {
          userId,
        });
        throw corrError;
      }

      for (const c of corrections ?? []) {
        // ascending order → later rows overwrite, leaving the latest
        correctionsByScore.set(c.wellness_score_id, {
          id: c.id,
          corrected_score: Number(c.corrected_score),
          user_note: c.user_note,
          created_at: c.created_at,
        });
      }
    }

    const points: WellnessSeriesPoint[] = scoreRows.map((s) => ({
      scoreId: s.id,
      date: s.analysis_date,
      score: Number(s.score),
      summary: s.summary,
      analysis:
        (s.contributing_signals?.llm_analysis as LLMWellnessAnalysis) ?? null,
      correction: correctionsByScore.get(s.id) ?? null,
    }));

    // --- Stats ---
    const averageScore =
      points.length > 0
        ? points.reduce((sum, p) => sum + p.score, 0) / points.length
        : null;
    const bestDay =
      points.length > 0
        ? points.reduce(
            (best, p) => (p.score > best.score ? { date: p.date, score: p.score } : best),
            { date: points[0].date, score: points[0].score }
          )
        : null;

    // --- Chat sessions in range (READ-ONLY) ---
    const conversationIds = await getUserConversationIds(userId);
    let chatSessions = 0;
    if (conversationIds.length > 0) {
      const { data: messages, error: msgError } = await supabaseServer
        .from('conversation_messages')
        .select('conversation_id')
        .in('conversation_id', conversationIds)
        .eq('role', 'user')
        .gte('created_at', `${rangeStart}T00:00:00Z`)
        .lte('created_at', `${addDays(today, 1)}T00:00:00Z`);

      if (msgError) {
        logSupabaseError('Supabase getWellnessSeries sessions error:', msgError, {
          userId,
        });
        throw msgError;
      }
      chatSessions = new Set((messages ?? []).map((m) => m.conversation_id)).size;
    }

    const { data: pendingDays, error: pendingError } = await getPendingDays(
      userId,
      today
    );
    if (pendingError) throw pendingError;

    const series: WellnessSeries = {
      rangeDays,
      points,
      pendingDays: (pendingDays ?? []).length,
      averageScore,
      bestDay,
      daysAnalyzed: points.length,
      chatSessions,
    };

    return { data: series, error: null };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error
          ? error
          : new Error('Failed to build wellness series'),
    };
  }
}

/**
 * Record a user correction to an AI prediction. The original prediction is
 * never modified — corrections are an append-only audit trail.
 */
export async function createCorrection(
  userId: string,
  wellnessScoreId: string,
  correctedMood: number, // 1-5, mapped to 0-1
  note?: string
): Promise<{ data: WellnessCorrection | null; error: Error | null }> {
  try {
    // Verify the prediction exists and belongs to this user
    const { data: score, error: scoreError } = await supabaseServer
      .from('wellness_scores')
      .select('id, score, user_id')
      .eq('id', wellnessScoreId)
      .eq('user_id', userId)
      .maybeSingle();

    if (scoreError) {
      logSupabaseError('Supabase createCorrection lookup error:', scoreError, {
        userId,
        wellnessScoreId,
      });
      throw scoreError;
    }
    if (!score) {
      return { data: null, error: new Error('Prediction not found') };
    }

    const correctedScore = Math.round(((correctedMood - 1) / 4) * 100) / 100;

    const { data: correction, error: insertError } = await supabaseServer
      .from('score_corrections')
      .insert({
        wellness_score_id: wellnessScoreId,
        user_id: userId,
        original_score: score.score,
        corrected_score: correctedScore,
        user_note: note ?? null,
      })
      .select('id, corrected_score, user_note, created_at')
      .single();

    if (insertError || !correction) {
      logSupabaseError('Supabase createCorrection insert error:', insertError, {
        userId,
        wellnessScoreId,
      });
      throw insertError ?? new Error('Insert returned no row');
    }

    return {
      data: {
        id: correction.id,
        corrected_score: Number(correction.corrected_score),
        user_note: correction.user_note,
        created_at: correction.created_at,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error ? error : new Error('Failed to save correction'),
    };
  }
}
