/**
 * Journal API Route
 * GET    /api/journal?page=1        — paginated entries (newest first)
 * POST   /api/journal               — { content } → create entry
 * PATCH  /api/journal               — { entryId, content } → update entry
 * DELETE /api/journal?entryId=...   — delete entry
 * Auth: session cookie required on every method.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import {
  getEntries,
  createEntry,
  updateEntry,
  deleteEntry,
} from '@/lib/services/journal-service';
import { JOURNAL } from '@/lib/constants';

const contentSchema = z
  .string()
  .trim()
  .min(1, 'Entry cannot be empty')
  .max(JOURNAL.ENTRY_MAX_LENGTH, 'Entry is too long');

const createSchema = z.object({ content: contentSchema });

const updateSchema = z.object({
  entryId: z.string().uuid(),
  content: contentSchema,
});

async function parseJson(request: NextRequest): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

    const { data, error } = await getEntries(session.id, page);
    if (error || !data) {
      console.error('GET journal error:', error);
      return NextResponse.json(
        { error: 'Failed to load journal entries' },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Journal GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await parseJson(request);
    if (body === null) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    const { data, error } = await createEntry(session.id, parsed.data.content);
    if (error || !data) {
      console.error('POST journal error:', error);
      return NextResponse.json({ error: 'Failed to create entry' }, { status: 500 });
    }

    return NextResponse.json({ success: true, entry: data });
  } catch (error) {
    console.error('Journal POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await parseJson(request);
    if (body === null) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
        { status: 400 }
      );
    }

    const { data, error } = await updateEntry(
      session.id,
      parsed.data.entryId,
      parsed.data.content
    );
    if (error || !data) {
      const notFound = error?.message === 'Entry not found';
      if (!notFound) console.error('PATCH journal error:', error);
      return NextResponse.json(
        { error: notFound ? 'Entry not found' : 'Failed to update entry' },
        { status: notFound ? 404 : 500 }
      );
    }

    return NextResponse.json({ success: true, entry: data });
  } catch (error) {
    console.error('Journal PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const parsedId = z.string().uuid().safeParse(searchParams.get('entryId'));
    if (!parsedId.success) {
      return NextResponse.json(
        { error: 'Query param "entryId" must be a valid id' },
        { status: 400 }
      );
    }

    const { data: ok, error } = await deleteEntry(session.id, parsedId.data);
    if (error || !ok) {
      const notFound = error?.message === 'Entry not found';
      if (!notFound) console.error('DELETE journal error:', error);
      return NextResponse.json(
        { error: notFound ? 'Entry not found' : 'Failed to delete entry' },
        { status: notFound ? 404 : 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Journal DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
