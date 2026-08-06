/**
 * JournalComposer
 * Glass card with an auto-resizing textarea for writing a new entry, or —
 * when `initialContent`/`entryId` are provided — for editing an existing one.
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { JOURNAL, API_ENDPOINTS } from '@/lib/constants';
import { DiaryEntry } from '@/types/database';

interface JournalComposerProps {
  /** When set, the composer edits this entry instead of creating a new one. */
  entryId?: string;
  initialContent?: string;
  onSaved: (entry: DiaryEntry) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}

export default function JournalComposer({
  entryId,
  initialContent = '',
  onSaved,
  onCancel,
  autoFocus = false,
}: JournalComposerProps) {
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isEdit = Boolean(entryId);

  // Auto-resize to fit content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 400)}px`;
  }, [content]);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  const handleSave = async () => {
    const trimmed = content.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.JOURNAL, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit ? { entryId, content: trimmed } : { content: trimmed }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.entry) {
        throw new Error(json.error || 'Failed to save entry');
      }
      if (!isEdit) setContent('');
      onSaved(json.entry);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassCard className="p-5">
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) =>
          setContent(e.target.value.slice(0, JOURNAL.ENTRY_MAX_LENGTH))
        }
        placeholder="What's on your mind today?"
        rows={3}
        className="w-full resize-none bg-transparent text-sm leading-relaxed text-nesy-surface placeholder-nesy-muted outline-none"
      />

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <div className="mt-3 flex items-center justify-between border-t border-nesy-accent/20 pt-3">
        <span className="text-[11px] text-nesy-muted">
          {content.length.toLocaleString()} / {JOURNAL.ENTRY_MAX_LENGTH.toLocaleString()}
        </span>
        <div className="flex items-center gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-nesy-muted hover:text-nesy-surface"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!content.trim() || saving}
            className="flex items-center gap-1.5 rounded-xl bg-nesy-positive px-4 py-2 text-xs font-semibold text-nesy-bg transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <PenLine size={13} />
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save entry'}
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
