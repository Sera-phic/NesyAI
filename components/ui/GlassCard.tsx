/**
 * GlassCard
 * Reusable glassmorphism container used across the dashboard UI.
 * Pure presentational wrapper — no business logic.
 */

'use client';

import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export default function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <div
      className={
        'rounded-2xl border border-nesy-accent/40 bg-nesy-accent/10 ' +
        'backdrop-blur-xl shadow-2xl ' +
        className
      }
    >
      {children}
    </div>
  );
}
