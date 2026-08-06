/**
 * DayDetailPanel
 * Slide-over showing the full AI assessment for one day: state + score,
 * confidence, detected emotions, stress level, risk signals (non-diagnostic),
 * the AI's explanation, the day's conversation summary, and the feedback flow.
 *
 * Rendered inside .dashboard-shell, whose transform creates a CSS containing
 * block — so position:fixed here anchors to the content area, not the viewport.
 */

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { X, AlertCircle, Quote, MessageSquareText } from 'lucide-react';
import PredictionFeedback from '@/components/analytics/PredictionFeedback';
import { ANALYTICS, WELLNESS } from '@/lib/constants';
import { WellnessSeriesPoint, WellnessCorrection, RiskSignal } from '@/types/database';

interface DayDetailPanelProps {
  point: WellnessSeriesPoint;
  onClose: () => void;
  onCorrectionSaved: (scoreId: string, correction: WellnessCorrection) => void;
}

function formatFullDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** 0-1 → mood label via the shared 1-5 scale. */
function scoreToMoodLabel(score: number): string {
  const idx = Math.min(4, Math.max(0, Math.round(score * 4)));
  return `${ANALYTICS.MOOD_SCALE[idx].emoji} ${ANALYTICS.MOOD_SCALE[idx].label}`;
}

function MeterBar({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-nesy-accent/20">
      <div
        className={`h-full rounded-full ${colorClass}`}
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}

function RiskSignalRow({ label, signal }: { label: string; signal: RiskSignal }) {
  return (
    <div className="rounded-xl border border-nesy-warm/30 bg-nesy-warm/10 p-3">
      <p className="text-xs font-semibold text-nesy-warm">
        {label} · {signal.level}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-nesy-muted">
        “{signal.evidence}”
      </p>
      <Link
        href="/dashboard/therapists"
        className="mt-2 inline-block text-xs text-nesy-surface underline decoration-nesy-accent underline-offset-2 hover:text-nesy-positive"
      >
        Consider talking to a professional →
      </Link>
    </div>
  );
}

export default function DayDetailPanel({
  point,
  onClose,
  onCorrectionSaved,
}: DayDetailPanelProps) {
  const analysis = point.analysis;
  const scoreOutOf100 = Math.round(point.score * 100);
  const emotions = analysis
    ? Object.entries(analysis.emotions)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
    : [];
  const riskEntries = analysis
    ? (
        Object.entries(analysis.risk_signals) as [string, RiskSignal | null][]
      ).filter((entry): entry is [string, RiskSignal] => entry[1] !== null)
    : [];

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-nesy-bg/60 backdrop-blur-sm"
      />

      {/* Panel */}
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.3 }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto border-l border-nesy-accent/40 bg-nesy-bg/95 p-6 shadow-2xl backdrop-blur-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-nesy-muted">
              {formatFullDate(point.date)}
            </p>
            <h2 className="mt-1 text-xl font-bold capitalize text-nesy-surface">
              {analysis?.mental_state_label ?? 'Assessment'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl border border-nesy-accent/40 p-2 text-nesy-muted transition-colors hover:text-nesy-surface"
          >
            <X size={16} />
          </button>
        </div>

        {/* Score + confidence */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-nesy-accent/40 bg-nesy-accent/10 p-4">
            <p className="text-[11px] uppercase tracking-wide text-nesy-muted">
              Wellness score
            </p>
            <p className="mt-1 text-2xl font-bold text-nesy-positive">
              {scoreOutOf100}
              <span className="text-sm font-normal text-nesy-muted">/100</span>
            </p>
          </div>
          <div className="rounded-xl border border-nesy-accent/40 bg-nesy-accent/10 p-4">
            <p className="text-[11px] uppercase tracking-wide text-nesy-muted">
              AI confidence
            </p>
            <p className="mt-1 text-2xl font-bold text-nesy-surface">
              {analysis ? Math.round(analysis.confidence * 100) : '—'}
              <span className="text-sm font-normal text-nesy-muted">%</span>
            </p>
          </div>
        </div>

        {/* Emotions */}
        {emotions.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-nesy-muted">
              Detected emotions
            </h3>
            <div className="mt-3 space-y-2.5">
              {emotions.map(([name, value]) => (
                <div key={name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="capitalize text-nesy-surface">{name}</span>
                    <span className="text-nesy-muted">{Math.round(value * 100)}%</span>
                  </div>
                  <MeterBar value={value} colorClass="bg-nesy-positive/70" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stress */}
        {analysis && (
          <div className="mt-6">
            <div className="mb-1 flex justify-between text-xs">
              <h3 className="font-semibold uppercase tracking-wide text-nesy-muted">
                Stress level
              </h3>
              <span className="text-nesy-muted">
                {Math.round(analysis.stress_level * 100)}%
              </span>
            </div>
            <MeterBar
              value={analysis.stress_level}
              colorClass={
                analysis.stress_level > 0.66
                  ? 'bg-nesy-warm'
                  : 'bg-nesy-accent'
              }
            />
          </div>
        )}

        {/* Risk signals — only when present, never diagnostic */}
        {riskEntries.length > 0 && (
          <div className="mt-6">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-nesy-muted">
              <AlertCircle size={13} /> Signals worth attention
            </h3>
            <div className="mt-3 space-y-3">
              {riskEntries.map(([key, signal]) => (
                <RiskSignalRow
                  key={key}
                  label={
                    WELLNESS.RISK_SIGNAL_LABELS[
                      key as keyof typeof WELLNESS.RISK_SIGNAL_LABELS
                    ] ?? key
                  }
                  signal={signal}
                />
              ))}
            </div>
          </div>
        )}

        {/* Why */}
        {analysis && (
          <div className="mt-6">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-nesy-muted">
              <Quote size={13} /> Why the AI assessed it this way
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-nesy-surface">
              {analysis.explanation}
            </p>
          </div>
        )}

        {/* Day summary */}
        {analysis && (
          <div className="mt-6">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-nesy-muted">
              <MessageSquareText size={13} /> That day&apos;s conversation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-nesy-muted">
              {analysis.day_summary}
            </p>
            <p className="mt-1 text-[11px] text-nesy-muted/70">
              Based on {analysis.message_count} message
              {analysis.message_count === 1 ? '' : 's'} you sent.
            </p>
          </div>
        )}

        {/* Feedback / existing correction */}
        <div className="mt-6 border-t border-nesy-accent/30 pt-5">
          {point.correction ? (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-nesy-warm">
                Your correction
              </h3>
              <p className="mt-2 text-sm text-nesy-surface">
                You said this day felt more like{' '}
                <span className="font-semibold">
                  {scoreToMoodLabel(point.correction.corrected_score)}
                </span>
                <span className="text-nesy-muted">
                  {' '}
                  (AI said {scoreToMoodLabel(point.score)})
                </span>
              </p>
              {point.correction.user_note && (
                <p className="mt-1.5 text-xs italic text-nesy-muted">
                  “{point.correction.user_note}”
                </p>
              )}
            </div>
          ) : (
            <PredictionFeedback
              wellnessScoreId={point.scoreId}
              onCorrectionSaved={(c) => onCorrectionSaved(point.scoreId, c)}
            />
          )}
        </div>

        {/* Disclaimer */}
        <p className="mt-6 text-[11px] leading-relaxed text-nesy-muted/70">
          {WELLNESS.PANEL_DISCLAIMER}
        </p>
      </motion.aside>
    </>
  );
}
