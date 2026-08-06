/**
 * MoodCheckinCard
 * Daily mood check-in widget — 5 mood buttons, optional energy slider + note.
 * Upserts via POST /api/analytics/checkin; shows current value if already
 * checked in today and allows updating it.
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Pencil } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { ANALYTICS, API_ENDPOINTS } from '@/lib/constants';
import { MoodCheckin } from '@/types/database';

interface MoodCheckinCardProps {
  /** Today's existing check-in (null if none yet). */
  checkin: MoodCheckin | null;
  /** Today's date as YYYY-MM-DD in the user's local timezone. */
  today: string;
  /** Called with the saved check-in so the page can refresh the summary. */
  onSaved: (checkin: MoodCheckin) => void;
}

export default function MoodCheckinCard({
  checkin,
  today,
  onSaved,
}: MoodCheckinCardProps) {
  const [editing, setEditing] = useState(false);
  const [mood, setMood] = useState<number | null>(checkin?.mood ?? null);
  const [energy, setEnergy] = useState<number>(checkin?.energy ?? 3);
  const [note, setNote] = useState(checkin?.note ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showForm = !checkin || editing;

  const handleSubmit = async () => {
    if (mood === null || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ANALYTICS_CHECKIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood,
          energy,
          note: note.trim() || undefined,
          date: today,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.checkin) {
        throw new Error(json.error || 'Failed to save check-in');
      }
      setEditing(false);
      onSaved(json.checkin);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save check-in');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassCard className="p-6">
      {showForm ? (
        <>
          <h2 className="text-lg font-semibold text-nesy-surface">
            {checkin ? 'Update today’s check-in' : 'How are you feeling today?'}
          </h2>
          <p className="mt-1 text-sm text-nesy-muted">
            A quick daily check-in helps you see your trends over time.
          </p>

          {/* Mood buttons */}
          <div className="mt-5 flex flex-wrap gap-3">
            {ANALYTICS.MOOD_SCALE.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(m.value)}
                aria-pressed={mood === m.value}
                className={
                  'flex min-w-[72px] flex-col items-center gap-1 rounded-2xl border px-4 py-3 transition-all ' +
                  (mood === m.value
                    ? 'border-nesy-positive bg-nesy-positive/20 scale-105'
                    : 'border-nesy-accent/40 bg-nesy-accent/10 hover:border-nesy-accent')
                }
              >
                <span className="text-2xl">{m.emoji}</span>
                <span
                  className={
                    'text-xs font-medium ' +
                    (mood === m.value ? 'text-nesy-positive' : 'text-nesy-muted')
                  }
                >
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          {/* Energy + note appear once a mood is picked */}
          {mood !== null && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-5">
                <label className="text-xs font-medium uppercase tracking-wide text-nesy-muted">
                  Energy level: {energy}/5
                </label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={energy}
                  onChange={(e) => setEnergy(Number(e.target.value))}
                  className="mt-2 w-full accent-nesy-positive"
                />
              </div>

              <div className="mt-4">
                <textarea
                  value={note}
                  onChange={(e) =>
                    setNote(e.target.value.slice(0, ANALYTICS.NOTE_MAX_LENGTH))
                  }
                  placeholder="Anything on your mind? (optional)"
                  rows={2}
                  className="w-full resize-none rounded-xl border border-nesy-accent/40 bg-nesy-accent/10 px-4 py-3 text-sm text-nesy-surface placeholder-nesy-muted outline-none focus:border-nesy-accent"
                />
              </div>

              {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                  className="rounded-xl bg-nesy-positive px-5 py-2.5 text-sm font-semibold text-nesy-bg transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {saving
                    ? 'Saving…'
                    : checkin
                      ? 'Update check-in'
                      : 'Save check-in'}
                </button>
                {checkin && (
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="text-sm text-nesy-muted hover:text-nesy-surface"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </>
      ) : (
        /* Already checked in today */
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl">
              {ANALYTICS.MOOD_SCALE[checkin.mood - 1]?.emoji}
            </span>
            <div>
              <p className="text-sm font-semibold text-nesy-surface">
                You checked in today — feeling{' '}
                {ANALYTICS.MOOD_SCALE[checkin.mood - 1]?.label.toLowerCase()}.
              </p>
              <p className="mt-0.5 text-xs text-nesy-muted">
                {checkin.energy
                  ? `Energy ${checkin.energy}/5. `
                  : ''}
                Come back tomorrow to keep your streak going.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setMood(checkin.mood);
              setEnergy(checkin.energy ?? 3);
              setNote(checkin.note ?? '');
              setEditing(true);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-nesy-accent/40 px-3.5 py-2 text-sm text-nesy-muted transition-colors hover:text-nesy-surface"
          >
            <Pencil size={14} />
            Update
          </button>
        </div>
      )}
    </GlassCard>
  );
}
