/**
 * Prediction Feedback API Route
 * POST /api/analytics/feedback  { wellnessScoreId, correctedMood: 1-5, note? }
 * Stores a user correction in score_corrections. The original AI prediction
 * is never modified. Auth: session cookie required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import { createCorrection } from '@/lib/services/wellness-service';
import { WELLNESS } from '@/lib/constants';

const bodySchema = z.object({
  wellnessScoreId: z.string().uuid(),
  correctedMood: z.number().int().min(1).max(5),
  note: z.string().trim().max(WELLNESS.FEEDBACK_NOTE_MAX_LENGTH).optional(),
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

    const { wellnessScoreId, correctedMood, note } = parsed.data;
    const { data, error } = await createCorrection(
      session.id,
      wellnessScoreId,
      correctedMood,
      note || undefined
    );

    if (error || !data) {
      const notFound = error?.message === 'Prediction not found';
      console.error('POST feedback error:', error);
      return NextResponse.json(
        { error: notFound ? 'Prediction not found' : 'Failed to save feedback' },
        { status: notFound ? 404 : 500 }
      );
    }

    return NextResponse.json({ success: true, correction: data });
  } catch (error) {
    console.error('Feedback POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
