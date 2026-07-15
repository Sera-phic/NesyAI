/**
 * Dashboard Layout
 * Shared shell for every /dashboard/* route. The sidebar stays mounted
 * across navigations (Next.js layouts don't re-render on route change),
 * while only the page content below swaps out.
 *
 * This is the authoritative auth gate: it fully verifies the session
 * (Node runtime) and redirects to /login if it's missing/invalid. The
 * existing chat page renders as the content of this layout, unchanged.
 */

import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import DashboardShell from '@/components/layout/DashboardShell';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const displayName = session.name || session.email.split('@')[0];

  return (
    <DashboardShell user={{ name: displayName, email: session.email }}>
      {children}
    </DashboardShell>
  );
}
