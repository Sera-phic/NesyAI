/**
 * MoodDistributionChart
 * Bar chart — how many check-ins landed on each mood level (1–5) in range.
 */

'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import GlassCard from '@/components/ui/GlassCard';
import { COLORS, ANALYTICS } from '@/lib/constants';

interface MoodDistributionChartProps {
  /** Count per mood level, index 0 = mood 1. */
  distribution: [number, number, number, number, number];
}

function DistributionTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { label, emoji, count } = payload[0].payload;
  return (
    <div className="rounded-xl border border-nesy-accent/40 bg-nesy-bg/95 px-3 py-2 text-xs shadow-2xl">
      <p className="font-medium text-nesy-surface">
        {emoji} {label}
      </p>
      <p className="mt-0.5 text-nesy-muted">
        {count} check-in{count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function MoodDistributionChart({
  distribution,
}: MoodDistributionChartProps) {
  const data = ANALYTICS.MOOD_SCALE.map((m, i) => ({
    label: m.label,
    emoji: m.emoji,
    count: distribution[i],
  }));

  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-semibold text-nesy-surface">Mood distribution</h3>
      <p className="mt-0.5 text-xs text-nesy-muted">
        How your days have felt across the range.
      </p>
      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
            <CartesianGrid stroke={COLORS.PRIMARY_ACCENT} strokeOpacity={0.2} vertical={false} />
            <XAxis
              dataKey="emoji"
              tick={{ fontSize: 16 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: COLORS.SECONDARY_TEXT, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<DistributionTooltip />} cursor={{ fill: COLORS.PRIMARY_ACCENT, fillOpacity: 0.12 }} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]} isAnimationActive={false}>
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={COLORS.CALM_POSITIVE}
                  // lower moods rendered more muted, higher moods more vivid
                  fillOpacity={0.35 + i * 0.15}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
