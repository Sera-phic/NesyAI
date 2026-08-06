/**
 * StatCard
 * Small glassmorphism stat tile for the analytics dashboard.
 * Pure presentational — no data fetching.
 */

'use client';

import { ReactNode } from 'react';
import GlassCard from '@/components/ui/GlassCard';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  /** Optional small line under the value (e.g. delta vs. previous period). */
  sub?: ReactNode;
  accentClassName?: string;
}

export default function StatCard({
  icon,
  label,
  value,
  sub,
  accentClassName = 'bg-nesy-accent/25 text-nesy-surface',
}: StatCardProps) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentClassName}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-nesy-muted">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold text-nesy-surface">{value}</p>
          {sub && <div className="mt-0.5 text-xs text-nesy-muted">{sub}</div>}
        </div>
      </div>
    </GlassCard>
  );
}
