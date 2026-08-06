/**
 * Analytics Check-in API Route
 * GET  /api/analytics/checkin?date=YYYY-MM-DD — that day's check-in (or null)
 * POST /api/analytics/checkin — upsert the day's mood check-in
 * Auth: session cookie required (401 otherwise).
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import {
  upsertCheckin,
  getCheckinForDate,
} from '@/lib/services/analytics-service';
import { ANALYTICS } from '@/lib/constants';

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD');

const checkinSchema = z.object({
  mood: z.number().int().min(1).max(5),
  energy: z.number().int().min(1).max(5).optional(),
  note: z.string().trim().max(ANALYTICS.NOTE_MAX_LENGTH).optional(),
  date: dateSchema, // user's local day
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const parsed = dateSchema.safeParse(searchParams.get('date'));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Query param "date" must be YYYY-MM-DD' },
        { status: 400 }
      );
    }

    const { data, error } = await getCheckinForDate(session.id, parsed.data);
    if (error) {
      console.error('GET checkin error:', error);
      return NextResponse.json(
        { error: 'Failed to get check-in' },
        { status: 500 }
      );
    }

    return NextResponse.json({ checkin: data });
  } catch (error) {
    console.error('Checkin GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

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

    const parsed = checkinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    const { mood, energy, note, date } = parsed.data;
    const { data, error } = await upsertCheckin({
      userId: session.id,
      mood,
      energy,
      note: note || undefined,
      checkinDate: date,
    });

    if (error || !data) {
      console.error('POST checkin error:', error);
      return NextResponse.json(
        { error: 'Failed to save check-in' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, checkin: data });
  } catch (error) {
    console.error('Checkin POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
