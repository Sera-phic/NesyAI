/**
 * Wellness Generation API Route
 * POST /api/analytics/generate  { date: YYYY-MM-DD }
 * Analyzes up to WELLNESS.GENERATE_BATCH_SIZE pending days (completed days
 * with chat activity but no score). The client loops until remaining = 0.
 * Auth: session cookie required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import {
  getPendingDays,
  analyzeAndStoreDay,
} from '@/lib/services/wellness-service';
import { WELLNESS } from '@/lib/constants';

const bodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    const { data: pending, error: pendingError } = await getPendingDays(
      session.id,
      parsed.data.date
    );
    if (pendingError || pending === null) {
      console.error('Generate pending-days error:', pendingError);
      return NextResponse.json(
        { error: 'Failed to find days to analyze' },
        { status: 500 }
      );
    }

    const batch = pending.slice(0, WELLNESS.GENERATE_BATCH_SIZE);
    let analyzed = 0;
    let failed = 0;

    // Sequential on purpose: keeps OpenRouter usage gentle and per-call
    // failures isolated (a failed day stays pending and is retried later).
    for (const day of batch) {
      const { data: ok } = await analyzeAndStoreDay(session.id, day);
      if (ok) analyzed += 1;
      else failed += 1;
    }

    return NextResponse.json({
      analyzed,
      failed,
      remaining: pending.length - batch.length,
    });
  } catch (error) {
    console.error('Generate POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
