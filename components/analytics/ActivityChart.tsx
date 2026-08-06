/**
 * ActivityChart
 * Bar chart of messages sent to the AI companion per day (engagement).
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
} from 'recharts';
import GlassCard from '@/components/ui/GlassCard';
import { COLORS } from '@/lib/constants';
import { ActivityPoint } from '@/types/database';

interface ActivityChartProps {
  data: ActivityPoint[];
}

function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function ActivityTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const count = payload[0].value as number;
  return (
    <div className="rounded-xl border border-nesy-accent/40 bg-nesy-bg/95 px-3 py-2 text-xs shadow-2xl">
      <p className="font-medium text-nesy-surface">{formatDay(label)}</p>
      <p className="mt-0.5 text-nesy-muted">
        {count} message{count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function ActivityChart({ data }: ActivityChartProps) {
  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-semibold text-nesy-surface">Chat activity</h3>
      <p className="mt-0.5 text-xs text-nesy-muted">
        Messages you sent to your AI companion per day.
      </p>
      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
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
              allowDecimals={false}
              tick={{ fill: COLORS.SECONDARY_TEXT, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ActivityTooltip />} cursor={{ fill: COLORS.PRIMARY_ACCENT, fillOpacity: 0.12 }} />
            <Bar
              dataKey="messages"
              fill={COLORS.PRIMARY_ACCENT}
              fillOpacity={0.8}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
