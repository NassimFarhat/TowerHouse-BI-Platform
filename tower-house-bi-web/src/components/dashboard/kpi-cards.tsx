'use client';

import { formatNumber, formatPercent, formatScore } from '@/lib/format';
import type { OverviewResponse } from '@/types/api';
import {
  Eye,
  MailCheck,
  MousePointerClick,
  Percent,
  Send,
  Sparkles,
  TrendingUp,
  UserMinus,
} from 'lucide-react';
import { KpiCard } from '@/components/ui/kpi-card';

const heroMetrics = [
  { key: 'totalSent', label: 'Sent', sub: 'Total communications dispatched', icon: Send, accent: 'blue' as const, fmt: formatNumber },
  { key: 'totalDelivered', label: 'Delivered', sub: 'Successfully reached inboxes', icon: MailCheck, accent: 'green' as const, fmt: formatNumber },
  { key: 'totalViews', label: 'Unique Opens', sub: 'Recipients who viewed content', icon: Eye, accent: 'violet' as const, fmt: formatNumber },
  { key: 'engagementScore', label: 'Engagement Score', sub: 'Composite performance index', icon: Sparkles, accent: 'amber' as const, fmt: formatScore },
] as const;

const secondaryMetrics = [
  { key: 'totalClicks', label: 'Clicks', sub: 'Unique click-through events', icon: MousePointerClick, accent: 'default' as const, fmt: formatNumber },
  { key: 'openRate', label: 'Open Rate', sub: 'Opens relative to delivered', icon: TrendingUp, accent: 'green' as const, fmt: (v: number) => formatPercent(v) },
  { key: 'clickToOpenRate', label: 'Click-to-Open', sub: 'Clicks relative to opens', icon: Percent, accent: 'blue' as const, fmt: (v: number) => formatPercent(v) },
  { key: 'totalUnsubscribes', label: 'Unsubscribes', sub: 'Opt-out actions recorded', icon: UserMinus, accent: 'rose' as const, fmt: formatNumber },
] as const;

export function KpiCards({
  data,
  isLoading,
  isError,
}: {
  data?: OverviewResponse;
  isLoading: boolean;
  isError?: boolean;
}) {
  const valueFor = (key: string, fmt: (v: number) => string) => {
    if (isError || isLoading) return fmt(0);
    return fmt(Number(data?.[key as keyof OverviewResponse] ?? 0));
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {heroMetrics.map(({ key, label, sub, icon, accent, fmt }) => (
          <KpiCard
            key={key}
            label={label}
            subtitle={sub}
            value={valueFor(key, fmt)}
            icon={icon}
            accent={accent}
            featured
            isLoading={isLoading}
            isError={isError}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {secondaryMetrics.map(({ key, label, sub, icon, accent, fmt }) => (
          <KpiCard
            key={key}
            label={label}
            subtitle={sub}
            value={valueFor(key, fmt)}
            icon={icon}
            accent={accent}
            isLoading={isLoading}
            isError={isError}
          />
        ))}
      </div>
    </div>
  );
}
