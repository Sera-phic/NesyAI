/**
 * Analytics Page — /dashboard/profile/analytics
 * AI-driven mental wellness dashboard: per-day wellness assessments are
 * predicted automatically from conversations (lazy batch analysis on visit),
 * shown as an interactive time series with per-day detail panels and a
 * feedback/correction flow.
 * Auth is inherited from app/dashboard/layout.tsx (server-side JWT gate).
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Award, CalendarCheck, MessageCircle, LineChart } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import StatCard from '@/components/analytics/StatCard';
import RangeSelector from '@/components/analytics/RangeSelector';
import AnalysisBanner from '@/components/analytics/AnalysisBanner';
import WellnessTrendChart from '@/components/analytics/WellnessTrendChart';
import DayDetailPanel from '@/components/analytics/DayDetailPanel';
import { ANALYTICS, WELLNESS, API_ENDPOINTS } from '@/lib/constants';
import {
  WellnessSeries,
  WellnessSeriesPoint,
  WellnessCorrection,
} from '@/types/database';

/** Today as YYYY-MM-DD in the user's local timezone (not UTC). */
function localToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export default function AnalyticsPage() {
  const [today] = useState(localToday);
  const [rangeDays, setRangeDays] = useState<number>(ANALYTICS.DEFAULT_RANGE_DAYS);
  const [series, setSeries] = useState<WellnessSeries | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  /** null = idle; a number = analysis in progress with N days remaining */
  const [generating, setGenerating] = useState<number | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<WellnessSeriesPoint | null>(null);
  const generationStarted = useRef(false);

  const fetchSeries = useCallback(
    async (days: number): Promise<WellnessSeries> => {
      const res = await fetch(
        `${API_ENDPOINTS.ANALYTICS_WELLNESS}?range=${days}&date=${today}`
      );
      const json = await res.json();
      if (!res.ok || !json.series) {
        throw new Error(json.error || 'Failed to load analytics');
      }
      return json.series as WellnessSeries;
    },
    [today]
  );

  /**
   * Analyze pending days batch-by-batch, refreshing the chart after each
   * batch so points appear progressively. Stops when nothing is left or a
   * whole batch fails (failed days stay pending and retry on next visit).
   */
  const runGeneration = useCallback(
    async (days: number, initialPending: number) => {
      setGenerating(initialPending);
      try {
        let remaining = initialPending;
        while (remaining > 0) {
          const res = await fetch(API_ENDPOINTS.ANALYTICS_GENERATE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: today }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || 'Analysis failed');

          // Whole batch failed → stop so we don't loop on the same days
          if (json.analyzed === 0) break;

          setSeries(await fetchSeries(days));
          remaining = json.remaining + json.failed;
          setGenerating(remaining > 0 ? remaining : null);
        }
      } catch (e) {
        console.error('Wellness generation error:', e);
      } finally {
        setGenerating(null);
        // Final refresh so pendingDays and stats are accurate
        try {
          setSeries(await fetchSeries(days));
        } catch {
          /* keep last good series */
        }
      }
    },
    [fetchSeries, today]
  );

  // Initial load — then kick off analysis of any pending days (once)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchSeries(rangeDays);
        if (cancelled) return;
        setSeries(data);
        setLoading(false);
        if (data.pendingDays > 0 && !generationStarted.current) {
          generationStarted.current = true;
          runGeneration(rangeDays, data.pendingDays);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load analytics');
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRangeChange = async (days: number) => {
    setRangeDays(days);
    try {
      setSeries(await fetchSeries(days));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load analytics');
    }
  };

  /** Attach a saved correction to the point in state (prediction unchanged). */
  const handleCorrectionSaved = (
    scoreId: string,
    correction: WellnessCorrection
  ) => {
    setSeries((prev) =>
      prev
        ? {
            ...prev,
            points: prev.points.map((p) =>
              p.scoreId === scoreId ? { ...p, correction } : p
            ),
          }
        : prev
    );
    setSelectedPoint((prev) =>
      prev && prev.scoreId === scoreId ? { ...prev, correction } : prev
    );
  };

  const hasPoints = (series?.points.length ?? 0) > 0;

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10 lg:px-10">
      <PageHeader
        title="Wellness Analytics"
        subtitle={WELLNESS.DISCLAIMER}
        actions={
          <RangeSelector
            value={rangeDays}
            onChange={handleRangeChange}
            disabled={loading}
          />
        }
      />

      {loading ? (
        <div className="space-y-5">
          {[96, 320, 120].map((h, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-nesy-accent/40 bg-nesy-accent/10"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      ) : error ? (
        <GlassCard className="p-8 text-center">
          <p className="text-sm text-nesy-muted">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl border border-nesy-accent/40 px-4 py-2 text-sm text-nesy-surface hover:bg-nesy-accent/20"
          >
            Try again
          </button>
        </GlassCard>
      ) : (
        <div className="space-y-5">
          <AnimatePresence>
            {generating !== null && <AnalysisBanner remaining={generating} />}
          </AnimatePresence>

          {hasPoints && series ? (
            <>
              {/* Stat row */}
              <motion.div
                {...fadeUp}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <StatCard
                  icon={<Activity size={20} />}
                  label="Average wellness"
                  value={
                    series.averageScore !== null
                      ? `${Math.round(series.averageScore * 100)} / 100`
                      : '—'
                  }
                  sub={`last ${series.rangeDays} days`}
                  accentClassName="bg-nesy-positive/20 text-nesy-positive"
                />
                <StatCard
                  icon={<Award size={20} />}
                  label="Best day"
                  value={
                    series.bestDay
                      ? `${Math.round(series.bestDay.score * 100)} / 100`
                      : '—'
                  }
                  sub={series.bestDay ? formatShortDate(series.bestDay.date) : undefined}
                  accentClassName="bg-nesy-warm/20 text-nesy-warm"
                />
                <StatCard
                  icon={<CalendarCheck size={20} />}
                  label="Days analyzed"
                  value={String(series.daysAnalyzed)}
                  sub={`of ${series.rangeDays} days`}
                />
                <StatCard
                  icon={<MessageCircle size={20} />}
                  label="Chat sessions"
                  value={String(series.chatSessions)}
                  sub={`last ${series.rangeDays} days`}
                />
              </motion.div>

              {/* Interactive trend chart */}
              <motion.div {...fadeUp} transition={{ duration: 0.4, delay: 0.08 }}>
                <WellnessTrendChart
                  points={series.points}
                  rangeDays={series.rangeDays}
                  today={today}
                  onSelectPoint={setSelectedPoint}
                />
              </motion.div>
            </>
          ) : generating !== null ? (
            /* First analysis still running — banner above shows progress */
            <GlassCard className="p-10 text-center">
              <p className="text-sm text-nesy-muted">
                Your first wellness assessments are being generated…
              </p>
            </GlassCard>
          ) : (
            /* No analyzable conversations yet */
            <motion.div {...fadeUp} transition={{ duration: 0.4 }}>
              <GlassCard className="p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-nesy-accent/25 text-nesy-surface">
                  <LineChart size={26} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-nesy-surface">
                  Your wellness graph starts with a conversation
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-nesy-muted">
                  Chat with NeSy today, and tomorrow the AI will assess how your
                  day went — building a private, explainable picture of your
                  wellness over time.
                </p>
              </GlassCard>
            </motion.div>
          )}
        </div>
      )}

      {/* Day detail slide-over */}
      <AnimatePresence>
        {selectedPoint && (
          <DayDetailPanel
            point={selectedPoint}
            onClose={() => setSelectedPoint(null)}
            onCorrectionSaved={handleCorrectionSaved}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
