/**
 * JournalList
 * Animated list of entries with empty state and Prev/Next pagination.
 */

'use client';

import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import JournalEntryCard from '@/components/journal/JournalEntryCard';
import { DiaryEntry } from '@/types/database';

interface JournalListProps {
  entries: DiaryEntry[];
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onUpdated: (entry: DiaryEntry) => void;
  onDeleted: (entryId: string) => void;
}

export default function JournalList({
  entries,
  page,
  totalPages,
  onPageChange,
  onUpdated,
  onDeleted,
}: JournalListProps) {
  if (entries.length === 0) {
    return (
      <GlassCard className="p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-nesy-positive/20 text-nesy-positive">
          <BookOpen size={26} />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-nesy-surface">
          Your first entry is a blank page
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-nesy-muted">
          Write whatever comes to mind above — a thought, a worry, a win.
          Everything here is private and only visible to you.
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-4">
      {entries.map((entry, i) => (
        <motion.div
          key={entry.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.35 }}
        >
          <JournalEntryCard
            entry={entry}
            onUpdated={onUpdated}
            onDeleted={onDeleted}
          />
        </motion.div>
      ))}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="flex items-center gap-1 rounded-xl border border-nesy-accent/40 px-3 py-1.5 text-xs text-nesy-muted transition-colors hover:text-nesy-surface disabled:opacity-40 disabled:hover:text-nesy-muted"
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <span className="text-xs text-nesy-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-1 rounded-xl border border-nesy-accent/40 px-3 py-1.5 text-xs text-nesy-muted transition-colors hover:text-nesy-surface disabled:opacity-40 disabled:hover:text-nesy-muted"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
