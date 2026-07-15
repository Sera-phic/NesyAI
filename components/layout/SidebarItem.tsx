/**
 * SidebarItem
 * A single navigation row in the dashboard sidebar.
 * Renders a Link when `href` is provided, otherwise an action button
 * (e.g. Logout). Active state is derived from the current pathname.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SidebarItemProps {
  icon: ReactNode;
  label: string;
  href?: string;
  /** Match the pathname exactly (default: prefix match). */
  exact?: boolean;
  /** Action handler used when there is no href (e.g. Logout). */
  onClick?: () => void;
  variant?: 'default' | 'danger';
}

export default function SidebarItem({
  icon,
  label,
  href,
  exact = false,
  onClick,
  variant = 'default',
}: SidebarItemProps) {
  const pathname = usePathname();

  const isActive =
    !!href &&
    (exact ? pathname === href : pathname === href || pathname.startsWith(href + '/'));

  const base =
    'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors';

  const tone =
    variant === 'danger'
      ? 'text-nesy-muted hover:bg-red-500/10 hover:text-red-300'
      : isActive
      ? 'bg-nesy-accent/30 text-nesy-surface'
      : 'text-nesy-muted hover:bg-nesy-accent/15 hover:text-nesy-surface';

  const content = (
    <>
      {/* Active indicator bar */}
      {isActive && variant === 'default' && (
        <motion.span
          layoutId="sidebar-active"
          className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-nesy-positive"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
      <span className="flex h-5 w-5 items-center justify-center">{icon}</span>
      <span className="truncate">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${base} ${tone}`}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${base} ${tone} text-left`}>
      {content}
    </button>
  );
}
