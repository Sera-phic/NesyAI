/**
 * RangeSelector
 * Segmented 7d / 30d / 90d control for the analytics page.
 */

'use client';

import { ANALYTICS } from '@/lib/constants';

interface RangeSelectorProps {
  value: number;
  onChange: (days: number) => void;
  disabled?: boolean;
}

export default function RangeSelector({
  value,
  onChange,
  disabled = false,
}: RangeSelectorProps) {
  return (
    <div className="inline-flex rounded-xl border border-nesy-accent/40 bg-nesy-accent/10 p-1 backdrop-blur-xl">
      {ANALYTICS.RANGE_OPTIONS.map((opt) => (
        <button
          key={opt.days}
          type="button"
          disabled={disabled}
          onClick={() => onChange(opt.days)}
          className={
            'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ' +
            (value === opt.days
              ? 'bg-nesy-accent/60 text-nesy-surface'
              : 'text-nesy-muted hover:text-nesy-surface')
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
