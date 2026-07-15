/**
 * DashboardCard
 * Large, clickable, animated card used on the Profile dashboard.
 * Routing only — no feature logic yet.
 */

'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface DashboardCardProps {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
  /** Optional accent tint for the icon badge, defaults to the brand accent. */
  accentClassName?: string;
}

export default function DashboardCard({
  href,
  icon,
  title,
  description,
  accentClassName = 'bg-nesy-accent/25 text-nesy-surface',
}: DashboardCardProps) {
  return (
    <Link href={href} className="group block h-full">
      <motion.div
        whileHover={{ y: -6, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl
                   border border-nesy-accent/40 bg-nesy-accent/10 p-6
                   backdrop-blur-xl shadow-xl transition-colors
                   hover:border-nesy-accent/70 hover:shadow-glow"
      >
        {/* Ambient hover glow */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full
                     bg-nesy-accent/30 blur-3xl opacity-0 transition-opacity duration-500
                     group-hover:opacity-100"
        />

        <div className="flex items-start justify-between">
          <div
            className={
              'flex h-14 w-14 items-center justify-center rounded-2xl ' +
              accentClassName
            }
          >
            {icon}
          </div>
          <ArrowUpRight
            className="text-nesy-muted transition-all duration-300
                       group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-nesy-surface"
            size={22}
          />
        </div>

        <div className="relative">
          <h3 className="text-lg font-semibold text-nesy-surface">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-nesy-muted">
            {description}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
