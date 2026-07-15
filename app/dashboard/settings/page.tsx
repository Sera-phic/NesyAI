/**
 * Settings
 * Modern dark-theme settings UI. No backend — controls are visual only.
 */

'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Palette,
  Bell,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Toggle from '@/components/ui/Toggle';

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-nesy-accent/40 bg-nesy-accent/10 backdrop-blur-xl">
      <div className="flex items-center gap-3 border-b border-nesy-accent/25 px-6 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-nesy-accent/25 text-nesy-surface">
          {icon}
        </span>
        <h2 className="text-sm font-semibold text-nesy-surface">{title}</h2>
      </div>
      <div className="divide-y divide-nesy-accent/15">{children}</div>
    </div>
  );
}

function Row({
  label,
  description,
  control,
}: {
  label: string;
  description?: string;
  control: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-nesy-surface">{label}</p>
        {description && <p className="mt-0.5 text-xs text-nesy-muted">{description}</p>}
      </div>
      {control}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-6 py-10 lg:px-10">
      <PageHeader title="Settings" subtitle="Manage your account and preferences." />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-6"
      >
        <Section icon={<User size={18} />} title="Account">
          <Row
            label="Full name"
            description="Khushi Dwivedi"
            control={<ChevronRight size={18} className="text-nesy-muted" />}
          />
          <Row
            label="Email"
            description="khushi@example.com"
            control={<ChevronRight size={18} className="text-nesy-muted" />}
          />
        </Section>

        <Section icon={<Palette size={18} />} title="Appearance">
          <Row
            label="Dark mode"
            description="Use the calm dark theme across the app."
            control={<Toggle defaultOn />}
          />
          <Row
            label="Reduced motion"
            description="Minimize animations and transitions."
            control={<Toggle />}
          />
        </Section>

        <Section icon={<Bell size={18} />} title="Notifications">
          <Row
            label="Daily check-in reminders"
            control={<Toggle defaultOn />}
          />
          <Row label="Session reminders" control={<Toggle defaultOn />} />
          <Row label="Product updates" control={<Toggle />} />
        </Section>

        <Section icon={<ShieldCheck size={18} />} title="Privacy">
          <Row
            label="Share anonymized wellness data"
            description="Helps improve NeSy AI. You can turn this off anytime."
            control={<Toggle />}
          />
          <Row
            label="Delete account"
            description="Permanently remove your account and data."
            control={
              <button
                type="button"
                className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/10"
              >
                Delete
              </button>
            }
          />
        </Section>
      </motion.div>
    </div>
  );
}
