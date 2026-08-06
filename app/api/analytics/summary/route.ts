/**
 * Analytics Summary API Route
 * GET /api/analytics/summary?range=7|30|90&date=YYYY-MM-DD
 * One aggregate payload for the whole analytics page (trend, distribution,
 * activity, stats, streak). Auth: session cookie required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import { getAnalyticsSummary } from '@/lib/services/analytics-service';
import { ANALYTICS } from '@/lib/constants';

const querySchema = z.object({
  range: z
    .enum(['7', '30', '90'])
    .default(String(ANALYTICS.DEFAULT_RANGE_DAYS) as '7' | '30' | '90'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      range: searchParams.get('range') ?? undefined,
      date: searchParams.get('date'),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid query' },
        { status: 400 }
      );
    }

    const rangeDays = Number(parsed.data.range);
    const { data, error } = await getAnalyticsSummary(
      session.id,
      rangeDays,
      parsed.data.date
    );

    if (error || !data) {
      console.error('GET summary error:', error);
      return NextResponse.json(
        { error: 'Failed to build analytics summary' },
        { status: 500 }
      );
    }

    return NextResponse.json({ summary: data });
  } catch (error) {
    console.error('Summary GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
