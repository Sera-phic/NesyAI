/**
 * Wellness Series API Route
 * GET /api/analytics/wellness?range=7|30|90&date=YYYY-MM-DD
 * AI per-day wellness assessments + corrections + stats + pending-day count.
 * Auth: session cookie required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import { getWellnessSeries } from '@/lib/services/wellness-service';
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

    const { data, error } = await getWellnessSeries(
      session.id,
      Number(parsed.data.range),
      parsed.data.date
    );

    if (error || !data) {
      console.error('GET wellness series error:', error);
      return NextResponse.json(
        { error: 'Failed to load wellness series' },
        { status: 500 }
      );
    }

    return NextResponse.json({ series: data });
  } catch (error) {
    console.error('Wellness GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
