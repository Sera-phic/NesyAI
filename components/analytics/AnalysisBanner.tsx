/**
 * AnalysisBanner
 * Progress banner shown while the AI analyzes pending conversation days.
 */

'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface AnalysisBannerProps {
  /** Days left to analyze (shown counting down as batches complete). */
  remaining: number;
}

export default function AnalysisBanner({ remaining }: AnalysisBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex items-center gap-3 rounded-2xl border border-nesy-positive/40 bg-nesy-positive/10 px-5 py-4 backdrop-blur-xl"
    >
      <Loader2 size={18} className="shrink-0 animate-spin text-nesy-positive" />
      <div>
        <p className="text-sm font-medium text-nesy-surface">
          Analyzing your conversations…
        </p>
        <p className="text-xs text-nesy-muted">
          {remaining} day{remaining === 1 ? '' : 's'} remaining — new points appear
          on the graph as each day finishes.
        </p>
      </div>
    </motion.div>
  );
}
