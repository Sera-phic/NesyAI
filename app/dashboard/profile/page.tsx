/**
 * Profile Dashboard
 * A hub of large, clickable cards (not raw data). Routing only for now —
 * each card links to a future sub-route. No feature logic is implemented.
 */

'use client';

import { motion } from 'framer-motion';
import { Brain, BookOpen, CheckSquare, Trophy, SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import DashboardCard from '@/components/ui/DashboardCard';

const CARDS = [
  {
    href: '/dashboard/profile/analytics',
    icon: <Brain size={24} />,
    title: 'Analytics',
    description: 'Track mood trends, wellness scores, and progress over time.',
    accentClassName: 'bg-nesy-accent/25 text-nesy-surface',
  },
  {
    href: '/dashboard/profile/journal',
    icon: <BookOpen size={24} />,
    title: 'Journal',
    description: 'Write, reflect, and revisit your private entries.',
    accentClassName: 'bg-nesy-positive/20 text-nesy-positive',
  },
  {
    href: '/dashboard/profile/tasks',
    icon: <CheckSquare size={24} />,
    title: 'Tasks',
    description: 'Personalized wellness tasks and daily check-ins.',
    accentClassName: 'bg-nesy-accent/25 text-nesy-surface',
  },
  {
    href: '/dashboard/profile/achievements',
    icon: <Trophy size={24} />,
    title: 'Achievements',
    description: 'Streaks, badges, and milestones you have unlocked.',
    accentClassName: 'bg-nesy-warm/20 text-nesy-warm',
  },
  {
    href: '/dashboard/settings',
    icon: <SlidersHorizontal size={24} />,
    title: 'Account Settings',
    description: 'Manage your profile, preferences, and privacy.',
    accentClassName: 'bg-nesy-accent/25 text-nesy-surface',
  },
];

export default function ProfilePage() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10 lg:px-10">
      <PageHeader
        title="Your Profile"
        subtitle="Welcome back, Khushi 👋 Here's your wellness hub."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card, i) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
          >
            <DashboardCard {...card} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
