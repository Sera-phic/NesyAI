/**
 * WellnessTrendChart
 * Interactive time series of AI-assessed wellness (0-100) per day.
 * Clicking a point opens the day detail panel. Days the user corrected
 * get a warm ring marker. Days without analysis are gaps.
 */

'use client';

import { useMemo } from 'react';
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
import { COLORS } from '@/lib/constants';
import { WellnessSeriesPoint } from '@/types/database';

interface WellnessTrendChartProps {
  points: WellnessSeriesPoint[];
  rangeDays: number;
  /** Today as YYYY-MM-DD (range anchor). */
  today: string;
  onSelectPoint: (point: WellnessSeriesPoint) => void;
}

interface ChartDatum {
  date: string;
  value: number | null; // score * 100
  point: WellnessSeriesPoint | null;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Clickable dot; corrected days get an outer warm ring. */
function PointDot(props: any) {
  const { cx, cy, payload, onSelect } = props;
  if (cx == null || cy == null || !payload?.point) return null;
  const corrected = Boolean(payload.point.correction);
  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelect(payload.point);
      }}
      style={{ cursor: 'pointer' }}
    >
      {/* invisible larger hit area for easier clicking */}
      <circle cx={cx} cy={cy} r={12} fill="transparent" />
      {corrected && (
        <circle
          cx={cx}
          cy={cy}
          r={7}
          fill="none"
          stroke={COLORS.WARM_ACCENT}
          strokeWidth={2}
        />
      )}
      <circle cx={cx} cy={cy} r={3.5} fill={COLORS.CALM_POSITIVE} />
    </g>
  );
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length || payload[0].value == null) return null;
  const point: WellnessSeriesPoint | null = payload[0].payload?.point ?? null;
  return (
    <div className="rounded-xl border border-nesy-accent/40 bg-nesy-bg/95 px-3 py-2 text-xs shadow-2xl">
      <p className="font-medium text-nesy-surface">{formatDay(label)}</p>
      <p className="mt-0.5 text-nesy-muted">
        Wellness: {Math.round(payload[0].value)}/100
        {point?.analysis ? ` · ${point.analysis.mental_state_label}` : ''}
      </p>
      {point?.correction && (
        <p className="mt-0.5" style={{ color: COLORS.WARM_ACCENT }}>
          You corrected this day
        </p>
      )}
      <p className="mt-1 text-nesy-muted/80">Click the point for details</p>
    </div>
  );
}

export default function WellnessTrendChart({
  points,
  rangeDays,
  today,
  onSelectPoint,
}: WellnessTrendChartProps) {
  const data: ChartDatum[] = useMemo(() => {
    const byDate = new Map(points.map((p) => [p.date, p]));
    const rangeStart = addDays(today, -(rangeDays - 1));
    const out: ChartDatum[] = [];
    for (let i = 0; i < rangeDays; i++) {
      const date = addDays(rangeStart, i);
      const p = byDate.get(date) ?? null;
      out.push({
        date,
        value: p ? Math.round(p.score * 100) : null,
        point: p,
      });
    }
    return out;
  }, [points, rangeDays, today]);

  return (
    <GlassCard className="p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-nesy-surface">
            Wellness over time
          </h3>
          <p className="mt-0.5 text-xs text-nesy-muted">
            AI assessment of each day&apos;s conversations — click a point for the
            full breakdown. Today&apos;s assessment appears tomorrow.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-nesy-muted">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: COLORS.CALM_POSITIVE }}
            />
            AI assessment
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full border-2"
              style={{ borderColor: COLORS.WARM_ACCENT }}
            />
            corrected by you
          </span>
        </div>
      </div>

      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="wellnessGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.CALM_POSITIVE} stopOpacity={0.4} />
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
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: COLORS.SECONDARY_TEXT, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<TrendTooltip />}
              cursor={{ stroke: COLORS.PRIMARY_ACCENT, strokeOpacity: 0.4 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={COLORS.CALM_POSITIVE}
              strokeWidth={2}
              fill="url(#wellnessGradient)"
              connectNulls={false}
              dot={<PointDot onSelect={onSelectPoint} />}
              activeDot={{
                r: 5,
                fill: COLORS.CALM_POSITIVE,
                style: { cursor: 'pointer' },
                onClick: (_: any, e: any) => {
                  const p = e?.payload?.point;
                  if (p) onSelectPoint(p);
                },
              }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
