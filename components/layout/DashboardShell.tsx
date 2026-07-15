/**
 * DashboardShell
 * Client wrapper that renders the persistent sidebar + the page content
 * column. Handles the responsive mobile drawer.
 *
 * IMPORTANT: the content <main> carries the `dashboard-shell` utility,
 * which creates a CSS containing block. This makes the existing chat
 * page's `position: fixed` avatar / input bar / disclaimer anchor to the
 * content area (right of the sidebar) instead of the viewport — so the
 * chat page renders correctly without any changes to its code.
 */

'use client';

import { ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Sidebar from './Sidebar';

export interface DashboardUser {
  name: string;
  email: string;
}

interface DashboardShellProps {
  children: ReactNode;
  user: DashboardUser;
}

export default function DashboardShell({ children, user }: DashboardShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-nesy-bg to-nesy-bgAlt text-nesy-surface">
      {/* Desktop sidebar (persistent) */}
      <aside
        className="sticky top-0 hidden h-screen w-72 shrink-0 overflow-y-auto
                   border-r border-nesy-accent/20 bg-nesy-bg/70 backdrop-blur-xl
                   nesy-scrollbar lg:block"
      >
        <Sidebar user={user} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r
                         border-nesy-accent/20 bg-nesy-bg/95 backdrop-blur-xl
                         nesy-scrollbar lg:hidden"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-nesy-muted
                           hover:bg-nesy-accent/20 hover:text-nesy-surface"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
              <Sidebar user={user} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Mobile menu button (floats over content) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-30 rounded-xl border border-nesy-accent/40
                   bg-nesy-bg/80 p-2 text-nesy-surface backdrop-blur-xl
                   shadow-lg lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Content column — containing block for the chat page's fixed elements */}
      <main className="dashboard-shell relative min-h-screen flex-1">{children}</main>
    </div>
  );
}
