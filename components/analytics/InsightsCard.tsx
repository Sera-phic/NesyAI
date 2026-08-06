/**
 * InsightsCard
 * Rule-based observations computed client-side from the summary payload.
 * Deterministic templates only — no AI calls, no diagnosis language.
 */

'use client';

import { Sparkles, TrendingUp, TrendingDown, Flame, MessageCircle } from 'lucide-react';
import { ReactNode } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { AnalyticsSummary } from '@/types/database';

interface Insight {
  icon: ReactNode;
  text: string;
}

function buildInsights(summary: AnalyticsSummary): Insight[] {
  const insights: Insight[] = [];

  // Mood direction vs. previous period
  if (summary.moodDelta !== null) {
    if (summary.moodDelta >= 0.3) {
      insights.push({
        icon: <TrendingUp size={16} className="text-nesy-positive" />,
        text: `Your average mood is up compared to the previous ${summary.rangeDays} days — whatever you're doing, it seems to be helping.`,
      });
    } else if (summary.moodDelta <= -0.3) {
      insights.push({
        icon: <TrendingDown size={16} className="text-nesy-muted" />,
        text: `Your average mood dipped a little versus the previous ${summary.rangeDays} days. Rough patches happen — checking in daily helps you notice them early.`,
      });
    } else {
      insights.push({
        icon: <Sparkles size={16} className="text-nesy-surface" />,
        text: 'Your mood has been fairly steady compared to the previous period.',
      });
    }
  }

  // Streak
  if (summary.currentStreak >= 3) {
    insights.push({
      icon: <Flame size={16} className="text-nesy-warm" />,
      text: `You're on a ${summary.currentStreak}-day check-in streak — consistency is one of the best wellness habits.`,
    });
  } else if (summary.totalCheckins > 0) {
    insights.push({
      icon: <Flame size={16} className="text-nesy-muted" />,
      text: 'Check in a few days in a row to start a streak — small habits add up.',
    });
  }

  // Engagement
  const totalMessages = summary.activity.reduce((s, a) => s + a.messages, 0);
  if (totalMessages > 0) {
    insights.push({
      icon: <MessageCircle size={16} className="text-nesy-surface" />,
      text: `You had ${summary.chatSessions} chat session${summary.chatSessions === 1 ? '' : 's'} and sent ${totalMessages} message${totalMessages === 1 ? '' : 's'} in the last ${summary.rangeDays} days.`,
    });
  }

  return insights.slice(0, 3);
}

export default function InsightsCard({ summary }: { summary: AnalyticsSummary }) {
  const insights = buildInsights(summary);
  if (insights.length === 0) return null;

  return (
    <GlassCard className="p-6">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-nesy-surface">
        <Sparkles size={16} className="text-nesy-positive" />
        Observations
      </h3>
      <ul className="mt-4 space-y-3">
        {insights.map((insight, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-nesy-muted">
            <span className="mt-0.5 shrink-0">{insight.icon}</span>
            <span>{insight.text}</span>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
