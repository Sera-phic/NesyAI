/**
 * PredictionFeedback
 * "Does this feel right?" block inside the day detail panel.
 * Lets the user pick the mood that actually matched the day (+ optional note)
 * and stores it as a correction — the AI prediction is never overwritten.
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { ANALYTICS, WELLNESS, API_ENDPOINTS } from '@/lib/constants';
import { WellnessCorrection } from '@/types/database';

interface PredictionFeedbackProps {
  wellnessScoreId: string;
  onCorrectionSaved: (correction: WellnessCorrection) => void;
}

export default function PredictionFeedback({
  wellnessScoreId,
  onCorrectionSaved,
}: PredictionFeedbackProps) {
  const [mode, setMode] = useState<'ask' | 'confirmed' | 'correcting'>('ask');
  const [mood, setMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (mood === null || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ANALYTICS_FEEDBACK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wellnessScoreId,
          correctedMood: mood,
          note: note.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.correction) {
        throw new Error(json.error || 'Failed to save feedback');
      }
      onCorrectionSaved(json.correction);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save feedback');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'confirmed') {
    return (
      <p className="text-xs text-nesy-muted">
        Thanks — glad the assessment felt right. 💚
      </p>
    );
  }

  return (
    <div>
      {mode === 'ask' && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-nesy-surface">Does this feel right?</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('confirmed')}
              className="flex items-center gap-1.5 rounded-xl border border-nesy-accent/40 px-3 py-1.5 text-xs text-nesy-muted transition-colors hover:border-nesy-positive hover:text-nesy-positive"
            >
              <ThumbsUp size={13} /> Yes
            </button>
            <button
              type="button"
              onClick={() => setMode('correcting')}
              className="flex items-center gap-1.5 rounded-xl border border-nesy-accent/40 px-3 py-1.5 text-xs text-nesy-muted transition-colors hover:border-nesy-warm hover:text-nesy-warm"
            >
              <ThumbsDown size={13} /> Not quite
            </button>
          </div>
        </div>
      )}

      {mode === 'correcting' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="overflow-hidden"
        >
          <p className="text-sm text-nesy-surface">
            How did that day actually feel?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ANALYTICS.MOOD_SCALE.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(m.value)}
                aria-pressed={mood === m.value}
                className={
                  'flex flex-col items-center gap-0.5 rounded-xl border px-3 py-2 transition-all ' +
                  (mood === m.value
                    ? 'border-nesy-warm bg-nesy-warm/15'
                    : 'border-nesy-accent/40 bg-nesy-accent/10 hover:border-nesy-accent')
                }
              >
                <span className="text-lg">{m.emoji}</span>
                <span
                  className={
                    'text-[10px] font-medium ' +
                    (mood === m.value ? 'text-nesy-warm' : 'text-nesy-muted')
                  }
                >
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          <textarea
            value={note}
            onChange={(e) =>
              setNote(e.target.value.slice(0, WELLNESS.FEEDBACK_NOTE_MAX_LENGTH))
            }
            placeholder="What did the AI miss? (optional)"
            rows={2}
            className="mt-3 w-full resize-none rounded-xl border border-nesy-accent/40 bg-nesy-accent/10 px-3 py-2.5 text-sm text-nesy-surface placeholder-nesy-muted outline-none focus:border-nesy-accent"
          />

          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={mood === null || saving}
              className="rounded-xl bg-nesy-positive px-4 py-2 text-xs font-semibold text-nesy-bg transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Submit correction'}
            </button>
            <button
              type="button"
              onClick={() => setMode('ask')}
              className="text-xs text-nesy-muted hover:text-nesy-surface"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
