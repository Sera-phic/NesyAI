/**
 * TherapistCard
 * Reusable presentational card for the therapist browsing page.
 * UI only — the Book Session / Chat actions are placeholders.
 */

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, CalendarCheck, MessageCircle, Briefcase } from 'lucide-react';

export interface Therapist {
  id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  rating: number;
  /** Initials shown in the avatar bubble (no external images). */
  initials: string;
  /** Tailwind gradient classes for the avatar. */
  avatarGradient: string;
}

export default function TherapistCard({ therapist }: { therapist: Therapist }) {
  const { name, specialization, experienceYears, rating, initials, avatarGradient } =
    therapist;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="flex h-full flex-col gap-4 rounded-3xl border border-nesy-accent/40
                 bg-nesy-accent/10 p-6 backdrop-blur-xl shadow-xl transition-colors
                 hover:border-nesy-accent/70 hover:shadow-glow"
    >
      <div className="flex items-center gap-4">
        <div
          className={
            'flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ' +
            'text-lg font-semibold text-white ring-2 ring-white/10 bg-gradient-to-br ' +
            avatarGradient
          }
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-nesy-surface">{name}</h3>
          <p className="truncate text-sm text-nesy-positive">{specialization}</p>
          <div className="mt-1 flex items-center gap-1 text-xs text-nesy-warm">
            <Star size={13} className="fill-nesy-warm" />
            <span className="font-medium">{rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-nesy-muted">
        <Briefcase size={14} />
        <span>{experienceYears} years experience</span>
      </div>

      <div className="mt-auto flex gap-2 pt-2">
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl
                     bg-nesy-positive/90 px-3 py-2 text-sm font-medium text-nesy-bg
                     transition-transform hover:scale-[1.03]"
        >
          <CalendarCheck size={16} />
          Book
        </button>
        <Link
          href="/dashboard/therapist-chat"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl
                     border border-nesy-accent/50 px-3 py-2 text-sm font-medium
                     text-nesy-surface transition-colors hover:bg-nesy-accent/20"
        >
          <MessageCircle size={16} />
          Chat
        </Link>
      </div>
    </motion.div>
  );
}
