/**
 * Therapists
 * Modern therapist browsing page. UI only — static placeholder data,
 * no backend.
 */

'use client';

import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import TherapistCard, { Therapist } from '@/components/therapists/TherapistCard';

const THERAPISTS: Therapist[] = [
  {
    id: '1',
    name: 'Dr. Aisha Rahman',
    specialization: 'Anxiety & Stress',
    experienceYears: 8,
    rating: 4.9,
    initials: 'AR',
    avatarGradient: 'from-nesy-accent to-nesy-bgAlt',
  },
  {
    id: '2',
    name: 'Dr. Marcus Lee',
    specialization: 'Depression',
    experienceYears: 12,
    rating: 4.8,
    initials: 'ML',
    avatarGradient: 'from-emerald-500 to-teal-700',
  },
  {
    id: '3',
    name: 'Dr. Sofia Alvarez',
    specialization: 'Trauma & Grief',
    experienceYears: 10,
    rating: 5.0,
    initials: 'SA',
    avatarGradient: 'from-purple-500 to-indigo-700',
  },
  {
    id: '4',
    name: 'Dr. James Okoye',
    specialization: 'Burnout & Work-Life',
    experienceYears: 6,
    rating: 4.7,
    initials: 'JO',
    avatarGradient: 'from-amber-500 to-orange-700',
  },
  {
    id: '5',
    name: 'Dr. Emily Chen',
    specialization: 'Relationships',
    experienceYears: 9,
    rating: 4.9,
    initials: 'EC',
    avatarGradient: 'from-rose-500 to-pink-700',
  },
  {
    id: '6',
    name: 'Dr. Noah Bennett',
    specialization: 'Student & Academic Stress',
    experienceYears: 5,
    rating: 4.6,
    initials: 'NB',
    avatarGradient: 'from-cyan-500 to-blue-700',
  },
];

export default function TherapistsPage() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10 lg:px-10">
      <PageHeader
        title="Find a Therapist"
        subtitle="Browse licensed professionals and book a session."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {THERAPISTS.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
          >
            <TherapistCard therapist={t} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
