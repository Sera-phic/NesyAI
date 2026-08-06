/**
 * MoodTrendChart
 * Area chart of daily mood (1–5) over the selected range.
 * Days without a check-in are gaps (connectNulls=false) — no fake interpolation.
 */

'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import GlassCard from '@/components/ui/GlassCard';
import { COLORS, ANALYTICS } from '@/lib/constants';
import { MoodTrendPoint } from '@/types/database';

interface MoodTrendChartProps {
  data: MoodTrendPoint[];
}

/** "2026-07-17" → "Jul 17" */
function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length || payload[0].value == null) return null;
  const mood = payload[0].value as number;
  const scale = ANALYTICS.MOOD_SCALE[mood - 1];
  return (
    <div className="rounded-xl border border-nesy-accent/40 bg-nesy-bg/95 px-3 py-2 text-xs shadow-2xl">
      <p className="font-medium text-nesy-surface">{formatDay(label)}</p>
      <p className="mt-0.5 text-nesy-muted">
        Mood: {scale?.emoji} {scale?.label}
      </p>
    </div>
  );
}

export default function MoodTrendChart({ data }: MoodTrendChartProps) {
  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-semibold text-nesy-surface">Mood trend</h3>
      <p className="mt-0.5 text-xs text-nesy-muted">
        Your daily check-ins over time — gaps are days without a check-in.
      </p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.CALM_POSITIVE} stopOpacity={0.45} />
                <stop offset="100%" stopColor={COLORS.CALM_POSITIVE} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={COLORS.PRIMARY_ACCENT} strokeOpacity={0.2} vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDay}
              tick={{ fill: COLORS.SECONDARY_TEXT, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={{ fill: COLORS.SECONDARY_TEXT, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<TrendTooltip />} cursor={{ stroke: COLORS.PRIMARY_ACCENT, strokeOpacity: 0.4 }} />
            <Area
              type="monotone"
              dataKey="mood"
              stroke={COLORS.CALM_POSITIVE}
              strokeWidth={2}
              fill="url(#moodGradient)"
              connectNulls={false}
              dot={{ r: 2.5, fill: COLORS.CALM_POSITIVE, strokeWidth: 0 }}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
