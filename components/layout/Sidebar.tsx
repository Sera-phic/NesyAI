/**
 * Sidebar
 * Persistent left navigation for the dashboard. Lives in the dashboard
 * layout, so it stays mounted while only the page content changes.
 *
 * Contains: clickable profile card, chat nav, therapist nav, and
 * settings/logout at the bottom. UI only — logout is a client-side
 * redirect placeholder (no auth backend touched).
 */

'use client';

import { useRouter } from 'next/navigation';
import {
  Plus,
  MessageSquare,
  Stethoscope,
  MessagesSquare,
  Settings,
  LogOut,
} from 'lucide-react';
import SidebarProfile from './SidebarProfile';
import SidebarItem from './SidebarItem';
import type { DashboardUser } from './DashboardShell';

interface SidebarProps {
  user: DashboardUser;
  /** Optional handler to close the drawer on mobile after navigation. */
  onNavigate?: () => void;
}

function Divider() {
  return <div className="my-3 h-px bg-nesy-accent/25" />;
}

export default function Sidebar({ user, onNavigate }: SidebarProps) {
  const router = useRouter();
  const handleNewChat = () => {
    onNavigate?.();
  
    router.push(`/dashboard?new=${Date.now()}`);
  
    router.refresh();
  };

  const handleLogout = async () => {
    onNavigate?.();
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Even if the request fails, send the user to login.
    }
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col gap-2 p-4">
      {/* Brand */}
      <div className="px-1 pb-1">
        <span className="text-lg font-bold tracking-tight text-nesy-surface">
          NeSy<span className="text-nesy-positive"> AI</span>
        </span>
      </div>

      {/* Profile card (clickable → /dashboard/profile) */}
      <SidebarProfile name={user.name} />

      <Divider />

      {/* Chat */}
      <nav className="flex flex-col gap-1">
        <SidebarItem
          icon={<Plus size={18} />}
          label="New Chat"
          onClick={handleNewChat}
        />
        <SidebarItem
          href="/dashboard/history"
          icon={<MessageSquare size={18} />}
          label="Chat History"
        />
      </nav>

      <Divider />

      {/* Therapists */}
      <nav className="flex flex-col gap-1">
        <SidebarItem
          href="/dashboard/therapists"
          icon={<Stethoscope size={18} />}
          label="Therapists"
        />
        <SidebarItem
          href="/dashboard/therapist-chat"
          icon={<MessagesSquare size={18} />}
          label="Therapist Chats"
        />
      </nav>

      {/* Push settings/logout to the bottom */}
      <div className="mt-auto">
        <Divider />
        <nav className="flex flex-col gap-1">
          <SidebarItem
            href="/dashboard/settings"
            icon={<Settings size={18} />}
            label="Settings"
          />
          <SidebarItem
            icon={<LogOut size={18} />}
            label="Logout"
            variant="danger"
            onClick={handleLogout}
          />
        </nav>
      </div>
    </div>
  );
}
