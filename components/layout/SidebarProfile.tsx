/**
 * SidebarProfile
 * Clickable profile card pinned to the top of the sidebar.
 * Navigates to /dashboard/profile. There is intentionally no separate
 * "Profile" nav button — this card is the entry point.
 *
 * All values are static placeholders for now (no backend wiring).
 */

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface SidebarProfileProps {
  name?: string;
  mood?: string;
  streak?: number;
}

export default function SidebarProfile({
  name = 'Khushi Dwivedi',
  mood = '😊',
  streak = 5,
}: SidebarProfileProps) {
  return (
    <Link href="/dashboard/profile" className="block">
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="group flex flex-col gap-3 rounded-2xl border border-nesy-accent/40
                   bg-nesy-accent/15 p-4 backdrop-blur-xl transition-colors
                   hover:border-nesy-accent/70"
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full
                       bg-gradient-to-br from-nesy-accent to-nesy-bgAlt text-lg
                       ring-2 ring-nesy-accent/50"
          >
            👤
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-nesy-surface">{name}</p>
            <p className="text-xs text-nesy-muted">Welcome back 👋</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="flex items-center gap-1 rounded-lg bg-nesy-bg/40 px-2.5 py-1
                       text-xs text-nesy-surface"
          >
            Mood <span>{mood}</span>
          </span>
          <span
            className="flex items-center gap-1 rounded-lg bg-nesy-warm/15 px-2.5 py-1
                       text-xs text-nesy-warm"
          >
            <span>🔥</span> {streak} day streak
          </span>
        </div>
      </motion.div>
    </Link>
  );
}
