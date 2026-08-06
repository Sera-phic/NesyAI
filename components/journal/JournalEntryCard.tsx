/**
 * JournalEntryCard
 * One diary entry: date header (+ "edited" marker), content with preserved
 * line breaks, and Edit / Delete actions. Delete uses inline confirmation.
 * Editing swaps the card into the composer in place.
 */

'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import JournalComposer from '@/components/journal/JournalComposer';
import { API_ENDPOINTS } from '@/lib/constants';
import { DiaryEntry } from '@/types/database';

interface JournalEntryCardProps {
  entry: DiaryEntry;
  onUpdated: (entry: DiaryEntry) => void;
  onDeleted: (entryId: string) => void;
}

function formatEntryDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatEntryTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function JournalEntryCard({
  entry,
  onUpdated,
  onDeleted,
}: JournalEntryCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wasEdited = entry.updated_at !== entry.created_at;

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(
        `${API_ENDPOINTS.JOURNAL}?entryId=${entry.id}`,
        { method: 'DELETE' }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete entry');
      onDeleted(entry.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete entry');
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  if (editing) {
    return (
      <JournalComposer
        entryId={entry.id}
        initialContent={entry.content}
        autoFocus
        onSaved={(updated) => {
          setEditing(false);
          onUpdated(updated);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-nesy-muted">
            {formatEntryDate(entry.created_at)}
            <span className="text-nesy-muted/60">
              {' '}· {formatEntryTime(entry.created_at)}
              {wasEdited && ' · edited'}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {confirmingDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-nesy-muted">Delete this entry?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-400/20 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-400/30 disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="text-xs text-nesy-muted hover:text-nesy-surface"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Edit entry"
                className="rounded-lg p-1.5 text-nesy-muted transition-colors hover:bg-nesy-accent/20 hover:text-nesy-surface"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label="Delete entry"
                className="rounded-lg p-1.5 text-nesy-muted transition-colors hover:bg-red-400/15 hover:text-red-300"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-nesy-surface">
        {entry.content}
      </p>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </GlassCard>
  );
}
