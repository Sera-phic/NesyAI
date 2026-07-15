/**
 * Therapist Chat
 * Placeholder UI for future real-time conversations between users and
 * licensed therapists. No backend — purely a visual scaffold.
 */

'use client';

import { motion } from 'framer-motion';
import { Search, MessageSquareText, Lock } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';

const CONVERSATIONS = [
  { id: '1', name: 'Dr. Aisha Rahman', preview: 'Looking forward to our session…', initials: 'AR', unread: 2 },
  { id: '2', name: 'Dr. Marcus Lee', preview: 'How have you been feeling this week?', initials: 'ML', unread: 0 },
  { id: '3', name: 'Dr. Sofia Alvarez', preview: 'Here are a few exercises to try.', initials: 'SA', unread: 0 },
];

export default function TherapistChatPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 lg:px-10">
      <PageHeader
        title="Therapist Chats"
        subtitle="Private conversations with your therapists."
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]"
      >
        {/* Conversation list */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-nesy-accent/40 bg-nesy-accent/10 backdrop-blur-xl">
          <div className="border-b border-nesy-accent/25 p-4">
            <div className="flex items-center gap-2 rounded-xl bg-nesy-bg/40 px-3 py-2">
              <Search size={16} className="text-nesy-muted" />
              <input
                disabled
                placeholder="Search conversations"
                className="w-full bg-transparent text-sm text-nesy-surface outline-none placeholder:text-nesy-muted"
              />
            </div>
          </div>
          <div className="flex flex-col">
            {CONVERSATIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="flex items-center gap-3 border-b border-nesy-accent/15 px-4 py-3 text-left transition-colors hover:bg-nesy-accent/15"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-nesy-accent to-nesy-bgAlt text-sm font-medium text-white">
                  {c.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-nesy-surface">{c.name}</p>
                  <p className="truncate text-xs text-nesy-muted">{c.preview}</p>
                </div>
                {c.unread > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-nesy-positive px-1.5 text-xs font-semibold text-nesy-bg">
                    {c.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Empty chat pane */}
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-nesy-accent/40 bg-nesy-accent/5 p-10 text-center backdrop-blur-xl">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-nesy-accent/20 text-nesy-surface">
            <MessageSquareText size={30} />
          </div>
          <h3 className="text-lg font-semibold text-nesy-surface">
            Real therapist chat is coming soon
          </h3>
          <p className="mt-2 max-w-md text-sm text-nesy-muted">
            You&apos;ll be able to message licensed therapists securely here. This is a
            preview of the interface.
          </p>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-nesy-muted">
            <Lock size={13} />
            End-to-end private
          </div>
        </div>
      </motion.div>
    </div>
  );
}
